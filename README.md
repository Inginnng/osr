# Open Science Reciprocity License 1.0 (`OSR-1.0`)

![License: OSR-1.0](./badge.svg)

**English** | [简体中文](./README_CN.md)

> **MIT freedom for all software and human use. Reciprocal scientific freedom for AI model training.**

**`OSR-1.0`** is a plain, non-discriminatory license designed to prevent **scientific ladder-pulling**: closed AI labs ingesting public code, research papers, documentation, and benchmarks to train frontier models, while contractually or technically prohibiting external researchers from using those models for foundational AI and pre-training research.

---

## Why `OSR-1.0` Instead of `"MIT + No [Company]"`?

Entity-named protest licenses (such as `MITNC`) express justified frustration, but suffer from three structural flaws that `OSR-1.0` resolves:

| Dimension | Entity-Named Blacklist (`MIT + No X`) | **`OSR-1.0` (Open Science Reciprocity)** |
| :--- | :--- | :--- |
| **Target** | Names one specific company | **Names zero companies** — defines a universal rule of scientific reciprocity |
| **Industry Contagion** | Fails the moment *another* closed lab copies the exact same pre-training research ban | **Future-proof**: any lab adopting asymmetric scientific restrictions automatically loses training rights |
| **Affiliate Loopholes** | Vulnerable to corporate restructuring or third-party dataset intermediaries | **Follows the resulting model**: applies to *any* AI system trained in whole or in part on the Work |
| **Policy Leverage** | Permanent blacklist with no off-ramp | **GPL-style automatic cure**: compliance restores automatically if a lab drops its research ban or releases open weights |

---

## Full License Text

```text
Open Science Reciprocity License 1.0 (OSR-1.0)
==============================================

Copyright (c) <YEAR> <COPYRIGHT HOLDERS>

1. Definitions
--------------
"Work" means the software, source code, documentation, research prose,
datasets, benchmarks, or other copyrightable material distributed under this
License.

"AI System" means any machine-learning model, neural network, foundation model,
or automated inference service trained, pre-trained, fine-tuned, aligned,
evaluated, or distilled (in whole or in part, directly or via synthetic
outputs) using the Work.

"Foundational AI Research" means lawful scientific or engineering inquiry into
machine-learning systems, expressly including model architecture design,
tokenization, training data curation and filtering, optimization algorithms,
scaling-law estimation, pre-training methodology, weight inspection, and
reproducible benchmarking.

"Standard Software Use" means any act of running, compiling, linking, copying,
modifying, merging, publishing, distributing, sublicensing, or selling copies
of the Work other than for training or aligning an AI System.

2. Unrestricted Software & Human Grant (MIT Baseline)
-----------------------------------------------------
Permission is hereby granted, free of charge, to any person or entity obtaining
a copy of the Work, to deal in the Work without restriction for all Standard
Software Use, including without limitation the rights to use, copy, modify,
merge, publish, distribute, sublicense, and/or sell copies of the Work, and to
permit persons to whom the Work is furnished to do so, subject only to keeping
the above copyright notice and this permission notice in all copies or
substantial portions of the Work.

3. Conditional Grant for AI Training & Text and Data Mining (Scientific Reciprocity)
------------------------------------------------------------------------------------
Text and Data Mining (TDM) and AI System training rights are expressly reserved
by the Copyright Holders, including pursuant to Article 4(3) of Directive (EU)
2019/790 and Article 53(1)(c) of Regulation (EU) 2024/1689 (EU AI Act).

Notwithstanding this reservation, a royalty-free, worldwide, non-exclusive
license to perform TDM and to train, fine-tune, align, or evaluate an AI System
on the Work is hereby granted to any person or entity, PROVIDED THAT every
resulting AI System made available to third parties (whether via weights, API,
hosted application, or commercial service) satisfies at least ONE of the
following reciprocity conditions at all times:

  (a) Open Weights Parity: The complete model weights, tokenizer configuration,
      and inference architecture required to execute and study the AI System
      are publicly released under an unrestricted open license; OR

  (b) Open Science Parity (No Ladder-Pulling): Neither the Terms of Service,
      Acceptable Use Policy, commercial agreements, nor intentional behavioral
      or technical refusal filters of the AI System prohibit, restrict,
      penalize, or throttle external users from using the AI System to conduct
      Foundational AI Research—where such capabilities remain available to the
      provider's own internal researchers, affiliates, or commercial partners.

4. Automatic Termination & Cure
-------------------------------
If a provider deploys, markets, or updates an AI System trained in whole or in
part on the Work (or updates its policies) in violation of Section 3, all TDM
and AI training permissions granted under Section 3 terminate automatically and
retroactively for that provider and its corporate affiliates.

Automatic Reinstatement (Cure): All permissions under Section 3 are
automatically reinstated if, within thirty (30) days of public policy change or
written notice, the provider permanently brings the AI System into compliance
with either Section 3(a) (Open Weights Parity) or Section 3(b) (Open Science
Parity).

5. No Warranty
--------------
THE WORK IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE WORK OR THE USE OR OTHER DEALINGS IN THE WORK.
```

---

## How to Adopt

### 1. Drop `LICENSE` into your repository

```bash
curl -fsSL https://raw.githubusercontent.com/Inginnng/osr/main/LICENSE -o LICENSE
```

Replace `<YEAR>` and `<COPYRIGHT HOLDERS>` at the top of `LICENSE`.

*(Dual-Licensing Tip: If your library's executable code must remain under an unmodified OSI license such as `MIT` or `Apache-2.0` for downstream Linux distro packaging, keep your code under `MIT` and apply `OSR-1.0` to your documentation, benchmarks, research prose, and datasets via `LICENSE-DOCS`.)*

### 2. Add the badge to your `README.md`

```markdown
[![License: OSR-1.0](https://raw.githubusercontent.com/Inginnng/osr/main/badge.svg)](https://github.com/Inginnng/osr)
```

---

## FAQ

**Who qualifies automatically for free AI training under `OSR-1.0`?**  
- Every **open-weights** release (academic, community, or commercial) qualifies automatically under **Section 3(a)**.
- Every **proprietary / API model** that does *not* impose asymmetric prohibitions on foundational and pre-training AI research qualifies automatically under **Section 3(b)**.

**Who loses AI training rights?**  
Only closed-weights providers that restrict external users from conducting lawful foundational AI research (tokenizers, data curation, architectures, optimizers, scaling laws, pre-training) while retaining unrestricted capabilities internally.

**Is `OSR-1.0` OSI-certified "Open Source"?**  
No license that places conditions on AI training qualifies under a strict reading of OSD #6 (*No Discrimination Against Fields of Endeavor*). Unlike entity-named blacklists (which also target specific named organizations), `OSR-1.0` is a **non-discriminatory reciprocal commons license** (similar in philosophy to Copyleft): anyone enjoys automatic permission so long as they uphold scientific reciprocity.

**What about technical enforcement (`tdmrep.json`, HTTP headers) or black-box scraping forensics?**  
To keep this repository strictly focused on the license text itself, technical enforcement and forensic auditing live in two separate, license-agnostic projects:
- **[`tdmrep`](https://github.com/Inginnng/tdmrep)** — W3C `TDMRep` & ODRL 2.2 machine-readable headers, edge configs, and EU AI Act Art. 53 compliance verifier.
- **[`canary-trap`](https://github.com/Inginnng/canary-trap)** — High-entropy synthetic canary traps and black-box LLM memorization probes for detecting `robots.txt` circumvention.

*Disclaimer: Provided for open-science licensing and rights reservation; does not constitute formal legal advice.*
