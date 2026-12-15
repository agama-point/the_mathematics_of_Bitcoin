# OBT v Leanu

Projekt demonstruje aritmetiku eliptické křivky a podpisovou rovnici ESS251 používanou v One Byte Toy (OBT). Spojuje spustitelný program s důkazy kontrolovanými Leanem. Stačí samotný Lean 4; Mathlib ani Python nejsou pro spuštění potřeba.

Programy, komentáře, identifikátory a výstup terminálu jsou anglicky. Tento návod je požadovaná česká verze; anglická je v [obt_lean.md](obt_lean.md).

## Spuštění na Windows

Otevři PowerShell v kořeni projektu, kde leží `test_obt.lean`, a ověř dostupnost Leanu:

```powershell
cd D:\data_codex\lean
lean --version
```

Pokud je Lean nainstalovaný přes Elan, ale terminál příkaz nenajde, přidej cestu pro aktuální okno:

```powershell
$env:Path = "$env:USERPROFILE\.elan\bin;$env:Path"
```

Zkompiluj knihovnu a poté spusť demonstraci:

```powershell
$env:LEAN_PATH = "."
lean -o obt/ecc.olean obt/ecc.lean
lean --run test_obt.lean
```

Druhý příkaz spouštěj po úspěšné kompilaci knihovny. Po změně `obt/ecc.lean` knihovnu zkompiluj znovu: import načítá vygenerovaný soubor `obt/ecc.olean`. Proměnná `LEAN_PATH` určuje cestu k místnímu modulu. Nastavení prostředí platí pro aktuální PowerShell.

Pouhá kontrola důkazů bez spuštění funkce `main`:

```powershell
lean test_obt.lean
```

Demo bylo úspěšně zkompilováno a spuštěno v Leanu 4.36.0. Tento postup nepotřebuje konfiguraci projektu Lake.

## Struktura souborů

```text
lean/
├── obt/
│   ├── ecc.lean           # Knihovna aritmetiky a model ESS251
│   └── ecc.olean          # Generovaný zkompilovaný modul; neupravovat
├── test_obt.lean          # Důkazy a spustitelná demonstrace
├── obt_lean.md            # Anglický návod
├── obt_lean_cz.md         # Český návod
└── obt_src/              # Původní Python, JavaScript a dokumentace
    ├── core/ess251.py
    ├── core/ash24.py
    └── py_obt_cip/
        └── obt_address/
            ├── ess251.js
            └── obt_address_cz.md
```

Dřívější `hello_world.lean`, `example1.lean` a `example2.lean` jsou samostatné úvodní ukázky; OBT je neimportuje.

## Matematický model

Používáme křivku:

```text
y² = x³ + 7 mod 251
G = (10, 76)
n = 252
```

Hlavní generátor odpovídá dokumentaci adres a JavaScriptu. Pythonová knihovna používá `(1, 192)`; Lean jej zpřístupňuje odděleně jako `pythonG` a ověřuje pro něj vlastní příklady. Veřejné klíče vypočtené z těchto dvou generátorů se obecně liší.

Souřadnice mají typ `Fin 251`, tedy hodnoty 0 až 250. Aritmetika souřadnic probíhá modulo **251**, zatímco výpočty skalárů pro veřejné klíče a podpisy používají modulo **252**. Ani jedno není běžná bajtová aritmetika modulo 256. Bod `Point` je buď dvojice souřadnic, nebo bod v nekonečnu `O`.

Typ `Point` zaručuje rozsah souřadnic, ale sám nezaručuje rovnici křivky. Tu vyjadřuje predikát `onCurve`. Konstruktor `point x y` souřadnice redukuje modulo 251; vstupy mimo rozsah neodmítá.

## Co obsahuje knihovna

Všechny definice jsou ve jmenném prostoru `OBT`.

| Definice | Význam |
|---|---|
| `F`, `f` | Typ souřadnic a redukce modulo 251 |
| `fadd`, `fsub`, `fmul`, `finv` | Modulární aritmetika; inverze používá exponent 249 |
| `Point`, `point`, `onCurve` | Reprezentace bodu, konstrukce a rovnice křivky |
| `neg`, `add` | Opačný bod, sčítání a zdvojení |
| `mulRaw` | Násobení metodou double-and-add bez redukce vstupního skaláru |
| `order`, `mul` | Konstanta 252 a násobení po redukci skaláru modulo 252 |
| `G`, `pythonG`, `publicKey` | Generátory a odvození veřejného klíče |
| `Signature`, `nonce`, `sign`, `verify` | Výukové podepisování a ověřování ESS251 |
| `describe` | Čitelný výpis bodu |

`finv 0` vrací nulu; důkaz inverze proto výslovně předpokládá nenulový vstup. Sčítání bodů řeší případy nulového jmenovatele samostatně. Funkce `mul` patří k tomuto pevnému modelu; není obecným násobením pro libovolné křivky a jejich řády.

## Co Lean dokazuje

| Důkaz | Přesný rozsah |
|---|---|
| `infinity_add`, `add_infinity` | `O + P = P` a `P + O = P` pro každý reprezentovatelný bod |
| `inverse_correct` | Každý nenulový prvek `Fin 251` vynásobený vypočtenou inverzí dává 1 |
| `generator_valid` | Generátor z dokumentace splňuje rovnici křivky |
| `invalid_point_rejected` | `(1, 1)` nesplňuje rovnici křivky; jde o důkaz predikátu, ne odmítnutí vstupu funkcí |
| `documented_key_123` | `123G = (203, 68)`, stejně jako v dokumentaci adres |
| `python_double`, `python_key_27` | Pro Pythonový generátor platí `2G = (209, 26)` a `27G = (230, 182)` |
| `all_public_keys_valid` | Všechny násobky `kG` pro `0 ≤ k < 252` leží na křivce |
| `generator_cycle`, `generator_order_exact` | `252G = O` a žádný menší kladný skalár nedává `O` |
| `all_public_keys_cancel` | `P + (-P) = O` pro všech 252 generovaných násobků |
| Dva anonymní důkazy `example` | Komutativita a asociativita pro konkrétní body uvedené v souboru |
| `alice_signature_valid` | Konkrétní podpis Alice úspěšně projde ověřením |
| `changed_hash_rejected` | Stejný podpis neprojde po zvýšení hashe o 1 |
| `congruent_hash_accepted` | Stejný podpis projde po zvýšení hashe o 252 |
| `same_challenge_same_verification` | Pro libovolný veřejný bod, podpis a dva hashe se stejným zbytkem modulo 252 vrací ověření stejný výsledek |

Důkaz cyklu používá `mulRaw 252 G`. Výraz `mul 252 G` by nejprve nahradil 252 nulou a skutečný cyklus generátoru by tím neověřil.

`by decide` vytvoří důkaz rozhodnutelného tvrzení, který kontroluje jádro Leanu. Kvantifikátor nad `Fin 252` pokrývá celý konečný rozsah, nikoli náhodný vzorek. Další důkazy používají symbolické zjednodušení a přepisování (`rfl`, `cases`, `rw`). Soubory nepoužívají `sorry` ani `native_decide`.

Soubor s důkazy zvyšuje limit rekurze a vypíná limit heartbeatů kvůli konečným výpočtům. Mění tím limity výpočetních prostředků, nikoli dokazovaná tvrzení.

## Ukázka podpisu

Hash zprávy `Agama123` přebíráme z původní ukázky ASH24:

```text
private key d = 111
hash h = 0x06eab2 = 453298
public key Q = dG = (114, 20)
challenge e = h mod 252 = 202
nonce k = (h XOR 0x55) mod 252 = 3
R = kG = (41, 144)
s = (k + ed) mod 252 = 249
```

Pokud výpočet nonce dá nulu, funkce ji nahradí jedničkou. Ověření porovnává `sG` s `R + eQ`; v tomto příkladu obě strany dávají `(41, 107)`. Program vypíše mezivýsledky, vybrané násobky `G` a:

```text
Original hash: true
Hash + 1:     false
Hash + 252:   true (same e!)
```

Poslední řádek ukazuje skutečné omezení: ověření závisí na hashi pouze prostřednictvím jeho zbytku modulo 252. Není to důkaz kolize ASH24: měníme číselný vstup hashe, nehledáme dvě zprávy se stejným výstupem ASH24.

## Rozsah a shoda se zdroji

Aritmetické příklady, hash Alice, veřejný klíč, podpis a tři výsledky ověření byly porovnány s dodaným Pythonem, s hlavním OBT generátorem nastaveným na `(10, 76)`. Jde o regresní porovnání dvou implementací, nikoli formální důkaz ekvivalence programů v Pythonu a Leanu.

Podpis v Leanu ukládá `R` a `s`. Nepoužívané pole `r` z původního formátu vynecháváme. Ověření odpovídá JavaScriptovému porovnání včetně zacházení s nekonečnem; Pythonový ověřovač navíc odmítá výsledek v nekonečnu. Demonstrovaný podpis má konečné ověřovací body, takže se obě varianty v uvedených příkladech shodují.

Současné důkazy nepokrývají obecné grupové zákony křivky, uzavřenost sčítání pro každou dvojici platných bodů ani správnost podepisování pro každý klíč a hash. Nedokazují ani přesný počet 252 bodů celé křivky: tvrzení o cyklu generátoru se týkají implementovaného výpočtu násobků. Nejde o formální záruku kryptografické bezpečnosti.

[ASH24](obt/ash24.lean) má samostatnou implementaci. [Ukázka platby](example_ash24.lean) předává vypočtený otisk do tohoto modelu ECC. Mimo model zůstávají adresy Toy32, mnemonic, transakce, těžba, konsensus a síťová komunikace. Ukázka učí rozlišovat spustitelné příklady, úplné důkazy nad konečným rozsahem, obecné symbolické důkazy a vlastnosti, které zatím dokázané nejsou.
