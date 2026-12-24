import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
import { scoreManifest } from "./anti-slop-gate.mjs";
import { validateManifest } from "./build-index.mjs";

test("passes high-signal v0.2 and v1.0 manifests", () => {
  const manifest = {
    schema_version: "1.0",
    name: "Offline PDF Merger",
    summary: "Merge and reorder PDF documents completely offline with zero telemetry.",
    package_id: "in.superhyper.pdfmerge",
    version: "1.0.0",
    type: "utility-module",
    runtime_track: "native-android",
    artifact_type: ".apk",
    repo_url: "https://github.com/superhypersource/pdf-merge",
    release_tag: "v1.0.0",
    sha256: "a".repeat(64),
    min_ram_mb: 512,
    max_apk_mb: 12,
    token_mode: "offline-logic",
    permissions_reason: {},
    connectors: { accepts_input: ["application/pdf"], outputs: ["application/pdf"] },
    developer: { github: "superhypersource", upi_id: "creator@upi" },
  };

  const enriched = validateManifest(manifest, "in.superhyper.pdfmerge.json");
  assert.ok(enriched.quality_score >= 90);
  assert.equal(enriched.token_badge, "Zero-Token");
  assert.equal(enriched.ram_tier, "ultra-lite");
});

test("supports Universal Converter runtime tracks (wine-box64, darling-arm64, touchhle-compat)", () => {
  for (const [track, artifact] of [
    ["wine-box64", ".exe"],
    ["darling-arm64", ".dmg"],
    ["touchhle-compat", ".ipa"],
  ]) {
    const m = {
      schema_version: "0.2",
      name: `Converted ${track}`,
      summary: "Packaged desktop or mobile binary running via RuntimeHostActivity bridge.",
      package_id: `org.superhypersource.${track.replace(/[^a-z0-9]/g, "")}`,
      version: "1.0.0",
      type: "productivity",
      runtime_track: track,
      source_platform: track === "wine-box64" ? "windows" : track === "darling-arm64" ? "macos" : "ios",
      artifact_type: artifact,
      repo_url: "https://github.com/superhypersource/superhyperstore-starter",
      release_tag: "v1.0.0",
      min_ram_mb: 1024,
      max_apk_mb: 40,
      token_mode: "offline-logic",
      developer: { github: "superhypersource" },
    };
    const enriched = validateManifest(m, `${m.package_id}.json`);
    assert.ok(enriched.quality_score >= 60);
  }
});

test("hard-rejects hardcoded API keys and placeholder slop", () => {
  const secretGate = scoreManifest({
    name: "Leaky App",
    summary: "Oops sk-1234567890abcdefghijklmnop",
    package_id: "in.example.leaky",
  });
  assert.equal(secretGate.passed, false);
  assert.equal(secretGate.score, 0);

  const slopGate = scoreManifest({
    name: "ChatGPT Clone",
    summary: "TODO: replace placeholder description",
    package_id: "in.example.slop",
  });
  assert.equal(slopGate.passed, false);
  assert.equal(slopGate.score, 0);
});

test("SEO assets, github.io canonical URL, and JSON-LD structured data are valid", async () => {
  for (const rel of [
    "web/robots.txt",
    "web/sitemap.xml",
    "web/llms.txt",
    "web/manifest.webmanifest",
    "web/404.html",
    "web/recreate.html",
    "web/submit.html",
    "web/catalog-seed.json",
    "web/assets/og-card.svg",
  ]) {
    await access(rel);
  }

  const html = await readFile("web/index.html", "utf8");
  assert.match(html, /rel="canonical"\s+href="https:\/\/superhypersource\.github\.io\/superhyperstore-registry\/"/);
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match, "Missing JSON-LD script in web/index.html");
  const ld = JSON.parse(match[1]);
  assert.ok(Array.isArray(ld["@graph"]) && ld["@graph"].length >= 4);
  const types = new Set(ld["@graph"].map((node) => node["@type"]));
  for (const t of ["WebSite", "Organization", "SoftwareApplication", "FAQPage"]) {
    assert.ok(types.has(t), `Missing JSON-LD type: ${t}`);
  }

  const robots = await readFile("web/robots.txt", "utf8");
  assert.match(robots, /Sitemap:\s*https:\/\/superhypersource\.github\.io\/superhyperstore-registry\/sitemap\.xml/);

  const seed = JSON.parse(await readFile("web/catalog-seed.json", "utf8"));
  assert.equal(seed.verified_permissive.length, 19);
});
