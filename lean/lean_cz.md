# Lean 4 – český úvod pro programátora

Instalace:
https://lean-lang.org/install/

**Stav ověření: kód v tomto dokumentu nebyl kompilován ani spuštěn.** V prostředí nebyly dostupné příkazy `lean` a `lake`. Ukázky byly věcně zkontrolovány a rozhraní Fermatovy věty porovnáno s dokumentací Mathlib. Komentáře s výsledky označují očekávané hodnoty, nikoli zachycený výstup kompilátoru. Konkrétní verze Leanu a Mathlib mohou ovlivnit dostupnost názvů, instance a způsob zobrazení výsledků.

## 1. Co je Lean

Lean je staticky typovaný funkcionální programovací jazyk a interaktivní systém pro formální dokazování. Lze v něm psát programy, definovat matematické objekty a předkládat důkazy, které kontroluje malé logické jádro.

Rozdíl mezi testem a důkazem: test zkusí vybrané vstupy, zatímco důkaz může pokrýt všechny vstupy splňující předpoklady. Lean ale není univerzální automat na pravdu. Taktiky pomáhají důkazy sestavovat; neúspěch taktiky sám o sobě neznamená, že je tvrzení nepravdivé. Výsledek také vždy závisí na přesné formulaci a použitých axiomech.

Základní myšlenkou je Curryho–Howardova korespondence:

| Matematika | V typovém systému |
|---|---|
| Tvrzení | Typ v `Prop` |
| Důkaz tvrzení | Hodnota tohoto typu |
| Implikace `P → Q` | Funkce převádějící důkaz `P` na důkaz `Q` |
| Kontrola důkazu | Kontrola typu důkazového termu |

## 2. Historie Lean 1–4 a výhled Lean 5

| Generace | Období a význam |
|---|---|
| Raný Lean / Lean 1 | Projekt založil Leonardo de Moura v Microsoft Research v roce 2013; Lean 0.1 vyšel 16. června 2014. Označení Lean 1 patří k rané experimentální etapě. |
| Lean 2 | Generace z roku 2015, představená také v tehdejší systémové publikaci. |
| Lean 3 | První vydání řady 3.0: 20. ledna 2017. Taktiky a rozšíření lze psát přímo v Leanu; matematická komunita buduje Mathlib. |
| Lean 4 | Vývoj začal v roce 2018; rané vydání přišlo v roce 2021, stabilní 4.0.0 dne 8. září 2023. Zásadní přepracování jazyka, implementace i rozšiřitelnosti. |

Lean 3 a Lean 4 nejsou zdrojově kompatibilní. Mathlib byla do Lean 4 převedena komunitním úsilím v roce 2023. Pro nové studium používej materiály označené Lean 4.

Podle [oficiální historie](https://lean-lang.org/doc/reference/latest/Introduction/) je Lean 4 z velké části implementován sám v sobě a další zásadní přepis se neplánuje. Rané generace popisuje také [prezentace Leonarda de Moury z roku 2022](https://lean-lang.org/talks/ICERM-2022.pdf).

**Lean 5:** v ověřených oficiálních zdrojích jsem nenašel oznámený termín vydání ani konkrétní plán samostatné řady 5. Není proto podložené uvádět datum nebo slibovat vlastnosti Lean 5. Tvrzení původního chatu o konkrétním rozhovoru z roku 2026 zde nepřebírám bez ověřitelného zdroje. Další přepis se neplánuje, ale to samo o sobě nevylučuje budoucí změnu čísla verze.

K 28. 11. 2026 uvádějí [oficiální poznámky k vydáním](https://lean-lang.org/doc/reference/latest/releases) stabilní Lean 4.36.0 z 16. 11. 2026 a předběžný Lean 4.37.0-rc1 z 18. 11. 2026. Pro práci je rozhodující verze předepsaná konkrétním projektem.

## 3. Hello World

Samostatný soubor `Main.lean`:

```lean
def main : IO Unit := do
  IO.println "Hello World!"
```

Spuštění v terminálu s dostupným Leanem:

```text
lean --run Main.lean
```

Očekávaný výstup: `Hello World!`. Typ `IO Unit` říká, že jde o akci se vstupem/výstupem bez zajímavé návratové hodnoty. `Unit` má jedinou hodnotu `()`; přirovnání k `void` je pouze orientační.

Matematické Hello World:

```lean
theorem soucet_komutuje (a b : Nat) : a + b = b + a := by
  exact Nat.add_comm a b
```

Tato věta používá existující důkaz komutativity a nepotřebuje Mathlib.

## 4. Jak číst a zkoušet ukázky

Ukázky jsou krátké výukové úseky, ne jeden program určený ke slepení. Ukázku `main` zkoušej samostatně. Navazující bloky mohou používat definice z předchozího bloku dané kapitoly.

Základní programovací příklady používají běžné prostředí Lean 4. Kapitoly označené Mathlib vyžadují projekt s touto závislostí a `import Mathlib` na úplném začátku souboru. Samotný import knihovnu nenainstaluje.

```lean
-- Jednořádkový komentář
/- Víceřádkový komentář; komentáře lze vnořovat. -/
def pocet : Nat := 42
def prirustek := 17
#eval pocet + prirustek  -- 59
#check pocet            -- Nat
#print pocet
```

| Zápis | Význam |
|---|---|
| `def jmeno : Typ := hodnota` | Definice |
| `let x := ...` | Lokální neměnná hodnota |
| `:` | Typová anotace |
| `:=` | Tělo definice; také aktualizace lokálního `let mut` |
| `=` | Tvrzení o rovnosti, typu `Prop` |
| `==` | Booleovské porovnání přes `BEq` |
| `#check` | Zjištění typu |
| `#eval` | Spuštění výpočtu |
| `#print` | Zobrazení deklarace |
| `theorem` / `example` | Pojmenované / nepojmenované tvrzení s důkazem |

Odsazení je významné. Volání funkce obvykle píšeme `f x y`; závorky seskupují argumenty, například `f (x + 1) y`.

## 5. Typy a operátory

```lean
def prirozene : Nat := 42
def cele : Int := -42
def priblizne : Float := 3.14159
def pravda : Bool := true
def text : String := "Ahoj"
def znak : Char := 'A'
def bajt : UInt8 := 255
#eval (3 : Nat) - 5  -- 0: odčítání v Nat je oříznuto na nule
#eval (3 : Int) - 5  -- -2
#eval 10 / 3        -- 3: zde dělení přirozených čísel
#eval 10 % 3        -- 1
#eval 2 ^ 10        -- 1024
#eval 5 == 5        -- true
#eval 5 != 3        -- true
#eval true && false -- false
#eval true || false -- true
#eval !true         -- false
```

`Nat` obsahuje nulu a kladná celá čísla; `Int` i záporná. Nemají pevnou bitovou šířku jako `UInt8` nebo `UInt64`. `Float` je přibližná plovoucí aritmetika, nikoli matematický typ reálných čísel `ℝ` z Mathlib.

`Bool` je datový typ se dvěma hodnotami; `Prop` je oblast matematických tvrzení. Pro obecnou vlastní instanci `BEq` není automaticky zaručeno, že `==` odpovídá matematické rovnosti.

```lean
#check (2 + 2 = 4)   -- Prop
#check (2 + 2 == 4)  -- Bool
#eval decide (2 + 2 = 4) -- true
```

`decide` převádí rozhodnutelné tvrzení na `Bool`. Ne každé tvrzení má dostupnou výpočetní rozhodovací proceduru. Podmínka `if` může pracovat s rozhodnutelným tvrzením, například `a > b`, i s booleovským výrazem.

## 6. Funkce, let, podmínky a match

```lean
def secti (a b : Nat) : Nat := a + b
def ctverec (x : Nat) : Nat := x * x
#eval secti 10 20       -- 30
#eval ctverec (2 + 3)   -- 25
def vypocet (x : Nat) : Nat :=
  let a := x * 2
  let b := a + 10
  a + b
#eval vypocet 5 -- 30
def maximumDvou (a b : Nat) : Nat :=
  if a > b then a else b
def jeSude (n : Nat) : Bool := n % 2 == 0
def popisCisla (n : Nat) : String :=
  if jeSude n then "sudé" else "liché"
def den (n : Nat) : String :=
  match n with
  | 1 => "pondělí"
  | 2 => "úterý"
  | 3 => "středa"
  | _ => "jiný den"
```

Poslední výraz je výsledkem funkce. `if` i `match` vracejí hodnotu. Větve musí mít odpovídající typ a `match` musí pokrýt všechny případy. `_` označuje vzor, jehož hodnotu nepotřebujeme.

Pythonové `lambda x: x * x` a javascriptové `x => x * x` odpovídají `fun x => x * x`. Typ `Nat → Nat → Nat` je zkráceně `Nat → (Nat → Nat)`: funkci lze použít i částečně, například `secti 10`.

## 7. Rekurze a ukončení

```lean
def faktorial : Nat → Nat
  | 0 => 1
  | k + 1 => (k + 1) * faktorial k
#eval faktorial 5 -- 120
def delka {α : Type} : List α → Nat
  | [] => 0
  | _ :: xs => 1 + delka xs
```

Rekurzivní argument se strukturálně zmenšuje. Lean u běžných totálních definic kontroluje ukončení, což je zásadní pro logickou konzistenci. U složitější rekurze lze zadat `termination_by` a dokázat klesání míry pomocí `decreasing_by`. Konstrukce `partial` dovoluje některé potenciálně neukončující programové definice, ale jejich těla nelze používat jako běžné výpočetní definice v důkazech.

## 8. Kolekce, n-tice, Option a funkcionální operace

```lean
def cisla : List Nat := [1, 2, 3, 4, 5]
def pole : Array Nat := #[10, 20, 30]
def dvojice : Nat × String := (15, "bod")
#eval cisla.length         -- 5
#eval cisla.reverse        -- [5, 4, 3, 2, 1]
#eval cisla.sum            -- 15
#eval 0 :: cisla           -- přidání na začátek
#eval [1, 2] ++ [3, 4]     -- spojení seznamů
#eval pole[1]?             -- some 20
#eval pole[8]?             -- none
#eval dvojice.1            -- 15
#eval dvojice.2            -- "bod"
#eval cisla.map (fun x => x * x)            -- [1, 4, 9, 16, 25]
#eval cisla.filter (fun x => x % 2 == 0)     -- [2, 4]
#eval cisla.foldl (fun acc x => acc + x) 0   -- 15
#eval [1, 2, 3, 4, 5]
  |> List.filter (fun x => x % 2 == 0)
  |> List.map (fun x => x * x)              -- [4, 16]
def neboNula (x : Option Nat) : Nat :=
  match x with
  | some n => n
  | none => 0
```

`List` je spojový seznam, `Array` dynamické pole a `Option α` vyjadřuje přítomnou či chybějící hodnotu. Indexování začíná nulou. Zápis `pole[i]?` bezpečně vrací `Option`; `pole[i]!` při chybném indexu vyvolá paniku a vyžaduje vhodnou instanci `Inhabited`. Zápis `pole[i]` používá důkaz, že je index v mezích, který Lean často odvodí automaticky.

Pipeline `x |> f` znamená `f x`. `foldl` postupně aktualizuje akumulátor, zde součet od nuly.

## 9. IO, do, vstup a lokální mutace

Samostatný příklad s cykly:

```lean
def main : IO Unit := do
  IO.println "Hello World!"
  let mut total : Nat := 0
  for i in [1, 2, 3, 4, 5] do
    total := total + i
    IO.println s!"i = {i}, total = {total}"
  IO.println s!"Výsledek: {total}"
  let mut j : Nat := 0
  while j < 3 do
    IO.println j
    j := j + 1
```

**Oprava syntaxe z původního chatu:** interpolovaný řetězec se píše `s!"Výsledek: {total}"`, s vykřičníkem za `s`.

Vstup z terminálu, opět jako samostatný program:

```lean
def main : IO Unit := do
  let stdin ← IO.getStdin
  let stdout ← IO.getStdout
  stdout.putStr "Jak se jmenuješ? "
  stdout.flush
  let jmeno ← stdin.getLine
  stdout.putStr s!"Ahoj, {jmeno}"
```

`←` získává výsledek monadické akce; `let x := ...` pouze pojmenuje hodnotu. `getLine` může zahrnovat koncový znak nového řádku, proto zde další řádek nepřidáváme. `let mut` je řízená lokální mutace uvnitř `do`, ne všeobecná změnitelnost všech definic. `IO` akce lze ve výukovém prostředí spouštět i pomocí `#eval`, ale interaktivní terminálový vstup patří do spuštěného programu.

## 10. Struktury a vlastní datové typy

```lean
structure Bod where
  x : Int
  y : Int
  deriving Repr
def p : Bod := { x := 15, y := 13 }
def q : Bod := { p with x := 20 }
def sectiBody (a b : Bod) : Bod :=
  { x := a.x + b.x, y := a.y + b.y }
#eval p.x                        -- 15
#eval sectiBody ⟨2, 3⟩ ⟨4, 5⟩    -- souřadnice 6, 8
inductive Barva where
  | cervena
  | zelena
  | modra
  deriving Repr
def popisBarvy : Barva → String
  | .cervena => "červená"
  | .zelena => "zelená"
  | .modra => "modrá"
inductive MojeNat where
  | zero : MojeNat
  | succ : MojeNat → MojeNat
```

`structure` připomíná `struct` v C nebo datovou třídu. Aktualizace `{ p with ... }` vytváří novou hodnotu. `⟨...⟩` používá konstruktor odvozený z očekávaného typu. `deriving Repr` poskytuje reprezentaci pro zobrazování. `inductive` definuje součtové a rekurzivní typy: hodnota je vytvořena jedním z vyjmenovaných konstruktorů.

## 11. Generika, implicitní parametry a typové třídy

```lean
def identitaExplicitni (α : Type) (x : α) : α := x
def identita {α : Type} (x : α) : α := x
#eval identitaExplicitni Nat 42
#eval identita "Ahoj"
#eval identita (α := Nat) 42
structure Krabice (α : Type) where
  obsah : α
  deriving Repr
def zdvoj {α : Type} [Add α] (x : α) : α := x + x
#eval zdvoj (7 : Nat) -- 14
```

`(α : Type)` je explicitní typový parametr, `{α : Type}` se obvykle odvodí a `[Add α]` se hledá jako instance typové třídy. Typové třídy zajišťují například sčítání, porovnávání a zobrazování. V obecnějších knihovnách se setkáš s `Type u` a univerzy; zde pro jednoduchost používáme `Type`.

Lean má i závislé typy: typ může obsahovat hodnotu. Například `Fin 17` reprezentuje přirozená čísla menší než 17 včetně důkazu této meze. Samotné `Fin 17` ale pro matematickou modulární aritmetiku nenahrazuje pohodlné rozhraní `ZMod 17`.

## 12. Důkazy, logika a kvantifikátory

```lean
theorem dvaPlusDva : 2 + 2 = 4 := by
  rfl
theorem plusNula (n : Nat) : n + 0 = n := by
  rfl
theorem identitaLogiky (P : Prop) : P → P := by
  intro h
  exact h
theorem vsechnaPlusNula : ∀ n : Nat, n + 0 = n := by
  intro n
  rfl
theorem existujeSedm : ∃ n : Nat, n * n = 49 := by
  exact ⟨7, rfl⟩
theorem prohozeni (P Q : Prop) : P ∧ Q → Q ∧ P := by
  intro h
  exact ⟨h.2, h.1⟩
theorem pravaAlternativa (P Q : Prop) : Q → P ∨ Q := by
  intro hq
  exact Or.inr hq
```

`rfl` kontroluje definiční rovnost: obě strany se redukují na stejný výraz. Nedokazuje libovolnou matematickou rovnost; například pro neznámá `a b` samotné `rfl` obecně nedokáže komutativitu.

| Symbol | Význam |
|---|---|
| `∀ x, P x` | Pro všechna x |
| `∃ x, P x` | Existuje x |
| `P → Q` | Implikace |
| `P ∧ Q`, `P ∨ Q` | Konjunkce, disjunkce |
| `¬ P` | Negace, tj. `P → False` |
| `P ↔ Q` | Ekvivalence |
| `x ≠ y` | Negace rovnosti |

`theorem veta (n : Nat) : P n` obecně vyjadřuje univerzální tvrzení stejně jako `theorem veta : ∀ n : Nat, P n`. Rozdíl je v kontextu, který vidí taktiky při zahájení důkazu.

## 13. Taktiky a indukce

| Taktika | K čemu slouží |
|---|---|
| `rfl` | Definiční rovnost |
| `exact t` | Dokončení cíle důkazem přesně odpovídajícího typu |
| `intro h` | Zavedení argumentu nebo předpokladu |
| `apply t` | Použití věty; její předpoklady se stanou novými cíli |
| `rw [h]` | Přepis podle rovnosti; `rw [← h]` opačným směrem |
| `simp` | Zjednodušování známými pravidly |
| `constructor` | Rozdělení cíle podle konstruktoru, např. konjunkce |
| `cases h` | Rozbor podle konstruktorů nebo případů |
| `induction n` | Indukce s indukční hypotézou |
| `decide` | Výpočet dostupné rozhodovací procedury |
| `omega` | Rozhodování podporované lineární aritmetiky nad Nat a Int |
| `ring` | Polynomiální identity v odpovídajících algebraických strukturách |
| `norm_num` | Numerická tvrzení a normalizace konstant |

Základní taktiky jsou součástí Leanu; `ring` a `norm_num` zde používáme s Mathlib. Pro `omega` je mimo jiné dostupný import `Lean.Elab.Tactic.Omega`; v ukázkách níže jej zahrne `Mathlib`. `omega` není obecný řešič nelineárních rovnic.

```lean
theorem nulaPlus (n : Nat) : 0 + n = n := by
  induction n with
  | zero => rfl
  | succ k ih =>
    rw [Nat.add_succ, ih]
```

Základ indukce řeší nulu. V kroku máme `k` a předpoklad `ih : 0 + k = k`; pomocí něj dokážeme případ následníka.

Samostatný soubor s Mathlib:

```lean
import Mathlib
theorem linearni (a b : Int) : a + b + 10 = b + a + 10 := by
  omega
theorem ctverecSouctu (a b : Int) :
    (a + b)^2 = a^2 + 2*a*b + b^2 := by
  ring
example : (17 : Nat).Prime := by
  norm_num
```

`sorry` je zástupný nedokončený důkaz, který Lean přijme s varováním a použitím zvláštního axiomu. Není to dokončený důkaz. Závislosti věty lze prohlédnout příkazem `#print axioms jmenoVety`.

Nepravdivé tvrzení `∀ a b : Nat, a + b = a * b` vyvrací `a = b = 1`. Selhání `omega` však obecně není nalezením protipříkladu; může pouze znamenat překročení schopností této taktiky.

## 14. GF(17): výpočty a formální důkazy

GF(17) je konečné těleso se 17 prvky. Protože 17 je prvočíslo, lze jej reprezentovat jako `ZMod 17`, tedy celá čísla modulo 17. Pro složené n je `ZMod n` obecně jen okruh. Těleso GF(p^k) pro k > 1 není obecně `ZMod (p^k)`.

Samostatný soubor s Mathlib:

```lean
import Mathlib
-- Explicitní doklad prvočíselnosti pro instance tělesa.
local instance : Fact (Nat.Prime 17) := ⟨by norm_num⟩
abbrev GF17 := ZMod 17
def a17 : GF17 := 15
def b17 : GF17 := 5
-- .val zobrazuje kanonického reprezentanta jako Nat.
#eval (a17 + b17).val   -- 3
#eval (a17 * b17).val   -- 7
#eval (a17 - b17).val   -- 10
#eval (a17⁻¹).val       -- 8
#eval (a17 * a17⁻¹).val -- 1
theorem gf17_add_comm (x y : GF17) : x + y = y + x := by
  exact add_comm x y
theorem gf17_add_zero (x : GF17) : x + 0 = x := by
  exact add_zero x
theorem gf17_inverse (x : GF17) (hx : x ≠ 0) : x * x⁻¹ = 1 := by
  exact mul_inv_cancel₀ hx
-- Malá Fermatova věta: obecný parametr, použití knihovní věty.
theorem gf17_fermat (x : GF17) (hx : x ≠ 0) : x ^ 16 = 1 := by
  simpa using (ZMod.pow_card_sub_one_eq_one hx)
-- Alternativa: uzavřené tvrzení nad konečným typem.
theorem gf17_fermat_all : ∀ x : GF17, x ≠ 0 → x ^ 16 = 1 := by
  decide
```

Očekávané výsledky vycházejí například z `15 + 5 = 20 ≡ 3 (mod 17)` a `15 · 8 = 120 ≡ 1 (mod 17)`. Mathlib definuje `0⁻¹ = 0`, takže zápis inverze je celková operace. Nula přesto nemá multiplikativní inverzi: rovnost `x * x⁻¹ = 1` vyžaduje `x ≠ 0`.

### Proč původní Fermat s decide nefungoval

Původní problematická podoba byla:

```text
theorem gf17_fermat (x : GF17) : x ≠ 0 → x^16 = 1 := by
  decide
```

`x` není syntakticky nevázaná proměnná celé věty: váže ji parametr deklarace. Je ale libovolným lokálním parametrem v důkazovém kontextu. Výpočet `decide` v tomto místě nezná jeho konkrétní hodnotu, takže se nemůže prostě zredukovat na pravdu. Ani pouhé `intro hx` tuto výpočetní překážku neodstraní.

Opravy uvedené výše používají dvě odlišné cesty:

1. Pro libovolné `x` použijeme obecnou knihovní větu s předpokladem `hx`. Její [dokumentované rozhraní](https://leanprover-community.github.io/mathlib4_docs/Mathlib/FieldTheory/Finite/Basic.html#ZMod.pow_card_sub_one_eq_one) dává `x ^ (p - 1) = 1` pro nenulové `x : ZMod p`, pokud je `p` prvočíslo. `simpa` upraví `17 - 1` na 16.

2. Kvantifikátor ponecháme uvnitř uzavřeného cíle. Rozhodovací procedura pro `∀ x : GF17, ...` může projít konečný typ. Tato varianta je zamýšlená pro malý příklad; nebyla zde kompilována a u velkých těles by vyčerpání všech hodnot nebylo praktické.

Obě deklarace vyjadřují matematicky stejné tvrzení. Rozhodující je, co může konkrétní důkazový postup spočítat v aktuálním kontextu. Pro větší matematiku je vhodnější obecná věta než úplný výčet.

Modulární aritmetika je základ pro další studium eliptických křivek a kryptografie. Tento minipříklad ale ještě neimplementuje operace bodů křivky ani žádný kryptografický protokol. Původní interaktivní kalkulačka byla pouze simulací modulární aritmetiky, nikoli spuštěným Leanem; její nevyplněné ovládací prvky nejsou součástí tohoto souhrnu.

## 15. Nástroje a první projekt

| Nástroj | Účel |
|---|---|
| `lean` | Kontrola zdrojových souborů, důkazů a spouštění programů |
| `elan` | Instalace a výběr verzí nástrojů |
| `lake` | Projekty, závislosti a sestavení |
| `Mathlib` | Komunitní knihovna formalizované matematiky |
| VS Code + Lean 4 | Editor s průběžnou kontrolou |
| Infoview | Kontext, typy, cíle důkazu a chybové zprávy |

Začni v [Lean Web Editoru](https://live.lean-lang.org/). Dostupnost Mathlib závisí na zvoleném prostředí. Pro místní instalaci postupuj podle [oficiálního návodu](https://lean-lang.org/install/), zejména pokynů pro svůj operační systém.

Po instalaci nástrojů vytvoříš projekt s Mathlib podle [oficiálního manuálního návodu](https://lean-lang.org/install/manual/):

```text
lake +leanprover-community/mathlib4:lean-toolchain new MujLean math
cd MujLean
lake exe cache get
```

Otevři ve VS Code celou složku projektu. Příklady s Mathlib ulož například do `Pokusy.lean` a zkontroluj:

```text
lake env lean Pokusy.lean
```

Celý projekt sestaví `lake build`; zkontroluje však jen soubory zahrnuté do sestavovaných cílů a jejich importů. Proto je pro samostatnou pokusnou ukázku užitečný přímý příkaz výše. V projektu spustíš program jako `lake env lean --run Main.lean`.

Soubor `lean-toolchain` určuje verzi Leanu; konfigurace Lake a soubor `lake-manifest.json` zachycují závislosti. Verze Leanu a Mathlib musí být kompatibilní. Aktualizace může vyžadovat úpravy důkazů; nepřepisuj proto verze náhodně jen kvůli jedné ukázce.

## 16. Psaní matematických symbolů

V rozšíření Lean 4 pro VS Code napiš sekvenci s obráceným lomítkem a potvrď ji, obvykle mezerníkem nebo Tab.

| Sekvence | Symbol | Sekvence | Symbol |
|---|---|---|---|
| `\alpha` | α | `\beta` | β |
| `\forall` | ∀ | `\exists` | ∃ |
| `\to` | → | `\iff` | ↔ |
| `\and` | ∧ | `\or` | ∨ |
| `\not` | ¬ | `\ne` | ≠ |
| `\le` | ≤ | `\ge` | ≥ |
| `\times` | × | `\in` | ∈ |
| `\N` | ℕ | `\Z` | ℤ |
| `\R` | ℝ | `\langle`, `\rangle` | ⟨, ⟩ |

Symbol sám nezpřístupní definici: například `ℝ` vyžaduje odpovídající knihovnu. Mnohé symboly mají i ASCII alternativy, například `fun`, `forall`, `->` nebo `<=`.

## 17. Doporučené pořadí studia a odkazy

Postupuj od `def`, `#eval` a `#check` přes funkce, `List`, `Option` a rekurzi k `theorem`, `intro`, `exact`, `rw`, `simp` a indukci. Potom přidej Mathlib, algebraické struktury a `ZMod`. V Infoview vždy sleduj rozdíl mezi předpoklady v kontextu a cílem za znakem `⊢`.

- [Oficiální dokumentace Leanu](https://lean-lang.org/documentation/) – rozcestník.

- [Functional Programming in Lean](https://lean-lang.org/functional_programming_in_lean/) – praktické programování.

- [Theorem Proving in Lean 4](https://lean-lang.org/theorem_proving_in_lean4/) – typový systém a důkazy.

- [Mathematics in Lean](https://leanprover-community.github.io/mathematics_in_lean/) – matematika s Mathlib.

- [Natural Number Game a další hry](https://adam.math.hhu.de/) – interaktivní procvičování důkazů.

- [Referenční příručka](https://lean-lang.org/doc/reference/latest/) – přesný popis jazyka; větev `latest` se může měnit a zahrnovat předběžnou verzi.

- [Mathlib: dokumentace](https://leanprover-community.github.io/mathlib4_docs/) a [zdrojový repozitář](https://github.com/leanprover-community/mathlib4).

- [Lean 4: zdrojový repozitář](https://github.com/leanprover/lean4).

## 18. Přehled oprav oproti původnímu chatu

- Interpolace používá `s!"...{x}..."`, nikoli `s"..."`.

- Importy patří na začátek souboru; příklady s Mathlib vyžadují skutečnou projektovou závislost.

- Fermatova věta má správně rozlišený obecný důkaz a uzavřený konečný výpočet. Parametr `x` je v deklaraci vázán, ale v kontextu taktiky je libovolný.

- Pro tělesovou strukturu GF(17) je uvedena explicitní instance prvočíselnosti; zobrazení výsledků používá `.val`.

- Inverze nuly je definována jako nula, ale zákon o násobení inverzí platí jen pro nenulový prvek.

- Bezpečné indexování pole používá `?`; varianta `!` má jiné chování při chybném indexu.

- `Prop` a `Bool`, `Nat` a `Int`, výpočet a důkaz jsou výslovně odlišeny.

- Historie rozlišuje raná vydání Lean 4 od stabilního 4.0.0. Neověřená předpověď Lean 5 není prezentována jako fakt.

- Ukázky jsou pro Lean 4 a **nebyly zde kompilovány**.
