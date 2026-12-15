# OBT in Lean

This project demonstrates the elliptic-curve arithmetic and ESS251 signature equation used by One Byte Toy (OBT). It combines executable code with proofs checked by Lean. It uses Lean 4 alone; Mathlib and Python are not required to run the Lean demo.

The Lean programs, comments, identifiers, and console output are in English. A Czech version of this guide is available in [obt_lean_cz.md](obt_lean_cz.md).

## Run on Windows

Open PowerShell in the repository root, where `test_obt.lean` lives. Check that Lean is available:

```powershell
cd D:\data_codex\lean
lean --version
```

If Lean is installed through Elan but this terminal cannot find it, update the current terminal's path:

```powershell
$env:Path = "$env:USERPROFILE\.elan\bin;$env:Path"
```

Compile the library, then run the demonstration:

```powershell
$env:LEAN_PATH = "."
lean -o obt/ecc.olean obt/ecc.lean
lean --run test_obt.lean
```

Run the second command only if library compilation succeeds. Recompile the library whenever `obt/ecc.lean` changes; importing it loads the generated `obt/ecc.olean` file. `LEAN_PATH` tells Lean where to find this local module. These environment settings apply to the current PowerShell session.

To check the proofs without running the console demonstration:

```powershell
lean test_obt.lean
```

The demo has been compiled and run successfully with Lean 4.36.0. No Lake project configuration is currently required by this workflow.

## File structure

```text
lean/
├── obt/
│   ├── ecc.lean           # Arithmetic and reusable ESS251 model
│   └── ecc.olean          # Generated compiled module; do not edit
├── test_obt.lean          # Proofs and executable demonstration
├── obt_lean.md            # English guide
├── obt_lean_cz.md         # Czech guide
└── obt_src/              # Reference Python, JavaScript, and documentation
    ├── core/ess251.py
    ├── core/ash24.py
    └── py_obt_cip/
        └── obt_address/
            ├── ess251.js
            └── obt_address_cz.md
```

The earlier `hello_world.lean`, `example1.lean`, and `example2.lean` are independent introductory examples, not dependencies of OBT.

## Mathematical model

The curve is:

```text
y² = x³ + 7 mod 251
G = (10, 76)
n = 252
```

The main generator follows the address documentation and JavaScript implementation. The Python core uses `(1, 192)` instead; the Lean library exposes it separately as `pythonG`, with its own regression examples. Public keys from these two generators generally differ.

Coordinates use `Fin 251`, whose values range from 0 to 250. Coordinate arithmetic is modulo **251**, while the public-key and signature scalar calculations use modulo **252**. Neither is ordinary byte arithmetic modulo 256. A `Point` is either an affine coordinate pair or the point at infinity `O`.

`Point` enforces coordinate bounds, but does not enforce curve membership. `onCurve` expresses that additional property. In particular, `point x y` reduces coordinates modulo 251 rather than rejecting out-of-range inputs.

## Library API

All definitions are in namespace `OBT`.

| Definitions | Purpose |
|---|---|
| `F`, `f` | Bounded field coordinates and reduction modulo 251 |
| `fadd`, `fsub`, `fmul`, `finv` | Modular arithmetic; inverse uses exponent 249 |
| `Point`, `point`, `onCurve` | Point representation, construction, and curve predicate |
| `neg`, `add` | Point negation, addition, and doubling |
| `mulRaw` | Double-and-add without reducing the input scalar |
| `order`, `mul` | Constant 252 and scalar multiplication after reduction modulo 252 |
| `G`, `pythonG`, `publicKey` | Generators and public-key derivation |
| `Signature`, `nonce`, `sign`, `verify` | Educational ESS251 signing and verification |
| `describe` | Readable point output |

`finv 0` returns zero; the inverse proof explicitly excludes zero. Point addition handles its zero-denominator cases separately. `mul` is intended for the fixed model; it is not a generic operation for arbitrary curves or arbitrary group orders.

## What Lean proves

| Proof | Exact scope |
|---|---|
| `infinity_add`, `add_infinity` | `O + P = P` and `P + O = P` for every representable point |
| `inverse_correct` | Every nonzero element of `Fin 251` multiplied by its computed inverse gives 1 |
| `generator_valid` | The documented generator satisfies the curve equation |
| `invalid_point_rejected` | `(1, 1)` does not satisfy the curve equation; this is a predicate proof, not an API rejection |
| `documented_key_123` | `123G = (203, 68)`, matching the address documentation |
| `python_double`, `python_key_27` | The Python generator gives `2G = (209, 26)` and `27G = (230, 182)` |
| `all_public_keys_valid` | All multiples `kG`, for `0 ≤ k < 252`, lie on the curve |
| `generator_cycle`, `generator_order_exact` | `252G = O` and no positive smaller scalar gives `O` |
| `all_public_keys_cancel` | `P + (-P) = O` for all 252 generated multiples |
| Two anonymous `example` proofs | Commutativity and associativity for the particular points written in the file |
| `alice_signature_valid` | Alice's specific demonstration signature verifies |
| `changed_hash_rejected` | That signature fails when its hash is increased by 1 |
| `congruent_hash_accepted` | That signature still verifies when its hash is increased by 252 |
| `same_challenge_same_verification` | For any public point, signature, and two hashes with the same remainder modulo 252, verification returns the same result |

The cycle proof uses `mulRaw 252 G`. Using `mul 252 G` would reduce 252 to zero before point arithmetic, which would not establish the actual generator cycle.

`by decide` constructs a proof of a decidable proposition that Lean's kernel checks. Quantification over `Fin 252` exhaustively covers the finite range; it is not random testing. Other proofs use symbolic reduction and rewriting (`rfl`, `cases`, `rw`). The files use neither `sorry` nor `native_decide`.

The test file raises the recursion limit and disables the heartbeat limit for these finite computations. This changes resource limits, not the propositions being proved.

## Signature demonstration

The input hash for `Agama123` is taken from the original ASH24 example:

```text
private key d = 111
hash h = 0x06eab2 = 453298
public key Q = dG = (114, 20)
challenge e = h mod 252 = 202
nonce k = (h XOR 0x55) mod 252 = 3
R = kG = (41, 144)
s = (k + ed) mod 252 = 249
```

The nonce function substitutes 1 if the computed nonce is zero. Verification compares `sG` with `R + eQ`; both are `(41, 107)` in this example. The console prints these intermediate values, selected multiples of `G`, and:

```text
Original hash: true
Hash + 1:     false
Hash + 252:   true (same e!)
```

The last line demonstrates an actual limitation: verification depends on the hash only through its remainder modulo 252. It does not establish an ASH24 collision, since the demo changes the numeric hash input rather than finding two messages with identical ASH24 outputs.

## Scope and source agreement

The arithmetic vectors and Alice's hash, public key, signature, and three verification results were compared with the supplied Python implementation, using `(10, 76)` for the main OBT generator. This is a cross-language regression comparison, not a formal proof of equivalence between the Python and Lean programs.

The Lean signature stores `R` and `s`. The unused `r` field in the original format is omitted. Verification follows the JavaScript equality check, including its treatment of infinity; the Python verifier additionally rejects an infinity result. The demonstrated signature has finite verification points, so both agree for the examples above.

Current proofs do not establish general curve group laws, closure of addition for every valid point pair, or signing correctness for every key and hash. They also do not prove that the curve has exactly 252 points: the generator-cycle statements concern the implemented scalar calculation. There is no formal cryptographic security claim.

[ASH24](obt/ash24.lean) is implemented separately. The [payment example](example_ash24.lean) passes its digest to this ECC model. Toy32 addresses, mnemonic encoding, transactions, mining, consensus, and networking remain outside this Lean model. The educational lesson is to distinguish executable examples, finite exhaustive proofs, general symbolic proofs, and explicitly unproved properties.
