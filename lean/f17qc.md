# F17 QC: from interference to a private scalar

A detailed guide and mathematical companion to the [interactive f17qc_algo.html demo](https://www.agamapoint.com/bitcoin/blog/f17qc_algo.html). [Czech version](f17qc_cz.md).

The demo runs locally in a browser using p5.js. Three clearly separated steps on one page connect a public point on a small elliptic curve to a hidden modular structure, a Fourier spectrum, and private-scalar recovery. The waves and arrows are two views of the same sum of complex numbers.

**This is a classical calculation of an idealised quantum model.** The program explicitly evaluates a small grid and all the required phases. It does not run a quantum processor, simulate a particular quantum circuit, or demonstrate a quantum speedup. Its purpose is to make the mathematical mechanism visible.

This document describes the demo's current configuration. Button names match the English interface.

## 1. Quick start

1. Open [f17qc_algo.html](https://www.agamapoint.com/bitcoin/blog/f17qc_algo.html). The link opens the hosted demo. You can also open a complete local copy from disk: the mathematics library, p5.js, KaTeX, and fonts are bundled with it.
2. The page starts at the first step with public point **Q = (10,15)** and frequencies **u = 5, v = 17**. The waves animate unless your system requests reduced motion.
3. On the left, the individual contributions overlap beneath a prominent orange sum. On the right, all blue arrows overlap, pointing right, and the green average amplitude reaches the unit circle.
4. Press **Show cancellation**. Frequency v changes to 0. The orange sum becomes flat, and the green arrow ends at the centre.
5. Press **Find a surviving frequency**. With u = 5, this restores v = 17 and constructive interference.
6. In the second step, compare the green hidden line with the bright points in the Fourier spectrum.
7. In the third step, press **Keep surviving pair for chosen u**, then **Check remaining dG against Q**. The result is **d = 7**, verified by **7G = (10,15)**.

The **Load guided example · Q=(10,15), u=5, v=17** button restores the public point, frequencies, default values, and animation phase, and clears saved samples. The explanations update automatically. Resetting the example respects the system's reduced-motion preference.

All steps remain visible one below another, separated by large numbers, coloured headings, and thick dividing lines. On wider screens, the frequency controls remain available at the top as you scroll. Changes propagate to every graph and explanation together.

## 2. What the symbols mean

| Symbol | Meaning | Default example |
| --- | --- | --- |
| $p$ | Modulus for curve coordinates | 17 |
| $E$ | Elliptic curve | $y^2=x^3+7$ over $\mathbb F_{17}$ |
| $G$ | Public generator | $(15,13)$ |
| $\mathcal O$ | Identity, or point at infinity | Not the coordinate pair $(0,0)$ |
| $n$ | Generator order: the smallest positive n with $nG=\mathcal O$ | 18 |
| $Q$ | Public point | $(10,15)$ |
| $d$ | Unknown private scalar in $Q=dG$ | Recovery gives 7 |
| $a,b$ | Inputs to the public function $aG+bQ$ | Residues 0–17 |
| $u,v$ | Fourier frequencies | 5 and 17 |
| $H$ | Zero coset of the public function | 18 pairs satisfying $aG+bQ=\mathcal O$ |
| $\theta_t$ | Phase contributed by one pair | 0 modulo $2\pi$ in the default example |
| $S(u,v)$ | Unnormalised sum of 18 complex contributions | 18 |

### F17 is not Z18

Point coordinates are calculated **modulo 17**. For example, coordinate −2 represents the same residue as 15.

Repeated addition of the generator returns to the identity after 18 steps, so scalars and Fourier frequencies are calculated **modulo 18**:

$$
18G=\mathcal O,\qquad (d+18)G=dG.
$$

This is why the demo has **18 waves**, although its curve is defined over F17. We have not renamed F17 to F18. Residues modulo 18 do not form a field: some nonzero values have no multiplicative inverse.

Even restricting keys to the four-bit range 1–16 would not change the generator's actual order. The Fourier calculation uses the complete scalar group $\mathbb Z_{18}$.

## 3. Controls and connections between steps

| Control | What it changes or does |
| --- | --- |
| **Qx, Qy → Use public key** | Validates the public point and rebuilds the grid, zero coset, and spectrum. Clears saved samples. Leaves the frequencies unchanged. |
| **Frequency u** | Selects a column of the Fourier spectrum. |
| **Probe v** | Selects a spectrum row, changing the phases and interference result. |
| **Find a surviving frequency** | Finds a v with a nonzero Fourier sum for the current u. |
| **Show cancellation** | Selects the surviving v plus one, modulo 18. |
| **Pause waves / Animate waves** | Pauses or resumes the sinusoids. Does not change relative phases or probabilities. |
| **01 / 02 / 03** links | Scroll to the corresponding step. All three remain visible and share settings and samples. |
| Clicking the spectrum | Selects a frequency pair u,v, including pairs with zero probability. |
| **Simulate a measurement** | Draws u uniformly, selects its surviving v, and saves the sample. |
| **Keep surviving pair for chosen u** | Saves a valid sample for the current u. If the selected v is dark, replaces it with the surviving v. |
| **Clear samples** | Removes the constraints and restores all 18 scalar candidates. |
| **Check remaining dG against Q** | Classically checks the remaining candidates against the public point. Requires at least one saved sample. |

Manually setting the frequencies means **inspecting a possible outcome**, not choosing the result of an actual quantum measurement. The peak-finding button also searches a classically computed spectrum; it is not an efficient quantum algorithm on its own.

In the explanatory formulas below the graphs, **orange numbers depend on the current settings**. Fixed constants, such as modulus 18 or summation bounds, stay green. The orange curve and spectrum border have different roles: they mark the resulting sum and the currently selected cell.

## 4. Step one: the same amplitudes in two views

### 4.1 Left panel: sinusoids and their sum

Assign a phase to each pair $(a_t,b_t)$ in H:

$$
\theta_t=\frac{2\pi(ua_t+vb_t)}{18}.
$$

For the visualisation, draw

$$
w_t(x)=\sin(x+\theta_t),\qquad
W(x)=\sum_{t=0}^{17}w_t(x).
$$

Every wave has the same carrier frequency and unit amplitude. Only the phase shift differs. **This is not a sum of different harmonics in a conventional Fourier series.** Here, Fourier frequency u,v changes the relative phases of the contributions.

- Thin curves show individual contributions.
- The orange curve is their sum W.
- The lower green curve is the normalised sum W/18.

When the phases agree, the contributions overlap and the sum has 18 times the mathematical amplitude of one wave. When the phases fill the circle evenly, the sum is zero for every x.

The display deliberately uses different vertical scales:

| Curve | Mathematical amplitude under constructive interference | Scale | Height from the centre line |
| --- | --- | --- | --- |
| One thin wave | 1 | 18 px per unit | 18 px |
| Orange sum | 18 | 6 px per unit | 108 px |
| Lower green sum W/18 | 1 | 65 px per unit | 65 px |

The orange curve therefore appears six times taller than one magnified thin wave, although its mathematical amplitude is eighteen times larger. Different scales improve visibility; they do not change the probability calculation.

The horizontal axis is a shared illustrative phase x. It is not a point coordinate, a candidate d, or the execution time of a quantum algorithm. Animation shifts the common argument of all sinusoids. Relative phases and the interference result stay unchanged.

### 4.2 Right panel: complex amplitudes

The same contribution can be written as a unit-length complex number:

$$
z_t=e^{i\theta_t}=\cos\theta_t+i\sin\theta_t.
$$

Each blue arrow shows one such contribution. The orange wave and the circle therefore show the same sum, rather than two independent methods:

$$
S=\sum_{t=0}^{17}e^{i\theta_t}.
$$

The exact connection between the sinusoids and the complex sum is

$$
W(x)=\operatorname{Im}\left(e^{ix}S\right).
$$

The sinusoid graph is the imaginary projection of the jointly rotated sum. Using a cosine would give the real projection; the amplitude and probability would be the same.

The green arrow draws **the average S/18**, not the sum S. Its length lies between zero and one. Under constructive interference it has length 1; under complete cancellation it ends at the centre. For the default zero coset, the overlapping blue arrows and green arrow point right.

## 5. Step two: a public function and a hidden line

An attacker knows G and Q and can evaluate the following without knowing d:

$$
f(a,b)=aG+bQ.
$$

Since Q=dG, we can write the same function as

$$
f(a,b)=(a+bd)G.
$$

This second expression explains the structure; it does not mean supplying the secret d to the program. The model evaluates the first expression using public points.

The left grid has 18 × 18 = 324 cells. Its horizontal axis is a and its vertical axis is b. Matching colours indicate matching output points. Green cells satisfy

$$
aG+bQ=\mathcal O,\qquad a+bd\equiv0\pmod{18}.
$$

These pairs form the zero coset, more precisely the hidden subgroup

$$
H=\{(-dt,t):t\in\mathbb Z_{18}\}.
$$

For each b there is exactly one a. The line can look broken on the displayed grid because crossing an edge wraps around modulo 18.

Other output points of the public function give translated cosets. Choosing the zero coset makes the explanation simpler. The actual procedure need not wait specifically for output O: all cosets give the same frequency probabilities, differing only by an overall phase.

## 6. Why Fourier reveals a useful equation

For a frequency pair u,v, calculate

$$
S(u,v)=\sum_{(a,b)\in H}e^{2\pi i(ua+vb)/18}.
$$

Substitute a=−dt and b=t. Reducing the coordinates modulo 18 does not change the exponential, because multiples of 18 add complete turns:

$$
S(u,v)=\sum_{t=0}^{17}e^{2\pi i t(v-ud)/18}.
$$

Let

$$
z=e^{2\pi i(v-ud)/18}.
$$

This gives a geometric sum:

$$
S=1+z+z^2+\cdots+z^{17}.
$$

If ud≡v modulo 18, then z=1 and all 18 terms equal 1. Otherwise z≠1 but z¹⁸=1, so

$$
S=\frac{1-z^{18}}{1-z}=0.
$$

The result is therefore

$$
S(u,v)=
\begin{cases}
18,&ud\equiv v\pmod{18},\\
0,&\text{otherwise}.
\end{cases}
$$

Exactly the pairs satisfying the following relation survive in the spectrum:

$$
\boxed{ud\equiv v\pmod{18}}.
$$

The input-space line a+bd=0 becomes a line in frequency space. A point on that line provides a congruence for d that can be solved classically.

### 6.1 Normalisation: why 1 does not make a particular pair certain

After selecting one coset, the idealised state is

$$
|\psi_H\rangle=\frac1{\sqrt{18}}\sum_{(a,b)\in H}|a,b\rangle.
$$

Each of the two Fourier transforms contributes a factor of 1/√18. The amplitude of a frequency pair is therefore

$$
A(u,v)=\frac{S(u,v)}{18\sqrt{18}}.
$$

Born's rule gives the joint probability:

$$
P(u,v)=|A(u,v)|^2=\frac{|S(u,v)|^2}{18^3}.
$$

There are exactly 18 surviving pairs. Each has probability 1/18, and their probabilities sum to 1. Frequency u is uniform.

The right panel of step one instead shows the length of S/18 and its square:

$$
P(v\mid u)=\left|\frac{S(u,v)}{18}\right|^2.
$$

This is **the conditional probability after fixing u**. Exactly one v survives for each u, with conditional probability 1. That does not give the complete pair probability 1.

The spectrum's colours and geometry identify the surviving cells. Internally, the model stores conditional values of 0 or 1; divide by 18 to obtain joint probabilities. A bright cell therefore represents joint probability 1/18, not 1.

The exact zero/one conditional probabilities above assume the ideal transform over Z18. With power-of-two registers and an appropriate approximate construction, probability can spread around the relevant frequencies; the exact distribution depends on the state preparation and transform. Prime subgroup order alone does not determine peak sharpness: it mainly simplifies modular postprocessing.

## 7. The complete default example

### 7.1 Public parameters and curve membership

$$
p=17,\quad E:y^2=x^3+7,\quad G=(15,13),\quad n=18,
$$

$$
Q=(10,15),\qquad u=5,\qquad v=17.
$$

Check that both points lie on the curve:

$$
13^2=169\equiv16,\qquad 15^3+7=3382\equiv16\pmod{17},
$$

$$
15^2=225\equiv4,\qquad 10^3+7=1007\equiv4\pmod{17}.
$$

The private scalar d is not supplied as an input. We recover it from the spectrum below; when explaining the tables, we can check the relation Q=7G retrospectively.

### 7.2 Every multiple of the generator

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

The table shows 18 distinct points before returning to O. In particular, 7G=(10,15). Reading this table would already solve the tiny discrete logarithm classically. The demo explains the Fourier procedure in a model where this simple cross-check is available.

### 7.3 All 18 contributions to the sum

The JavaScript program obtains the zero coset from the public function. For this public point, it is described by a=−7b modulo 18, or equivalently a=11b modulo 18.

The table gives the unreduced integer 5a+17b and the corresponding number of full phase turns. Column t indexes the contribution, with b=t.

| t | a | b | 5a + 17b | Full turns (5a+17b)/18 | Complex contribution |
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

For example, the first nonzero pair is (11,1):

$$
11G+Q=11G+7G=18G=\mathcal O.
$$

With u=5 and v=17, its phase is

$$
\theta_1=\frac{2\pi(5\cdot11+17\cdot1)}{18}
=\frac{2\pi\cdot72}{18}=8\pi.
$$

That is four complete turns, so exp(iθ₁)=1. The second pair, (4,2), gives

$$
\theta_2=\frac{2\pi(5\cdot4+17\cdot2)}{18}
=\frac{2\pi\cdot54}{18}=6\pi,
$$

which is three complete turns and again contributes 1.

Every row gives an integer number of turns. Consequently,

$$
S(5,17)=18,\qquad \frac{S}{18}=1.
$$

The code reduces the numerator modulo 18 first, so all phases here are represented directly as 0. The full-turn table is mathematically equivalent and makes the alignment easier to see.

### 7.4 Exactly what appears on startup

**Upper left:** all 18 thin sinusoids are identical and overlap. They have not disappeared; they lie on top of each other. The orange curve is

$$
W(x)=18\sin x.
$$

Its height is 108 px from the centre line. **Lower left:** W/18=sin x is drawn in green with amplitude 65 px.

**Right:** all 18 unit arrows point right. Their sum would have length 18; the green arrow shows the average and has length 1.

$$
P(v=17\mid u=5)=1,\qquad P(u=5,v=17)=\frac1{18}.
$$

### 7.5 The complete surviving spectrum

For this example, the general survival condition becomes v=7u modulo 18:

| u | Surviving v | Joint probability P(u,v) |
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

The other 306 frequency cells have ideal probability zero. The initial border selects the bright cell (5,17).

### 7.6 Recovering the private scalar

Save the pair (5,17), giving

$$
5d\equiv17\pmod{18}.
$$

Since gcd(5,18)=1, the inverse of 5 modulo 18 exists. The extended Euclidean algorithm gives

$$
18=3\cdot5+3,\qquad5=1\cdot3+2,\qquad3=1\cdot2+1.
$$

Back-substitution yields

$$
1=2\cdot18-7\cdot5,
$$

and therefore

$$
5^{-1}\equiv-7\equiv11\pmod{18}.
$$

Multiply the congruence by eleven:

$$
d\equiv17\cdot11=187\equiv7\pmod{18}.
$$

Only one of the 18 residue candidates remains: d=7. This result comes from the Fourier sample and a classical modular inverse, not a secret value supplied in advance.

### 7.7 The final public check: does 7G really equal Q?

The following calculation returns to coordinate arithmetic **modulo 17**, rather than 18. For ordinary point addition, use

$$
\lambda=\frac{y_2-y_1}{x_2-x_1},\quad
x_3=\lambda^2-x_1-x_2,\quad
y_3=\lambda(x_1-x_3)-y_1.
$$

For doubling on this curve, λ=3x₁²/(2y₁). Division means multiplication by an inverse in F17.

| Step | Slope modulo 17 | Result |
| --- | --- | --- |
| 2G = G + G | $3\cdot15^2/(2\cdot13)\equiv12/9\equiv12\cdot2\equiv7$ | (2,10) |
| 3G = 2G + G | $(13-10)/(15-2)\equiv3/13\equiv3\cdot4\equiv12$ | (8,3) |
| 4G = 2G + 2G | $3\cdot2^2/(2\cdot10)\equiv12/3\equiv4$ | (12,1) |
| 7G = 3G + 4G | $(1-3)/(12-8)\equiv(-2)/4\equiv15\cdot13\equiv8$ | (10,15) |

For the final step explicitly:

$$
x_7=8^2-8-12=44\equiv10\pmod{17},
$$

$$
y_7=8(8-10)-3=-19\equiv15\pmod{17}.
$$

Thus **7G=(10,15)=Q**, publicly confirming the recovered scalar.

## 8. A second example: exactly how cancellation occurs

Keep Q=(10,15) and u=5, then press **Show cancellation**. The surviving v is 17, so the button chooses (17+1) modulo 18, giving **v=0**.

$$
v-ud=0-5\cdot7=-35\equiv1\pmod{18}.
$$

The relative phases therefore cover all eighteenth roots of unity:

$$
z_t=e^{2\pi it/18},\qquad t=0,\ldots,17.
$$

For example, the first pair (11,1) has numerator 55, leaving residue 1. The second pair (4,2) has numerator 20, leaving residue 2. The remaining contributions advance one step at a time around the circle.

Each arrow has an opposite partner indexed by t+9. Their sum is zero:

$$
e^{2\pi it/18}+e^{2\pi i(t+9)/18}=0.
$$

Therefore S(5,0)=0. Both the orange wave and the lower green wave are flat, and the green average ends at the centre. Both probabilities for this pair are zero. Every u still has another v that survives.

At other settings, the 18 directions need not all be distinct. If δ=v−ud modulo 18 and g=gcd(δ,18), there are 18/g distinct directions, each repeated g times. When δ≠0, their sum is still zero. For example, u=5,v=5 gives δ=6: three directions separated by 120°, each repeated six times.

## 9. A third example: two non-invertible samples can be enough

Order 18 is composite, so a single measurement need not determine d. With g=gcd(u,18), a valid sample must satisfy g | v. Divide the entire congruence, including its modulus, by g:

$$
\frac ug d\equiv\frac vg\pmod{18/g}.
$$

### Sample A: u=2, v=14

Here gcd(2,18)=2. Reduction gives

$$
2d\equiv14\pmod{18}\quad\Longrightarrow\quad d\equiv7\pmod9.
$$

The candidates modulo 18 are **7 and 16**.

### Sample B: u=3, v=3

Here gcd(3,18)=3:

$$
3d\equiv3\pmod{18}\quad\Longrightarrow\quad d\equiv1\pmod6.
$$

On its own, this leaves **1, 7, and 13**. Intersecting these with the previous candidates leaves only **7**. Neither u=2 nor u=3 is invertible modulo 18, but their combined information is sufficient. The combined modulus is lcm(9,6)=18.

To try this, set u=2 and save its surviving pair, then set u=3 and save another. The code computes the intersection by filtering a small list of residues, rather than implementing a general Chinese remainder theorem algorithm.

### An uninformative sample

For u=0, only v=0 survives, and the equation is 0d≡0. All 18 residues remain. The final verification button can still check them all classically, but that would not be recovery from frequency information alone. The result therefore reports the number of candidates checked classically.

## 10. What is quantum, and what are we only drawing?

The mathematical inspiration is Shor's discrete-logarithm algorithm: coherent evaluation of a public function, a Fourier transform, and measurement provide a relation involving the unknown scalar.

“All at once” is not a sufficient explanation of quantum advantage. The crucial ingredients are **relative complex phases, interference, and an appropriate measurement**. A measurement returns one outcome, not a table of all intermediate computations.

In this demo:

- all 324 public-function inputs are evaluated classically;
- a classical scan finds the zero coset;
- classical sums calculate the phases and complete spectrum;
- all contributions are displayed together because there are few of them;
- simulated measurement samples the ideal distribution of the computed spectrum;
- candidates are filtered and checked classically.

The model precomputes multiples of G; that table already contains enough information to find d by brute force. **“No private input” means that d is not supplied to the function and phase calculations. It does not mean the program performs an efficient attack without classical search.**

We use an ideal exact transform over Z18. Real implementations require specific registers, reversible arithmetic, gates, and finite precision. An 18-state transform should not be confused with the usual Fourier transform on a register with 32 states.

The demo does not include noise, error correction, the cost of point calculations, or the resources required to attack secp256k1. Our curve has only 18 points, and its discrete logarithm is easy classically too. The speed of this animation does not establish anything about Bitcoin's real-world security.

### Formal verification companion: the exact Lean scope

The companion [f17qc_algo.lean](f17qc_algo.lean) verifies a **fixed worked instance**, rather than the complete process of discovering a secret from a public input. This distinction matters when comparing it with the JavaScript visualisation:

- In JavaScript, the program constructs the zero coset by evaluating the public-point function, then computes its Fourier sums. No private scalar is supplied as a parameter.
- In Lean, `zeroCosetA b = (11 * b) % 18` is a proposed formula chosen from the known example d=7, since −7 ≡ 11 modulo 18. The theorem `zero_coset_iff` verifies that formula against `oracle Q` for all input pairs. **The constant is checked against the public function, not derived from it.**
- Likewise, `survives u v` contains the fixed expression `7 * u`. The theorem `phase_sum_certificate` checks that proposed support rule against the exact algebraic phase sums. It does not discover 7 by analysing a supplied public point.

The algebraic calculation uses coefficient vectors for polynomial remainders modulo **Φ₁₈(X) = X⁶ − X³ + 1**. Lean checks the representation, the resulting remainders, and the integer normalisation weights. It also checks modular recovery, partial-sample intersection, and the final point equality for this example.

**The bridge to complex analysis is not yet formalised:** evaluating these polynomials at exp(2πi/18), the complex Fourier transform, and Born's rule belong to the mathematical explanation in this guide, not to the existing Lean proofs. In particular, proving the stated integer normalisation identities is not itself a formal proof of the quantum probability interpretation. The general curve group laws and an end-to-end quantum algorithm are also outside this file's scope.

The constants are therefore legitimate, explicitly verified example data. They should not be presented as the output of a Lean algorithm that recovers an initially unknown key from Q. A future extension could formalise the public-input coset construction and its link to the complex Fourier calculation separately.

## 11. Technical files and numerical details

| File | Role |
| --- | --- |
| [f17qc_algo.html](https://www.agamapoint.com/bitcoin/blog/f17qc_algo.html) | Interface, step links, styles, explanations, and main formulas. |
| [js/f17qc_math.js](https://www.agamapoint.com/bitcoin/blog/js/f17qc_math.js) | Parameters, public grid, zero coset, amplitudes, spectrum, and candidates. |
| [js/f17qc.js](https://www.agamapoint.com/bitcoin/blog/js/f17qc.js) | Controls, connected views, p5 drawing, sampling, and dynamic explanations. |
| [js/agama_functions.js](https://www.agamapoint.com/bitcoin/blog/js/agama_functions.js) | Small-integer arithmetic, inverses, and point operations. |
| [js/p5.min.js](https://www.agamapoint.com/bitcoin/blog/js/p5.min.js) | Local drawing library. |
| [js/md_math.js](https://www.agamapoint.com/bitcoin/blog/js/md_math.js) | Initialises mathematical typesetting with local KaTeX. Dynamic blocks also render formulas directly. |

Phase sums use JavaScript floating-point numbers. Mathematical zeros can therefore appear in memory as tiny nonzero values. The displayed values are rounded; the spectrum uses a threshold of 0.5 to distinguish ideal values close to zero and one. This is not simulated quantum noise.

**Simulate a measurement** uses random 32-bit values supplied by the browser and rejects excess values so reduction modulo 18 does not introduce a small modulo bias. It then selects the surviving v from the calculated spectrum. This does not simulate the physical collapse of a quantum processor.

Checked model properties cover every non-identity public point in this group: zero-coset size 18, Fourier support v=ud, probability normalisation, and scalar recovery from an invertible frequency. Programmatic checks also cover partial congruences, invalid public points, guided-example controls, and dynamic formula typesetting. They do not replace visual inspection in every browser.

## 12. Suggested sequence of further experiments

1. **Reinforcement versus cancellation:** switch between the two relevant buttons and watch the connection between the orange curve and green arrow.
2. **Overlapping waves are not missing waves:** pause during constructive interference and note that all 18 thin curves follow the same path.
3. **Three phases:** select u=5,v=5 and observe three directions around the circle, each occupied six times.
4. **Easy recovery:** u=5 and surviving v=17 determine d=7 from one sample.
5. **Partial recovery:** combine samples (2,14) and (3,3).
6. **No information:** save (0,0) and check that it does not narrow the candidate list.
7. **Another public point:** enter Q=(15,13), equal to G. For u=5, the surviving v is 5, and recovery gives d=1. Remember to find the surviving v again after changing Q.
8. **Return to the defaults:** use Load guided example.

## 13. Related explanations

- [Shor: from factorisation to elliptic-curve keys](https://www.agamapoint.com/bitcoin/blog/202309qc.html) uses a different toy curve in its ECC section: $y^2=x^3+2x+2$ over F17, with order 19. Do not mix its parameters with this demo's.
- [Shor step by step on F17 and F251](https://www.agamapoint.com/bitcoin/blog/202601shf17.html) is this simulation's main mathematical companion and uses the same F17 parameters with order 18.
- [F17 curve foundations](https://www.agamapoint.com/bitcoin/blog/202501f17.html) explains points and point addition.
- [Inverses in F17](https://www.agamapoint.com/bitcoin/blog/f17inv.html) helps with coordinate division modulo 17. Recovery from a Fourier sample here instead needs an inverse modulo 18.
- [Shor's original paper](https://arxiv.org/abs/quant-ph/9508027) includes algorithms for both factorisation and discrete logarithms.
- [Proos and Zalka: Shor's algorithm for elliptic curves](https://arxiv.org/abs/quant-ph/0301141) specifically discusses quantum discrete logarithms on elliptic curves.

## 14. From F17 to F251 and Bitcoin: how long would classical simulation take?

On a small curve, a classical algorithm can reproduce the amplitudes and probabilities of the idealised quantum procedure. F17 is small enough to draw every contribution. **Matching the mathematics of the results does not mean matching the computational cost.** A classical program must obtain, represent, and sum those contributions; an actual quantum algorithm uses coherent registers and interference differently.

The following estimates concern recovery of scalar d from a known public point Q=dG. They assume a full-size, randomly selected key, rather than a faulty nonce, weak password, restricted key interval, or another implementation weakness. They do not concern Bitcoin address preimages or mining.

### 14.1 Field size is not simply the number to raise to a power

The number of scalar states depends on **generator order n**, rather than coordinate modulus p alone:

| Model | Coordinate modulus p | Order n | Pairs (a,b), or n² | Terms in a direct calculation of the complete spectrum, or n³ |
| --- | --- | --- | --- | --- |
| Our F17 | 17 | 18 | 324 | 5,832 |
| OBT F251 | 251 | 252 | 63,504 | 16,003,008 |
| Bitcoin, secp256k1 | $2^{256}-2^{32}-977$ | approximately $2^{256}$ | approximately $2^{512}$ | approximately $2^{768}$ |

For F251, we use y²=x³+7 modulo 251, G=(10,76), order 252, and example public point Q=(14,50). These are the parameters from [our F17/F251 explanation](https://www.agamapoint.com/bitcoin/blog/202601shf17.html).

The secp256k1 parameters, including the generator order, are specified in [Standards for Efficient Cryptography 2 (SEC 2), version 2.0, §2.4.1](https://www.secg.org/sec2-v2.pdf). The exact order is:

```text
n = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141
  = 115792089237316195423570985008687907852837564279074904382605163141518161494337
```

Distinguish F17 → F251 → secp256k1 from the misleading sequence “17 → 251 → 256”. The last number is a **bit count**, not a field size of 256. The secp256k1 order is about 1.16 × 10⁷⁷.

### 14.2 The cost of our particular procedure

The numerical model has several components with different costs:

1. **Multiples of G and Q:** repeated addition prepares them in order n point operations.
2. **Public grid:** n² inputs aG+bQ require approximately n² point additions once the multiples are available.
3. **One frequency pair (u,v):** sum n phase contributions from the zero coset.
4. **One spectrum slice at fixed u:** n possible v values times n contributions, or n² terms.
5. **The complete spectrum:** n² frequency pairs times n contributions, or n³ terms.

For the direct loops used here, the dominant Fourier component scales as

$$
T_{\mathrm{direct}}(n)=O(n^3).
$$

This counts phase terms. Each term includes modular arithmetic, phase calculation, sine, cosine, and accumulation. A point operation, a trigonometric contribution, and a machine instruction are not equally expensive units. Larger parameters also increase the cost of multiword arithmetic.

**This is neither a lower bound for every classical simulation nor the best classical attack.** FFTs and other structured calculations are available; a complete dense two-dimensional transform can reduce the arithmetic operation count to order n² log n. Even n² remains impractical for secp256k1. If the only goal is to recover d, there is no need to construct the entire spectrum.

Our enumeration already prepares multiples of G. Looking up Q in that table would reveal d without the Fourier picture. Similarly, a known zero-coset pair with b=1 already determines d. Complete classical enumeration is a teaching device here, not a hidden efficient attack.

### 14.3 F251 is already more than a theoretical possibility

On 9 December 2026, we benchmarked a simplified numerical core using the demo's local point-arithmetic library, in Node.js 20.15.1 on the available Windows environment. After a warm-up run, we took the median of three measurements:

| Model | Finding the zero coset by scanning n² public inputs | Direct complete spectrum |
| --- | --- | --- |
| F17, n=18 | approximately 1.0 ms | approximately 0.35 ms |
| F251, n=252 | approximately 255 ms | approximately 1,049 ms |

The benchmark precomputed multiples, scanned the public inputs, found the n zero pairs, and summed their complex contributions for every u,v pair. It also checked that the conditional weights across the complete spectrum sum to n, giving total joint probability 1 after division by n.

This measures **the computational core, not a complete browser-based F251 demo**. It excludes storing all interface objects, interface phase-array allocations, mathematical typesetting, rendering, and control responsiveness. Nor can the original F17 file become an F251 demo by changing a number in HTML: the model parameters and graph dimensions must be adapted.

Nevertheless, the benchmark shows that an F251 visualisation is feasible. A responsive version could precompute results when Q changes, read them during animation, and initially show a selected spectrum slice instead of continuously recalculating all 252² cells.

The phase-term count increases from F17 to F251 by exactly

$$
\left(\frac{252}{18}\right)^3=14^3=2744\text{ times}.
$$

The measured time ratio need not equal 2,744 exactly: overhead, JavaScript warm-up, and arithmetic differences have a substantial effect on the small test.

### 14.4 An order-of-magnitude time estimate for secp256k1

For illustration, assume a **hypothetical rate of 10¹² relevant work units per second**. This rate is not a benchmark result or a claim about a particular CPU, GPU, or supercomputer. A work unit means something different for each method; applying the same numerical rate only translates problem size into readable numbers of years.

Use a 365.25-day year, or 31,557,600 seconds:

$$
t_{\mathrm{years}}=\frac{N_{\mathrm{work}}}{10^{12}\cdot31\,557\,600}.
$$

| Procedure | Work scale for n ≈ 2²⁵⁶ | Time at a hypothetical 10¹² corresponding units/s |
| --- | --- | --- |
| Our direct complete-spectrum calculation | $n^3\approx2^{768}$ phase terms | approximately $4.9\times10^{211}$ years |
| Scanning the complete public grid alone | $n^2\approx2^{512}$ point additions | approximately $4.2\times10^{134}$ years |
| Linear search through multiples of G | order $n\approx2^{256}$ point steps | approximately $3.7\times10^{57}$ years for n steps |
| Classical Pollard rho | order $\sqrt n\approx2^{128}$ group operations | approximately $1.1\times10^{19}$ years |

The linear-search row gives the time for n steps; finding a uniform secret scalar in a fixed search order takes approximately n/2 steps on average. For Pollard rho, this is an order-of-magnitude estimate of expected work, ignoring constants and speedups from particular curve symmetries. It is not a completion date or a literal performance comparison of these methods on the same machine.

General classical discrete-logarithm methods, including Pollard rho, are described in the [Handbook of Applied Cryptography, chapter 3, §3.6](https://cacr.uwaterloo.ca/hac/about/chap3.pdf). The √n work scale explains why a 256-bit elliptic curve provides approximately 128-bit classical security, rather than 256-bit security. The relationship between field size and security is also discussed in [SEC 2, §2.1](https://www.secg.org/sec2-v2.pdf).

Extrapolating the F251 rate to Bitcoin using only the n³ ratio would also ignore the cost of 256-bit arithmetic. The enormous figures already establish the limit of the direct procedure; they are not a hardware forecast.

### 14.5 Memory becomes a problem before runtime

Explicitly storing complex amplitudes for just two scalar registers would require order n² entries. At 16 bytes per complex value, using two 64-bit numbers, this gives

$$
M=16n^2\approx16\cdot2^{512}\approx2.1\times10^{155}\ \text{bytes}.
$$

This estimates **a dense representation of two registers**, excluding the output register and working qubits. Even a table of real probabilities using eight bytes per cell would not solve the problem.

Not every simulation needs a dense state. The zero coset has only n nonzero contributions and can be represented sparsely; other specialised representations also exist. But even n≈2²⁵⁶ explicit contributions is an astronomical quantity for Bitcoin. Any structural shortcut must be assessed for whether it really uses only public inputs and whether it already assumes knowledge of d.

### 14.6 Implications for quantum computation and Lean

Our n³ expression is not an estimate of the runtime of the actual quantum Shor algorithm. That algorithm does not gain its speed by running the same classical triple loop a little faster. Its complexity is polynomial in **the bit count log₂ n**, with suitable arithmetic and Fourier implementations. This does not yield a time in seconds without a particular circuit, error model, error correction, and clock rate. The quantum discrete-logarithm approach is described by [Shor](https://arxiv.org/abs/quant-ph/9508027) and, for elliptic curves, by [Proos and Zalka](https://arxiv.org/abs/quant-ph/0301141).

Likewise, our **finite exhaustive Lean proofs** cannot be extended to secp256k1 merely by changing a constant and expecting every input to be checked. Large parameters call for general symbolic proofs, such as the geometric-sum identity, the coset–spectrum relation, and correctness of modular recovery. Checking those proofs should not require enumerating all 2²⁵⁶ scalars. The current `f17qc_algo.lean` verifies a small finite model and exact algebraic certificates; it does not prove an efficient classical attack on Bitcoin.

**Practical conclusion:** F251 is a reasonable next experiment and numerically manageable. The same complete classical enumeration on 256-bit Bitcoin would be infeasible in both time and memory. Even the much more efficient generic classical attack taking order 2¹²⁸ operations is a very different task from the small visualisation a browser can easily animate.
