/-!
ASH24 for One Byte Toy. Byte arithmetic wraps modulo 256.
The byte API follows the browser implementation. Strings use OBT Lab UTF-8.
Educational only. See ../one-byte-toy/ash24_202612_cz.md from the lean folder.
-/
namespace OBT.ASH24

structure State where
  a : UInt8
  b : UInt8
  c : UInt8
  deriving Repr, DecidableEq

def initial : State := ⟨0x6a, 0xbb, 0x3c⟩

def constant (i : Nat) : UInt8 :=
  match i % 8 with
  | 0 => 0x6a | 1 => 0xbb | 2 => 0x3c | 3 => 0xa5
  | 4 => 0x51 | 5 => 0x9b | 6 => 0x05 | _ => 0x1f

def rol (x n : UInt8) : UInt8 := (x <<< n) ||| (x >>> (8 - n))

def absorb (s : State) (u v : UInt8) : State :=
  ⟨s.a ^^^ u, s.b ^^^ v, s.c ^^^ (u + v)⟩

def round (s : State) (key : UInt8) : State :=
  let a := s.a ^^^ key
  let b := s.b ^^^ rol s.c 2
  let c := s.c ^^^ rol a 3
  let a := (a + c) ^^^ b
  ⟨b ^^^ c, c ^^^ a, a⟩

-- The offset counts bytes, so it increases by two after each block.
def rounds (offset : Nat) : Nat → State → State
  | 0, s => s
  | i+1, s => round (rounds offset i s) (constant (offset+i))

def block (offset : Nat) (s : State) (u v : UInt8) : State :=
  rounds offset 16 (absorb s u v)

def pad (xs : List UInt8) : List UInt8 :=
  let n := xs.length
  xs ++ (if n % 2 == 0 then [0x80, 0] else [0x80]) ++
    [UInt8.ofNat (n / 256), UInt8.ofNat n]

-- The padded input always has even length.
private def runBlocks (offset : Nat) (s : State) : List UInt8 → State
  | u :: v :: rest => runBlocks (offset+2) (block offset s u v) rest
  | _ => s

def pack (s : State) : Nat := s.a.toNat * 65536 + s.b.toNat * 256 + s.c.toNat

def hashBytes (xs : List UInt8) : Nat := pack (runBlocks 0 initial (pad xs))
def hashText (msg : String) : Nat := hashBytes msg.toUTF8.data.toList

def hex24 (h : Nat) : String :=
  let digits := Nat.toDigits 16 (h % 16777216)
  (String.ofList (List.replicate (6 - digits.length) '0' ++ digits)).toUpper

/-- Recover the input registers of one round for a known round constant. -/
def undoRound (s : State) (key : UInt8) : State :=
  let c := s.b ^^^ s.c
  let b := s.a ^^^ c
  let a := (s.c ^^^ b) - c
  let oldC := c ^^^ rol a 3
  ⟨a ^^^ key, b ^^^ rol oldC 2, oldC⟩

private theorem cancel (x y : UInt8) : (x ^^^ y) ^^^ y = x := by
  rw [UInt8.xor_assoc, UInt8.xor_self, UInt8.xor_zero]

theorem undo_round (s : State) (key : UInt8) : undoRound (round s key) key = s := by
  simp only [undoRound, round, cancel, UInt8.add_sub_cancel]

theorem rounds_injective (offset n : Nat) (x y : State)
    (h : rounds offset n x = rounds offset n y) : x = y := by
  induction n with
  | zero => exact h
  | succ i ih =>
    apply ih
    have e := congrArg (fun s => undoRound s (constant (offset+i))) h
    simpa only [rounds, undo_round] using e

theorem block_injective (offset : Nat) (x y : State) (u v : UInt8)
    (h : block offset x u v = block offset y u v) : x = y := by
  have e := rounds_injective offset 16 (absorb x u v) (absorb y u v) h
  cases x
  cases y
  simpa only [absorb, State.mk.injEq, UInt8.xor_left_inj] using e

theorem pack_injective (x y : State) (h : pack x = pack y) : x = y := by
  obtain ⟨a,b,c⟩ := x
  obtain ⟨d,e,f⟩ := y
  have ha := a.toNat_lt
  have hb := b.toNat_lt
  have hc := c.toNat_lt
  have hd := d.toNat_lt
  have he := e.toNat_lt
  have hf := f.toNat_lt
  simp only [State.mk.injEq, ← UInt8.toNat_inj]
  unfold pack at h
  simp only at h
  omega

set_option maxRecDepth 8192 in
/-- Two messages of exactly two bytes cannot collide. Their final two
    padding blocks are identical, so we can cancel them in reverse order. -/
theorem two_bytes_injective (a b c d : UInt8)
    (h : hashBytes [a,b] = hashBytes [c,d]) : a = c ∧ b = d := by
  let x := block 0 initial a b
  let y := block 0 initial c d
  have padTwo (u v : UInt8) : pad [u,v] = [u,v,128,0,0,2] := by simp [pad]
  simp only [hashBytes, padTwo, runBlocks, Nat.reduceAdd] at h
  have h₁ := block_injective 4 _ _ 0 2 (pack_injective _ _ h)
  have h₂ := block_injective 2 x y 128 0 h₁
  have h₃ := rounds_injective 0 16 (absorb initial a b) (absorb initial c d) h₂
  exact ⟨(UInt8.xor_right_inj initial.a).mp (congrArg State.a h₃),
         (UInt8.xor_right_inj initial.b).mp (congrArg State.b h₃)⟩

end OBT.ASH24
