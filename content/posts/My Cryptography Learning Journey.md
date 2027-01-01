---
title: "Learning cryptography: videos and maths"
description: "The videos and short maths notes I used to learn modular arithmetic, RSA, Diffie-Hellman, Feistel ciphers, DES and AES, in the order I took them."
date: 2023-12-20T00:00:00
lastmod: 2025-12-09 12:19:08
tags: ["cryptography", "RSA", "Diffie-Hellman", "security"]
categories: ["Guide"]
draft: false
---
I'm a cybersecurity student, and this is the order in which I learned cryptography: number theory first, then RSA and Diffie-Hellman, then Feistel ciphers, DES and AES. Each part has the videos I used and a short note on the maths. The numbers are small on purpose. Real systems use tested libraries and padding, never RSA written by hand.


## 2. Cryptography Basics

These videos helped me understand core concepts:
- Crypto Basics Part 1  
  {{< youtube 6_Cxj5WKpIw "Crypto basics, part 1" >}}
  
- Crypto Basics Part 2  
  {{< youtube Xb4_VT4y9kQ "Crypto basics, part 2" >}}

- For the maths (modular arithmetic, prime numbers, GCD, Euler's totient function and theorem, Fermat's little theorem, groups and fields), start with this <a href="https://www.youtube.com/playlist?list=PLBlnK6fEyqRjjeHdm0cwu6E-nhhEluuVA" target="_blank" rel="noopener">playlist on the maths of cryptography →</a>

## 3. Maths for RSA

### Modular Exponentiation
When an exponent is very large, you **cannot calculate (a^b) directly**, so you apply modular arithmetic shortcuts. The method you choose depends on the type of modulus and numbers involved.

The task is always the same: find a^b mod m.

1. **Always works: fast modular exponentiation** (square and multiply). You finish with it in every case below.
2. **m is prime and does not divide a: Fermat's little theorem.** a^(m−1) = 1 (mod m), so you may replace b by b mod (m−1). Example: 2^100 mod 13. 100 mod 12 = 4, so the answer is 2^4 = 16 = 3 (mod 13).
3. **gcd(a, m) = 1: Euler's theorem.** a^φ(m) = 1 (mod m), so you may replace b by b mod φ(m). Fermat's theorem is the special case in which m is prime. Example: 3^103 mod 10. φ(10) = 4 and 103 mod 4 = 3, so the answer is 3^3 = 27 = 7 (mod 10).
4. **m splits into factors that share no divisor: the Chinese remainder theorem.** Work out the result for each factor, then combine. Example: 2^100 mod 15. It is 1 mod 3 and 1 mod 5, so it is 1 mod 15.
5. **The exponent is itself a power: reduce the exponent first,** with rule 2 or 3. If gcd(a, m) is not 1, use a^b = a^((b mod φ(m)) + φ(m)) (mod m). It holds when b is at least log2(m).

Check the condition before you use a rule. 7^12 mod 7 is 0, not 1, because 7 divides 7.



- The one video you need:
  {{< youtube r5_65lLtHkA "Fast modular exponentiation: the one video you need" >}}

Now, extra videos for more clarity:
- Fast Modular Exponentiation Part 1
  {{< youtube 8r4-5k-o1QE "Fast modular exponentiation, part 1" >}}
- Fast Modular Exponentiation Part 2
  {{< youtube 1ozP3lEnCjU "Fast modular exponentiation, part 2" >}}


## 4. Public-key cryptography

Understanding public/private keys:
- Public Key Cryptography Explained  
  {{< youtube GSIDS_lvRv4 "Public-key cryptography explained" >}}

### Diffie-Hellman and RSA
This playlist covers both, with worked examples:
<br>
<a href="https://www.youtube.com/playlist?list=PLbg3ZX2pWlgLoapF5VvM_8h5OR-XW9pbr" target="_blank">Watch Complete RSA Playlist →</a>

<p>
In RSA, d is the inverse of e modulo φ(n): e·d = 1 (mod φ(n)). It exists only if gcd(e, φ(n)) = 1. The extended Euclidean algorithm finds it. Small example: φ(n) = 40 and e = 3 give d = 27, because 3 · 27 = 81 = 1 (mod 40).
</p>

---

## 5. Symmetric cryptography
### Feistel cipher
{{< youtube FGhj3CGxl8I "Feistel cipher" >}}

### Modes of Operation
{{< youtube Rk0NIQfEXBA "Modes of operation" >}}

### DES

DES is broken: its key has only 56 bits and can be found by trying them all. Learn it for its structure, and use AES in real work.

<details>
<summary>Click to expand DES videos</summary>

{{< youtube 8B1rN1rnTiU "DES, part 1" >}}
{{< youtube sL0gD1N-kfM "DES, part 2" >}}
{{< youtube 6Sycf0wI_q8 "DES, part 3" >}}
{{< youtube khFqzQVuYRQ "DES, part 4" >}}

</details>

### Galois Field

<details>
<summary>Click to expand Galois Field videos</summary>

{{< youtube 7LUSNIQWyqo "Galois field, part 1" >}}
{{< youtube -WGc4VapKj0 "Galois field, part 2" >}}
{{< youtube -R5TK6fg03Q "Galois field, part 3" >}}
{{< youtube TYSRVMGlCDI "Galois field, part 4" >}}
{{< youtube wzP5TBNLiCs "Galois field, part 5" >}}
{{< youtube 97pV8noO3mI "Galois field, part 6" >}}

</details>

### AES

Start with this one:
{{< youtube C4ATDMIz5wc "AES: start here" >}}

<details>
<summary>Click to expand AES Full Working videos</summary>
The full working, step by step:
{{< youtube o-MZgVJP-rI "AES in detail, part 1" >}}
{{< youtube FRWkzxI1Fcw "AES in detail, part 2" >}}
{{< youtube 4Kfasc_wN-U "AES in detail, part 3" >}}
{{< youtube dkmR5k_UJ-0 "AES in detail, part 4" >}}
</details>

---

That is the whole path. If a link is dead or a rule is wrong, tell me: contact@harshdeepsingh.in.