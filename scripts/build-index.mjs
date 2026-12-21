import { access, copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const APPS_DIR = path.join(ROOT, "apps");
const SPONSORS_PATH = path.join(ROOT, "sponsors.json");
const WEB_DIR = path.join(ROOT, "web");
const DIST_DIR = path.join(ROOT, "dist");
const CHECK_ONLY = process.argv.includes("--check");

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

function validateManifest(data, fileName) {
  const expectedFile = `${data.package_id}.json`;
  assert(data.schema_version === "0.2", `${fileName}: schema_version must be "0.2"`);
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
}

async function main() {
  const files = (await readdir(APPS_DIR)).filter((f) => f.endsWith(".json")).sort();
  const seenPackages = new Set();
  const apps = [];

  for (const file of files) {
    const raw = await readFile(path.join(APPS_DIR, file), "utf8");
    const parsed = JSON.parse(raw);
    validateManifest(parsed, file);
    assert(!seenPackages.has(parsed.package_id), `Duplicate package_id: ${parsed.package_id}`);
    seenPackages.add(parsed.package_id);
    apps.push(parsed);
  }

  const sponsorsRaw = await readFile(SPONSORS_PATH, "utf8");
  const sponsors = JSON.parse(sponsorsRaw);
  assert(Array.isArray(sponsors.slots), "sponsors.json: slots must be an array");

  const activeSlots = sponsors.slots.filter((slot) => {
    if (!slot.active) return false;
    if (!slot.expires_at) return true;
    return Date.parse(slot.expires_at) > Date.now();
  });

  const webAssets = [
    { src: path.join(WEB_DIR, "index.html"), dest: path.join(DIST_DIR, "index.html") },
    { src: path.join(WEB_DIR, "demo", "mobile.html"), dest: path.join(DIST_DIR, "demo", "mobile.html") },
    { src: path.join(WEB_DIR, "tailwind.config.js"), dest: path.join(DIST_DIR, "tailwind.config.js") },
  ];

  for (const asset of webAssets) {
    await access(asset.src);
  }

  if (CHECK_ONLY) {
    console.log(`Validated ${apps.length} app manifest(s), ${activeSlots.length} active sponsor slot(s), and ${webAssets.length} web asset(s).`);
    return;
  }

  await mkdir(path.join(DIST_DIR, "demo"), { recursive: true });
  const generatedAt = new Date().toISOString();

  await writeFile(
    path.join(DIST_DIR, "apps.json"),
    JSON.stringify({ schema_version: "0.2", generated_at: generatedAt, count: apps.length, apps }, null, 2) + "\n",
    "utf8"
  );

  await writeFile(
    path.join(DIST_DIR, "sponsors.json"),
    JSON.stringify({ ...sponsors, generated_at: generatedAt, slots: activeSlots }, null, 2) + "\n",
    "utf8"
  );

  await writeFile(
    path.join(DIST_DIR, "index-meta.json"),
    JSON.stringify({ generated_at: generatedAt, app_count: apps.length, sponsor_count: activeSlots.length }, null, 2) + "\n",
    "utf8"
  );

  for (const asset of webAssets) {
    await copyFile(asset.src, asset.dest);
  }

  console.log(`Built dist/apps.json (${apps.length} apps), dist/sponsors.json (${activeSlots.length} active sponsors), dist/index.html, and dist/demo/mobile.html.`);
}

main().catch((err) => {
  console.error(`Registry validation failed: ${err.message}`);
  process.exit(1);
});
