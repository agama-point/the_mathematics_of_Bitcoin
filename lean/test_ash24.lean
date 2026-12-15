import obt.ash24
import obt.ecc

open OBT OBT.ASH24
set_option maxRecDepth 8192

theorem three_byte_collision :
    hashBytes [0x0A,0xEC,0x4C] = hashBytes [0x0D,0x24,0x44] := by decide

theorem pay_bob_3 : hashBytes [80,97,121,32,66,111,98,32,51] = 0xA5A21D := by decide

theorem collision_state :
    absorb (block 0 initial 10 236) 76 128 = ⟨0xf1,0xcd,0x81⟩ ∧
    absorb (block 0 initial 13 36) 68 128 = ⟨0xf1,0xcd,0x81⟩ := by decide

-- Once the digest agrees, Bob cannot tell the two messages apart.
theorem collision_verifies_equally (pub : Point) (sig : Signature) :
    verify pub (hashBytes [10,236,76]) sig =
    verify pub (hashBytes [13,36,68]) sig := by
  rw [three_byte_collision]

private def check (label : String) (ok : Bool) : IO Unit := do
  unless ok do throw (IO.userError s!"Failed: {label}")

def main : IO Unit := do
  let vectors : List (String × String) := [
    ("", "EED5E2"), ("A", "7D9AB5"), ("@", "F7A019"), ("AGAMA151418", "000007"),
    ("Pay Bob 3", "A5A21D"), ("Pay Bob 2", "764B33"), ("Pay Bob 4", "37D740"),
    ("č", "7039AC"), ("OBT 1 / 943", "8A84A7"), ("OBT 1 / 3667", "8A84A7")]
  for (msg, expected) in vectors do
    check msg (hex24 (hashText msg) == expected)
  check "empty padding" (pad [] == [128,0,0,0])
  check "odd padding" (pad [65] == [65,128,0,1])
  check "length wraps at 65536" ((pad (List.replicate 65536 0)).drop 65536 == [128,0,0,0])
  check "three-byte digest" (hashBytes [10,236,76] == 0xFC0089)
  let pub := publicKey 3
  let sig := sign 3 (hashText "Pay Bob 3")
  check "original" (verify pub (hashText "Pay Bob 3") sig)
  check "changed payment" (!verify pub (hashText "Pay Bob 2") sig)
  check "collision" (verify pub (hashText "OBT 1 / 3667") (sign 3 (hashText "OBT 1 / 943")))
  IO.println "PASS: 10 UTF-8 vectors, padding, binary collision and ESS251 checks."
