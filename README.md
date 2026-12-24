<div align="center">

# SuperHyperStore Registry &amp; Live Storefront

**Free, open-source Android APK &amp; AI app store hosted on `github.io` — zero trackers, GitHub-verified badges, 0% commission UPI tipping (`upi-pg`), and StitchOS Pocket open-source app remaker.**

[![Live Storefront](https://img.shields.io/badge/Live%20Site-github.io-10B981?logo=githubpages)](https://superhypersource.github.io/superhyperstore-registry/)
[![Latest APK](https://img.shields.io/badge/Android%20APK-v1.9.4--shs.4-22D3EE?logo=android)](https://github.com/superhypersource/superhyperstore/releases/tag/v1.9.4-shs.4)
[![Submit Project](https://img.shields.io/badge/Submit%20App-Verified%20Badge-8B5CF6)](https://superhypersource.github.io/superhyperstore-registry/submit.html)
[![0% UPI Tipping](https://img.shields.io/badge/Tip-0%25%20UPI--PG-10B981)](https://superhypersource.github.io/superhyperstore-registry/demo/tipping.html)

</div>

---

## Live Pages (`github.io`)

| Page | URL | Purpose |
| --- | --- | --- |
| **Storefront &amp; APK Hub** | [superhypersource.github.io/superhyperstore-registry](https://superhypersource.github.io/superhyperstore-registry/) | SEO-ready landing page, About, APK download (`v1.9.4-shs.4`), 19 verified 2026 repos, FAQ |
| **Submit Project &amp; Verified Badge** | [submit.html](https://superhypersource.github.io/superhyperstore-registry/submit.html) | Auto-fetch from GitHub API, Anti-Slop score, 1-click PR submission, README Verified &amp; UPI badges |
| **Recreate Any Open-Source App** | [recreate.html](https://superhypersource.github.io/superhyperstore-registry/recreate.html) | StitchOS Pocket + RepoStitch builder outputting SPDX-gated `stitch.recipe.json` |
| **Universal Software-to-APK Converter** | [converter.html](https://superhypersource.github.io/superhyperstore-registry/converter.html) | Wrap Windows/macOS/iOS/Linux/Web packages into RuntimeHostActivity manifests |
| **0% Commission UPI Tipping (UPI-PG)** | [demo/tipping.html](https://superhypersource.github.io/superhyperstore-registry/demo/tipping.html) | Live client-side QR code, direct `upi://pay` intent, shareable tip links (`1nsharma-labs/upi-pg`) |
| **Mobile Store Demo** | [demo/mobile.html](https://superhypersource.github.io/superhyperstore-registry/demo/mobile.html) | Home, Search, App Detail, Hybrid Runtimes, Updates, Tipping, Converter |

## Live CDN Endpoints

- **Apps Catalog JSON:** `https://superhypersource.github.io/superhyperstore-registry/apps.json`
- **Verified 2026 Seed Catalog:** `https://superhypersource.github.io/superhyperstore-registry/catalog-seed.json`
- **Zero-Tracking Sponsors JSON:** `https://superhypersource.github.io/superhyperstore-registry/sponsors.json`
- **JSON Schema:** `https://superhypersource.github.io/superhyperstore-registry/schema/superhyper.schema.json`
- **SEO &amp; AI Discovery:** [`sitemap.xml`](https://superhypersource.github.io/superhyperstore-registry/sitemap.xml) · [`robots.txt`](https://superhypersource.github.io/superhyperstore-registry/robots.txt) · [`llms.txt`](https://superhypersource.github.io/superhyperstore-registry/llms.txt)

## Repository Layout

- `apps/<package_id>.json` — Verified `superhyper.json` (`v0.2` / `v1.0`) app manifests
- `schema/superhyper.schema.json` — Formal JSON Schema Draft 2020-12 contract
- `schema/meilisearch-index-settings.json` — LiteMode &amp; HyperSearch index config
- `sponsors.json` — Self-hosted / CDN ethical sponsor slots (`tracking: "none"`)
- `.cm/gitstream.cm` — `gitStream` Continuous Merge rules for safe PR auto-merge
- `scripts/anti-slop-gate.mjs` &amp; `scripts/anti_slop_score.py` — Deterministic 0–100 Anti-Slop &amp; secret-leak gate
- `scripts/build-index.mjs` &amp; `scripts/test-registry.mjs` — Zero-dependency validator, test suite, and GitHub Pages `dist/` builder
- `web/` — Complete Obsidian Dark storefront, Submit portal, StitchOS Remaker, Universal Converter, UPI-PG tipping, and SEO assets

## How to Submit Your GitHub Project

1. Open **[submit.html](https://superhypersource.github.io/superhyperstore-registry/submit.html)** and click **Fetch from GitHub**.
2. Add your optional `upi_id` (`yourname@upi`) for 0% commission creator tips.
3. Click **Submit via GitHub PR** to open a pre-filled `apps/<package_id>.json` PR.
4. Once CI checks (`test-registry.mjs` + `build-index.mjs --check`) pass, `gitStream` automatically labels, approves, and merges your project onto `apps.json`.
5. Paste the generated **SuperHyperStore Verified ✓** and **0% UPI Tip** badges into your repo README.

## Local Validation &amp; Build

```bash
node --test scripts/test-registry.mjs
node scripts/build-index.mjs --check
node scripts/build-index.mjs
```

## License

MIT (`superhyperstore-registry`). Client APK is distributed under Apache-2.0 with upstream attribution to Komi Store.
