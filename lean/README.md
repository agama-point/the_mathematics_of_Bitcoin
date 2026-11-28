# Verifying Bitcoin Mathematics Step by Step with Lean

This project explores the mathematics behind Bitcoin through small, executable models and proofs checked by Lean 4. The goal is to build understanding and verification step by step: state a precise property, implement the relevant calculation, and prove what the implementation guarantees.

The first step is **One Byte Toy (OBT)**, an educational eight-bit Bitcoin-inspired model. The second step will focus on **hash functions**. Introductory Lean examples provide the programming and proof techniques used along the way. The current executable examples use Lean 4 without Mathlib.

## Roadmap

| Step | Focus | Status |
|---|---|---|
| 1. OBT | Modular arithmetic, elliptic-curve operations, public keys, and a toy signature equation | Implemented with executable examples and proofs of selected properties |
| 2. Hash functions | Bit and word operations, message processing, and precisely stated properties of a hash implementation | Planned; reference ASH24 code is available in `obt_src/core/ash24.py`, but has not yet been implemented or verified in Lean |

OBT provides small numbers and inspectable calculations as a starting point for studying Bitcoin mathematics. Its curve and signature scheme are educational models. Each stage will distinguish computed examples, formally proved properties, and questions that remain open in the project.

## Documentation

- [Czech introduction to Lean](lean_cz.md) — language basics, types, functions, proofs, tactics, and introductory mathematical examples. Some examples in this broader guide require Mathlib.
- [OBT in Lean — English](obt_lean.md) — setup, file structure, library API, demonstrations, proofs, and their scope.
- [OBT v Leanu — česky](obt_lean_cz.md) — the Czech version of the OBT guide.

OBT Lean source comments, identifiers, and console output are in English.

## What is included

| File or directory | Contents |
|---|---|
| [hello_world.lean](hello_world.lean) | A minimal executable Lean program |
| [example1.lean](example1.lean) | Associativity and commutativity of natural-number addition and multiplication; composing proofs with `calc` and `rw` |
| [example2.lean](example2.lean) | A generic binary tree, recursive mirroring, and inductive proofs that double mirroring restores the tree and mirroring preserves its sum |
| [obt/ecc.lean](obt/ecc.lean) | Reusable modular arithmetic, elliptic-curve points, scalar multiplication, and an educational ESS251 signature model |
| [test_obt.lean](test_obt.lean) | OBT proofs and a console demonstration of keys, signatures, and verification |
| [obt_src/](obt_src/) | Reference Python and JavaScript implementations, examples, and OBT documentation |

## Quick start on Windows

Install Lean using the [official installation guide](https://lean-lang.org/install/), then open PowerShell in this repository:

```powershell
lean --version
lean --run hello_world.lean
lean --run example1.lean
lean --run example2.lean
```

To compile the OBT library and run its demonstration:

```powershell
$env:LEAN_PATH = "."
lean -o obt/ecc.olean obt/ecc.lean
lean --run test_obt.lean
```

Run the demo after successful library compilation. Recompile the library after editing `obt/ecc.lean`; `obt/ecc.olean` is a generated file. The path setting applies to the current PowerShell session.

To check the OBT proofs without running its `main` function:

```powershell
lean test_obt.lean
```

The OBT library and demonstration have been compiled and run with Lean 4.36.0. See either OBT guide for further setup details.

## What the OBT example teaches

The model uses the curve `y² = x³ + 7 mod 251`, with generator `G = (10, 76)` and scalar modulus 252. Coordinate arithmetic modulo 251 and scalar arithmetic modulo 252 serve different purposes.

Lean checks modular inverses, curve membership of every generated multiple in one cycle, the computed generator cycle and its minimal positive length, and cancellation with opposite points. It also checks reference vectors and a concrete signing example. Symbolic proofs establish the identity behavior of the point at infinity and show that verification depends only on the hash remainder modulo 252.

The demo makes a limitation visible: the example signature rejects a hash increased by 1 but accepts the original hash increased by 252, because the verification challenge is unchanged.

These are proofs of the statements written in the files, not a cryptographic security guarantee or a complete formalization of the curve's group laws. ASH24, address encoding, mnemonic encoding, transactions, mining, and consensus are outside the current Lean model. The [English OBT guide](obt_lean.md) explains the exact proof scope and differences between the reference implementations.
