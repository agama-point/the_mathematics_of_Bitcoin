# Od Pythonu k Leanu 4

Začneme dvouřádkovým programem z [hello_world.lean](hello_world.lean). Pak napíšeme funkci, která spočítá cenu několika kusů zboží. Na ní si ukážeme tři různé otázky, které můžeme Leanu položit.

| Otázka | Zápis v Leanu |
|---|---|
| Co funkce přijímá a vrací? | `#check cena` |
| Kolik zaplatím za tři kusy po 20 Kč? | `#eval cena 3 20` |
| Je cena jednoho kusu vždy rovna jednotkové ceně? | `theorem cena_jednoho (p : Nat) : cena 1 p = p := …` |

Ukázky Leanu můžeš postupně kopírovat do jednoho prázdného souboru `lekce.lean`. Některé používají definice z předchozích částí. Ukázky Pythonu obdobně patří do `lekce.py`. V terminálu se soubory spouštějí takto, pokud máš nainstalovaný Python 3 a Lean 4.

```powershell
python lekce.py
lean lekce.lean
lean --run lekce.lean
```

Příkaz `lean lekce.lean` zkontroluje soubor včetně důkazů a zpracuje příkazy jako `#eval`. Volba `--run` navíc spustí `main`. Ve VS Code s rozšířením Lean 4 uvidíš výsledky příkazů v panelu **Lean Infoview**, když na příslušný řádek umístíš kurzor.

## 1. Hello World po jednotlivých slovech

**Python**

```python
def main() -> None:
    print("Hello World!")

if __name__ == "__main__":
    main()
```

**Lean**

```lean
def main : IO Unit := do
  IO.println "Hello World!"
```

Oba programy vypíšou `Hello World!` a přejdou na nový řádek. V Pythonu poslední dva řádky zajistí, že se funkce zavolá při přímém spuštění souboru. V Leanu se o spuštění akce `main` postará `lean --run`.

| Část zápisu | Co přesně dělá |
|---|---|
| `def` | Zavádí pojmenovanou definici. V Leanu tak můžeme pojmenovat i číslo nebo text. |
| `main` | Je jméno vstupního bodu programu. |
| `:` | Za dvojtečkou následuje typ definované hodnoty. |
| `IO` | Označuje akci, která při spuštění může například číst ze souboru nebo psát na obrazovku. |
| `Unit` | Typ s jedinou hodnotou `()`. Po výpisu už od akce nepotřebujeme žádná další data. V Pythonu podobnou roli plní `None`. |
| `:=` | Odděluje hlavičku definice od jejího těla. Čti „je definováno jako“. |
| `do` | Umožňuje zapsat několik kroků akce pod sebe. Rozsah bloku určuje odsazení. |
| `IO.println` | Vytvoří akci, která vypíše předanou hodnotu a konec řádku. |

V tomto příkladu máme jedinou akci, takže by stačilo i `def main : IO Unit := IO.println "Hello World!"`. Obě varianty definují stejné jméno, proto si v souboru ponech jen jednu.

## 2. Přiřazení, definice a lokální hodnoty

**Python**

```python
kusy = 3
za_kus = 20
celkem = kusy * za_kus
print(celkem)  # 60
```

**Lean**

```lean
def kusy : Nat := 3
def za_kus : Nat := 20
def celkem := kusy * za_kus

#eval celkem  -- 60
#check celkem -- celkem : Nat
```

Řádek `def kusy : Nat := 3` čteme „jméno kusy označuje přirozené číslo 3“. U `celkem` jsme typ vynechali. Lean ho odvodí z typu obou činitelů.

Python dovoluje později napsat `kusy = 4` a přiřadit jménu jinou hodnotu. Další `def kusy` ve stejném jmenném prostoru by v Leanu znamenalo chybu. Pro mezivýsledky uvnitř výrazu slouží `let`.

```lean
#eval
  let dalsi_kusy := kusy + 1
  dalsi_kusy * za_kus  -- 80

#eval kusy  -- stále 3
```

Jméno `dalsi_kusy` platí jen uvnitř prvního výrazu. Hodnotou celého výrazu je výsledek posledního řádku.

### Když potřebujeme měnit proměnnou

**Python**

```python
pocet = 3
pocet += 1
print(pocet)  # 4
```

**Lean**

```lean
def pridejKus : IO Unit := do
  let mut pocet := 3
  pocet := pocet + 1
  IO.println pocet

#eval pridejKus  -- 4
```

V bloku `do` dovoluje `let mut` lokální proměnnou aktualizovat. Samotné `def pridejKus` akci pouze pojmenuje. Tady ji spustí až `#eval`.

## 3. Typy a překvapení při odčítání

| Python | Lean | Příklad v Leanu |
|---|---|---|
| nezáporné hodnoty typu `int` | `Nat` | `0`, `42` |
| `int` | `Int` | `-7` |
| `float` | `Float` | `3.14` |
| `str` | `String` | `"Ahoj"` |
| `bool` | `Bool` | `true`, `false` |
| `list[int]` | `List Int` | `[1, -2, 3]` |
| bez přímého protějšku | `Prop` | tvrzení jako `2 + 3 = 5` |

Typ rozhoduje i o výsledku výpočtu. V Pythonu dostaneme pro `3 - 5` hodnotu `-2`. V Leanu záleží na tom, v jaké množině počítáme.

```lean
#eval (3 : Nat) - 5  -- 0
#eval (3 : Int) - 5  -- -2
```

Odčítání v `Nat` se zastaví na nule. To se může hodit pro cenu po slevě, která nesmí klesnout pod nulu. Pro zůstatek na účtu, který může být záporný, by taková volba skryla dluh.

V Pythonu anotace `x: int` pomáhá čtenáři a nástrojům pro kontrolu typů. Samotný interpret ji běžně nevynucuje. Lean typy kontroluje už při zpracování definice.

## 4. Funkce a její volání

**Python**

```python
def cena(pocet: int, jednotkova: int) -> int:
    return pocet * jednotkova

print(cena(3, 20))  # 60
```

**Lean**

```lean
def cena (pocet jednotkova : Nat) : Nat :=
  pocet * jednotkova

#check cena
#eval cena 3 20  -- 60
```

- `(pocet jednotkova : Nat)` je zkratka pro `(pocet : Nat) (jednotkova : Nat)`.
- Druhé `: Nat` udává typ výsledku.
- Tělo funkce tvoří výraz `pocet * jednotkova`. Jeho hodnota je výsledkem funkce, takže zde nepotřebujeme `return`.
- Volání `cena 3 20` odpovídá pythonovskému `cena(3, 20)`. Pro složitější argument použij závorky, například `cena (kusy + 1) za_kus`.

### Proč má typ funkce dvě šipky?

Typ funkce `cena` lze zapsat jako `Nat → Nat → Nat`. Čte se zprava jako `Nat → (Nat → Nat)`. Když dodáme jen počet kusů, dostaneme funkci, která ještě čeká na jednotkovou cenu.

**Lean**

```lean
def cenaTri := cena 3
#check cenaTri  -- cenaTri : Nat → Nat
#eval cenaTri 20  -- 60
#eval cenaTri 50  -- 150
```

**Python**

```python
from functools import partial

cena_tri = partial(cena, 3)
print(cena_tri(20))  # 60
print(cena_tri(50))  # 150
```

Tomu se říká **částečná aplikace funkce**. V obou případech jsme první argument pevně nastavili na 3.

## 5. Podmínka a mezivýsledek

Od pěti kusů poskytujeme pevnou slevu 10 Kč na celý nákup. Výsledná cena má být vždy alespoň nula. Stejně jako u funkce `cena` předpokládáme nezáporné vstupy v celých korunách.

**Python**

```python
def po_sleve(pocet: int, jednotkova: int) -> int:
    zaklad = cena(pocet, jednotkova)
    if pocet >= 5:
        return max(0, zaklad - 10)
    return zaklad

print(po_sleve(4, 20))  # 80
print(po_sleve(5, 20))  # 90
print(po_sleve(5, 1))   # 0
```

**Lean**

```lean
def poSleve (pocet jednotkova : Nat) : Nat :=
  let zaklad := cena pocet jednotkova
  if pocet >= 5 then
    zaklad - 10
  else
    zaklad

#eval poSleve 4 20  -- 80
#eval poSleve 5 20  -- 90
#eval poSleve 5 1   -- 0
```

Pro `poSleve 5 20` se nejprve spočítá `zaklad = 100`. Podmínka `5 >= 5` platí, takže Lean vybere větev `then` s hodnotou `100 - 10`. Při ceně 1 Kč za kus vyjde `5 - 10` v typu `Nat` rovno nule. Proto v Leanu stačí samotné odčítání.

## 6. Tři podobné značky s různým významem

| Zápis | Jak ho číst | Co získáme |
|---|---|---|
| `let x := 5` | Ať má lokální jméno `x` hodnotu 5 | Lokální definici |
| `x == 5` | Vyhodnoť porovnání | Hodnotu typu `Bool` |
| `x = 5` | Tvrdím, že se x rovná pěti | Tvrzení typu `Prop` |

```lean
#check (cena 3 20 == 60)  -- Bool
#eval  (cena 3 20 == 60)  -- true
#check (cena 3 20 = 60)   -- Prop
#eval decide (cena 3 20 = 60)  -- true
```

Příkaz `#check` zjišťuje typ. I nepravdivé tvrzení `2 + 2 = 5` má typ `Prop`. Samotná kontrola typu tvrzení proto jeho pravdivost nepotvrdí. Funkce `decide` převede rozhodnutelné tvrzení na výsledek typu `Bool`.

## 7. Od výpisu k ověření konkrétního výsledku

**Python**

```python
assert cena(3, 20) == 60
assert po_sleve(5, 20) == 90
assert po_sleve(5, 1) == 0
```

**Lean**

```lean
example : cena 3 20 = 60 := by
  rfl

example : poSleve 5 20 = 90 := by
  decide

example : poSleve 5 1 = 0 := by
  decide
```

Python při běžném spuštění vyhodnotí podmínku v `assert` a při neúspěchu vyvolá `AssertionError`. Lean při zpracování souboru vyžaduje důkaz každého `example`.

První důkaz si můžeme přečíst takto.

1. `example` uvádí tvrzení, které nepotřebujeme později volat jménem.
2. Za dvojtečkou je cíl důkazu `cena 3 20 = 60`.
3. `:= by` zahajuje důkaz pomocí příkazů zvaných taktiky.
4. `rfl` uspěje, pokud jsou obě strany definičně stejné. Zde se levá strana po rozvinutí funkce zjednoduší na `3 * 20` a dál na `60`.

Taktika `decide` využije rozhodovací postup pro dané tvrzení. U konkrétních čísel umí rovnost spočítat a dodat důkaz. Zkus v druhém příkladu změnit `90` na `91`. Lean označí chybu přímo u důkazu. Potom změnu vrať.

## 8. Důkaz pro všechny vstupy

Co když chceme vědět, že jeden kus stojí přesně tolik, kolik činí jednotková cena? V Pythonu můžeme projít třeba tisíc možností.

```python
for p in range(1000):
    assert cena(1, p) == p
```

Smyčka zkontrolovala ceny od 0 do 999. V Leanu můžeme stejnou vlastnost vyslovit s libovolným `p : Nat`.

```lean
theorem cena_jednoho (p : Nat) : cena 1 p = p := by
  unfold cena
  exact Nat.one_mul p
```

Sleduj, jak se mění cíl důkazu. V editoru ho uvidíš v Infoview při přesouvání kurzoru mezi řádky.

| Krok | Co zbývá dokázat |
|---|---|
| Po `by` | `cena 1 p = p` |
| Po `unfold cena` | `1 * p = p` |
| Po `exact Nat.one_mul p` | Žádný otevřený cíl |

`unfold` rozbalí naši definici. `Nat.one_mul` je již dokázaná věta o násobení jedničkou zleva. Příkaz `exact` předá Leanu důkaz, jehož typ přesně odpovídá aktuálnímu cíli.

Díky jménu můžeme větu použít znovu.

```lean
#check Nat.one_mul
#check cena_jednoho
#check cena_jednoho 250

example : cena 1 250 = 250 := by
  exact cena_jednoho 250
```

Číslo 250 jsme dosadili až při použití věty. Původní důkaz funguje pro každé přirozené číslo, protože se nikde nespoléhá na konkrétní hodnotu `p`.

### Co jsme tím skutečně ověřili?

Věta `cena_jednoho` zaručuje správnou cenu pro jeden kus. Kdybychom omylem definovali `cena` jako funkci, která vždy vrací jednotkovou cenu a ignoruje počet kusů, vlastnost pro jeden kus by pořád platila. Test `cena 3 20 = 60` by ale chybu odhalil. Při ověřování programu proto záleží i na tom, jaká tvrzení zvolíme.

## 9. Proč má důkaz podobný zápis jako funkce?

```lean
def cislo : Nat := 42

def ctverec (x : Nat) : Nat := x * x

theorem pet_na_druhou : ctverec 5 = 25 := by
  rfl
```

Ve všech třech případech Lean kontroluje, zda tělo za `:=` odpovídá požadovanému typu.

- U `cislo` očekává hodnotu typu `Nat`.
- U `ctverec` očekává pro každé vstupní `x` výsledek typu `Nat`.
- U `pet_na_druhou` očekává důkaz tvrzení `ctverec 5 = 25`.

**Tvrzení v Leanu vystupuje jako typ a důkaz jako hodnota tohoto typu.** Tomuto vztahu mezi logikou a programováním se říká Curryho–Howardova korespondence.

## 10. Cvičení s řešením

Zkus napsat funkci `dvojnasobek`, která číslo sečte samo se sebou. Spočítej výsledek pro 7, ověř ho a potom dokaž, že pro každé přirozené číslo dostaneš totéž jako při násobení dvěma zleva. Nápovědu získáš příkazem `#check Nat.two_mul`.

<details>
<summary>Zobrazit řešení v Pythonu a Leanu</summary>

**Python**

```python
def dvojnasobek(x: int) -> int:
    return x + x

print(dvojnasobek(7))
assert dvojnasobek(7) == 14
for x in range(1000):
    assert dvojnasobek(x) == 2 * x
```

**Lean**

```lean
def dvojnasobek (x : Nat) : Nat := x + x

#eval dvojnasobek 7

example : dvojnasobek 7 = 14 := by
  rfl

theorem dvojnasobek_eq (x : Nat) : dvojnasobek x = 2 * x := by
  unfold dvojnasobek
  exact (Nat.two_mul x).symm
```

Po rozvinutí definice je cílem `x + x = 2 * x`. Věta `Nat.two_mul x` poskytuje rovnost v opačném směru, tedy `2 * x = x + x`. Pomocí `.symm` její strany prohodíme.

</details>

## Tahák

| Chci… | Python | Lean |
|---|---|---|
| přidat komentář | `# text` | `-- text` |
| pojmenovat hodnotu | `x = 5` | `def x := 5` |
| uložit mezivýsledek | `y = x + 1` | `let y := x + 1` |
| zavolat funkci | `f(3, 5)` | `f 3 5` |
| zjistit typ | `type(x)` za běhu | `#check x` při kontrole souboru |
| vyzkoušet výpočet | `print(f(3))` | `#eval f 3` |
| vypsat hodnotu v programu | `print(x)` | `IO.println x` v bloku `do` |
| ověřit konkrétní výsledek | `assert f(3) == 6` | `example : f 3 = 6 := by rfl`, pokud stačí redukce |
| pojmenovat dokázané tvrzení | bez přímého protějšku | `theorem` |

Při čtení cizího kódu začni příkazem `#check`, abys zjistil typ funkce. Pak si pomocí `#eval` vyzkoušej několik vstupů. Jakmile umíš popsat očekávaný výsledek, zapiš ho jako `example` nebo obecnější `theorem`.
