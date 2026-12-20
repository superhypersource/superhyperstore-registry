# AGENTS.md — `superhyperstore-registry`

## Purpose
Git-native app catalog, `gitstream.io` `.cm` PR automation, and static ethical sponsor feed (`sponsors.json`) for SuperHyperStore.

## Structure
- `apps/*.json`: One manifest per app; filename must match `package_id`.
- `schema/superhyper.schema.json`: Canonical `superhyper.json` v0.2 schema.
- `sponsors.json`: Ethical, zero-tracking sponsor slots consumed by `AdProvider`.
- `scripts/build-index.mjs`: Zero-dependency Node.js validator and `dist/` index builder.
- `.cm/gitstream.cm`: `gitStream` rules governing PR labeling and auto-merge.

## Commands
- Validate only: `node scripts/build-index.mjs --check`
- Build static CDN output (`dist/`): `node scripts/build-index.mjs`

## Rules
- Never commit secrets, API keys, `.env` files, or `dist/` build artifacts.
- Changes to `sponsors.json`, `schema/`, `scripts/`, or `.github/` require maintainer approval in `.cm/gitstream.cm`.
