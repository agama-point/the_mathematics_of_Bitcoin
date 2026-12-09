# F17 QC: od interference k privátnímu skaláru

Podrobný návod a matematický doprovod k [interaktivnímu demu f17qc_algo.html](https://www.agamapoint.com/bitcoin/blog/f17qc_algo.html).

Demo běží lokálně v prohlížeči pomocí p5.js. Ve třech výrazně oddělených krocích na jedné stránce ukazuje, jak lze veřejný bod na malé eliptické křivce propojit se skrytou modulární strukturou, Fourierovým spektrem a obnovou privátního skaláru. Vlny a šipky představují dvě zobrazení téhož součtu komplexních čísel.

**Jde o klasický výpočet idealizovaného kvantového modelu.** Program postupně vyčíslí malou mřížku a všechny potřebné fáze. Nespouští kvantový procesor, nesimuluje konkrétní kvantový obvod a nedemonstruje kvantové zrychlení. Jeho účelem je zpřístupnit matematický mechanismus.

Dokument odpovídá aktuálnímu nastavení dema. Výklad je česky; názvy tlačítek zachovávají anglické znění rozhraní.

## 1. Rychlý začátek

1. Otevři [f17qc_algo.html](https://www.agamapoint.com/bitcoin/blog/f17qc_algo.html). Odkaz otevře demo na webu. Úplnou místní kopii lze otevřít i přímo z disku; matematická knihovna, p5.js, KaTeX i fonty jsou její součástí.
2. Stránka začne na prvním kroku s veřejným bodem **Q = (10,15)** a frekvencemi **u = 5, v = 17**. Vlny se pohybují, pokud systém nepožaduje omezení animací.
3. Vlevo uvidíš několik překrytých příspěvků a výrazný oranžový součet. Vpravo se všechny modré šipky překryjí ve směru doprava a zelená průměrná amplituda dosáhne jednotkové kružnice.
4. Stiskni **Show cancellation**. Frekvence v se změní na 0. Oranžový součet se zploští a zelená šipka skončí ve středu.
5. Stiskni **Find a surviving frequency**. Pro u = 5 se obnoví v = 17 a konstruktivní interference.
6. Na druhém kroku porovnej zelenou skrytou čáru s jasnými body Fourierova spektra.
7. Na třetím kroku stiskni **Keep surviving pair for chosen u** a potom **Check remaining dG against Q**. Výsledkem bude **d = 7** a ověření **7G = (10,15)**.

Tlačítko **Load guided example · Q=(10,15), u=5, v=17** kdykoliv obnoví veřejný bod, frekvence, výchozí hodnoty a počátek animace a smaže uložené vzorky. Odvozený výklad se aktualizuje automaticky. Obnova ukázky respektuje systémové nastavení omezeného pohybu.

Všechny kroky jsou pod sebou; poznáš je podle velkého čísla, barevného záhlaví a silné oddělovací čáry. Na širším monitoru zůstává lišta frekvencí při posouvání dostupná nahoře. Změny nastavení se promítají do všech grafů i výkladů najednou.

## 2. Co znamenají jednotlivé symboly

| Symbol | Význam | Hodnota ve výchozí ukázce |
| --- | --- | --- |
| $p$ | Modul souřadnic křivky | 17 |
| $E$ | Eliptická křivka | $y^2=x^3+7$ nad $\mathbb F_{17}$ |
| $G$ | Veřejný generátor | $(15,13)$ |
| $\mathcal O$ | Neutrální bod, bod v nekonečnu | Není to souřadnicový bod $(0,0)$ |
| $n$ | Řád generátoru, nejmenší kladné n s $nG=\mathcal O$ | 18 |
| $Q$ | Veřejný bod | $(10,15)$ |
| $d$ | Hledaný privátní skalár v $Q=dG$ | Výsledkem obnovy je 7 |
| $a,b$ | Vstupy veřejné funkce $aG+bQ$ | Zbytky 0–17 |
| $u,v$ | Fourierovy frekvence | 5 a 17 |
| $H$ | Nulová třída veřejné funkce | 18 dvojic s $aG+bQ=\mathcal O$ |
| $\theta_t$ | Fáze příspěvku příslušné dvojice | Ve výchozí ukázce 0 modulo $2\pi$ |
| $S(u,v)$ | Nenormalizovaný součet 18 komplexních příspěvků | 18 |

### F17 není totéž co Z18

Souřadnice bodů počítáme **modulo 17**. Například souřadnice −2 je stejný zbytek jako 15.

Počet přičtení generátoru se opakuje po 18 krocích, proto skaláry a Fourierovy frekvence počítáme **modulo 18**:

$$
18G=\mathcal O,\qquad (d+18)G=dG.
$$

Proto má demo **18 vln**, přestože pracuje s křivkou nad F17. Nejde o přejmenování F17 na F18. Zbytky modulo 18 navíc netvoří těleso: některé nenulové hodnoty nemají násobkovou inverzi.

Ani čtyřbitové omezení klíčů na 1–16 by nezměnilo skutečný řád generátoru. Pro Fourierův výpočet zde používáme celou skalární grupu $\mathbb Z_{18}$.

## 3. Ovládání a vazby mezi kroky

| Ovládací prvek | Co mění nebo provádí |
| --- | --- |
| **Qx, Qy → Use public key** | Ověří veřejný bod a přestaví mřížku, nulovou třídu a spektrum. Vymaže uložené vzorky. Frekvence ponechá. |
| **Frequency u** | Volí sloupec Fourierova spektra. |
| **Probe v** | Volí řádek spektra; mění fáze a výsledek interference. |
| **Find a surviving frequency** | Pro právě zvolené u najde v s nenulovým Fourierovým součtem. |
| **Show cancellation** | Zvolí v o jeden vyšší než přežívající v, modulo 18. |
| **Pause waves / Animate waves** | Zastaví či obnoví pohyb sinusovek. Nemění fáze mezi příspěvky ani pravděpodobnosti. |
| Odkazy **01 / 02 / 03** | Posunou stránku k příslušnému kroku. Všechny tři kroky jsou stále zobrazené a sdílejí nastavení i vzorky. |
| Kliknutí do spektra | Nastaví odpovídající dvojici u,v, včetně dvojice s nulovou pravděpodobností. |
| **Simulate a measurement** | Vylosuje rovnoměrné u, vybere jeho přežívající v a vzorek uloží. |
| **Keep surviving pair for chosen u** | Uloží platný vzorek pro aktuální u. Je-li právě vybrané v tmavé, nahradí ho přežívajícím v. |
| **Clear samples** | Smaže omezení a obnoví seznam 18 skalárních kandidátů. |
| **Check remaining dG against Q** | Klasicky zkontroluje zbývající kandidáty podle veřejného bodu. Vyžaduje alespoň jeden uložený vzorek. |

Ruční nastavení frekvencí znamená **prozkoumání možného výsledku**, nikoliv volbu výsledku skutečného kvantového měření. Tlačítko pro hledání špičky navíc prochází klasicky vypočtené spektrum; není to samostatný efektivní kvantový algoritmus.

Ve spodních matematických vysvětleních jsou **oranžová čísla závislá na aktuálním nastavení**. Zeleně zůstávají pevné konstanty, například modul 18 nebo hranice součtu. Oranžová barva křivky a rámečku spektra má jinou roli: označuje výsledný součet, respektive právě zkoumanou buňku.

## 4. První krok: stejné amplitudy dvěma způsoby

### 4.1 Levé okno: sinusovky a jejich součet

Každé dvojici $(a_t,b_t)$ z H přiřadíme fázi

$$
\theta_t=\frac{2\pi(ua_t+vb_t)}{18}.
$$

Pro vizualizaci kreslíme

$$
w_t(x)=\sin(x+\theta_t),\qquad
W(x)=\sum_{t=0}^{17}w_t(x).
$$

Všechny vlny mají stejnou nosnou frekvenci a jednotkovou amplitudu. Liší se pouze fázovým posunem. **Nejde o součet různých harmonických frekvencí klasické Fourierovy řady.** Fourierovská frekvence u,v se zde projevuje změnou relativních fází příspěvků.

- Tenké křivky jsou jednotlivé příspěvky.
- Oranžová křivka je jejich součet W.
- Spodní zelená křivka je normalizovaný součet W/18.

Když jsou fáze shodné, příspěvky se překrývají a součet je 18krát větší než jedna matematická vlna. Pokud fáze vyplní pravidelně kružnici, součet je nula pro každý x.

Zobrazení používá záměrně různá svislá měřítka:

| Křivka | Matematická amplituda při zesílení | Měřítko | Výška od střední čáry |
| --- | --- | --- | --- |
| Jedna tenká vlna | 1 | 18 px na jednotku | 18 px |
| Oranžový součet | 18 | 6 px na jednotku | 108 px |
| Spodní zelený součet W/18 | 1 | 65 px na jednotku | 65 px |

Oranžová je tedy v obrázku šestkrát vyšší než jedna zvětšená tenká vlna, i když její matematická amplituda je osmnáctkrát větší. Rozdílné měřítko je grafická pomůcka a nemění výpočet pravděpodobnosti.

Vodorovná osa představuje společnou ilustrační fázi x. Není to souřadnice bodu, kandidát d ani čas průběhu kvantového algoritmu. Animace pouze posouvá společný argument všech sinusovek. Relativní fáze a výsledek interference zůstávají stejné.

### 4.2 Pravé okno: komplexní amplitudy

Stejný příspěvek lze zapsat jako komplexní číslo jednotkové délky:

$$
z_t=e^{i\theta_t}=\cos\theta_t+i\sin\theta_t.
$$

Každá modrá šipka ukazuje jeden takový příspěvek. Oranžová vlna a kružnice tedy nezobrazují dvě nezávislé metody, ale stejný součet:

$$
S=\sum_{t=0}^{17}e^{i\theta_t}.
$$

Přesná vazba sinusovek na komplexní součet je

$$
W(x)=\operatorname{Im}\left(e^{ix}S\right).
$$

Sinusový graf je imaginární projekcí společně otočeného součtu. Použití kosinu by odpovídalo reálné projekci; pro amplitudu a pravděpodobnost by výsledek byl stejný.

Zelená šipka kreslí **průměr S/18**, ne součet S. Její délka je mezi nulou a jedničkou. Při zesílení má délku 1 a při úplném vyrušení končí ve středu. Na výchozí nulové třídě se překrývající modré šipky i zelená šipka orientují doprava.

## 5. Druhý krok: veřejná funkce a skrytá čára

Útočník zná G a Q. Bez znalosti d dokáže vyhodnotit

$$
f(a,b)=aG+bQ.
$$

Protože platí Q=dG, můžeme pro odvození psát

$$
f(a,b)=(a+bd)G.
$$

Tento druhý zápis vysvětluje strukturu; není návodem vkládat tajné d do programu. Model vyhodnocuje první zápis z veřejných bodů.

Levá mřížka má 18 × 18 = 324 buněk. Vodorovná osa je a, svislá b. Stejné barvy označují stejné výsledné body. Zelené buňky splňují

$$
aG+bQ=\mathcal O,\qquad a+bd\equiv0\pmod{18}.
$$

Tyto dvojice tvoří nulovou třídu, přesněji skrytou podgrupu

$$
H=\{(-dt,t):t\in\mathbb Z_{18}\}.
$$

Pro každé b existuje právě jedno a. Na rozbalené mřížce může čára vypadat přerušovaně, protože přechod přes okraj znamená návrat modulo 18.

Jiné výstupní body veřejné funkce dávají posunuté třídy. Výběr nulové třídy je vhodný pro výklad. Skutečný postup nemusí čekat právě na výsledek O: všechny třídy poskytují stejné frekvenční pravděpodobnosti, liší se celkovou fází.

## 6. Proč Fourier odhalí použitelnou rovnici

Pro frekvenční dvojici u,v spočítáme

$$
S(u,v)=\sum_{(a,b)\in H}e^{2\pi i(ua+vb)/18}.
$$

Dosadíme a=−dt, b=t. Zbytky můžeme použít bez změny exponenciály, protože celé násobky 18 přidávají celé otáčky:

$$
S(u,v)=\sum_{t=0}^{17}e^{2\pi i t(v-ud)/18}.
$$

Označíme

$$
z=e^{2\pi i(v-ud)/18}.
$$

Pak jde o geometrický součet

$$
S=1+z+z^2+\cdots+z^{17}.
$$

Pokud ud≡v modulo 18, je z=1 a všech 18 členů je rovno 1. Pokud ne, platí z≠1, ale z¹⁸=1, a proto

$$
S=\frac{1-z^{18}}{1-z}=0.
$$

Výsledek tedy je

$$
S(u,v)=
\begin{cases}
18,&ud\equiv v\pmod{18},\\
0,&\text{jinak}.
\end{cases}
$$

Ve spektru přežijí právě dvojice splňující

$$
\boxed{ud\equiv v\pmod{18}}.
$$

Místo prostorové čáry a+bd=0 dostáváme čáru ve frekvenčním prostoru. Souřadnice jejího bodu dávají klasicky řešitelnou kongruenci pro d.

### 6.1 Normalizace: proč 1 neznamená jistotu konkrétního páru

Po výběru jedné třídy má idealizovaný stav tvar

$$
|\psi_H\rangle=\frac1{\sqrt{18}}\sum_{(a,b)\in H}|a,b\rangle.
$$

Každá z obou Fourierových transformací přispěje faktorem 1/√18. Amplituda frekvenční dvojice je proto

$$
A(u,v)=\frac{S(u,v)}{18\sqrt{18}}.
$$

Z Bornova pravidla plyne společná pravděpodobnost

$$
P(u,v)=|A(u,v)|^2=\frac{|S(u,v)|^2}{18^3}.
$$

Je právě 18 přežívajících dvojic. Každá má pravděpodobnost 1/18 a všechny dohromady pravděpodobnost 1. Frekvence u je rovnoměrná.

Pravé okno prvního kroku ale ukazuje délku S/18 a její druhou mocninu:

$$
P(v\mid u)=\left|\frac{S(u,v)}{18}\right|^2.
$$

To je **podmíněná pravděpodobnost po zafixování u**. Pro každé u přežije právě jedno v, které má podmíněnou pravděpodobnost 1. Celý pár tím nemá pravděpodobnost 1.

Barvy mřížky spektra a její geometrická poloha ukazují, které buňky přežívají. Interní pole modelu ukládá podmíněné hodnoty 0 nebo 1; společnou pravděpodobnost získáme dělením 18. Jasná buňka tedy znamená společnou pravděpodobnost 1/18, nikoliv 1.

Přesné nulové a jednotkové podmíněné pravděpodobnosti výše předpokládají ideální transformaci nad Z18. Při použití registrů o velikosti 2ᵐ a vhodné aproximační konstrukce se pravděpodobnost může rozložit kolem souvisejících frekvencí; přesné rozdělení závisí na přípravě stavu a transformaci. Samotná prvočíselnost řádu podgrupy neurčuje ostrost píků, ale především usnadňuje modulární zpracování vzorku.

## 7. Kompletní výchozí ukázka

### 7.1 Veřejné parametry a kontrola bodů

$$
p=17,\quad E:y^2=x^3+7,\quad G=(15,13),\quad n=18,
$$

$$
Q=(10,15),\qquad u=5,\qquad v=17.
$$

Ověříme, že oba body leží na křivce:

$$
13^2=169\equiv16,\qquad 15^3+7=3382\equiv16\pmod{17},
$$

$$
15^2=225\equiv4,\qquad 10^3+7=1007\equiv4\pmod{17}.
$$

Privátní d nedodáváme jako vstup. Níže ho obnovíme ze spektra; pro vysvětlení tabulek můžeme zpětně ověřovat vztah Q=7G.

### 7.2 Všechny násobky generátoru

| k | kG |
| --- | --- |
| 0 | $\mathcal O$ |
| 1 | $(15,13)$ |
| 2 | $(2,10)$ |
| 3 | $(8,3)$ |
| 4 | $(12,1)$ |
| 5 | $(6,6)$ |
| 6 | $(5,8)$ |
| 7 | $(10,15)$ |
| 8 | $(1,12)$ |
| 9 | $(3,0)$ |
| 10 | $(1,5)$ |
| 11 | $(10,2)$ |
| 12 | $(5,9)$ |
| 13 | $(6,11)$ |
| 14 | $(12,16)$ |
| 15 | $(8,14)$ |
| 16 | $(2,7)$ |
| 17 | $(15,4)$ |
| 18 | $\mathcal O$ |

Tabulka ukazuje 18 různých bodů před návratem do O. Zvláště 7G=(10,15), ale čtení této tabulky by už samo bylo klasické vyřešení malého diskrétního logaritmu. V demu Fourierův postup vysvětlujeme na modelu, kde je tento triviální kontrolní postup dostupný.

### 7.3 Všech 18 příspěvků do součtu

JavaScriptový program z veřejné funkce najde nulovou třídu. Pro tento bod odpovídá a=−7b modulo 18, tedy také a=11b modulo 18.

Následující tabulka uvádí celé, dosud neredukované číslo 5a+17b a počet úplných otáček fáze. Sloupec t je pořadí příspěvku a b=t.

| t | a | b | 5a + 17b | Počet otáček (5a+17b)/18 | Komplexní příspěvek |
| --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 0 | 1 |
| 1 | 11 | 1 | 72 | 4 | 1 |
| 2 | 4 | 2 | 54 | 3 | 1 |
| 3 | 15 | 3 | 126 | 7 | 1 |
| 4 | 8 | 4 | 108 | 6 | 1 |
| 5 | 1 | 5 | 90 | 5 | 1 |
| 6 | 12 | 6 | 162 | 9 | 1 |
| 7 | 5 | 7 | 144 | 8 | 1 |
| 8 | 16 | 8 | 216 | 12 | 1 |
| 9 | 9 | 9 | 198 | 11 | 1 |
| 10 | 2 | 10 | 180 | 10 | 1 |
| 11 | 13 | 11 | 252 | 14 | 1 |
| 12 | 6 | 12 | 234 | 13 | 1 |
| 13 | 17 | 13 | 306 | 17 | 1 |
| 14 | 10 | 14 | 288 | 16 | 1 |
| 15 | 3 | 15 | 270 | 15 | 1 |
| 16 | 14 | 16 | 342 | 19 | 1 |
| 17 | 7 | 17 | 324 | 18 | 1 |

Například první nenulový pár je (11,1):

$$
11G+Q=11G+7G=18G=\mathcal O.
$$

Jeho fáze při u=5,v=17 je

$$
\theta_1=\frac{2\pi(5\cdot11+17\cdot1)}{18}
=\frac{2\pi\cdot72}{18}=8\pi.
$$

To jsou čtyři celé otáčky, takže exp(iθ₁)=1. Druhý pár (4,2) dává

$$
\theta_2=\frac{2\pi(5\cdot4+17\cdot2)}{18}
=\frac{2\pi\cdot54}{18}=6\pi,
$$

tedy tři celé otáčky a opět příspěvek 1.

Každý řádek dává celočíselný počet otáček. Proto

$$
S(5,17)=18,\qquad \frac{S}{18}=1.
$$

V kódu se čitatel nejprve redukuje modulo 18, takže zde všechny fáze dostanou přímo hodnotu 0. Tabulka s celými otáčkami je matematicky ekvivalentní a lépe ukazuje, odkud shoda vznikla.

### 7.4 Co přesně vidíme při spuštění

**Vlevo nahoře:** všech 18 tenkých sinusovek je shodných, takže se překrývají. Nezmizely; leží přes sebe. Oranžová křivka je

$$
W(x)=18\sin x.
$$

Její výška je 108 px od střední čáry. **Vlevo dole** je W/18=sin x, zobrazená zeleně s amplitudou 65 px.

**Vpravo:** všech 18 jednotkových šipek ukazuje doprava. Součet by měl délku 18; zelená šipka zobrazuje průměr a má délku 1.

$$
P(v=17\mid u=5)=1,\qquad P(u=5,v=17)=\frac1{18}.
$$

### 7.5 Úplné přežívající spektrum

Z obecné podmínky dostáváme pro tuto ukázku v=7u modulo 18:

| u | Přežívající v | Společná pravděpodobnost P(u,v) |
| --- | --- | --- |
| 0 | 0 | $1/18$ |
| 1 | 7 | $1/18$ |
| 2 | 14 | $1/18$ |
| 3 | 3 | $1/18$ |
| 4 | 10 | $1/18$ |
| 5 | 17 | $1/18$ |
| 6 | 6 | $1/18$ |
| 7 | 13 | $1/18$ |
| 8 | 2 | $1/18$ |
| 9 | 9 | $1/18$ |
| 10 | 16 | $1/18$ |
| 11 | 5 | $1/18$ |
| 12 | 12 | $1/18$ |
| 13 | 1 | $1/18$ |
| 14 | 8 | $1/18$ |
| 15 | 15 | $1/18$ |
| 16 | 4 | $1/18$ |
| 17 | 11 | $1/18$ |

Ostatních 306 frekvenčních buněk má ideální pravděpodobnost nula. Rámeček ve výchozím stavu vybírá jasnou buňku (5,17).

### 7.6 Obnova privátního skaláru

Uložíme pár (5,17), takže

$$
5d\equiv17\pmod{18}.
$$

Protože gcd(5,18)=1, existuje inverze čísla 5 modulo 18. Rozšířený Eukleidův algoritmus dává

$$
18=3\cdot5+3,\qquad5=1\cdot3+2,\qquad3=1\cdot2+1.
$$

Zpětným dosazením:

$$
1=2\cdot18-7\cdot5,
$$

tedy

$$
5^{-1}\equiv-7\equiv11\pmod{18}.
$$

Vynásobíme kongruenci jedenácti:

$$
d\equiv17\cdot11=187\equiv7\pmod{18}.
$$

Z 18 zbytkových kandidátů zůstane jediný, d=7. Tento výsledek získáváme z Fourierova vzorku a klasické inverze, nikoliv z předem zadaného tajného vstupu.

### 7.7 Závěrečný veřejný test: opravdu 7G=Q?

Následující výpočet se vrací k aritmetice souřadnic **modulo 17**, nikoliv 18. Pro běžné sčítání bodů používáme

$$
\lambda=\frac{y_2-y_1}{x_2-x_1},\quad
x_3=\lambda^2-x_1-x_2,\quad
y_3=\lambda(x_1-x_3)-y_1.
$$

Při zdvojení je pro tuto křivku λ=3x₁²/(2y₁). Dělení znamená násobení inverzí v F17.

| Krok | Směrnice modulo 17 | Výsledek |
| --- | --- | --- |
| 2G = G + G | $3\cdot15^2/(2\cdot13)\equiv12/9\equiv12\cdot2\equiv7$ | (2,10) |
| 3G = 2G + G | $(13-10)/(15-2)\equiv3/13\equiv3\cdot4\equiv12$ | (8,3) |
| 4G = 2G + 2G | $3\cdot2^2/(2\cdot10)\equiv12/3\equiv4$ | (12,1) |
| 7G = 3G + 4G | $(1-3)/(12-8)\equiv(-2)/4\equiv15\cdot13\equiv8$ | (10,15) |

Pro poslední krok explicitně:

$$
x_7=8^2-8-12=44\equiv10\pmod{17},
$$

$$
y_7=8(8-10)-3=-19\equiv15\pmod{17}.
$$

Dostáváme **7G=(10,15)=Q**, tedy veřejné potvrzení nalezeného skaláru.

## 8. Druhá ukázka: jak přesně nastane vyrušení

Ponech Q=(10,15), u=5 a stiskni **Show cancellation**. Přežívající v je 17, proto tlačítko nastaví (17+1) modulo 18, tedy **v=0**.

$$
v-ud=0-5\cdot7=-35\equiv1\pmod{18}.
$$

Relativní fáze jsou proto všechny osmnácté odmocniny jedničky:

$$
z_t=e^{2\pi it/18},\qquad t=0,\ldots,17.
$$

Například první pár (11,1) má čitatel 55, tedy zbytek 1. Druhý (4,2) má čitatel 20, tedy zbytek 2. Další příspěvky pokračují po jednom kroku kružnice.

Každá šipka má protilehlou šipku t+9. Jejich součet je nula:

$$
e^{2\pi it/18}+e^{2\pi i(t+9)/18}=0.
$$

Proto S(5,0)=0. Oranžová i spodní zelená vlna jsou rovné a zelený průměr skončí ve středu kružnice. Obě pravděpodobnosti pro tento pár jsou nula. U každého u ovšem stále existuje nějaké jiné v, které přežije.

Při jiném nastavení nemusí být všech 18 směrů různých. Pokud δ=v−ud modulo 18 a g=gcd(δ,18), dostaneme 18/g různých směrů, každý gkrát. Pokud δ≠0, jejich součet je stále nula. Například u=5,v=5 dává δ=6: tři směry po 120°, každý šestkrát.

## 9. Třetí ukázka: dva neinvertibilní vzorky mohou stačit

Řád 18 je složený, takže jediné měření nemusí určit d. Pro g=gcd(u,18) musí platný vzorek splňovat g | v. Potom lze vydělit celou kongruenci včetně modulu:

$$
\frac ug d\equiv\frac vg\pmod{18/g}.
$$

### Vzorek A: u=2, v=14

Platí gcd(2,18)=2. Redukce dává

$$
2d\equiv14\pmod{18}\quad\Longrightarrow\quad d\equiv7\pmod9.
$$

Kandidáti modulo 18 jsou **7 a 16**.

### Vzorek B: u=3, v=3

Platí gcd(3,18)=3:

$$
3d\equiv3\pmod{18}\quad\Longrightarrow\quad d\equiv1\pmod6.
$$

Samostatně zůstávají **1, 7 a 13**. Průnik s předchozími kandidáty je pouze **7**. Žádné z u=2 a u=3 není invertibilní modulo 18, ale kombinace jejich informací stačila. Společný modul má velikost lcm(9,6)=18.

V demu to vyzkoušíš tak, že nastavíš u=2, uložíš přežívající pár, potom nastavíš u=3 a uložíš další. Kód průnik počítá přímo filtrováním malého seznamu zbytků, ne implementací obecného algoritmu čínské věty o zbytcích.

### Neinformativní vzorek

Pro u=0 přežije jen v=0 a rovnice je 0d≡0. Zůstane všech 18 zbytků. Tlačítko závěrečného ověření je pak stále může všechny projít klasicky; to by nebylo určení klíče samotnou frekvenční informací. Výpis proto uvádí počet klasicky ověřených kandidátů.

## 10. Co je kvantové a co pouze kreslíme

Matematická inspirace je Shorův algoritmus pro diskrétní logaritmus: koherentní vyhodnocení veřejné funkce, Fourierova transformace a měření poskytují vztah pro neznámý skalár.

Samotné „všechno současně“ není dostatečné vysvětlení kvantové výhody. Klíčové jsou **relativní komplexní fáze, interference a vhodné měření**. Měření vrací jeden výsledek, ne tabulku všech skrytých výpočtů.

V tomto demu:

- všech 324 vstupů veřejné funkce vyčíslíme klasicky;
- nulovou třídu najdeme klasickým průchodem;
- fáze i celé spektrum spočítáme klasickými součty;
- zobrazíme všechny příspěvky současně, protože jich je málo;
- losování měření napodobí ideální rozdělení hotového spektra;
- kandidáty filtrujeme a ověřujeme klasicky.

Model předpočítává násobky G; tato tabulka už sama obsahuje dost informací k nalezení d hrubou silou. **„Bez privátního vstupu“ znamená, že d není předáno do výpočtu funkcí a fází; neznamená to, že program provádí efektivní útok bez klasického hledání.**

Používáme ideální přesnou transformaci nad Z18. Reálné implementace pracují s konkrétními registry, reverzibilní aritmetikou, hradly a omezenou přesností. Transformace nad 18 stavy se nemá automaticky zaměňovat za běžnou Fourierovu transformaci nad registrem s 32 stavy.

Nezahrnujeme šum, korekci chyb, cenu výpočtu bodů ani prostředky potřebné pro útok na secp256k1. Naše křivka má jen 18 bodů a její diskrétní logaritmus je snadný i klasicky. Závěry o reálné bezpečnosti Bitcoinu nelze odvozovat z rychlosti této animace.

### Doprovodné formální ověření: přesný rozsah Lean souboru

Doprovodný [f17qc_algo.lean](f17qc_algo.lean) ověřuje **pevně zvolenou výchozí instanci**, nikoliv celý proces odvození tajného skaláru z veřejného vstupu. Při srovnání s JavaScriptovou vizualizací je důležité rozlišit:

- JavaScript sestavuje nulovou třídu vyhodnocováním veřejné bodové funkce a potom počítá její Fourierovy součty. Privátní skalár nepřijímá jako parametr.
- V Leanu je `zeroCosetA b = (11 * b) % 18` navržený výraz zvolený podle známé ukázky d=7, protože −7 ≡ 11 modulo 18. Věta `zero_coset_iff` jej ověřuje proti `oracle Q` pro všechny vstupní dvojice. **Konstanta je ověřena proti veřejné funkci, ne z ní odvozena.**
- Podobně `survives u v` obsahuje pevný výraz `7 * u`. Věta `phase_sum_certificate` ověřuje tento navržený popis podpory proti přesným algebraickým součtům fází. Nezískává konstantu 7 analýzou zadaného veřejného bodu.

Algebraický výpočet používá vektory koeficientů polynomiálních zbytků modulo **Φ₁₈(X) = X⁶ − X³ + 1**. Lean kontroluje jejich reprezentaci, výsledné zbytky a celočíselné normalizační váhy. Ověřuje také modulární obnovu, průnik částečných vzorků a závěrečnou rovnost bodů této ukázky.

**Most ke komplexní analýze zatím není formalizován:** vyhodnocení těchto polynomů v exp(2πi/18), komplexní Fourierova transformace a Bornovo pravidlo patří do matematického vysvětlení v tomto návodu, nikoliv mezi dosavadní Lean důkazy. Důkaz uvedených celočíselných normalizačních identit zejména není sám o sobě formálním důkazem kvantové interpretace pravděpodobností. Mimo rozsah souboru zůstávají i obecné grupové zákony křivky a úplný kvantový algoritmus.

Konstanty jsou tedy legitimní a výslovně ověřená data příkladu. Nemají se ale prezentovat jako výsledek Lean algoritmu, který z Q obnovil původně neznámý klíč. Navazující rozšíření může samostatně formalizovat konstrukci třídy z veřejných vstupů a její vztah ke komplexnímu Fourierovu výpočtu.

## 11. Technické soubory a numerické detaily

| Soubor | Role |
| --- | --- |
| [f17qc_algo.html](https://www.agamapoint.com/bitcoin/blog/f17qc_algo.html) | Rozhraní, odkazy na kroky, styly, vysvětlující bloky a hlavní vzorce. |
| [js/f17qc_math.js](https://www.agamapoint.com/bitcoin/blog/js/f17qc_math.js) | Parametry, veřejná mřížka, nulová třída, amplitudy, spektrum a kandidáti. |
| [js/f17qc.js](https://www.agamapoint.com/bitcoin/blog/js/f17qc.js) | Ovládání, propojení pohledů, p5 kreslení, losování a dynamické výklady. |
| [js/agama_functions.js](https://www.agamapoint.com/bitcoin/blog/js/agama_functions.js) | Malá celočíselná aritmetika, inverze a operace nad body. |
| [js/p5.min.js](https://www.agamapoint.com/bitcoin/blog/js/p5.min.js) | Místní kreslicí knihovna. |
| [js/md_math.js](https://www.agamapoint.com/bitcoin/blog/js/md_math.js) | Inicializace matematické sazby přes místní KaTeX. Dynamické bloky navíc sázejí vzorce přímo. |

Součty fází používají JavaScriptová desetinná čísla. Matematické nuly proto mohou v paměti vycházet jako velmi malá nenulová čísla. Výpis je zaokrouhluje; spektrum přes práh 0,5 rozlišuje ideální hodnoty blízké nule a jedničce. Nejde o simulovaný kvantový šum.

**Simulate a measurement** používá pro u náhodná 32bitová čísla z prohlížeče a odmítání přebývajících hodnot, aby redukce modulo 18 nezavedla malé modulo zkreslení. Potom vybere přežívající v z vypočteného spektra. Nedochází k simulaci fyzikálního kolapsu kvantového procesoru.

Ověřené vlastnosti modelu zahrnují všechny nenulové veřejné body této grupy: velikost nulové třídy 18, podporu spektra v=ud, normalizaci pravděpodobností a obnovu skaláru z invertibilní frekvence. Programové kontroly také pokrývají částečné kongruence, neplatný veřejný bod, ovládání výchozí ukázky a sazbu dynamických vzorců. Nenahrazují vizuální kontrolu v každém prohlížeči.

## 12. Doporučené pořadí dalších experimentů

1. **Zesílení proti vyrušení:** přepínej dvě příslušná tlačítka a sleduj vazbu oranžové křivky na zelenou šipku.
2. **Překrývání není absence vln:** při zesílení pozastav animaci a všimni si, že všech 18 tenkých křivek má stejný průběh.
3. **Tři fáze:** nastav u=5,v=5 a sleduj tři směry na kružnici, každý obsazený šestkrát.
4. **Snadná obnova:** u=5 a přežívající v=17 určují d=7 jedním vzorkem.
5. **Částečná obnova:** spoj vzorky (2,14) a (3,3).
6. **Prázdná informace:** ulož (0,0) a zkontroluj, že seznam kandidátů nezúží.
7. **Jiný veřejný bod:** zadej například Q=(15,13), tedy veřejný bod shodný s G. Pro u=5 přežije v=5 a obnova dá d=1. Nezapomeň po změně Q znovu najít přežívající v.
8. **Návrat k výchozímu nastavení:** použij tlačítko Load guided example.

## 13. Související výklady

- [Shor: od faktorizace k eliptickým klíčům](https://www.agamapoint.com/bitcoin/blog/202309qc.html) používá v části o ECC jinou malou křivku, $y^2=x^3+2x+2$ nad F17, s řádem 19. Parametry nelze zaměňovat s tímto demem.
- [Shor krok za krokem na F17 a F251](https://www.agamapoint.com/bitcoin/blog/202601shf17.html) je hlavní matematický doprovod této simulace a používá stejné parametry F17 s řádem 18.
- [Základy křivky F17](https://www.agamapoint.com/bitcoin/blog/202501f17.html) vysvětlují body a jejich sčítání.
- [Inverze ve F17](https://www.agamapoint.com/bitcoin/blog/f17inv.html) pomohou s dělením souřadnic modulo 17. Obnova z Fourierova vzorku zde ale potřebuje inverzi modulo 18.
- [Původní Shorova práce](https://arxiv.org/abs/quant-ph/9508027) obsahuje algoritmy pro faktorizaci i diskrétní logaritmus.
- [Proos a Zalka: Shorův algoritmus pro eliptické křivky](https://arxiv.org/abs/quant-ph/0301141) rozebírají konkrétně kvantový diskrétní logaritmus na eliptických křivkách.


## 14. Od F17 k F251 a Bitcoinu: jak dlouho by trvala klasická simulace?

Ano: na malé křivce můžeme klasicky algoritmicky napodobit amplitudy a pravděpodobnosti idealizovaného kvantového postupu. F17 je dost malá, abychom si vykreslili všechny příspěvky. **Shodná matematika výsledků ale neznamená shodnou výpočetní náročnost.** Klasický program musí nějak získat, reprezentovat a sečíst příspěvky; skutečný kvantový algoritmus pracuje s koherentními registry a interferencí jinak.

Následující odhad se týká obnovy skaláru d ze známého veřejného bodu Q=dG. Předpokládá běžně velký, náhodně zvolený klíč, nikoliv chybu nonce, slabé heslo, omezený interval klíče nebo jinou implementační slabinu. Nejde o hledání preimage bitcoinové adresy ani o těžbu.

### 14.1 Velikost pole není parametr, který máme prostě umocnit

Pro počet skalárních stavů je rozhodující **řád generátoru n**, nikoliv samotný modul souřadnic p:

| Model | Modul souřadnic p | Řád n | Dvojice (a,b), tedy n² | Členy při přímém výpočtu celého spektra, tedy n³ |
| --- | --- | --- | --- | --- |
| Naše F17 | 17 | 18 | 324 | 5 832 |
| OBT F251 | 251 | 252 | 63 504 | 16 003 008 |
| Bitcoin, secp256k1 | $2^{256}-2^{32}-977$ | přibližně $2^{256}$ | přibližně $2^{512}$ | přibližně $2^{768}$ |

Pro F251 zde používáme křivku y²=x³+7 modulo 251, G=(10,76), řád 252 a ukázkový bod Q=(14,50). Jde o parametry z [našeho výkladu F17/F251](https://www.agamapoint.com/bitcoin/blog/202601shf17.html).

Parametry secp256k1 včetně řádu generátoru uvádí [Standards for Efficient Cryptography 2 (SEC 2), verze 2.0, §2.4.1](https://www.secg.org/sec2-v2.pdf). Přesný řád je:

```text
n = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141
  = 115792089237316195423570985008687907852837564279074904382605163141518161494337
```

Odlišujme tedy F17 → F251 → secp256k1 od nepřesné představy „17 → 251 → 256“. Poslední číslo označuje **počet bitů**, nikoliv velikost pole 256. Řád secp256k1 je asi 1,16 × 10⁷⁷.

### 14.2 Co stojí náš konkrétní postup

Numerický model má několik různě nákladných částí:

1. **Násobky G a Q:** lze je postupným přičítáním připravit v řádu n bodových operací.
2. **Veřejná mřížka:** obsahuje n² vstupů aG+bQ. Při předpočtených násobcích potřebuje přibližně n² bodových součtů.
3. **Jeden frekvenční pár (u,v):** sečteme n fázových příspěvků z nulové třídy.
4. **Jeden řez spektra pro pevné u:** n možných v krát n příspěvků, tedy n² členů.
5. **Celé spektrum:** n² frekvenčních dvojic krát n příspěvků, tedy n³ členů.

Pro přímé smyčky v tomto demu tak dominantní Fourierova část roste jako

$$
T_{\mathrm{direct}}(n)=O(n^3).
$$

Jde o počet fázových členů; jeden člen zahrnuje modulární aritmetiku, výpočet fáze, sinus, kosinus a přičtení. Bodová operace, trigonometrický příspěvek a strojová instrukce nejsou stejně drahé jednotky. U velkých parametrů navíc přibývá cena vícebitové aritmetiky.

**Není to dolní mez každé klasické simulace ani nejlepší klasický útok.** Existují FFT a jiné strukturované výpočty; pro úplný hustý dvourozměrný transform lze počet aritmetických operací snížit řádově na n² log n. Samotné n² ale na secp256k1 zůstává nepoužitelné. Pokud chceme získat pouze d, celé spektrum vůbec nemusíme vytvářet.

Naše enumerace navíc rovnou připravuje násobky G. Vyhledáním Q v této tabulce bychom našli d bez Fourierova obrazu. Podobně znalost konkrétního páru nulové třídy pro b=1 už d určuje. Úplná klasická enumerace je zde pedagogická pomůcka, ne skrytý účinný útok.

### 14.3 F251 už není jen teoretická možnost

Dne 9. prosince 2026 jsme změřili zjednodušené numerické jádro se stejnou místní knihovnou bodových operací jako demo, v Node.js 20.15.1 na dostupném Windows prostředí. Po zahřívacím běhu jsme použili medián tří měření:

| Model | Sestavení nulové třídy průchodem n² veřejných vstupů | Přímé celé spektrum |
| --- | --- | --- |
| F17, n=18 | přibližně 1,0 ms | přibližně 0,35 ms |
| F251, n=252 | přibližně 255 ms | přibližně 1 049 ms |

Měření předpočítalo násobky, prošlo veřejné vstupy, našlo n nulových dvojic a pro každý pár u,v sečetlo jejich komplexní příspěvky. Ověřilo také, že součet podmíněných vah celého spektra je n, tedy po dělení n dává společnou pravděpodobnost 1.

Tohle je **měření výpočetního jádra, nikoliv hotového browserového F251 dema**. Nezahrnuje uložení všech objektů rozhraní, jeho alokace fázových polí, sazbu vzorců, vykreslování ani odezvu ovládání. Původní F17 soubor také nelze změnit na F251 pouhým dosazením čísla do HTML: musí se upravit parametry modelu a velikosti grafů.

Přesto měření ukazuje, že F251 je pro navazující vizualizaci dosažitelná. Pro interaktivitu by dávalo smysl předpočítat výsledky při změně Q, během animace je pouze číst a ve výchozím pohledu kreslit vybraný řez spektra místo nepřetržitého přepočítávání všech 252² buněk.

Počet fázových členů vzroste mezi F17 a F251 přesně

$$
\left(\frac{252}{18}\right)^3=14^3=2744\text{krát}.
$$

Poměr skutečně naměřených časů nemusí být přesně 2744: u malého testu se výrazně projevují režie, zahřátí JavaScriptového stroje a rozdíly v aritmetice.

### 14.4 Řádový čas pro secp256k1

Pro ilustraci zvolme **hypotetickou rychlost 10¹² příslušných pracovních jednotek za sekundu**. Tato rychlost není výsledkem měření ani tvrzením o konkrétním CPU, GPU nebo superpočítači. U jednotlivých metod znamená pracovní jednotka něco jiného; stejné číslo rychlosti jen převádí velikost problému na lidsky čitelné roky.

Použijeme rok o 365,25 dnech, tedy 31 557 600 sekund:

$$
t_{\mathrm{years}}=\frac{N_{\mathrm{work}}}{10^{12}\cdot31\,557\,600}.
$$

| Postup | Řád práce pro n ≈ 2²⁵⁶ | Čas při hypotetických 10¹² odpovídajících jednotek/s |
| --- | --- | --- |
| Náš přímý výpočet celého spektra | $n^3\approx2^{768}$ fázových členů | přibližně $4{,}9\times10^{211}$ let |
| Samotný úplný průchod veřejnou mřížkou | $n^2\approx2^{512}$ bodových součtů | přibližně $4{,}2\times10^{134}$ let |
| Lineární hledání mezi násobky G | řádově $n\approx2^{256}$ bodových kroků | přibližně $3{,}7\times10^{57}$ let pro n kroků |
| Klasický Pollardův rho algoritmus | řádově $\sqrt n\approx2^{128}$ grupových operací | přibližně $1{,}1\times10^{19}$ let |

Lineární tabulka uvádí čas n kroků; průměrné nalezení rovnoměrného tajného skaláru v pevném pořadí by vyžadovalo přibližně n/2 kroků. U Pollardova rho jde o řádový odhad očekávané práce: zanedbáváme konstanty a zrychlení z konkrétních symetrií křivky. Nejde o přesné datum dokončení ani o doslovné srovnání výkonu uvedených metod na stejném stroji.

Obecné klasické metody pro diskrétní logaritmus, včetně Pollardova rho, popisuje [Handbook of Applied Cryptography, kapitola 3, §3.6](https://cacr.uwaterloo.ca/hac/about/chap3.pdf). Řád √n vysvětluje, proč má 256bitová eliptická křivka přibližně 128bitovou klasickou bezpečnost, nikoliv 256bitovou. Srovnání velikosti pole a bezpečnosti uvádí také [SEC 2, §2.1](https://www.secg.org/sec2-v2.pdf).

Převod rychlosti z F251 na BTC pouhým poměrem n³ by navíc ignoroval cenu 256bitové aritmetiky. Uvedená astronomická čísla už sama stačí ukázat hranici přímého postupu; nejsou hardwarovou prognózou.

### 14.5 Paměť je problém ještě před časem

Kdybychom chtěli explicitně uložit komplexní amplitudy jen pro dva skalární registry, měli bychom řádově n² položek. Při 16 bytech na jednu komplexní hodnotu, tedy dvě 64bitová čísla, dostáváme

$$
M=16n^2\approx16\cdot2^{512}\approx2{,}1\times10^{155}\ \text{bytů}.
$$

To je odhad **husté reprezentace dvou registrů**, bez výstupního registru a pracovních qubitů. Ani pouhá tabulka reálných pravděpodobností o osmi bytech na buňku by problém nevyřešila.

Není nutné tvrdit, že každá simulace musí uložit hustý stav. Nulová třída má jen n nenulových příspěvků, takže ji lze reprezentovat řídce; existují i další specializované reprezentace. Ale i n≈2²⁵⁶ explicitních příspěvků je pro BTC astronomické množství. Strukturální zjednodušení je třeba posuzovat podle toho, zda opravdu pracuje jen s veřejnými vstupy a zda již nepředpokládá znalost d.

### 14.6 Co z toho plyne pro kvantový výpočet a Lean

Není správné odhadovat čas skutečného kvantového Shorova algoritmu naším výrazem n³. Kvantový algoritmus nezískává rychlost tím, že by klasický trojitý cyklus provedl jen o něco rychleji. Jeho složitost je polynomiální v **počtu bitů log₂ n**, při vhodné realizaci aritmetiky a Fourierova kroku. Z toho ale nelze bez konkrétního obvodu, chybového modelu, korekce chyb a taktu odvodit počet sekund. Souvislost diskrétních logaritmů a kvantového postupu popisují [Shorova práce](https://arxiv.org/abs/quant-ph/9508027) a [Proos a Zalka pro eliptické křivky](https://arxiv.org/abs/quant-ph/0301141).

Stejně tak nelze rozšířit naše **konečné enumerativní důkazy v Leanu** na secp256k1 pouhou změnou konstanty a očekávat kontrolu všech vstupů. Pro velké parametry mají smysl obecné symbolické důkazy, například geometrického součtu, vztahu mezi třídou a spektrem a správnosti modulární obnovy. Jejich kontrola nemá vyžadovat vypsání všech 2²⁵⁶ skalárů. Dosavadní `f17qc_algo.lean` ověřuje malý konečný model a přesné algebraické certifikáty; nepředstavuje důkaz efektivního klasického útoku na BTC.

**Praktický závěr:** F251 je rozumný další experiment a numericky ho zvládneme. Stejné úplné klasické procházení na 256bitovém Bitcoinu by však bylo nereálné časově i paměťově. Ani klasicky mnohem účinnější obecný útok řádu 2¹²⁸ operací není totéž jako malá vizualizace, kterou prohlížeč snadno přehraje.
