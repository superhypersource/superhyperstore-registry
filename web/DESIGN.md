---
name: "SuperHyperStore Launch"
description: "Obsidian Dark Mode developer app store and AI-to-APK launch hub for SuperHyperStore."
---

# SuperHyperStore Launch — Design System (`DESIGN.md`)

## 1. Visual Theme and Atmosphere

- **Theme Polarity:** Obsidian Dark Mode (`superhypersource` organization canonical system).
- **Root Surface:** Deep obsidian void (`#09090B`) with layered slate-obsidian panels (`#0F0F12`, `#18181B`, `#202026`).
- **Aesthetic Intent:** High-precision, zero-bloat developer app store and AI-to-APK launch hub. Crisp 1px hairline borders (`#27272A`), zero noisy gradients, monospace technical telemetry (`JetBrains Mono`), and high-contrast editorial headings (`Inter`).

## 2. Color Palette and Roles

### Primary Foundation
- **Obsidian Void (`#09090B`):** Root page canvas background.
- **Obsidian Base (`#0F0F12`):** Primary workspace and section background.
- **Obsidian Card (`#18181B`):** App cards, sponsor slot cards, and manifest previews.
- **Obsidian Elevated (`#202026`):** Hover surfaces, dropdowns, and interactive code/manifest panels.

### Accent and Interactive
- **Emerald Ship (`#10B981`):** Primary CTA buttons ("Download APK", "Use Starter Template"), verified CI badges, and `gitStream` auto-merge indicators.
- **On Emerald (`#09090B`):** Dark foreground text on primary emerald buttons.
- **Cyan Bridge (`#22D3EE`):** Secondary accent for Universal Runtime tags (`WebView`, `PRoot/SLM`, `Native Android`) and live CDN endpoints.
- **Violet Mesh (`#8B5CF6`):** Highlight for `superhypersource` Neural Mesh links and AI Studio integration pills.

### Typography Hierarchy
- **Snow Primary (`#FAFAFA`):** Hero headlines, app titles, and primary metrics.
- **Zinc Secondary (`#A1A1AA`):** Descriptions, subheadings, and secondary labels.
- **Zinc Muted (`#71717A`):** Technical metadata, SHA-256 hashes, RAM limits, and timestamps.

### Functional Status & Borders
- **Hairline Border (`#27272A`):** 1px structural card and table borders.
- **Strong Border (`#3F3F46`):** Focused inputs and active filter chips.
- **Warning Amber (`#F59E0B`):** Optional pluggable runtime warnings (`Wine/Box64`, `PRoot`).

```yaml
colors:
  primary: "#10B981"
  on-primary: "#09090B"
  secondary: "#22D3EE"
  on-secondary: "#09090B"
  tertiary: "#8B5CF6"
  on-tertiary: "#09090B"
  surface: "#09090B"
  on-surface: "#FAFAFA"
  surface-container-low: "#0F0F12"
  surface-container: "#18181B"
  surface-container-high: "#202026"
  on-surface-variant: "#A1A1AA"
  outline: "#71717A"
  outline-variant: "#27272A"
  border-strong: "#3F3F46"
  cyan-tint: "#192F34"
  on-cyan-tint: "#CFFAFE"
  emerald-tint: "#0D2920"
  on-emerald-tint: "#6EE7B7"
  violet-tint: "#211B36"
  on-violet-tint: "#DDD6FE"
  warning: "#F59E0B"
  on-warning: "#09090B"
  warning-tint: "#2B2110"
  on-warning-tint: "#FCD34D"
```

## 3. Typography Rules

- **Headings & UI (`Inter`):**
  - Display Hero: `56px` desktop / `36px` mobile, weight `700`, line-height `1.08`, letter-spacing `-0.03em`.
  - Section Title (`h2`): `32px`, weight `600`, line-height `1.2`, letter-spacing `-0.02em`.
  - Card Title (`h3`): `18px`, weight `600`, line-height `1.35`.
  - Body Copy: `15px`, weight `400`, line-height `1.6`.
- **Technical Metadata (`JetBrains Mono`):**
  - Package IDs, SHA-256 digests, `superhyper.json` snippets, runtime tags, and overline badges: `11px`–`12px`, weight `500`, uppercase overlines with `+0.08em` tracking.

```yaml
typography:
  display-hero:
    fontFamily: "Inter"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: -0.03em
  display-hero-mobile:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: -0.03em
  headline-lg:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.02em
  headline-md:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.015em
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.35
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.4
  body-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.6
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.2
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.2
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.5
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0.08em
```

## 4. Component Stylings

- **Primary Button:** `#10B981` fill, `#09090B` text, `8px` border radius, `12px 20px` padding, font-weight `600`.
- **Secondary / Outline Button:** `#18181B` fill, `1px solid #3F3F46` border, `#FAFAFA` text, `8px` radius.
- **App / Sponsor Card:** `#18181B` fill, `1px solid #27272A` border, `12px` radius, `20px` padding. Ethical sponsor cards display a crisp uppercase `Overline` badge (`OPEN SOURCE`) in `#10B981` and a right-aligned `Tonal` CTA button.
- **Runtime Track Pill:** `rgba(34, 211, 238, 0.12)` fill, `#CFFAFE` text, `1px solid rgba(34, 211, 238, 0.25)`, `6px` radius, `JetBrains Mono` `11px`.

```yaml
rounded:
  sm: 6px
  md: 8px
  lg: 12px
  full: 9999px
```

## 5. Layout Principles

- **Max Container Width:** `1200px` centered desktop grid with `24px` gutter and `8px` base spacing unit.
- **Mobile Store Grid:** `390px` viewport width, single-column `SponsorBannerCard` full-span above a 1-2 column app card feed.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  3xl: 32px
  4xl: 48px
  5xl: 64px

motion:
  fast:
    duration: 150ms
    timingFunction: "cubic-bezier(0.2, 0, 0, 1)"
  base:
    duration: 220ms
    timingFunction: "cubic-bezier(0.2, 0, 0, 1)"
```

## 6. Stitch Generation Notes

- Keep every screen grounded in real SuperHyperStore architecture: `komi-store` Apache-2.0 Kotlin Multiplatform fork, `superhyperstore-registry` GitHub Pages CDN (`apps.json` + `sponsors.json`), `gitstream.io` PR auto-merge gate, `superhyperstore-starter` AI-to-APK pipeline, `0%` commission UPI tipping, and `RuntimeHostActivity` pluggable runtimes.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
