(function (global) {
  "use strict";

  var FALLBACK_APPS = [
    {
      schema_version: "0.2",
      name: "SuperHyperStore",
      summary: "SuperHyperStore — Free open-source Android APK and AI app store with pluggable runtimes and CDN registry.",
      package_id: "app.superhyperstore.android",
      version: "1.9.4-shs.4",
      type: "developer-tool",
      runtime_track: "native-android",
      source_builder: "gradle-cli",
      artifact_type: ".apk",
      repo_url: "https://github.com/superhypersource/superhyperstore",
      release_tag: "v1.9.4-shs.4",
      download_url: "https://github.com/superhypersource/superhyperstore/releases/download/v1.9.4-shs.4/superhyperstore-android-preview.apk",
      sha256: "9185b13819b6c77a8830f78e2986c307798670d13db6ba05f4013efc0c45813c",
      min_ram_mb: 1024,
      max_apk_mb: 80,
      token_mode: "offline-logic",
      quality_score: 94,
      developer: { github: "superhypersource" },
      _categories: ["all", "releases", "popular"],
      _icon: "deployed_code",
      _iconColor: "text-primary"
    },
    {
      schema_version: "0.2",
      name: "PocketLlama 3.2",
      summary: "Offline quantized 3B model runner with PRoot isolation and Vulkan GPU acceleration.",
      package_id: "org.superhypersource.llama",
      version: "2.1.0",
      type: "local-slm",
      runtime_track: "local-slm",
      source_builder: "custom",
      artifact_type: ".gguf",
      repo_url: "https://github.com/superhypersource/superhyperstore",
      sha256: "9c82d104f3a18e7b2294c510d8e3f4a17b09e2c144a8b7f1c3a04b22c8a1e7d5",
      min_ram_mb: 2400,
      max_apk_mb: 19,
      token_mode: "local-slm",
      ai_runtime_required: "runtime-proot-slm",
      quality_score: 88,
      developer: { github: "superhypersource", upi_id: "pocketllama@upi" },
      _categories: ["all", "local-slm", "popular"],
      _icon: "memory",
      _iconColor: "text-warning"
    },
    {
      schema_version: "0.2",
      name: "SuperHyperStore Starter Sample",
      summary: "Reference offline-first native Android module shipped from the SuperHyperStore starter pipeline.",
      package_id: "app.superhyperstore.starter",
      version: "0.1.0",
      type: "utility-module",
      runtime_track: "native-android",
      source_builder: "google-ai-studio",
      artifact_type: ".apk",
      repo_url: "https://github.com/superhypersource/superhyperstore-starter",
      release_tag: "v0.1.0",
      min_ram_mb: 1024,
      max_apk_mb: 15,
      token_mode: "offline-logic",
      quality_score: 86,
      developer: { github: "superhypersource" },
      _categories: ["all", "releases"],
      _icon: "auto_awesome",
      _iconColor: "text-tertiary"
    },
    {
      schema_version: "0.2",
      name: "Komi Reader",
      summary: "Zero-telemetry Kotlin Multiplatform EPUB and technical paper reader with 0% UPI tipping.",
      package_id: "org.superhypersource.komireader",
      version: "1.4.2",
      type: "productivity",
      runtime_track: "native-android",
      source_builder: "gradle-cli",
      artifact_type: ".apk",
      sha256: "3b91f8e2c4d0a71288e9b4f1023c6a7d8f4e9c21b7a0d6e3f1904b22c8a1e7d5",
      min_ram_mb: 256,
      max_apk_mb: 7,
      token_mode: "offline-logic",
      quality_score: 91,
      developer: { github: "superhypersource", upi_id: "komireader@upi" },
      _categories: ["all", "releases", "popular"],
      _icon: "menu_book",
      _iconColor: "text-primary"
    },
    {
      schema_version: "0.2",
      name: "Gemini Canvas Pad",
      summary: "Google AI Studio prompt scratchpad packaged via superhyperstore-starter in 2 minutes.",
      package_id: "dev.aistudio.canvaspad",
      version: "0.9.1",
      type: "ai-tool",
      runtime_track: "webview-only",
      source_builder: "google-ai-studio",
      artifact_type: ".zip",
      sha256: "7a14c903e5b219f88d02e14c6b7a3f904c11a8b7f1c3a04b22c8a1e7d590a3b1",
      min_ram_mb: 256,
      max_apk_mb: 4,
      token_mode: "byok",
      quality_score: 82,
      developer: { github: "superhypersource", upi_id: "canvaspad@upi" },
      _categories: ["all", "releases"],
      _icon: "auto_awesome",
      _iconColor: "text-tertiary"
    },
    {
      schema_version: "0.2",
      name: "Termux SLM Bridge",
      summary: "Local OpenAI-compatible HTTP daemon inside PRoot for Android developer tools.",
      package_id: "org.superhypersource.slmbridge",
      version: "1.2.0",
      type: "developer-tool",
      runtime_track: "local-slm",
      source_builder: "custom",
      artifact_type: ".py",
      min_ram_mb: 1800,
      max_apk_mb: 15,
      token_mode: "local-slm",
      ai_runtime_required: "runtime-proot-slm",
      quality_score: 85,
      developer: { github: "superhypersource", upi_id: "slmbridge@upi" },
      _categories: ["all", "local-slm", "releases"],
      _icon: "terminal",
      _iconColor: "text-secondary"
    }
  ];

  var FALLBACK_SPONSORS = {
    schema_version: "0.1",
    provider: "superhyperstore-cdn",
    tracking: "none",
    slots: [
      {
        id: "sponsor-superhypersource-starter",
        placement: "home_featured",
        title: "Ship AI Studio Apps to APK in 2 Minutes",
        tagline: "Zero local Android Studio. Automated secret scan, SHA-256 verification, and 0% commission UPI tipping.",
        cta_label: "Use Starter Template",
        target_url: "https://github.com/superhypersource/superhyperstore-starter",
        badge: "Open Source",
        active: true
      }
    ]
  };

  function resolveUrl(basePath, file) {
    return (basePath || ".") + "/" + file;
  }

  function inferCategories(app) {
    if (Array.isArray(app._categories)) return app._categories;
    var cats = ["all"];
    if (app.runtime_track === "local-slm" || app.type === "local-slm") cats.push("local-slm");
    if (app.release_tag || app.download_url) cats.push("releases");
    if ((app.quality_score || 0) >= 85) cats.push("popular");
    return cats;
  }

  function inferIcon(app) {
    if (app._icon) return { icon: app._icon, color: app._iconColor || "text-primary" };
    if (app.runtime_track === "local-slm") return { icon: "memory", color: "text-warning" };
    if (app.runtime_track === "webview-only" || app.runtime_track === "capacitor-web") {
      return { icon: "auto_awesome", color: "text-tertiary" };
    }
    if (app.runtime_track === "wine-box64") return { icon: "window", color: "text-secondary" };
    if (app.runtime_track === "darling-arm64") return { icon: "laptop_mac", color: "text-on-surface" };
    if (app.runtime_track === "touchhle-compat") return { icon: "phone_iphone", color: "text-tertiary" };
    return { icon: "deployed_code", color: "text-primary" };
  }

  function normalizeApp(app) {
    var visual = inferIcon(app);
    return Object.assign({}, app, {
      _categories: inferCategories(app),
      _icon: visual.icon,
      _iconColor: visual.color
    });
  }

  async function loadCatalog(basePath) {
    try {
      var res = await fetch(resolveUrl(basePath, "apps.json"), { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      var data = await res.json();
      var liveApps = Array.isArray(data.apps) ? data.apps.map(normalizeApp) : [];
      var seen = new Set(liveApps.map(function (a) { return a.package_id; }));
      var merged = liveApps.slice();
      FALLBACK_APPS.forEach(function (fb) {
        if (!seen.has(fb.package_id)) merged.push(normalizeApp(fb));
      });
      return {
        source: "live",
        generated_at: data.generated_at || null,
        liveCount: liveApps.length,
        apps: merged
      };
    } catch (_err) {
      return {
        source: "fallback",
        generated_at: null,
        liveCount: 0,
        apps: FALLBACK_APPS.map(normalizeApp)
      };
    }
  }

  async function loadSponsors(basePath) {
    try {
      var res = await fetch(resolveUrl(basePath, "sponsors.json"), { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      var data = await res.json();
      if (Array.isArray(data.slots) && data.slots.length > 0) return data;
      return FALLBACK_SPONSORS;
    } catch (_err) {
      return FALLBACK_SPONSORS;
    }
  }

  function buildUpiUri(opts) {
    var pa = (opts && opts.upiId) ? String(opts.upiId).trim() : "superhypersource@upi";
    var pn = (opts && opts.name) ? String(opts.name).trim() : "SuperHyperStore Creator";
    var am = (opts && opts.amount) ? String(opts.amount).trim() : "";
    var tn = (opts && opts.note) ? String(opts.note).trim() : "SuperHyperStore 0% Tip";
    var params = [
      "pa=" + encodeURIComponent(pa),
      "pn=" + encodeURIComponent(pn),
      "cu=INR",
      "tn=" + encodeURIComponent(tn)
    ];
    if (am) params.push("am=" + encodeURIComponent(am));
    return "upi://pay?" + params.join("&");
  }

  function computeAntiSlopPreview(manifest) {
    var score = 40;
    if (manifest.package_id && /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(manifest.package_id)) score += 15;
    if (manifest.summary && manifest.summary.length >= 16) score += 10;
    if (manifest.min_ram_mb && manifest.min_ram_mb <= 2048) score += 10;
    if (manifest.max_apk_mb && manifest.max_apk_mb <= 50) score += 10;
    if (manifest.token_mode === "offline-logic" || manifest.token_mode === "local-slm") score += 10;
    if (manifest.developer && manifest.developer.upi_id) score += 5;
    return Math.min(100, score);
  }

  function buildManifest(opts) {
    var manifest = {
      schema_version: opts.schemaVersion || "0.2",
      name: opts.name || "Converted App",
      summary: opts.summary || "Packaged via SuperHyperStore Universal Auto-Converter.",
      package_id: opts.packageId || "org.superhypersource.convertedapp",
      version: opts.version || "1.0.0",
      type: opts.type || "utility-module",
      runtime_track: opts.runtimeTrack || "wine-box64",
      source_builder: opts.sourceBuilder || "custom",
      source_platform: opts.sourcePlatform || "windows",
      artifact_type: opts.artifactType || ".exe",
      min_ram_mb: Number(opts.minRamMb || 1024),
      max_apk_mb: Number(opts.maxApkMb || 45),
      token_mode: opts.tokenMode || "offline-logic",
      developer: {
        github: opts.github || "superhypersource"
      }
    };
    if (opts.upiId && String(opts.upiId).trim()) {
      manifest.developer.upi_id = String(opts.upiId).trim();
    }
    manifest.quality_score = computeAntiSlopPreview(manifest);
    return manifest;
  }

  function downloadJson(filename, payload) {
    var blob = new Blob([JSON.stringify(payload, null, 2) + "\n"], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  global.SuperHyperStoreData = {
    FALLBACK_APPS: FALLBACK_APPS,
    FALLBACK_SPONSORS: FALLBACK_SPONSORS,
    loadCatalog: loadCatalog,
    loadSponsors: loadSponsors,
    buildUpiUri: buildUpiUri,
    buildManifest: buildManifest,
    computeAntiSlopPreview: computeAntiSlopPreview,
    downloadJson: downloadJson,
    escapeHtml: escapeHtml
  };
})(window);
