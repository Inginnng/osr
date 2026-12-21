# OSR — Open Science Reciprocity (`OSR-1.0`) & W3C `TDMRep` Toolkit

![OSR-1.0 License](./assets/badge-osr-1.0.svg)
![EU AI Act Art. 53 TDMRep](./assets/badge-tdmrep-art53.svg)
[![CI](https://github.com/Inginnng/osr/actions/workflows/ci.yml/badge.svg)](https://github.com/Inginnng/osr/actions/workflows/ci.yml)

**English** | [简体中文](./README_CN.md)

**OSR (`OSR-1.0`)** is a non-discriminatory **Open Science Reciprocity** protocol and zero-dependency W3C `TDMRep` / **EU AI Act Article 53(1)(c)** enforcement toolkit.

It ensures that any AI lab training on public code, research prose, documentation, or benchmarks cannot **pull up the ladder**—ingesting the open commons while contractually banning external researchers from conducting foundational LLM pre-training, architecture, tokenizer, optimizer, or scaling-law research.

---

## Why Single-Vendor Protest Licenses & Static IP Blocklists Fail

When a closed frontier lab restricts external researchers from doing pre-training science while exempting its own internal models, two intuitive developer reactions emerge: **entity-named licenses** (e.g., *"MIT + No [Company]"*) and **ASN/IP firewall blocklists**. Both have structural blind spots:

| Dimension | Entity-Named License (`MIT + No X`) | ASN / IP Blocklists | **`OSR-1.0` + W3C `TDMRep` (`osr`)** |
| :--- | :--- | :--- | :--- |
| **Industry Contagion** | Fails if *another* closed lab copies the exact same pre-training ban next month | Only blocks one company's direct ASNs | **Universal rule**: automatically disqualifies *any* closed model imposing asymmetric scientific bans |
| **Affiliate / Broker Bypass** | Vulnerable to subsidiary restructuring or third-party dataset brokers | Easily bypassed via Common Crawl, GH Archive, or cloud proxy pools | **Follows the data**: reservation attaches via machine-readable `tdmrep.json` + ODRL 2.2 metadata |
| **Enforcement Cost** | Requires an indie author to fund multi-million-dollar cross-border civil litigation | Purely defensive at origin HTTP layer | **Statutory EU regulatory hook**: triggers **EU AI Act Art. 53(1)(c)** (fines up to **3% global turnover / EUR 15M** under Art. 101) |
| **Policy Leverage (Cure)** | Permanent vendetta blacklist with no off-ramp | No policy mechanism | **GPL-style automatic cure**: compliance restores automatically if the lab drops its research ban or opens weights |
| **Auditability** | Black-box model weights make unauthorized ingestion unprovable | No post-hoc detection if scraped via mirror | **Cryptographic Canary Traps**: 128-bit synthetic specs under `robots.txt` `Disallow` prove circumvention + ingestion |

---

## How the Three-Layer Mechanism Works

```mermaid
flowchart LR
  A["Public Repo / Docs / Blog"] --> B["Layer 1: OSR-1.0 Reciprocity Grant"]
  A --> C["Layer 2: W3C TDMRep + ODRL 2.2"]
  A --> D["Layer 3: Disallowed Canary Spec"]
  B --> E{"Trained Model Meets Parity?"}
  E -- "Open Weights OR No Research Censorship" --> F["Royalty-Free TDM Permitted"]
  E -- "Closed Weights + Asymmetric Pretraining Ban" --> G["TDM Authorization Revoked"]
  C --> H["EU AI Act Art. 53(1)(c) & DSM Art. 4(3) Statutory Duty"]
  D --> I["Black-Box Completion Probe -> EU AI Office Dossier"]
  G --> H
  H --> I
```

1. **Layer 1 — Non-Discriminatory Scientific Reciprocity (`OSR-1.0`)**
   - **100% MIT Freedom for Software & Humans**: Running, compiling, modifying, packaging, and commercial software distribution remain completely unrestricted.
   - **Reciprocal AI Training Condition**: Text and Data Mining (TDM) and model training are royalty-free **if and only if** every resulting AI system either **(a) releases open weights**, or **(b) imposes zero asymmetric contractual/technical bans on lawful foundational AI research** (pre-training, tokenization, data curation, optimizers, scaling laws).
2. **Layer 2 — Statutory Machine-Readable Reservation (W3C `TDMRep` + ODRL 2.2)**
   - Under **Article 4(3) of EU Directive 2019/790 (DSM)**, plain-English `LICENSE` text on the web is often deemed insufficient to opt out of commercial TDM; reservations *must* be **machine-readable**.
   - Under **Article 53(1)(c) of Regulation (EU) 2024/1689 (EU AI Act)**, every General-Purpose AI (GPAI) provider operating in the EU—*regardless of where training took place* (Recital 106)—is legally mandated to honor machine-readable Art. 4(3) reservations.
   - `osr` deploys `/.well-known/tdmrep.json`, HTTP `tdm-reservation: 1` headers, and a formal **ODRL 2.2 JSON-LD policy** (`profile: "http://www.w3.org/ns/tdmrep"`).
3. **Layer 3 — Cryptographic Canary Traps & Black-Box Verification**
   - `osr canary` generates deterministic, high-entropy synthetic protocol specifications inside `/.canary/`, explicitly `Disallow`ed in `robots.txt` and tagged `<meta name="tdm-reservation" content="1">` with a SHA-256 commitment manifest.
   - Honest search engines and compliant crawlers never touch `/.canary/`. If a closed model autocompletes your synthetic 64-bit hex preamble or fault mnemonic, you have reproducible proof of **both** `robots.txt` circumvention and unauthorized TDM ingestion.

---

## 30-Second Quickstart

Requires Node.js >= 18 (zero external npm dependencies).

### Option A: Full `OSR-1.0` Mode (Recommended for AI research repos, benchmarks, datasets, blogs, and standalone apps)

```bash
npx github:Inginnng/osr init . \
  --mode full \
  --holder "Your Name or Lab" \
  --url "https://yourdomain.dev" \
  --with-canary
```

This creates:
- `LICENSE` — Full `OSR-1.0` license text
- `.well-known/tdmrep.json` — W3C TDM Reservation (`tdm-reservation: 1`)
- `.policies/tdm-policy.json` — W3C ODRL 2.2 JSON-LD machine-readable reciprocity policy
- `.canary/` & `robots.txt` — High-entropy canary specification, SHA-256 commitment manifest, and `Disallow: /.canary/` rule

### Option B: Dual-Track Mode (`MIT` Code + `OSR-TDM-1.0` Docs/Benchmarks/Web)

Need your executable library code to remain 100% unmodified OSI `MIT` / `Apache-2.0` for strict corporate or Linux distro linking, while locking down your documentation, research notes, benchmarks, and web endpoints under EU AI Act Art. 53?

```bash
npx github:Inginnng/osr init . \
  --mode dual \
  --holder "Your Name or Lab" \
  --url "https://docs.yourdomain.dev"
```

---

## Edge & Web Server Enforcement (`tdm-reservation: 1`)

Serve statutory machine-readable HTTP headers across every response on your blog, documentation site, or self-hosted Git forge:

```bash
# Generate a ready-to-deploy Cloudflare Worker
npx github:Inginnng/osr edge --target cloudflare --url "https://yourdomain.dev" --out worker.js

# Or generate snippets for Nginx, Caddy, Vercel, or Netlify
npx github:Inginnng/osr edge --target nginx   --url "https://yourdomain.dev"
npx github:Inginnng/osr edge --target caddy   --url "https://yourdomain.dev"
npx github:Inginnng/osr edge --target vercel  --url "https://yourdomain.dev" --out vercel.json
npx github:Inginnng/osr edge --target netlify --url "https://yourdomain.dev" --out _headers
```

For static HTML `<head>` templates:

```html
<meta name="tdm-reservation" content="1">
<meta name="tdm-policy" content="https://raw.githubusercontent.com/Inginnng/osr/main/spec/tdm-policy-osr-1.0.json">
```

---

## Auditing & Regulatory Escalation

### 1. Verify Local Repository or Live Domain Compliance

```bash
# Audit local repository files & canary SHA-256 integrity
npx github:Inginnng/osr verify .

# Audit live HTTP headers, /.well-known/tdmrep.json, and ODRL JSON-LD policy
npx github:Inginnng/osr verify https://yourdomain.dev
```

### 2. Check a Model Response Against Your Canary Manifest

```bash
npx github:Inginnng/osr canary check \
  --manifest .canary/canary-manifest.json \
  --response "<paste model completion output>"
```

### 3. Generate an EU AI Act Article 53(1)(c) Non-Compliance Dossier

```bash
npx github:Inginnng/osr report \
  --holder "Your Name or Lab" \
  --email "legal@yourdomain.dev" \
  --url "https://yourdomain.dev" \
  --provider "Example Frontier Lab, PBC" \
  --model "FrontierModel-Opus" \
  --policy-url "https://example.com/research-restrictions" \
  --out art53-regulatory-notice.md
```

---

## Use in GitHub Actions

Automatically enforce `OSR-1.0` and W3C `TDMRep` integrity in CI:

```yaml
- name: Verify OSR-1.0 & W3C TDMRep Compliance
  uses: Inginnng/osr@main
  with:
    target: '.'
```

### Add the README Badges

```markdown
[![License: OSR-1.0](https://raw.githubusercontent.com/Inginnng/osr/main/assets/badge-osr-1.0.svg)](https://github.com/Inginnng/osr)
[![EU AI Act Art. 53: TDMRep](https://raw.githubusercontent.com/Inginnng/osr/main/assets/badge-tdmrep-art53.svg)](https://github.com/Inginnng/osr)
```

---

## FAQ & Legal Notes

**Is `OSR-1.0` an OSI-approved "Open Source" license?**  
No license that places conditions on how a work is used for AI training qualifies under a strict reading of OSD #6 (*No Discrimination Against Fields of Endeavor*). Unlike entity blacklists (which also violate OSD #5 by targeting named companies), `OSR-1.0` operates as a **non-discriminatory reciprocal commons license** (analogous to Copyleft / Reverse-RAIL): anyone—including any commercial frontier lab—enjoys automatic, royalty-free training rights so long as they do not strip downstream users of foundational scientific research freedom. If you require strict unmodified OSI licensing on library code, use `--mode dual`.

**Disclaimer**: `OSR-1.0` and the `osr` toolkit are provided for technical rights reservation and open-science advocacy and do not constitute formal legal advice. Consult qualified legal counsel for jurisdiction-specific enforcement.

---

## Repository License (Self-Dogfooding Dual-Track)

- **CLI & Toolkit Source Code**: [MIT License](./LICENSE) (unrestricted software integration)
- **Specifications, Documentation & Web TDM Rights**: [OSR-TDM-1.0](./LICENSE-TDM) (`tdm-reservation: 1` enforced via [`.well-known/tdmrep.json`](./.well-known/tdmrep.json))
