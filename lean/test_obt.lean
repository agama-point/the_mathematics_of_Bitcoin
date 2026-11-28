import obt.ecc

/-!
# Run from the repository root in PowerShell

  $env:LEAN_PATH = "."
  lean -o obt/ecc.olean obt/ecc.lean
  lean --run test_obt.lean

The import requires the compiled .olean library. Mathlib is not needed.
Use lean test_obt.lean to check proofs without running main.

by decide builds a proof of a decidable proposition, checked by Lean's
kernel. A quantifier over Fin 252 covers ALL 252 values, not a sample.
These proofs use neither sorry nor native_decide.
-/

set_option maxRecDepth 8192
set_option maxHeartbeats 0

open OBT

-- 1. Field arithmetic: every nonzero element has an inverse.
theorem inverse_correct : ∀ a : Fin 251,
    a.val ≠ 0 → fmul a (finv a) = f 1 := by decide

-- 2. The documented generator is on the curve.
theorem generator_valid : onCurve G := by decide
theorem invalid_point_rejected : ¬ onCurve (point 1 1) := by decide

-- 3. Agreement with address documentation and Python examples.
theorem documented_key_123 : publicKey 123 = point 203 68 := by decide
theorem python_double : add pythonG pythonG = point 209 26 := by decide
theorem python_key_27 : mulRaw 27 pythonG = point 230 182 := by decide

-- 4. Every public point in one generator cycle is on the curve.
theorem all_public_keys_valid : ∀ k : Fin 252,
    onCurve (mulRaw k.val G) := by decide

-- 5. Exact order: 252G = O; no smaller positive multiple is O.
-- mulRaw does NOT reduce the input modulo 252, avoiding circular reasoning.
theorem generator_cycle : mulRaw 252 G = .infinity := by decide
theorem generator_order_exact : ∀ k : Fin 252,
    k.val ≠ 0 → mulRaw k.val G ≠ .infinity := by decide

-- 6. P + (-P) = O for every public point of this generator.
theorem all_public_keys_cancel : ∀ k : Fin 252,
    add (mulRaw k.val G) (neg (mulRaw k.val G)) = .infinity := by decide

-- 7. Concrete examples of point associativity and commutativity.
-- These examples do not prove the general group laws of the whole curve.
example : add (publicKey 3) (publicKey 27) =
    add (publicKey 27) (publicKey 3) := by decide
example : add (add G (publicKey 2)) (publicKey 3) =
    add G (add (publicKey 2) (publicKey 3)) := by decide

-- 8. Alice signs the hash of Agama123 from the Python example.
-- The ASH24 value is an input; its hash implementation is not proved here.
def aliceSecret : Nat := 111
def messageHash : Nat := 0x06eab2
def alicePub : Point := publicKey aliceSecret
def aliceSig : Signature := sign aliceSecret messageHash

theorem alice_signature_valid : verify alicePub messageHash aliceSig = true := by decide
theorem changed_hash_rejected :
    verify alicePub (messageHash + 1) aliceSig = false := by decide

-- A limitation of the toy scheme: e = hash % 252.
-- Congruent hashes have the SAME verification equation.
-- This proves a limitation rather than a security guarantee.
theorem congruent_hash_accepted :
    verify alicePub (messageHash + 252) aliceSig = true := by decide

-- General symbolic proof: verification depends only on the hash remainder.
theorem same_challenge_same_verification
    (pub : Point) (sig : Signature) (h1 h2 : Nat)
    (h : h1 % order = h2 % order) :
    verify pub h1 sig = verify pub h2 sig := by
  unfold verify
  rw [h]

def main : IO Unit := do
  IO.println "=== OBT: y² = x³ + 7 mod 251; generator order 252 ==="
  IO.println s!"G = {describe G}"
  for k in [0, 1, 2, 3, 27, 123, 251, 252] do
    IO.println s!"{k}G = {describe (mulRaw k G)}"
  IO.println "--- Alice / ESS251 ---"
  IO.println s!"Private key: {aliceSecret}"
  IO.println s!"Public key: {describe alicePub}"
  IO.println s!"Hash Agama123: {messageHash}; e = {messageHash % order}"
  IO.println s!"Nonce: {nonce messageHash}"
  IO.println s!"Signature: R = {describe aliceSig.R}, s = {aliceSig.s}"
  IO.println s!"sG      = {describe (mul aliceSig.s G)}"
  IO.println s!"R + ePub = {describe (add aliceSig.R (mul (messageHash % order) alicePub))}"
  IO.println s!"Original hash: {verify alicePub messageHash aliceSig}"
  IO.println s!"Hash + 1:     {verify alicePub (messageHash + 1) aliceSig}"
  IO.println s!"Hash + 252:   {verify alicePub (messageHash + 252) aliceSig} (same e!)"
  IO.println "Lean checked inverses, the complete generator cycle, and the signature examples."
  IO.println "This does not prove signature security or the general group laws of the curve."
