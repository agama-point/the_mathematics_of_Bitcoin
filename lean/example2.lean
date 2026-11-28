-- Program a důkaz jeho správnosti v jednom souboru.
-- Spuštění: lean --run example2.lean
-- Pouhá kontrola důkazů: lean example2.lean
-- Není potřeba Mathlib.

-- 1. Vlastní rekurzivní datový typ, parametrizovaný typem hodnot.
-- Strom má hodnoty v listech; uzel obsahuje dva podstromy.
inductive Strom (α : Type) where
  | list : α → Strom α
  | uzel : Strom α → Strom α → Strom α
  deriving Repr

-- 2. Generická funkce funguje pro čísla, text i jiné typy hodnot.
-- Pattern matching pokrývá všechny konstruktory.
-- Rekurze postupuje do menších podstromů; Lean ověřuje ukončení.
def zrcadlo {α : Type} : Strom α → Strom α
  | .list x => .list x
  | .uzel levy pravy => .uzel (zrcadlo pravy) (zrcadlo levy)

-- 3. Dokážeme, že dvojí zrcadlení vrátí původní strom.
-- Pro libovolný typ α a VŠECHNY konečné stromy, nejen pro příklad.
theorem zrcadlo_dvakrat {α : Type} (t : Strom α) :
    zrcadlo (zrcadlo t) = t := by
  induction t with
  | list x => rfl
  | uzel levy pravy ihLevy ihPravy =>
    simp [zrcadlo, ihLevy, ihPravy]

-- 4. Výpočet nad stromem s přirozenými čísly.
def soucet : Strom Nat → Nat
  | .list x => x
  | .uzel levy pravy => soucet levy + soucet pravy

-- Zrcadlení zachová součet. Důkaz propojuje indukci nad daty
-- s komutativitou sčítání z první ukázky.
theorem zrcadlo_zachova_soucet (t : Strom Nat) :
    soucet (zrcadlo t) = soucet t := by
  induction t with
  | list x => rfl
  | uzel levy pravy ihLevy ihPravy =>
    simp [zrcadlo, soucet, ihLevy, ihPravy, Nat.add_comm]

def cisla : Strom Nat :=
  .uzel (.list 10) (.uzel (.list 20) (.list 30))

def slova : Strom String :=
  .uzel (.list "ahoj") (.list "Lean")

-- 5. Uzavřenou konkrétní rovnost ověří i samotný výpočet.
example : soucet cisla = 60 := by
  rfl

-- #eval zobrazí výsledek už při kontrole souboru / v editoru.
#eval soucet cisla

def main : IO Unit := do
  IO.println s!"Původní strom: {repr cisla}"
  IO.println s!"Zrcadlený:    {repr (zrcadlo cisla)}"
  IO.println s!"Dvojí zrcadlo: {repr (zrcadlo (zrcadlo cisla))}"
  IO.println s!"Součet před: {soucet cisla}, po: {soucet (zrcadlo cisla)}"
  IO.println s!"Stejná funkce pro text: {repr (zrcadlo slova)}"
  IO.println "Důkazy Lean ověřil před spuštěním programu."

-- Zkus v zrcadlo vynechat prohození podstromů nebo změnit hodnotu
-- listu: sleduj, které vlastnosti taková úprava zachová.
-- Důkaz může přijmout i jiný program splňující stejnou specifikaci!
