import { access, copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { PASSING_SCORE, scoreManifest } from "./anti-slop-gate.mjs";

const ROOT = process.cwd();
const APPS_DIR = path.join(ROOT, "apps");
const SPONSORS_PATH = path.join(ROOT, "sponsors.json");
const SCHEMA_PATH = path.join(ROOT, "schema", "superhyper.schema.json");
const WEB_DIR = path.join(ROOT, "web");
const DIST_DIR = path.join(ROOT, "dist");
const CHECK_ONLY = process.argv.includes("--check");

const VALID_SCHEMA_VERSIONS = new Set(["0.2", "1.0"]);

const VALID_TYPES = new Set([
  "utility-module",
  "ai-tool",
  "local-slm",
  "developer-tool",
  "media-tool",
  "productivity",
]);

const VALID_TRACKS = new Set([
  "native-android",
  "capacitor-web",
  "webview-only",
  "proot-linux",
  "local-slm",
  "wine-box64",
  "darling-arm64",
  "touchhle-compat",
]);

const VALID_ARTIFACTS = new Set([
  ".apk",
  ".html",
  ".zip",
  ".wasm",
  ".py",
  ".gguf",
  ".onnx",
  ".AppImage",
  ".exe",
  ".msi",
  ".dmg",
  ".app",
  ".ipa",
  ".shscloud",
]);

const SECRET_RE = /(sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{35}|ghp_[A-Za-z0-9]{36})/;
const PACKAGE_RE = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/;
const SEMVER_RE = /^[0-9]+\.[0-9]+\.[0-9]+(-[A-Za-z0-9.-]+)?$/;
const SHA256_RE = /^[a-f0-9]{64}$/;

function assert(cond, msg) {
  if (!cond) {
    throw new Error(msg);
  }
}

export function validateManifest(data, fileName) {
  const expectedFile = `${data.package_id}.json`;
  assert(
    VALID_SCHEMA_VERSIONS.has(data.schema_version),
    `${fileName}: schema_version must be "0.2" or "1.0"`,
  );
  assert(typeof data.name === "string" && data.name.length >= 2 && data.name.length <= 64, `${fileName}: invalid name`);
  assert(typeof data.package_id === "string" && PACKAGE_RE.test(data.package_id), `${fileName}: invalid package_id`);
  assert(fileName === expectedFile, `${fileName}: filename must match package_id (${expectedFile})`);
  assert(typeof data.version === "string" && SEMVER_RE.test(data.version), `${fileName}: invalid semver version`);
  assert(VALID_TYPES.has(data.type), `${fileName}: invalid type`);
  assert(VALID_TRACKS.has(data.runtime_track), `${fileName}: invalid runtime_track`);
  assert(VALID_ARTIFACTS.has(data.artifact_type), `${fileName}: invalid artifact_type`);
  assert(data.developer && typeof data.developer.github === "string" && data.developer.github.length > 0, `${fileName}: missing developer.github`);

  if (data.sha256 !== undefined) {
    assert(typeof data.sha256 === "string" && SHA256_RE.test(data.sha256), `${fileName}: invalid sha256`);
  }

  const serialized = JSON.stringify(data);
  assert(!SECRET_RE.test(serialized), `${fileName}: potential secret pattern detected`);

  const gate = scoreManifest(data);
  assert(
    gate.passed,
    `${fileName}: Anti-Slop gate failed (score ${gate.score} < ${PASSING_SCORE}): ${gate.reasons.join("; ")}`,
  );

  return {
    ...data,
    quality_score: data.quality_score ?? gate.score,
    token_badge: data.token_badge ?? gate.token_badge,
    ram_tier: data.ram_tier ?? gate.ram_tier,
  };
}

async function collectWebAssets() {
  const demoDir = path.join(WEB_DIR, "demo");
  const demoFiles = (await readdir(demoDir)).filter((f) => f.endsWith(".html")).sort();
  const assets = [
    { src: path.join(WEB_DIR, "index.html"), dest: path.join(DIST_DIR, "index.html") },
    { src: path.join(WEB_DIR, "submit.html"), dest: path.join(DIST_DIR, "submit.html") },
    { src: path.join(WEB_DIR, "recreate.html"), dest: path.join(DIST_DIR, "recreate.html") },
    { src: path.join(WEB_DIR, "converter.html"), dest: path.join(DIST_DIR, "converter.html") },
    { src: path.join(WEB_DIR, "404.html"), dest: path.join(DIST_DIR, "404.html") },
    { src: path.join(WEB_DIR, "robots.txt"), dest: path.join(DIST_DIR, "robots.txt") },
    { src: path.join(WEB_DIR, "sitemap.xml"), dest: path.join(DIST_DIR, "sitemap.xml") },
    { src: path.join(WEB_DIR, "manifest.webmanifest"), dest: path.join(DIST_DIR, "manifest.webmanifest") },
    { src: path.join(WEB_DIR, "llms.txt"), dest: path.join(DIST_DIR, "llms.txt") },
    { src: path.join(WEB_DIR, "catalog-seed.json"), dest: path.join(DIST_DIR, "catalog-seed.json") },
    { src: path.join(WEB_DIR, "tailwind.config.js"), dest: path.join(DIST_DIR, "tailwind.config.js") },
    { src: path.join(WEB_DIR, "js", "store-data.js"), dest: path.join(DIST_DIR, "js", "store-data.js") },
    { src: path.join(WEB_DIR, "assets", "og-card.svg"), dest: path.join(DIST_DIR, "assets", "og-card.svg") },
    { src: SCHEMA_PATH, dest: path.join(DIST_DIR, "schema", "superhyper.schema.json") },
  ];

  for (const file of demoFiles) {
    assets.push({
      src: path.join(demoDir, file),
      dest: path.join(DIST_DIR, "demo", file),
    });
  }

  return assets;
}

async function main() {
  const files = (await readdir(APPS_DIR)).filter((f) => f.endsWith(".json")).sort();
  const seenPackages = new Set();
  const apps = [];

  for (const file of files) {
    const raw = await readFile(path.join(APPS_DIR, file), "utf8");
    const parsed = JSON.parse(raw);
    const enriched = validateManifest(parsed, file);
    assert(!seenPackages.has(enriched.package_id), `Duplicate package_id: ${enriched.package_id}`);
    seenPackages.add(enriched.package_id);
    apps.push(enriched);
  }

  const sponsorsRaw = await readFile(SPONSORS_PATH, "utf8");
  const sponsors = JSON.parse(sponsorsRaw);
  assert(Array.isArray(sponsors.slots), "sponsors.json: slots must be an array");

  const activeSlots = sponsors.slots.filter((slot) => {
    if (!slot.active) return false;
    if (!slot.expires_at) return true;
    return Date.parse(slot.expires_at) > Date.now();
  });

  const webAssets = await collectWebAssets();
  for (const asset of webAssets) {
    await access(asset.src);
  }

  if (CHECK_ONLY) {
    console.log(`Validated ${apps.length} app manifest(s), ${activeSlots.length} active sponsor slot(s), and ${webAssets.length} web/schema asset(s).`);
    return;
  }

  await mkdir(path.join(DIST_DIR, "demo"), { recursive: true });
  await mkdir(path.join(DIST_DIR, "js"), { recursive: true });
  await mkdir(path.join(DIST_DIR, "assets"), { recursive: true });
  await mkdir(path.join(DIST_DIR, "schema"), { recursive: true });
  const generatedAt = new Date().toISOString();

  await writeFile(
    path.join(DIST_DIR, "apps.json"),
    JSON.stringify({ schema_version: "0.2", generated_at: generatedAt, count: apps.length, apps }, null, 2) + "\n",
    "utf8",
  );

  await writeFile(
    path.join(DIST_DIR, "sponsors.json"),
    JSON.stringify({ ...sponsors, generated_at: generatedAt, slots: activeSlots }, null, 2) + "\n",
    "utf8",
  );

  await writeFile(
    path.join(DIST_DIR, "index-meta.json"),
    JSON.stringify({ generated_at: generatedAt, app_count: apps.length, sponsor_count: activeSlots.length }, null, 2) + "\n",
    "utf8",
  );

  for (const asset of webAssets) {
    await copyFile(asset.src, asset.dest);
  }

  console.log(`Built dist/apps.json (${apps.length} apps), dist/sponsors.json (${activeSlots.length} sponsors), and ${webAssets.length} web/schema assets.`);
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
if (isEntrypoint) {
  main().catch((err) => {
    console.error(`Registry validation failed: ${err.message}`);
    process.exit(1);
  });
}
