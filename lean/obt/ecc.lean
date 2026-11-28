/-!
# OBT: a small elliptic curve without Mathlib

Based on obt_src/py_obt_cip/obt_address/ess251.js:
  y² = x³ + 7 over F_251, G = (10, 76), n = 252.
Python obt_src/core/ess251.py uses a different generator: (1, 192).

Coordinates use Fin 251 (the type enforces their range); scalars use
modulo 252. These moduli are different from UInt8 arithmetic modulo 256.
This is an executable educational ESS251 model with an explicit point
at infinity, rather than a full implementation of the Bitcoin protocol.
-/

namespace OBT

abbrev F := Fin 251

def f (n : Nat) : F := ⟨n % 251, Nat.mod_lt _ (by decide)⟩
def fadd (a b : F) : F := f (a.val + b.val)
-- Adding the modulus prevents natural subtraction from saturating at zero.
def fsub (a b : F) : F := f (a.val + 251 - b.val)
def fmul (a b : F) : F := f (a.val * b.val)

-- Binary exponentiation; fuel bounds the number of exponent bits processed.
private def powBits : Nat → F → Nat → F
  | 0, _, _ => f 1
  | fuel + 1, a, n =>
    let half := powBits fuel (fmul a a) (n / 2)
    if n % 2 = 0 then half else fmul a half

-- For nonzero a: a⁻¹ = a^(251-2). Eight bits cover exponent 249.
-- Zero maps to zero; point addition handles zero denominators separately.
def finv (a : F) : F := powBits 8 a 249

inductive Point where
  | infinity
  | affine (x y : F)
  deriving Repr, DecidableEq

def point (x y : Nat) : Point := .affine (f x) (f y)

-- Point enforces coordinate bounds; onCurve checks the curve equation.
def onCurve : Point → Prop
  | .infinity => True
  | .affine x y => fmul y y = fadd (fmul (fmul x x) x) (f 7)

instance (p : Point) : Decidable (onCurve p) := by
  cases p <;> unfold onCurve <;> infer_instance

def neg : Point → Point
  | .infinity => .infinity
  | .affine x y => .affine x (fsub (f 0) y)

-- Shared coordinate calculation for secant and tangent slopes.
private def fromSlope (x1 y1 x2 slope : F) : Point :=
  let x3 := fsub (fsub (fmul slope slope) x1) x2
  let y3 := fsub (fmul slope (fsub x1 x3)) y1
  .affine x3 y3

def add : Point → Point → Point
  | .infinity, q => q
  | p, .infinity => p
  | .affine x1 y1, .affine x2 y2 =>
    if x1 = x2 then
      if y1 = y2 then
        if y1.val = 0 then .infinity
        else
          let slope := fmul (fmul (f 3) (fmul x1 x1))
            (finv (fmul (f 2) y1))
          fromSlope x1 y1 x2 slope
      else .infinity
    else
      let slope := fmul (fsub y2 y1) (finv (fsub x2 x1))
      fromSlope x1 y1 x2 slope

-- No scalar reduction: the proof of 252G = O must compute the cycle,
-- rather than replace 252 with zero before doing any point arithmetic.
def mulRaw (k : Nat) (p : Point) : Point :=
  let rec bits : Nat → Nat → Point → Point → Point
    | 0, _, _, acc => acc
    | fuel + 1, n, base, acc =>
      if n = 0 then acc else
        bits fuel (n / 2) (add base base)
          (if n % 2 = 1 then add acc base else acc)
  bits (k + 1) k p .infinity

def order : Nat := 252
def mul (k : Nat) (p : Point) : Point := mulRaw (k % order) p
def G : Point := point 10 76
def pythonG : Point := point 1 192
def publicKey (secret : Nat) : Point := mul secret G

-- The ESS251 signature equation follows the JavaScript example.
-- ASH24 is not implemented here: the input is an existing numeric hash.
-- The unused r field from the source signature format is omitted.
structure Signature where
  R : Point
  s : Nat
  deriving Repr, DecidableEq

def nonce (hash : Nat) : Nat :=
  let k := (Nat.xor hash 0x55) % order
  if k = 0 then 1 else k

def sign (secret hash : Nat) : Signature :=
  let k := nonce hash
  ⟨mul k G, (k + (hash % order) * secret) % order⟩

def verify (pub : Point) (hash : Nat) (sig : Signature) : Bool :=
  decide (mul sig.s G = add sig.R (mul (hash % order) pub))

def describe : Point → String
  | .infinity => "O (point at infinity)"
  | .affine x y => s!"({x.val}, {y.val})"

-- Symbolic proofs for any point, without enumerating coordinate values.
theorem infinity_add (p : Point) : add .infinity p = p := by
  rfl

theorem add_infinity (p : Point) : add p .infinity = p := by
  cases p <;> rfl

end OBT
