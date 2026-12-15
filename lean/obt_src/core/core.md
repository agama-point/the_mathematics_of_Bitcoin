# Core Library Overview

Slozka `core` obsahuje dve male vzdelavaci kryptograficke knihovny:

- `ash24.py` implementuje jednoduchou 24bitovou hashovaci funkci ASH24.
- `ess251.py` implementuje hrackovou eliptickou krivku nad konecnym telesem `F_251` a jednoduchy podpisovy scheme ESS251.

Kod je vhodny hlavne pro vyuku, demonstrace bitovych operaci, vizualizace a testovani zakladnich principu. Neni urceny pro produkcni kryptografii.

## `ash24.py`

`ASH24` znamena "Agama Simple Hash 24 bit". Funkce pracuje s libovolne dlouhym vstupem typu `bytes` a vraci 24bitove cele cislo.

### Verejne funkce

- `bytes_to_bin24(b: bytes) -> str`
  - Prevede bajty na binarni retezec a doplni ho zleva nulami alespon na 24 bitu.

- `rol8(x, r)`
  - Provede 8bitovou rotaci doleva o `r` bitu.
  - Vysledek je maskovan pomoci `& 0xFF`, aby zustal v rozsahu jednoho bajtu.

- `ASH24(data: bytes, debug=False)`
  - Hlavni hashovaci funkce.
  - Vstup doplni paddingem, zpracuje jej po 16bitovych blocich a vrati 24bitovy hash.

- `print_bit_hash(num)`
  - Pomocna debug/vyukova funkce pro tisk vstupniho cisla, jeho bitove reprezentace a hashe.

### Princip ASH24

ASH24 je mini Merkle-Damgard styl konstrukce s vnitrnim stavem o trech 8bitovych registrech:

- `A`
- `B`
- `C`

Pocatecni hodnoty jsou prevzate z 8bitove zkracene inicializacni tabulky `IV8`, inspirovane frakcnimi castmi odmocnin prvnich prvocisel, podobne jako u SHA-256.

Vstup se upravuje takto:

1. ulozi se puvodni delka vstupu,
2. prida se bajt `0x80`,
3. vstup se zarovna pro zpracovani po 2 bajtech,
4. na konec se prida puvodni delka jako 16bitove big-endian cislo.

Zpracovani probiha po blocich o velikosti 2 bajty. Kazdy blok se nejprve primicha do registru:

- `A ^= m0`
- `B ^= m1`
- `C ^= (m0 + m1) & 0xFF`

Potom nasleduje 16 mixovacich kol. Kola kombinuji:

- XOR s hodnotami z `IV8`,
- 8bitove rotace,
- modularni scitani v rozsahu bajtu,
- difuzni XOR kroky,
- permutaci registru `A, B, C = B, C, A`.

Finalni hash se slozi jako:

```python
(A << 16) | (B << 8) | C
```

Tedy vysledek ma tvar `0xAABBCC`.

### Charakter ASH24

ASH24 je mala demonstracni hashovaci funkce. Je uzitecna pro:

- ukazku paddingu a blokoveho zpracovani,
- vizualizaci difuze mezi bity,
- hrani si s kolizemi v malem 24bitovem prostoru,
- napojeni na jednoduche podpisove demo v `ess251.py`.

Kvuli male delce vystupu ma funkce z principu maly prostor hashu. Kolize jsou ocekavatelne a relativne snadno hledatelne. Funkce se proto nema pouzivat pro bezpecnostni ucely.

## `ess251.py`

`ESS251` znamena "Elliptic Signature Scheme for p=251". Modul implementuje malou eliptickou krivku nad konecnym telesem modulo 251.

Krivka je:

```text
y^2 = x^3 + 7 mod 251
```

Parametry v modulu:

- `P_MOD = 251`
- `A_PARAM = 0`
- `B_PARAM = 7`
- `G_POINT = (1, 192)`
- `ORDER_N = 252`

Jde o hrackovou krivku pro vyuku. Velikost telesa i radu je velmi mala.

### Verejne funkce

- `inv_mod(x, mod)`
  - Vraci modularni inverzi `x` modulo `mod`.
  - Pouziva `pow(x, -1, mod)`.
  - Pokud inverze neexistuje, vraci `None`.

- `point_adding(P1, P2, p=P_MOD, a=A_PARAM)`
  - Secte dva body na elipticke krivce.
  - `None` reprezentuje bod v nekonecnu.
  - Pri stejnem `x` a ruznem `y` vraci bod v nekonecnu.
  - Pri scitani bodu se sebou vola `point_doubling`.

- `point_doubling(P, a=A_PARAM, p=P_MOD)`
  - Zdvoji bod na krivce.
  - Pokud je `P` bod v nekonecnu nebo `y == 0`, vraci `None`.

- `scalar_mult(k, P, a=A_PARAM, p=P_MOD, n=ORDER_N)`
  - Spocita `k * P` metodou double-and-add.
  - Skalar nejprve redukuje modulo `n`.

- `sign(private_key, msg_hash, debug=False)`
  - Vytvori demonstracni podpis nad ciselny hashem zpravy.
  - Pouziva deterministicky nonce:

```python
k_nonce = (msg_hash ^ 0x55) % ORDER_N
```

  - Vraci trojici `(r, s, R_point)`.

- `verify(public_key_point, msg_hash, signature, debug=False)`
  - Overi podpis podle vztahu:

```text
s * G == R + e * public_key
```

  - Kde `e = msg_hash % ORDER_N`.

### Podpisove schema

Podpis v `ess251.py` je zjednoduseny Schnorr-like mechanismus:

1. privatni klic je cislo `private_key`,
2. verejny klic je `private_key * G_POINT`,
3. ze zpravy se vezme ciselny hash,
4. z hashe se deterministicky odvozuje nonce,
5. spocita se bod `R = k * G`,
6. podpis obsahuje `r`, `s` a primo i `R_point`,
7. overeni porovna levou a pravou stranu rovnice `sG = R + ePub`.

V produkcnich schematech by se `R` typicky rekonstruovalo nebo overovalo podle presne specifikovaneho formatu podpisu. Tady je ulozeno primo v podpisu kvuli jednoduchosti a citelnosti.

### Charakter ESS251

ESS251 je vhodne pro:

- vysvetleni aritmetiky bodu na elipticke krivce,
- ukazku bodu v nekonecnu jako identity grupy,
- demonstraci nasobeni bodu skalarem,
- spojeni hashe ASH24 a podpisoveho overeni,
- male vizualizace nad konecnym polem `F_251`.

Neni vhodne pro realne kryptograficke pouziti:

- `p = 251` je extremne male,
- rad `ORDER_N = 252` je maly a neni prvociselny,
- nonce je deterministicky a jednoduse odvozeny z hashe,
- podpis obsahuje primo `R_point`,
- chybi validace, ze verejny klic a body lezi na krivce,
- chybi ochrany proti side-channel utokum.

## Vztah mezi ASH24 a ESS251

Typicky tok v demo skriptech je:

1. zprava se zahashuje pres `ASH24`,
2. hash se preda do `sign`,
3. verejny klic se ziska pres `scalar_mult(private_key, G_POINT)`,
4. podpis se overi pres `verify`.

Priklad konceptualniho pouziti:

```python
from core.ash24 import ASH24
from core.ess251 import G_POINT, scalar_mult, sign, verify

message_hash = ASH24(b"Agama123")
private_key = 111
public_key = scalar_mult(private_key, G_POINT)
signature = sign(private_key, message_hash)
assert verify(public_key, message_hash, signature)
```

## Pouziti v Bit-Block-Rithm

Podle projektoveho kontextu se tato core logika pouziva take v repozitari:

https://github.com/agama-point/Bit-Block-Rithm

V takovem kontextu dava `core` smysl jako mala, samostatna vrstva pro bitove a blokove experimenty:

- `ASH24` poskytuje jednoduchy 24bitovy blokove zpracovany hash,
- `ESS251` poskytuje maly podpisovy/krivkovy model nad 8bitove pratelskym polem `F_251`,
- obe casti se dobre hodi pro vizualizace, testovani kolizi, demonstrace bitove difuze a vyukove kryptograficke scenare.

## Poznamky k dalsimu vyvoji

Pokud ma byt `core` cistsi knihovna, stalo by za to:

- doplnit `core/__init__.py`,
- oddelit debug/tiskove funkce od ciste logiky,
- sjednotit nazvy a komentare, protoze cast komentaru stale mluvi o 16bitove hash funkci ASH16,
- pridat validaci bodu na krivce,
- pridat testy pro hrany pripady `None`, `y == 0`, spatny podpis a neplatny verejny klic,
- jasne oznacit v dokumentaci, ze jde o edukacni kryptografii, ne bezpecnou implementaci.
