# One Byte Toy (OBT)

**One Byte Toy is a miniature Bitcoin-inspired system for exploring how keys, signatures, transactions and blocks fit together.** You can draw every public key on one screen, follow a hash through three bytes of memory and see exactly what Bob checks when Alice signs a payment.

[Explore One Byte Toy](https://www.agamapoint.com/bitcoin/one-byte-toy/) · [Open OBT Lab](https://www.agamapoint.com/bitcoin/one-byte-toy/obt_lab.html) · [Read the Bitcoin Journal](https://www.agamapoint.com/bitcoin/blog/)

> OBT uses deliberately small, insecure cryptographic primitives. Use toy data only. Never enter a real private key or seed phrase.

## Why one byte?

Each coordinate on the OBT curve ranges from 0 to 250 and fits in a single byte. The curve has the same equation form as Bitcoin’s secp256k1, but over a much smaller field.

$$y^2 \equiv x^3 + 7 \pmod{251}$$

Start with the generator **G = (10, 76)**. The private key is a number *d* that tells you how many times to add G, starting from the point at infinity. The public key is the point where you land.

| Private key *d* | Public key *Q = d ⋅ G* |
| ---: | --- |
| 1 | (10, 76) |
| 2 | (201, 16) |
| 3 | (41, 144) |
| 251 | (10, 175) |

The distinction between **251** and **252** matters. Coordinates wrap modulo 251. The generator visits all 251 finite points before the next addition brings it back to the point at infinity, so its order is 252.

In the [interactive playground](https://www.agamapoint.com/bitcoin/one-byte-toy/#playground), opposite edges of the coordinate grid meet to form a torus. Drag it to rotate the view. Move the slider to follow the sequence G, 2G, 3G and beyond.

## Try a payment in OBT Lab

1. **Choose a key.** In [Keys](https://www.agamapoint.com/bitcoin/one-byte-toy/obt_lab.html#keys), set Alice’s private key to 3. Check that the public point is (41, 144).
2. **Hash the message.** In [Hash](https://www.agamapoint.com/bitcoin/one-byte-toy/obt_lab.html#hash), enter `Pay Bob 3` and set the baseline. ASH24 produces `A5A21D`. Flip the last bit to get `Pay Bob 2`. The new digest is `764B33`. Fourteen of the 24 output bits changed.
3. **Sign the original.** Restore the baseline, then choose [Sign & send to Bob](https://www.agamapoint.com/bitcoin/one-byte-toy/obt_lab.html#sign). Step through the ESS251 calculation.
4. **Check the signature.** In [Verify](https://www.agamapoint.com/bitcoin/one-byte-toy/obt_lab.html#verify), Bob uses the received message, Alice’s public key and the signature. Change the received message and watch the two paths diverge. Restore it to bring the rings back together.

For a surprise, [find a collision](https://www.agamapoint.com/bitcoin/one-byte-toy/obt_lab.html#experiments). Sign the first message and verify the second. This time Bob accepts a different message because both produce exactly the same 24-bit digest.

## Check the experiments in Lean 4

The [Lean examples](../lean/README.md#ash24-in-one-byte-toy) let you repeat Alice and Bob’s experiment offline. The [payment walkthrough](../lean/example_ash24.lean) prints the three state bytes after each block, then feeds the digest into the [ESS251 model](../lean/obt/ecc.lean).

How long can a message be before two different inputs share a digest? The [ASH24 implementation and proofs](../lean/obt/ash24.lean) show that every pair of distinct two-byte messages has different digests. The [tests](../lean/test_ash24.lean) show exactly where two three-byte messages first reach the same state. Both end at `FC0089`.

For the curve calculations behind the torus, see [OBT in Lean](../lean/obt_lean.md) and the [public key and signature examples](../lean/test_obt.lean).

## Explore the code on GitHub

| Repository | What to explore |
| --- | --- |
| [agama-point/obt_wallet](https://github.com/agama-point/obt_wallet) | How the browser wallet selects unspent outputs, builds transactions and submits them to the backend. |
| [agama-point/obt_app](https://github.com/agama-point/obt_app) | How the application communicates with a hardware signer and handles a payment with change. |
| [agama-point/Bit-Block-Rithm](https://github.com/agama-point/Bit-Block-Rithm) | How the BBR backend verifies transactions, maintains the toy blockchain and exposes its API. |

## Read the story behind the experiments

The [AgamaPoint Bitcoin Journal](https://www.agamapoint.com/bitcoin/blog/) follows the project from small elliptic curves to a working toy wallet.

- [One Byte Toy](https://www.agamapoint.com/bitcoin/blog/202511obt.html) introduces the system and the journey of a payment.
- [F17](https://www.agamapoint.com/bitcoin/blog/202501f17.html) starts with the four-bit key example from *Matematika Bitcoinu*. [From F17 to F251](https://www.agamapoint.com/bitcoin/blog/202512f251.html) carries the arithmetic over to the OBT curve.
- [Inside ASH24](https://www.agamapoint.com/bitcoin/blog/202511hash.html) traces a single changed bit through the hash. The [technical notes in Czech](ash24_202612_cz.md) include test vectors, diffusion measurements and a three-byte collision.
- [Bit·Block·Rithm](https://www.agamapoint.com/bitcoin/blog/202512bbr.html) and [OBT Wallet](https://www.agamapoint.com/bitcoin/blog/202602obtw.html) connect the mathematics to transactions and blocks.
- [Core Ideas Papers](https://www.agamapoint.com/bitcoin/blog/202606cip.html) describe byte mnemonics, Toy32 addresses and signed transactions.
- [Shor on F17 and F251](https://www.agamapoint.com/bitcoin/blog/202601shf17.html) explores key recovery. [Five bits, six bits](https://www.agamapoint.com/bitcoin/blog/202602qc56.html) examines what small quantum experiments actually demonstrated.
