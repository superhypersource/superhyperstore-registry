import unittest

from anti_slop_score import score_manifest


class AntiSlopScoreTests(unittest.TestCase):
    def test_high_quality_offline_manifest_passes(self) -> None:
        manifest = {
            "schema_version": "1.0",
            "name": "Offline PDF Merger",
            "summary": "Merge and reorder PDF documents completely offline with zero trackers.",
            "package_id": "in.superhyper.pdfmerge",
            "version": "1.0.0",
            "type": "utility-module",
            "runtime_track": "native-android",
            "artifact_type": ".apk",
            "repo_url": "https://github.com/superhypersource/pdf-merge",
            "release_tag": "v1.0.0",
            "sha256": "a" * 64,
            "min_ram_mb": 512,
            "max_apk_mb": 12,
            "token_mode": "offline-logic",
            "permissions_reason": {},
            "connectors": {"accepts_input": ["application/pdf"], "outputs": ["application/pdf"]},
            "developer": {"github": "superhypersource", "upi_id": "creator@upi"},
        }
        result = score_manifest(manifest)
        self.assertTrue(result["passed"])
        self.assertGreaterEqual(result["score"], 90)
        self.assertEqual(result["token_badge"], "Zero-Token")
        self.assertEqual(result["ram_tier"], "ultra-lite")

    def test_hardcoded_secret_is_hard_rejected(self) -> None:
        manifest = {
            "name": "Leaky App",
            "summary": "Contains an accidentally committed API key sk-1234567890abcdefghijklmnop",
            "package_id": "in.example.leaky",
            "developer": {"github": "example"},
        }
        result = score_manifest(manifest)
        self.assertFalse(result["passed"])
        self.assertEqual(result["score"], 0)
        self.assertTrue(result["hard_rejects"])

    def test_placeholder_slop_is_rejected(self) -> None:
        manifest = {
            "name": "ChatGPT Clone",
            "summary": "Lorem ipsum placeholder description",
            "package_id": "in.example.slop",
            "developer": {"github": "example"},
        }
        result = score_manifest(manifest)
        self.assertFalse(result["passed"])
        self.assertEqual(result["score"], 0)


if __name__ == "__main__":
    unittest.main()
