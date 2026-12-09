import Std

/-!
# F17 QC: exact finite checks for the browser teaching model

Run in D:/data_codex/lean:
  lean f17qc_algo.lean          -- check every theorem
  lean --run f17qc_algo.lean    -- also print the guided example

Lean 4.36.0; no Mathlib and no generated local module required.

The existing obt/ecc.lean fixes its field at 251 and scalar order at 252.
This standalone namespace follows its arithmetic style but uses F17 and
order 18. Importing OBT's fixed-field point operations would be incorrect.

PROVED: bounded field arithmetic; the full generator cycle; public-point
oracle and zero coset; exact integer polynomial remainders for all 324
frequency pairs of the default public key; modular recovery and candidate
intersection; integer normalisation certificates.

DEFAULT INSTANCE: this file checks the fixed public key Q=(10,15), whose
known scalar is d=7. The constants 11 in zeroCosetA and 7 in survives are
chosen from this worked example. zero_coset_iff checks the proposed coset
against the public oracle; it does not derive 11 from Q. Likewise,
phase_sum_certificate checks the proposed support rule, not an algorithm
that discovers the constant 7 from Q. The browser JavaScript instead
constructs the coset and computes its spectrum from public point inputs.
Thus this is verification of a concrete instance, not a formal end-to-end
public-input key-recovery algorithm.

SCOPE: the Fourier phase polynomial is reduced modulo Phi_18(X)=X^6-X^3+1.
These are exact integer certificates, not floating-point trigonometry.
The interpretation at the complex primitive root exp(2*pi*i/18), the
complex QFT/Born rule, general curve group laws and quantum circuit costs
are NOT formalised here. The exact normalisation statements concern the
integer weights defined below; they do not prove the physical Born rule.
All finite universals use kernel-checked `decide`, not `native_decide`.
-/

set_option maxRecDepth 32768
set_option maxHeartbeats 0

namespace F17QC

abbrev F := Fin 17
abbrev Scalar := Fin 18

def f (x : Nat) : F := ⟨ x % 17, Nat.mod_lt _ (by decide)⟩
def fadd (x y : F) : F := f (x.val + y.val)
def fsub (x y : F) : F := f (x.val + 17 - y.val)
def fmul (x y : F) : F := f (x.val * y.val)
-- Fermat inversion. Zero maps to zero; its inverse law is excluded.
def finv (x : F) : F := f (x.val ^ 15)

inductive Point where
  | infinity
  | affine (x y : F)
  deriving Repr, DecidableEq

def point (x y : Nat) : Point := .affine (f x) (f y)
def onCurve : Point → Prop
  | .infinity => True
  | .affine x y => fmul y y = fadd (fmul (fmul x x) x) (f 7)
instance (p : Point) : Decidable (onCurve p) := by
  cases p <;> unfold onCurve <;> infer_instance

private def fromSlope (x1 y1 x2 slope : F) : Point :=
  let x3 := fsub (fsub (fmul slope slope) x1) x2
  .affine x3 (fsub (fmul slope (fsub x1 x3)) y1)

def add : Point → Point → Point
  | .infinity, q => q
  | p, .infinity => p
  | .affine x1 y1, .affine x2 y2 =>
    if x1 = x2 then
      if y1 = y2 then
        if y1.val = 0 then .infinity
        else fromSlope x1 y1 x2
          (fmul (fmul (f 3) (fmul x1 x1)) (finv (fmul (f 2) y1)))
      else .infinity
    else fromSlope x1 y1 x2 (fmul (fsub y2 y1) (finv (fsub x2 x1)))

-- No scalar reduction: computing 18G genuinely checks the cycle.
def mulRaw : Nat → Point → Point
  | 0, _ => .infinity
  | k + 1, p => add (mulRaw k p) p

def G : Point := point 15 13
def Q : Point := point 10 15
def publicKey (d : Nat) : Point := mulRaw (d % 18) G

theorem inverse_correct : ∀ a : F,
    a.val ≠ 0 → fmul a (finv a) = f 1 := by decide

theorem generator_on_curve : onCurve G := by decide
theorem public_point_on_curve : onCurve Q := by decide
theorem generator_cycle : mulRaw 18 G = .infinity := by decide
theorem generator_order_exact : ∀ k : Scalar,
    k.val ≠ 0 → mulRaw k.val G ≠ .infinity := by decide
theorem all_generated_points_on_curve : ∀ k : Scalar,
    onCurve (mulRaw k.val G) := by decide
theorem generated_points_distinct : ∀ a b : Scalar,
    mulRaw a.val G = mulRaw b.val G → a = b := by decide

theorem double_G : mulRaw 2 G = point 2 10 := by decide
theorem triple_G : mulRaw 3 G = point 8 3 := by decide
theorem four_G : mulRaw 4 G = point 12 1 := by decide
theorem seven_G : mulRaw 7 G = Q := by decide

-- The browser evaluates this public function without accepting d as input.
def oracle (pub : Point) (a b : Nat) : Point :=
  add (mulRaw (a % 18) G) (mulRaw (b % 18) pub)

-- Fixed worked-example constant: 11 = -7 mod 18. It is not inferred here.
-- zero_coset_iff below verifies it against oracle Q on all 324 inputs.
def zeroCosetA (b : Nat) : Nat := (11 * b) % 18

theorem oracle_default_relation : ∀ a b : Scalar,
    oracle Q a.val b.val = mulRaw ((a.val + 7 * b.val) % 18) G := by decide

theorem zero_coset_iff : ∀ a b : Scalar,
    oracle Q a.val b.val = .infinity ↔ a.val = zeroCosetA b.val := by decide

theorem coset_first : (zeroCosetA 1, 1) = (11, 1) := by decide
theorem coset_second : (zeroCosetA 2, 2) = (4, 2) := by decide

/- Exact phase-polynomial certificates, with no numerical sin/cos.

A coefficient vector has basis 1,X,...,X^5. Modulo Phi_18:
  X^6 = X^3 - 1; X^7 = X^4 - X; X^8 = X^5 - X^2;
  X^9 = -1; X^(r+9) = -X^r, for 0 <= r < 9.

`phaseCoeff e j` explicitly gives the j-th coefficient of this remainder
for the already reduced exponent 0 <= e < 18. The theorem below checks
that these vectors satisfy multiplication by X modulo Phi_18, including
wraparound at 18. Thus the representation is checked, not just asserted.
-/
abbrev Coeffs := Fin 6 → Int

def phaseCoeff (exponent : Nat) (j : Fin 6) : Int :=
  let e := exponent % 18
  let r := e % 9
  let c : Int := if r < 6 then (if j.val = r then 1 else 0)
    else (if j.val = r - 3 then 1 else 0) - (if j.val = r - 6 then 1 else 0)
  if e < 9 then c else -c

-- Shift a degree < 6 polynomial and replace X^6 by X^3 - 1.
def timesX (c : Coeffs) (j : Fin 6) : Int :=
  (if h : j.val = 0 then 0 else c ⟨ j.val - 1, by omega⟩)
    + (if j.val = 3 then c 5 else 0)
    - (if j.val = 0 then c 5 else 0)

theorem phase_zero : ∀ j : Fin 6,
    phaseCoeff 0 j = (if j.val = 0 then 1 else 0) := by decide

theorem phase_successor : ∀ e : Scalar, ∀ j : Fin 6,
    phaseCoeff (e.val + 1) j = timesX (phaseCoeff e.val) j := by decide

-- Exponents use the fixed coset formula certified by zero_coset_iff.
-- No d parameter is accepted here, but the chosen 11 encodes the known
-- example scalar. The formal file verifies this formula, not its discovery.
def phaseExponent (u v t : Nat) : Nat :=
  (u * zeroCosetA t + v * t) % 18

def phaseRemainder (u v : Nat) (j : Fin 6) : Int :=
  ((List.range 18).map (fun t => phaseCoeff (phaseExponent u v t) j)).foldl (· + ·) 0

-- Proposed support rule for the known d=7 example, not a recovered secret.
-- phase_sum_certificate proves agreement with the exact phase calculation.
def survives (u v : Nat) : Bool := (7 * u) % 18 == v % 18

-- All 324 frequency pairs, every coefficient. This is the exact certificate
-- for sum exp(2*pi*i*(u*a+v*b)/18) = 18 or 0 at the primitive complex root.
-- Evaluation at that complex root remains an explicitly external step.
theorem phase_sum_certificate : ∀ u v : Scalar, ∀ j : Fin 6,
    phaseRemainder u.val v.val j =
      (if survives u.val v.val && j.val == 0 then 18 else 0) := by decide

theorem default_phases_align : ∀ t : Scalar,
    phaseExponent 5 17 t.val = 0 := by decide

theorem cancellation_phases : ∀ t : Scalar,
    phaseExponent 5 0 t.val = t.val := by decide

theorem default_sum : ∀ j : Fin 6,
    phaseRemainder 5 17 j = (if j.val = 0 then 18 else 0) := by decide

theorem cancellation_sum : ∀ j : Fin 6,
    phaseRemainder 5 0 j = 0 := by decide

-- For this exact coset the certified remainder is a real constant (0 or 18).
-- Squaring it yields integer weights; probability denominators are explicit.
def powerNumerator (u v : Nat) : Nat := (phaseRemainder u v 0).natAbs ^ 2

theorem exact_weights : ∀ u v : Scalar,
    powerNumerator u.val v.val = (if survives u.val v.val then 324 else 0) := by decide

def rowWeight (u : Nat) : Nat :=
  ((List.range 18).map (powerNumerator u)).foldl (· + ·) 0

theorem conditional_normalisation : ∀ u : Scalar, rowWeight u.val = 18^2 := by decide

theorem joint_normalisation :
    ((List.range 18).map rowWeight).foldl (· + ·) 0 = 18^3 := by decide

-- Classical postprocessing; all arithmetic below is modulo 18, not F17.
structure Sample where
  u : Nat
  v : Nat
  deriving Repr, DecidableEq

def accepts (s : Sample) (d : Nat) : Bool := (s.u * d) % 18 == s.v % 18

def candidates (samples : List Sample) : List Nat :=
  (List.range 18).filter (fun d => samples.all (fun s => accepts s d))

theorem inverse_five : (5 * 11) % 18 = 1 := by decide
theorem recover_default : (17 * 11) % 18 = 7 := by decide
theorem unique_default_candidate : candidates [⟨5,17⟩] = [7] := by decide
theorem sample_two : candidates [⟨2,14⟩] = [7,16] := by decide
theorem sample_three : candidates [⟨3,3⟩] = [1,7,13] := by decide
theorem combine_partial_samples : candidates [⟨2,14⟩,⟨3,3⟩] = [7] := by decide
theorem zero_sample_no_information : candidates [⟨0,0⟩] = List.range 18 := by decide

-- Finite recovery for ANY scalar and ANY invertible frequency in Z18.
theorem invertible_sample_unique : ∀ d u : Scalar,
    Nat.gcd u.val 18 = 1 →
    candidates [⟨u.val, (u.val * d.val) % 18⟩] = [d.val] := by decide

-- Each candidate satisfies exactly the retained equations, and conversely.
theorem candidates_spec (samples : List Sample) (d : Nat) :
    d ∈ candidates samples ↔ d ∈ List.range 18 ∧
      samples.all (fun s => accepts s d) = true := by
  simp [candidates, List.mem_filter]

def describe : Point → String
  | .infinity => "O"
  | .affine x y => s!"({x.val}, {y.val})"

end F17QC

open F17QC

def main : IO Unit := do
    IO.println "=== F17 QC: exact finite certificates (no Mathlib) ==="
    IO.println s!"Curve: y^2 = x^3 + 7 mod 17; G = {describe G}; order = 18"
    IO.println s!"Public input Q = {describe Q}; frequency u = 5, v = 17"
    IO.println "--- Actual zero coset and unreduced phase numerators ---"
    for t in List.range 18 do
      let a := zeroCosetA t
      IO.println s!"a={a}, b={t}; 5*a+17*b={5*a+17*t}; phase residue={phaseExponent 5 17 t}"
    IO.println s!"Constructive real coefficient: {phaseRemainder 5 17 0}"
    IO.println s!"Cancellation real coefficient: {phaseRemainder 5 0 0}"
    IO.println "Conditional denominator = 18^2 = 324; joint denominator = 18^3 = 5832"
    IO.println s!"From (5,17): {candidates [⟨5,17⟩]}"
    IO.println s!"From (2,14): {candidates [⟨2,14⟩]}"
    IO.println s!"From (3,3): {candidates [⟨3,3⟩]}"
    IO.println s!"Combined: {candidates [⟨2,14⟩,⟨3,3⟩]}"
    IO.println s!"Verified: 7G = {describe (mulRaw 7 G)} = Q"
    IO.println "All theorems checked before running main."
    IO.println "Scope: exact finite/algebraic certificates, not a formalised complex QFT or a quantum run."
