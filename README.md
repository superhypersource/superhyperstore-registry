# SuperHyperStore Registry

Git-backed app catalog, `gitStream` PR auto-merge rules, and zero-tracking ethical sponsor feed (`sponsors.json`) for **SuperHyperStore**.

## Repository Layout

- `apps/<package_id>.json` — Verified `superhyper.json` v0.2 app manifests
- `schema/superhyper.schema.json` — Formal JSON Schema for submissions
- `sponsors.json` — Self-hosted / CDN ethical sponsor slots (`AdProvider` v0.1)
- `.cm/gitstream.cm` — `gitstream.io` Continuous Merge rules for automated PR labeling and safe auto-merge
- `scripts/build-index.mjs` — Zero-dependency validator and static `dist/apps.json` builder

## How to Submit an App

1. Build your app using [superhyperstore-starter](https://github.com/superhypersource/superhyperstore-starter).
2. Open a PR adding `apps/<your.package.id>.json` matching `schema/superhyper.schema.json`.
3. Once CI checks pass (`validate-and-publish`), `gitStream` automatically labels, approves, and merges clean app submissions.
4. On merge to `main`, GitHub Pages publishes `apps.json` and `sponsors.json`.

## Local Validation

```bash
node scripts/build-index.mjs --check
node scripts/build-index.mjs
```

## License

MIT
