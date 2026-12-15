import obt.ash24
import obt.ecc

/-!
Run from lean/ after compiling obt/ash24.lean and obt/ecc.lean.
Try the same payment in https://www.agamapoint.com/bitcoin/one-byte-toy/obt_lab.html
-/
open OBT OBT.ASH24

private def printBlocks (offset : Nat) (s : State) : List UInt8 → IO Unit
  | u :: v :: rest => do
    let next := block offset s u v
    IO.println s!"  {offset / 2}     {u.toNat}, {v.toNat}     {hex24 (pack next)}"
    printBlocks (offset + 2) next rest
  | _ => pure ()

def main (args : List String) : IO Unit := do
  -- Command-line arguments are hashed independently for comparison with OBT Lab.
  unless args.isEmpty do
    for msg in args do IO.println (hex24 (hashText msg))
    return
  let msg := "Pay Bob 3"
  IO.println s!"ASH24 of {msg}"
  IO.println "Block   bytes (dec)   ABC (hex)"
  printBlocks 0 initial (pad msg.toUTF8.data.toList)
  let d := 3
  let q := publicKey d
  let sig := sign d (hashText msg)
  IO.println s!"Alice: d = {d}, Q = {describe q}, R = {describe sig.R}, s = {sig.s}"
  for m in [msg, "Pay Bob 2"] do
    let h := hashText m
    IO.println s!"Bob: {m} -> {hex24 h}, e = {h % order}, accepted = {verify q h sig}"
  let first := "OBT 1 / 943"
  let second := "OBT 1 / 3667"
  let same := verify q (hashText second) (sign d (hashText first))
  IO.println s!"Collision: {first} -> {hex24 (hashText first)}, {second} -> {hex24 (hashText second)}"
  IO.println s!"Sign the first, verify the second: {same}"
