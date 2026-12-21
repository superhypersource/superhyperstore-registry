const SECRET_PATTERNS = [
  /sk-[A-Za-z0-9]{20,}/,
  /AIza[0-9A-Za-z_-]{35}/,
  /ghp_[A-Za-z0-9]{36}/,
  /github_pat_[A-Za-z0-9_]{20,}/,
  /AKIA[0-9A-Z]{16}/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
];

const SLOP_PHRASES = [
  "todo: replace",
  "lorem ipsum",
  "my first ai wrapper",
  "chatgpt clone",
  "placeholder description",
];

export const PASSING_SCORE = 60;

export function deriveTokenBadge(tokenMode) {
  switch (tokenMode) {
    case "offline-logic":
      return "Zero-Token";
    case "local-slm":
      return "Local-SLM";
    case "byok":
      return "BYOK";
    case "hybrid":
      return "Hybrid";
    default:
      return "Zero-Token";
  }
}

export function deriveRamTier(minRamMb) {
  const ram = Number(minRamMb ?? 1024);
  if (ram <= 512) return "ultra-lite";
  if (ram <= 2048) return "lite";
  if (ram <= 4096) return "standard";
  return "high-ram";
}

/**
 * Deterministic 0-100 Anti-Slop quality scorer for superhyper.json manifests.
 * Hard-rejects manifests containing secret patterns or missing core identity.
 */
export function scoreManifest(manifest) {
  const serialized = JSON.stringify(manifest);
  const reasons = [];
  const hardRejects = [];

  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(serialized)) {
      hardRejects.push("Hardcoded secret pattern detected");
      break;
    }
  }

  const lowerText = `${manifest.name ?? ""} ${manifest.summary ?? ""} ${manifest.tagline ?? ""}`.toLowerCase();
  for (const phrase of SLOP_PHRASES) {
    if (lowerText.includes(phrase)) {
      hardRejects.push(`Low-effort placeholder text detected: "${phrase}"`);
    }
  }

  if (hardRejects.length > 0) {
    return {
      score: 0,
      passed: false,
      hardRejects,
      reasons: hardRejects,
      token_badge: deriveTokenBadge(manifest.token_mode),
      ram_tier: deriveRamTier(manifest.min_ram_mb),
    };
  }

  let score = 0;

  // 1. Metadata & package identity (up to 30 pts)
  if (manifest.package_id && /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(manifest.package_id)) {
    score += 15;
  } else {
    reasons.push("Missing or malformed reverse-DNS package_id");
  }

  const desc = manifest.summary || manifest.tagline || manifest.description || "";
  if (desc.trim().length >= 20) {
    score += 15;
  } else {
    reasons.push("Summary/tagline is too short (<20 chars)");
  }

  // 2. Resource & APK size discipline (up to 25 pts)
  const apkMb = Number(manifest.max_apk_mb ?? 50);
  if (apkMb <= 25) {
    score += 15;
  } else if (apkMb <= 85) {
    score += 10;
  } else {
    reasons.push("APK size exceeds 85 MB lite target");
  }

  const ramMb = Number(manifest.min_ram_mb ?? 1024);
  if (ramMb <= 2048) {
    score += 10;
  } else if (ramMb <= 4096) {
    score += 6;
  } else {
    reasons.push("High RAM requirement (>4096 MB)");
  }

  // 3. Token efficiency & offline utility (up to 20 pts)
  if (manifest.token_mode === "offline-logic" || manifest.token_mode === "local-slm") {
    score += 20;
  } else if (manifest.token_mode === "byok" || manifest.token_mode === "hybrid") {
    score += 12;
  } else {
    score += 8;
  }

  // 4. Release provenance & verification (up to 15 pts)
  if (manifest.repo_url && manifest.release_tag) {
    score += 10;
  } else if (manifest.repo_url) {
    score += 6;
  } else {
    reasons.push("Missing repo_url/release_tag provenance");
  }

  if (manifest.sha256 && /^[a-f0-9]{64}$/.test(manifest.sha256)) {
    score += 5;
  }

  // 5. Composability & transparency (up to 10 pts)
  if (manifest.connectors && ((manifest.connectors.accepts_input?.length ?? 0) > 0 || (manifest.connectors.outputs?.length ?? 0) > 0)) {
    score += 5;
  }
  if (manifest.permissions_reason && typeof manifest.permissions_reason === "object") {
    score += 5;
  } else if (manifest.developer?.github) {
    score += 3;
  }

  const finalScore = Math.max(0, Math.min(100, score));
  return {
    score: finalScore,
    passed: finalScore >= PASSING_SCORE,
    hardRejects,
    reasons,
    token_badge: deriveTokenBadge(manifest.token_mode),
    ram_tier: deriveRamTier(manifest.min_ram_mb),
  };
}
