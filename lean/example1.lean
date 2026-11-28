-- Asociativita a komutativita nad přirozenými čísly (Nat).
-- Spuštění: lean --run example1.lean
-- Pouhá kontrola důkazů: lean example1.lean
-- Není potřeba Mathlib.

-- Komutativita: výměna pořadí operandů nezmění výsledek.
theorem scitani_komutuje (a b : Nat) : a + b = b + a := by
  exact Nat.add_comm a b

-- Asociativita: změna uzávorkování nezmění výsledek.
theorem scitani_je_asociativni (a b c : Nat) :
    (a + b) + c = a + (b + c) := by
  exact Nat.add_assoc a b c

-- Stejné vlastnosti platí i pro násobení.
theorem nasobeni_komutuje (a b : Nat) : a * b = b * a := by
  exact Nat.mul_comm a b

theorem nasobeni_je_asociativni (a b c : Nat) :
    (a * b) * c = a * (b * c) := by
  exact Nat.mul_assoc a b c

-- Složíme dva důkazové kroky: přezávorkování a výměnu a, b.
theorem prohozeni_prvnich_dvou (a b c : Nat) :
    a + (b + c) = b + (a + c) := by
  calc
    a + (b + c) = (a + b) + c := by rw [Nat.add_assoc]
    _ = (b + a) + c := by rw [Nat.add_comm a b]
    _ = b + (a + c) := by rw [Nat.add_assoc]

-- Konkrétní výpočet je ukázka; věty výše platí pro VŠECHNA Nat.
-- Použili jsme již dokázané knihovní věty, nikoli výčet hodnot.
#check scitani_komutuje
#check scitani_je_asociativni

def main : IO Unit := do
  IO.println "Komutativita:"
  IO.println s!"  7 + 5 = {7 + 5}, 5 + 7 = {5 + 7}"
  IO.println "Asociativita:"
  IO.println s!"  (2 + 3) + 4 = {(2 + 3) + 4}"
  IO.println s!"  2 + (3 + 4) = {2 + (3 + 4)}"
  IO.println "Lean při kontrole souboru ověřil všechny důkazy."
