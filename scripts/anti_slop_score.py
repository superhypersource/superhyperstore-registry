#!/usr/bin/env python3
"""Zero-dependency Anti-Slop quality gate & 0-100 scorer for superhyper.json."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Any

PASSING_SCORE = 60

SECRET_PATTERNS = [
    re.compile(r"sk-[A-Za-z0-9]{20,}"),
    re.compile(r"AIza[0-9A-Za-z_-]{35}"),
    re.compile(r"ghp_[A-Za-z0-9]{36}"),
    re.compile(r"github_pat_[A-Za-z0-9_]{20,}"),
    re.compile(r"AKIA[0-9A-Z]{16}"),
    re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"),
]

SLOP_PHRASES = (
    "todo: replace",
    "lorem ipsum",
    "my first ai wrapper",
    "chatgpt clone",
    "placeholder description",
)

PACKAGE_RE = re.compile(r"^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$")
SHA256_RE = re.compile(r"^[a-f0-9]{64}$")


def derive_token_badge(token_mode: str | None) -> str:
    return {
        "offline-logic": "Zero-Token",
        "local-slm": "Local-SLM",
        "byok": "BYOK",
        "hybrid": "Hybrid",
    }.get(token_mode or "", "Zero-Token")


def derive_ram_tier(min_ram_mb: int | None) -> str:
    ram = int(min_ram_mb or 1024)
    if ram <= 512:
        return "ultra-lite"
    if ram <= 2048:
        return "lite"
    if ram <= 4096:
        return "standard"
    return "high-ram"


def score_manifest(manifest: dict[str, Any]) -> dict[str, Any]:
    serialized = json.dumps(manifest)
    hard_rejects: list[str] = []
    reasons: list[str] = []

    for pat in SECRET_PATTERNS:
        if pat.search(serialized):
            hard_rejects.append("Hardcoded secret pattern detected")
            break

    combined = " ".join(
        str(manifest.get(k, "") or "") for k in ("name", "summary", "tagline")
    ).lower()
    for phrase in SLOP_PHRASES:
        if phrase in combined:
            hard_rejects.append(f'Low-effort placeholder text detected: "{phrase}"')

    if hard_rejects:
        return {
            "score": 0,
            "passed": False,
            "hard_rejects": hard_rejects,
            "reasons": hard_rejects,
            "token_badge": derive_token_badge(manifest.get("token_mode")),
            "ram_tier": derive_ram_tier(manifest.get("min_ram_mb")),
        }

    score = 0
    pkg = str(manifest.get("package_id") or "")
    if PACKAGE_RE.match(pkg):
        score += 15
    else:
        reasons.append("Missing or malformed reverse-DNS package_id")

    desc = str(
        manifest.get("summary")
        or manifest.get("tagline")
        or manifest.get("description")
        or ""
    ).strip()
    if len(desc) >= 20:
        score += 15
    else:
        reasons.append("Summary/tagline is too short (<20 chars)")

    apk_mb = int(manifest.get("max_apk_mb") or 50)
    if apk_mb <= 25:
        score += 15
    elif apk_mb <= 85:
        score += 10
    else:
        reasons.append("APK size exceeds 85 MB lite target")

    ram_mb = int(manifest.get("min_ram_mb") or 1024)
    if ram_mb <= 2048:
        score += 10
    elif ram_mb <= 4096:
        score += 6
    else:
        reasons.append("High RAM requirement (>4096 MB)")

    token_mode = manifest.get("token_mode")
    if token_mode in ("offline-logic", "local-slm"):
        score += 20
    elif token_mode in ("byok", "hybrid"):
        score += 12
    else:
        score += 8

    if manifest.get("repo_url") and manifest.get("release_tag"):
        score += 10
    elif manifest.get("repo_url"):
        score += 6
    else:
        reasons.append("Missing repo_url/release_tag provenance")

    if SHA256_RE.match(str(manifest.get("sha256") or "")):
        score += 5

    connectors = manifest.get("connectors") or {}
    if connectors.get("accepts_input") or connectors.get("outputs"):
        score += 5

    if isinstance(manifest.get("permissions_reason"), dict):
        score += 5
    elif (manifest.get("developer") or {}).get("github"):
        score += 3

    final_score = max(0, min(100, score))
    return {
        "score": final_score,
        "passed": final_score >= PASSING_SCORE,
        "hard_rejects": hard_rejects,
        "reasons": reasons,
        "token_badge": derive_token_badge(token_mode),
        "ram_tier": derive_ram_tier(manifest.get("min_ram_mb")),
    }


def main(argv: list[str]) -> int:
    if len(argv) < 2:
        print("Usage: anti_slop_score.py <manifest.json>", file=sys.stderr)
        return 2
    path = Path(argv[1])
    manifest = json.loads(path.read_text(encoding="utf-8"))
    result = score_manifest(manifest)
    print(json.dumps(result, indent=2))
    return 0 if result["passed"] else 1


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
