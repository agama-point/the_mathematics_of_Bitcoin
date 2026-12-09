# Verifying Bitcoin Mathematics Step by Step with Lean

This project explores the mathematics behind Bitcoin through small, executable models and proofs checked by Lean 4. The goal is to build understanding and verification step by step: state a precise property, implement the relevant calculation, and prove what the implementation guarantees.

The project starts with **One Byte Toy (OBT)**, an educational eight-bit Bitcoin-inspired model, and includes **F17 QC**, an exact finite verification companion to a Fourier-interference visualisation. The next planned step focuses on **hash functions**. Introductory Lean examples provide the programming and proof techniques used along the way. The current executable examples use Lean 4 without Mathlib.

## Roadmap

| Step | Focus | Status |
|---|---|---|
| 1. OBT | Modular arithmetic, elliptic-curve operations, public keys, and a toy signature equation | Implemented with executable examples and proofs of selected properties |
| 2. F17 QC | F17 point arithmetic, hidden cosets, exact phase-sum certificates, and modular private-scalar recovery | Implemented as a standalone Lean file; see [English](f17qc.md) and [Czech](f17qc_cz.md) guides |
| 3. Hash functions | Bit and word operations, message processing, and precisely stated properties of a hash implementation | Planned; reference ASH24 code is available in `obt_src/core/ash24.py`, but has not yet been implemented or verified in Lean |

OBT provides small numbers and inspectable calculations as a starting point for studying Bitcoin mathematics. Its curve and signature scheme are educational models. Each stage will distinguish computed examples, formally proved properties, and questions that remain open in the project.

## Documentation

- [Czech introduction to Lean](lean_cz.md) — language basics, types, functions, proofs, tactics, and introductory mathematical examples. Some examples in this broader guide require Mathlib.
- [OBT in Lean — English](obt_lean.md) — setup, file structure, library API, demonstrations, proofs, and their scope.
- [OBT v Leanu — česky](obt_lean_cz.md) — the Czech version of the OBT guide.
- [F17 QC — interactive demo on the AgamaPoint blog](https://www.agamapoint.com/bitcoin/blog/f17qc_algo.html) — waves, Fourier interference, and private-scalar recovery.
- [F17 QC — local interactive demo](file:///D:/data_codex/agama_blog/blog/f17qc_algo.html) — waves, Fourier interference, and private-scalar recovery.
- [F17 QC — English](f17qc.md) — visualisation guide, worked default example, Fourier mathematics, and scaling from F17 to F251 and Bitcoin.
- [F17 QC — česky](f17qc_cz.md) — the Czech version of the F17 QC guide.

OBT Lean source comments, identifiers, and console output are in English.

## What is included

| File or directory | Contents |
|---|---|
| [example1.lean](example1.lean) | Associativity and commutativity of natural-number addition and multiplication; composing proofs with `calc` and `rw` |
| [example2.lean](example2.lean) | A generic binary tree, recursive mirroring, and inductive proofs that double mirroring restores the tree and mirroring preserves its sum |
| [obt/ecc.lean](obt/ecc.lean) | Reusable modular arithmetic, elliptic-curve points, scalar multiplication, and an educational ESS251 signature model |
| [test_obt.lean](test_obt.lean) | OBT proofs and a console demonstration of keys, signatures, and verification |
| [f17qc_algo.lean](f17qc_algo.lean) | Standalone F17 QC model with 34 checked theorems, exact algebraic phase-sum certificates, and scalar recovery; guides: [English](f17qc.md), [Czech](f17qc_cz.md) |
| [obt_src/](obt_src/) | Reference Python and JavaScript implementations, examples, and OBT documentation |

## Quick start

Install Lean using the [official installation guide](https://lean-lang.org/install/) for your operating system. Open a new terminal after installation, and run the commands below from the repository root (the directory containing `test_obt.lean`). No Mathlib installation or Lake configuration is required.

### Windows (PowerShell)

Open PowerShell in the repository folder, or navigate to it, for example:

```powershell
cd D:\data_codex\lean
```

Check Lean and run the introductory examples:

```powershell
lean --version
lean --run example1.lean
lean --run example2.lean
```

To compile the OBT library and run its demonstration:

```powershell
$env:LEAN_PATH = "."
lean -o obt/ecc.olean obt/ecc.lean
lean --run test_obt.lean
```

If Lean was installed through Elan but PowerShell cannot find it, add its default location to the current session and try again:

```powershell
$env:Path = "$env:USERPROFILE\.elan\bin;$env:Path"
lean --version
```

### Linux (Bash)

Open a terminal in the repository folder. Check Lean and run the introductory examples:

```bash
lean --version
lean --run example1.lean
lean --run example2.lean
```

Compile the OBT library and run the demo if compilation succeeds:

```bash
export LEAN_PATH="."
lean -o obt/ecc.olean obt/ecc.lean && lean --run test_obt.lean
```

If Lean was installed through Elan but the shell cannot find it, add its default location to the current session:

```bash
export PATH="$HOME/.elan/bin:$PATH"
lean --version
```

### macOS (Zsh or Bash)

Open Terminal in the repository folder. Check Lean and run the introductory examples:

```sh
lean --version
lean --run example1.lean
lean --run example2.lean
```

Compile the OBT library and run the demo if compilation succeeds:

```sh
export LEAN_PATH="."
lean -o obt/ecc.olean obt/ecc.lean && lean --run test_obt.lean
```

If Lean was installed through Elan but the shell cannot find it, add its default location to the current session:

```sh
export PATH="$HOME/.elan/bin:$PATH"
lean --version
```

### Checking proofs and rebuilding

On all three platforms, run the demo only after successful library compilation. Recompile the library after editing `obt/ecc.lean`; `obt/ecc.olean` is a generated file. The environment settings above apply to the current terminal session.

After compiling the library and setting `LEAN_PATH`, check the OBT proofs without running its `main` function:

```text
lean test_obt.lean
```

The OBT library and demonstration have been compiled and run on Windows with Lean 4.36.0. The Linux and macOS commands use the same Lean workflow with their shell syntax; they have not been executed on those platforms in this project. See either OBT guide for further details about the model and proofs.

### Running F17 QC

The F17 QC file is standalone: it does not import `obt/ecc.lean`, need its compiled `.olean` file, or require `LEAN_PATH`, Mathlib, or a Lake project. From the repository root, the same commands work in PowerShell, Bash, and Zsh:

```text
lean f17qc_algo.lean
lean --run f17qc_algo.lean
```

The first command checks all proofs; the second also prints the default public-point example and recovery results. Both checking and execution have succeeded on Windows with Lean 4.36.0. The numerical results include constructive coefficient 18, cancellation coefficient 0, and recovery of `d = 7` from `(u,v) = (5,17)` or from the combined partial samples `(2,14)` and `(3,3)`.

Read the [English guide](f17qc.md) or [Czech guide](f17qc_cz.md) for the visualisation, equations, complete example tables, and classical scaling estimates.

## What the OBT example teaches

The model uses the curve `y² = x³ + 7 mod 251`, with generator `G = (10, 76)` and scalar modulus 252. Coordinate arithmetic modulo 251 and scalar arithmetic modulo 252 serve different purposes.

Lean checks modular inverses, curve membership of every generated multiple in one cycle, the computed generator cycle and its minimal positive length, and cancellation with opposite points. It also checks reference vectors and a concrete signing example. Symbolic proofs establish the identity behavior of the point at infinity and show that verification depends only on the hash remainder modulo 252.

The demo makes a limitation visible: the example signature rejects a hash increased by 1 but accepts the original hash increased by 252, because the verification challenge is unchanged.

These are proofs of the statements written in the files, not a cryptographic security guarantee or a complete formalization of the curve's group laws. ASH24, address encoding, mnemonic encoding, transactions, mining, and consensus are outside the current Lean model. The [English OBT guide](obt_lean.md) explains the exact proof scope and differences between the reference implementations.

## What the F17 QC example verifies

The model uses `y² = x³ + 7 mod 17`, generator `G = (15, 13)` of order 18, and default public point `Q = (10, 15)`. Coordinates use F17; scalar and frequency arithmetic uses Z18. The existing OBT library fixes its field at 251, so F17 QC follows the same arithmetic style in a separate namespace instead of reusing incompatible point operations.

Its 34 theorems check modular inverses, the generator's exact cycle, generated-point validity and distinctness, the default public-function relation, and the zero coset. Exact integer polynomial remainders modulo `X⁶ − X³ + 1` certify phase-sum reinforcement or cancellation for every one of the default example's 324 frequency pairs. Further theorems check integer normalisation weights, scalar recovery, partial-sample intersection, and uniqueness for every invertible frequency in Z18.

The complex-root interpretation, complex QFT, Born rule, general curve group laws, and quantum circuit costs are not formalised in this file. It provides exact finite and algebraic certificates, not a quantum run or a proof of an efficient classical attack on Bitcoin. The [English](f17qc.md) and [Czech](f17qc_cz.md) guides distinguish the visualisation's mathematical derivation from the Lean file's formal scope.
