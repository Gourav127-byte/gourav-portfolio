/* ==========================================================================
   Backend API Configuration
   Reads optional <meta name="api-base"> or window.PORTFOLIO_API_BASE; uses
   local FastAPI on localhost/127.0.0.1, or falls back to pre-filled email
   drafts on static hosting when empty.
   ========================================================================== */
const API_BASE = (() => {
  if (typeof window !== "undefined" && typeof window.PORTFOLIO_API_BASE === "string") {
    return window.PORTFOLIO_API_BASE.trim().replace(/\/+$/, "");
  }
  if (typeof document !== "undefined") {
    const meta = document.querySelector('meta[name="api-base"]')?.getAttribute("content");
    if (meta && meta.trim()) return meta.trim().replace(/\/+$/, "");
  }
  if (typeof location !== "undefined" && /^(localhost|127\.0\.0\.1)$/i.test(location.hostname)) {
    return "http://127.0.0.1:8000";
  }
  return "";
})();

/* ==========================================================================
   Project Data (Single Array at Top)
   ========================================================================== */
const PROJECTS = [
  {
    title: "Operation Abhedya-Chakra",
    category: "Systems & Backend",
    repoSlug: "cidhackathon-art/Void-Hack",
    description:
      "Forensic engine querying 2M+ banking transactions with DuckDB, checking LLM claims against the database before creating a report.",
    details: {
      problem:
        "Investigating large financial transaction logs is slow, and LLM summaries can invent account numbers or amounts if not checked against real records.",
      architecture: [
        "Parquet / CSV Logs",
        "DuckDB Vectorized Engine",
        "Isolation Forest + Graph Trace",
        "DB Claim Verifier",
        "Audit Report",
      ],
      built:
        "A Python and FastAPI backend using vectorized DuckDB queries to scan 2M+ transactions in under 165 ms, paired with a verification layer that checks LLM claims against database records before generating audit reports.",
      evidence:
        "Benchmarked locally on 2,000,000+ synthetic banking transaction rows via in-process DuckDB; claim verification cross-checks entity IDs and amounts against SQL results.",
      decisions:
        "Chose in-process DuckDB over a separate database server to avoid network serialization overhead on analytical queries, and kept final report numbers strictly derived from SQL rather than raw LLM output.",
      limitations:
        "Runs on a single-node local setup and assumes structured transaction schemas; distributed multi-node querying is not implemented yet.",
    },
    tech: ["Python", "FastAPI", "DuckDB", "Parquet", "Qwen2.5"],
    github: "https://github.com/cidhackathon-art/Void-Hack",
    gradient: "linear-gradient(135deg, rgba(30,27,75,0.45), rgba(190,18,60,0.45)), url('assets/projects.webp') center/cover",
  },
  {
    title: "OmniRecall",
    category: "AI & RAG",
    repoSlug: "Gourav127-byte/OmniRecall",
    description:
      "Offline on-device RAG assistant with local ONNX embeddings and a small Qwen2.5 model; no data leaves the device.",
    details: {
      problem:
        "Cloud-based AI assistants send personal notes and documents over the network, which does not work offline or for private files.",
      architecture: [
        "Local Docs",
        "Dynamic-Pad ONNX Embedder",
        "ChromaDB Vector Index",
        "Qwen2.5-0.5B Local SLM",
        "Cited Answer",
      ],
      built:
        "An offline RAG assistant running local ONNX embeddings and a small Qwen2.5 model on CPU, reducing retrieval latency from 397 ms to 16.7 ms median on CPU with dynamic token padding.",
      evidence:
        "Measured on local CPU inference comparing fixed-length padding (397 ms) vs. dynamic token padding (16.7 ms median), with socket-level tests verifying local-only execution on the tested code paths.",
      decisions:
        "Replaced fixed-length padding with dynamic token padding for CPU inference and added socket-level tests for local-only execution on tested paths.",
      limitations:
        "Small 0.5B quantized models have limited reasoning depth compared to large cloud models and rely on clean chunk retrieval.",
    },
    tech: ["Python", "ONNX Runtime", "ChromaDB", "HuggingFace", "Qwen2.5"],
    github: "https://github.com/Gourav127-byte/OmniRecall",
    gradient: "linear-gradient(135deg, rgba(15,23,42,0.4), rgba(29,78,216,0.45)), url('assets/skills.webp') center/cover",
  },
  {
    title: "ContractGuard",
    category: "Systems & Backend",
    repoSlug: "Gourav127-byte/contractguard",
    description:
      "Compares API schemas against fixed rules and marks changes SAFE or BREAKING before production deployment.",
    details: {
      problem:
        "Small backend API updates can accidentally remove fields or change nullability and break client apps in production.",
      architecture: [
        "Old & New JSON Schemas",
        "AST / Schema Parser",
        "Deterministic Rule Engine",
        "SAFE / BREAKING Verdict",
      ],
      built:
        "A Python schema-diffing tool that compares old and new API schemas against deterministic rules, flags removed fields or type changes, and outputs SAFE or BREAKING verdicts with pytest coverage.",
      evidence:
        "Verified against an automated pytest suite covering removed fields, nullability changes, and type mutations.",
      decisions:
        "Used deterministic rule-based diffing instead of an LLM so CI checks stay fast, explainable, and consistent across runs.",
      limitations:
        "Focuses on structural JSON/REST schema compatibility; semantic behavior changes inside endpoint logic still require integration tests.",
    },
    tech: ["Python", "AST Diffing", "REST APIs", "JSON Schema", "Pytest"],
    github: "https://github.com/Gourav127-byte/contractguard",
    gradient: "linear-gradient(135deg, rgba(19,78,74,0.45), rgba(251,191,36,0.35)), url('assets/journey.webp') center/cover",
  },
  {
    title: "Matching Engine Bug Hunter",
    category: "Systems & Backend",
    repoSlug: "Gourav127-byte/matching-engine-bug-hunter",
    description:
      "C++17 price-time Limit Order Book verified against an independent Python oracle with ddmin failure shrinking and tail-latency benchmarks.",
    details: {
      problem:
        "Off-by-one or queue-order bugs in matching engines can fill orders out of sequence or lose quantity, and hand-written unit tests miss rare sequences.",
      architecture: [
        "Seeded Generator / Strategies",
        "C++17 Engine (std::map + std::list)",
        "Python List Reference Oracle",
        "Per-Op Comparator & Invariants",
        "ddmin Failure Shrinker",
      ],
      built:
        "A C++17 price-time Limit Order Book (O(1) cancel via unordered_map, signed input validation, strict JSON-lines CLI) tested differentially after every operation against a plain Python oracle, plus Zeller's ddmin shrinker and a planted LIFO mutant.",
      evidence:
        "Measured 672,676 ops/sec (p50: 900 ns, p99: 6.7 us, p99.9: 57.6 us) over 100k ops; 0 failures across 100k differential ops (3/n = 0.30% 95% bound); ddmin shrank a 33-op seed=1 LIFO failure to 3 ops.",
      decisions:
        "Chose std::map + std::list + unordered_map for iterator stability and exact correctness before allocator tuning, and kept a simple Python list oracle to avoid shared-bug blind spots.",
      limitations:
        "Single-node learning project supporting LIMIT and CANCEL only (MARKET, MODIFY, risk checks, and custom memory pools are out of scope for v1).",
    },
    tech: ["C++17", "Python", "Differential Testing", "ddmin", "Pytest"],
    github: "https://github.com/Gourav127-byte/matching-engine-bug-hunter",
    gradient: "linear-gradient(135deg, rgba(17,24,39,0.55), rgba(56,189,248,0.4)), url('assets/contact.webp') center/cover",
  },
  {
    title: "ULTRON (JARVIS 2.0)",
    category: "AI & RAG",
    repoSlug: null,
    description:
      "Python-first autonomous desktop AI agent with 83 guarded tools, deterministic SafetyGate + HexaRex policy engine, and Gemini Live / Ollama support.",
    details: {
      problem:
        "Desktop AI agents with tool-calling access can hallucinate destructive actions, leak credentials, or bypass permission checks on local machines.",
      architecture: [
        "Gemini Live / Local Ollama",
        "UniversalWorkEngine",
        "SafetyGate + HexaRex",
        "60s BoundApprovalStore",
        "83 Guarded Tools & SQLite Audit",
      ],
      built:
        "A Python-first multimodal desktop agent featuring 83 tools, single-use 60s bound human approvals, Win32 click-through screen overlay & global hotkeys, and a tamper-evident SHA-256 SQLite audit chain.",
      evidence:
        "Verified across 173 automated pytest/unittest cases including adversarial security stress tests for approval bypass, path traversal, prompt injection, and secret redaction.",
      decisions:
        "Separated advisory policy evaluation (HexaRex) from authoritative execution gating (SafetyGate + BoundApprovalStore) so no model output can self-approve side effects.",
      limitations:
        "Desktop overlay, global hotkeys, and Win32 window controls target Windows 11 environments; cross-platform Linux/macOS support is partial.",
    },
    tech: ["Python", "Gemini Live", "Ollama", "SQLite", "Win32 API", "Pytest"],
    github: "https://github.com/Gourav127-byte",
    gradient: "linear-gradient(135deg, rgba(6,78,59,0.48), rgba(14,165,233,0.42)), url('assets/hero.webp') center/cover",
  },
  {
    title: "Lumina",
    category: "Web & Tools",
    repoSlug: null,
    description:
      "AI-integrated social platform with media carousels and Gemini-powered captions.",
    details: {
      problem:
        "Building an interactive social feed requires keeping UI state, media carousels, and backend API responses responsive.",
      architecture: [
        "React UI + Carousels",
        "Express.js REST API",
        "Gemini API Integration",
        "Gemini Captions",
      ],
      built:
        "A React frontend and Express.js backend with media carousels and Gemini API integration for contextual image captioning.",
      evidence:
        "Verified locally across interactive feed, carousel, and Express API routes during development.",
      decisions:
        "Separated Gemini caption endpoints behind Express middleware so API keys stay server-side and UI rendering does not block on AI calls.",
      limitations:
        "Built as a learning prototype; production deployment would need rate limiting, auth hardening, and persistent cloud media storage.",
    },
    tech: ["React", "Node.js", "Express.js", "Gemini API", "CSS3"],
    github: "https://github.com/Gourav127-byte",
    gradient: "linear-gradient(135deg, rgba(59,7,100,0.45), rgba(219,39,119,0.45)), url('assets/about.webp') center/cover",
  },
  {
    title: "LockIn",
    category: "Web & Tools",
    repoSlug: null,
    description:
      "Chrome Manifest V3 extension that blocks distracting feeds and protects focus while studying.",
    details: {
      problem:
        "Short-form video feeds on YouTube easily distract students while watching study lectures.",
      architecture: [
        "Content Script (DOM Guard)",
        "Background Service Worker",
        "Chrome Storage & Alarms",
        "Popup Controls",
      ],
      built:
        "A Chrome Manifest V3 browser extension using background service workers, storage, alarms, and content scripts to hide distracting feeds during study sessions.",
      evidence:
        "Tested locally with Chrome Manifest V3 extension loading and unit tests inside the project tests directory.",
      decisions:
        "Used Manifest V3 service workers and lightweight CSS/DOM selectors at document_start to hide feeds before they flash on screen.",
      limitations:
        "Depends on YouTube DOM structure, so major YouTube layout updates may require updating the CSS/JS selectors.",
    },
    tech: ["JavaScript", "Manifest V3", "Service Workers", "DOM APIs"],
    github: "https://github.com/Gourav127-byte",
    gradient: "linear-gradient(135deg, rgba(30,41,59,0.45), rgba(124,58,237,0.45)), url('assets/hero.webp') center/cover",
  },
];

/* ==========================================================================
   Safe Rendering Helpers
   ========================================================================== */
function escapeHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(url) {
  const s = String(url ?? "").trim();
  return /^https?:\/\//i.test(s) ? escapeHtml(s) : "#";
}

/* ==========================================================================
   Reduced Motion Preference
   ========================================================================== */
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ==========================================================================
   1. Click-to-Enter + 8-Second Site-Matched Twilight Montage & Piano Chime
   ========================================================================== */
function playIntroChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.24, ctx.currentTime);
    master.connect(ctx.destination);

    // 8-second emotional piano-bell melody synced to all 6 scene cuts
    const notes = [
      { freq: 293.66, time: 0.0, dur: 2.2 },   // D4 - Orbit meteors
      { freq: 440.0, time: 0.45, dur: 2.0 },   // A4
      { freq: 554.37, time: 0.9, dur: 2.0 },   // C#5
      { freq: 659.25, time: 1.25, dur: 2.2 },  // E5 - Night city cut
      { freq: 587.33, time: 1.8, dur: 1.8 },   // D5
      { freq: 739.99, time: 2.38, dur: 2.6 },  // F#5 - Cyan shockwave burst!
      { freq: 659.25, time: 3.35, dur: 2.2 },  // E5 - Cherry blossom crossing
      { freq: 587.33, time: 3.9, dur: 2.0 },   // D5
      { freq: 880.0, time: 4.5, dur: 2.4 },    // A5 - Sunrise lens flare
      { freq: 739.99, time: 5.1, dur: 2.0 },   // F#5
      { freq: 1174.66, time: 5.75, dur: 2.6 }, // D6 - Twilight lake comet & title drop!
      { freq: 880.0, time: 6.45, dur: 2.2 },   // A5
      { freq: 587.33, time: 7.05, dur: 2.2 },  // D5 resolve
    ];

    notes.forEach(({ freq, time, dur }) => {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const overtoneGain = ctx.createGain();
      const start = ctx.currentTime + time;

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, start);
      overtoneGain.gain.setValueAtTime(0.07, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.32, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(master);

      osc.start(start);
      overtone.start(start);
      osc.stop(start + dur + 0.05);
      overtone.stop(start + dur + 0.05);
    });
  } catch {
    // Silent fallback if Web Audio unavailable
  }
}

function initOpeningCurtain() {
  const loader = document.getElementById("loader");
  const gate = document.getElementById("loader-gate");
  const montage = document.getElementById("loader-montage");
  const enterBtn = document.getElementById("loader-enter");
  const canvas = document.getElementById("loader-canvas");
  const skipBtns = [
    document.getElementById("loader-skip"),
    document.getElementById("loader-skip-playing"),
  ];
  if (!loader) return;

  let dismissed = false;
  let started = false;
  let rafId = null;
  let finishTimer = null;

  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (finishTimer) clearTimeout(finishTimer);
    loader.classList.add("hidden");
    loader.setAttribute("aria-hidden", "true");
  };

  if (prefersReducedMotion) {
    window.addEventListener("load", () => setTimeout(dismiss, 100));
    return;
  }

  function startMontageCanvas() {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const palette = [
      { core: "#ffffff", glow: "#60a5fa", tail: "rgba(59, 130, 246, 0)" },
      { core: "#fff7ed", glow: "#fb7185", tail: "rgba(233, 69, 96, 0)" },
      { core: "#fefce8", glow: "#fbbf24", tail: "rgba(251, 191, 36, 0)" },
    ];

    const isMobileViewport = canvas.width < 768;
    const meteors = Array.from({ length: isMobileViewport ? 14 : 28 }, (_, i) => {
      const p = palette[i % palette.length];
      const isHeroComet = i === 0;
      return {
        x: Math.random() * canvas.width * 1.15 - canvas.width * 0.1,
        y: -Math.random() * canvas.height * 0.6 - 40,
        vx: isHeroComet ? 5.6 : Math.random() * 2.6 + 2.4,
        vy: isHeroComet ? 9.4 : Math.random() * 5 + 7,
        len: isHeroComet ? 320 : Math.random() * 165 + 110,
        width: isHeroComet ? 6 : Math.random() * 2.8 + 1.6,
        delay: isHeroComet ? 0 : i * 45,
        color: p,
      };
    });

    const petals = Array.from({ length: 34 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.6 - canvas.height * 0.2,
      vx: Math.random() * 1.8 + 1.2,
      vy: Math.random() * 2.0 + 1.4,
      size: Math.random() * 6 + 4,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.06,
    }));

    const sparks = Array.from({ length: 70 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.6 + 0.5,
      phase: Math.random() * Math.PI * 2,
    }));

    const start = performance.now();
    const render = (now) => {
      if (dismissed) return;
      const elapsed = now - start;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Twinkling stars
      for (const s of sparks) {
        const a = 0.25 + 0.65 * Math.abs(Math.sin(s.phase + elapsed * 0.0028));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 244, 214, ${a.toFixed(2)})`;
        ctx.fill();
      }

      // Beat 1-2 & Beat 6: Blue + Crimson Meteor Streaks
      if (elapsed < 3400 || elapsed >= 5650) {
        for (const m of meteors) {
          if (elapsed < m.delay) continue;
          m.x += m.vx;
          m.y += m.vy;
          if (m.y - m.len > canvas.height + 80 && (elapsed < 2200 || elapsed >= 5650)) {
            m.x = Math.random() * canvas.width * 0.95;
            m.y = -60;
          }
          const mag = Math.hypot(m.vx, m.vy) || 1;
          const tx = m.x - (m.vx / mag) * m.len;
          const ty = m.y - (m.vy / mag) * m.len;
          const grad = ctx.createLinearGradient(tx, ty, m.x, m.y);
          grad.addColorStop(0, m.color.tail);
          grad.addColorStop(0.65, m.color.glow);
          grad.addColorStop(1, m.color.core);

          ctx.save();
          ctx.strokeStyle = grad;
          ctx.lineWidth = m.width;
          ctx.lineCap = "round";
          if (!isMobileViewport) {
            ctx.shadowBlur = 18;
            ctx.shadowColor = m.color.glow;
          }
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.width * 0.85, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Beat 4 (3.35s-4.7s): Cherry Blossom Petals
      if (elapsed >= 3350 && elapsed <= 4800) {
        for (const p of petals) {
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vRot;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = "rgba(253, 164, 175, 0.88)";
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Beat 5 (4.45s-5.75s): Crisp Comet Slice Across Sunrise Clouds
      if (elapsed >= 4450 && elapsed <= 5750) {
        const t = (elapsed - 4450) / 1300;
        const cx = canvas.width * (0.08 + t * 0.88);
        const cy = canvas.height * (0.24 + t * 0.12);
        ctx.save();
        const sliceGrad = ctx.createLinearGradient(cx - 280, cy - 38, cx, cy);
        sliceGrad.addColorStop(0, "rgba(255,255,255,0)");
        sliceGrad.addColorStop(0.7, "rgba(253,230,138,0.88)");
        sliceGrad.addColorStop(1, "#ffffff");
        ctx.strokeStyle = sliceGrad;
        ctx.lineWidth = 4.2;
        if (!isMobileViewport) {
          ctx.shadowBlur = 24;
          ctx.shadowColor = "#fde68a";
        }
        ctx.beginPath();
        ctx.moveTo(cx - 280, cy - 38);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
  }

  function startExperience() {
    if (started || dismissed) return;
    started = true;
    if (gate) gate.hidden = true;
    if (montage) montage.hidden = false;
    playIntroChime();
    startMontageCanvas();
    finishTimer = setTimeout(dismiss, 8000);
  }

  enterBtn?.addEventListener("click", startExperience);
  skipBtns.forEach((btn) => btn?.addEventListener("click", dismiss));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !dismissed) dismiss();
    else if (e.key === "Enter" && !started && !dismissed && document.activeElement === document.body) {
      startExperience();
    }
  });
}

initOpeningCurtain();

/* ==========================================================================
   2. Render Projects Grid, Filter Chips & Accessible Detail Modal
   ========================================================================== */
function initProjectsSection() {
  const grid = document.getElementById("projects-grid");
  const filterGroup = document.getElementById("project-filters");
  const modal = document.getElementById("project-modal");
  const modalClose = document.getElementById("modal-close");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalProblem = document.getElementById("modal-problem");
  const modalArch = document.getElementById("modal-arch");
  const modalBuilt = document.getElementById("modal-built");
  const modalEvidence = document.getElementById("modal-evidence");
  const modalDecisions = document.getElementById("modal-decisions");
  const modalLimitations = document.getElementById("modal-limitations");
  const modalTech = document.getElementById("modal-tech");
  const modalGithub = document.getElementById("modal-github");

  if (!grid) return;

  let activeFilter = "All";
  let lastTriggerCard = null;

  function openModal(projectIndex, triggerEl) {
    const p = PROJECTS[projectIndex];
    if (!p || !modal) return;
    lastTriggerCard = triggerEl || null;

    if (modalCategory) modalCategory.textContent = p.category;
    if (modalTitle) modalTitle.textContent = p.title;
    if (modalProblem) modalProblem.textContent = p.details.problem;
    if (modalArch) {
      modalArch.innerHTML = p.details.architecture
        .map((step, i) =>
          i < p.details.architecture.length - 1
            ? `<span class="arch-node">${escapeHtml(step)}</span><span class="arch-arrow" aria-hidden="true">→</span>`
            : `<span class="arch-node">${escapeHtml(step)}</span>`
        )
        .join("");
    }
    if (modalBuilt) modalBuilt.textContent = p.details.built;
    if (modalEvidence) modalEvidence.textContent = p.details.evidence;
    if (modalDecisions) modalDecisions.textContent = p.details.decisions;
    if (modalLimitations) modalLimitations.textContent = p.details.limitations;
    if (modalTech) {
      modalTech.innerHTML = p.tech.map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join("");
    }
    if (modalGithub) {
      modalGithub.href = p.github;
      modalGithub.textContent = p.repoSlug ? "View Code on GitHub ↗" : "View GitHub Profile ↗";
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modalClose?.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastTriggerCard && typeof lastTriggerCard.focus === "function") {
      lastTriggerCard.focus();
    }
    lastTriggerCard = null;
  }

  function trapFocus(e) {
    if (!modal || modal.hidden || e.key !== "Tab") return;
    const focusables = modal.querySelectorAll(
      'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  modalClose?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) {
      closeModal();
    }
    trapFocus(e);
  });

  function renderCards() {
    const items = PROJECTS.map((p, idx) => ({ p, idx })).filter(
      ({ p }) => activeFilter === "All" || p.category === activeFilter
    );

    grid.innerHTML = items
      .map(
        ({ p, idx }) => `
      <article class="project-card reveal in-view" tabindex="0" role="button" aria-label="View details for ${escapeHtml(p.title)}" data-project-index="${idx}">
        <div class="project-cover" data-bg="${escapeHtml(p.gradient)}"></div>
        <div class="project-body">
          <h3 class="project-title">${escapeHtml(p.title)}</h3>
          ${p.details && p.details.problem && p.details.built && p.details.evidence
            ? `<ul class="project-structured">
                <li><strong>Problem:</strong> ${escapeHtml(p.details.problem)}</li>
                <li><strong>My Work:</strong> ${escapeHtml(p.details.built)}</li>
                <li><strong>Result:</strong> ${escapeHtml(p.details.evidence)}</li>
              </ul>`
            : `<p class="project-desc">${escapeHtml(p.description)}</p>`}
          ${p.liveMeta ? `<div class="live-meta-badge">GitHub Live · ★ ${Number(p.liveMeta.stars) || 0} · ${escapeHtml(p.liveMeta.language)} · ${escapeHtml(p.liveMeta.updated)}</div>` : ""}
          <div class="project-tags">
            ${p.tech.map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join("")}
          </div>
          <a href="${safeUrl(p.github)}" target="_blank" rel="noopener noreferrer" class="github-btn">
            ${p.repoSlug ? "Code ↗" : "GitHub Profile ↗"}
          </a>
        </div>
      </article>
    `
      )
      .join("");

    const covers = grid.querySelectorAll(".project-cover[data-bg]");
    if ("IntersectionObserver" in window) {
      const bgObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            if (el.dataset.bg) el.style.background = el.dataset.bg;
            obs.unobserve(el);
          });
        },
        { rootMargin: "200px" }
      );
      covers.forEach((el) => bgObserver.observe(el));
    } else {
      covers.forEach((el) => {
        if (el.dataset.bg) el.style.background = el.dataset.bg;
      });
    }

    grid.querySelectorAll(".project-card").forEach((card) => {
      const idx = Number(card.dataset.projectIndex);
      card.addEventListener("click", (e) => {
        if (e.target.closest("a.github-btn")) return;
        openModal(idx, card);
      });
      card.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && document.activeElement === card) {
          e.preventDefault();
          openModal(idx, card);
        }
      });

      if (!prefersReducedMotion) {
        card.addEventListener("mousemove", (e) => {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = `perspective(800px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
        });
        card.addEventListener("mouseleave", () => {
          card.style.transform = "";
        });
      }
    });
  }

  filterGroup?.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      activeFilter = chip.dataset.filter || "All";
      filterGroup.querySelectorAll(".filter-chip").forEach((c) => {
        const isActive = c === chip;
        c.classList.toggle("active", isActive);
        c.setAttribute("aria-pressed", String(isActive));
      });
      renderCards();
    });
  });

  window.addEventListener("gm:projects-enriched", renderCards);
  renderCards();
}

/* ==========================================================================
   2B. Live GitHub Pulse (5-State Machine + Non-Destructive Project Mapping)
   ========================================================================== */
async function initGitHubPulse() {
  const statusEl = document.getElementById("github-pulse-status");
  const listEl = document.getElementById("github-repos-list");
  if (!statusEl || !listEl) return;

  const cacheKey = "gm_github_pulse_v2";
  const cacheTtlMs = 10 * 60 * 1000;

  function formatRelativeDate(iso) {
    if (!iso) return "recently";
    const days = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000));
    if (days === 0) return "updated today";
    if (days === 1) return "updated 1d ago";
    return `updated ${days}d ago`;
  }

  function mapReposToProjects(repos) {
    if (!Array.isArray(repos)) return;
    const bySlug = new Map(repos.map((r) => [String(r.full_name || "").toLowerCase(), r]));
    let matched = false;
    PROJECTS.forEach((p) => {
      if (!p.repoSlug) return;
      const repo = bySlug.get(p.repoSlug.toLowerCase());
      if (repo) {
        p.liveMeta = {
          stars: repo.stargazers_count ?? 0,
          language: repo.language || "Code",
          updated: formatRelativeDate(repo.pushed_at),
        };
        matched = true;
      }
    });
    if (matched) window.dispatchEvent(new CustomEvent("gm:projects-enriched"));
  }

  function setState(state, payload = {}) {
    if (state === "loading") {
      statusEl.textContent = "Fetching live repositories from GitHub…";
      listEl.innerHTML = `<div class="github-repo-skeleton"></div><div class="github-repo-skeleton"></div><div class="github-repo-skeleton"></div>`;
      return;
    }

    if (state === "empty") {
      statusEl.textContent = "No public repositories found on GitHub.";
      listEl.innerHTML = "";
      return;
    }

    if (state === "rate_limited") {
      statusEl.textContent = "GitHub API rate limit reached — showing profile link.";
      listEl.innerHTML = "";
      return;
    }

    if (state === "error") {
      statusEl.textContent = "Offline or GitHub API unavailable — visit github.com/Gourav127-byte.";
      listEl.innerHTML = "";
      return;
    }

    // ready
    const { profile, repos, isCached } = payload;
    const repoCount = typeof profile?.public_repos === "number" ? `${profile.public_repos} public repositories` : "Public repositories";
    statusEl.textContent = `${repoCount} · ${isCached ? "Cached" : "Live"} from GitHub`;
    mapReposToProjects(repos);
    listEl.innerHTML = repos
      .slice(0, 3)
      .map(
        (r) => `
      <a class="github-repo-item" href="${safeUrl(r.html_url)}" target="_blank" rel="noopener noreferrer">
        <div class="github-repo-name">${escapeHtml(r.name)}</div>
        <div class="github-repo-meta">${escapeHtml(r.language || "Code")} · ★ ${Number(r.stargazers_count) || 0} · ${escapeHtml(formatRelativeDate(r.pushed_at))}</div>
      </a>
    `
      )
      .join("");
  }

  // Check valid cache first
  let staleCache = null;
  try {
    const raw = sessionStorage.getItem(cacheKey);
    if (raw) {
      staleCache = JSON.parse(raw);
      if (Date.now() - staleCache.ts < cacheTtlMs) {
        setState("ready", { profile: staleCache.profile, repos: staleCache.repos, isCached: true });
        return;
      }
    }
  } catch {
    staleCache = null;
  }

  setState("loading");
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch("https://api.github.com/users/Gourav127-byte", { signal: controller.signal }),
      fetch("https://api.github.com/users/Gourav127-byte/repos?sort=updated&per_page=10", { signal: controller.signal }),
    ]);
    clearTimeout(timeoutId);

    if (
      userRes.status === 403 ||
      userRes.status === 429 ||
      reposRes.status === 403 ||
      reposRes.status === 429 ||
      userRes.headers.get("X-RateLimit-Remaining") === "0"
    ) {
      if (staleCache) setState("ready", { profile: staleCache.profile, repos: staleCache.repos, isCached: true });
      else setState("rate_limited");
      return;
    }

    if (!userRes.ok || !reposRes.ok) {
      if (staleCache) setState("ready", { profile: staleCache.profile, repos: staleCache.repos, isCached: true });
      else setState("error");
      return;
    }

    const [profile, repos] = await Promise.all([userRes.json(), reposRes.json()]);
    if (!Array.isArray(repos) || repos.length === 0) {
      setState("empty");
      return;
    }

    sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), profile, repos }));
    setState("ready", { profile, repos, isCached: false });
  } catch {
    clearTimeout(timeoutId);
    if (staleCache) setState("ready", { profile: staleCache.profile, repos: staleCache.repos, isCached: true });
    else setState("error");
  }
}

/* ==========================================================================
   3. Scroll Experience: Sky Crossfade, Red Thread, Navbar & Progress
   ========================================================================== */
function initScrollExperience() {
  const threadPath = document.getElementById("red-thread-path");
  const navbar = document.getElementById("navbar");
  const progressBar = document.getElementById("nav-progress-bar");
  const skyLayers = document.querySelectorAll(".sky-layer");
  const scenes = document.querySelectorAll(".scene");
  const navLinks = document.querySelectorAll(".nav-links a");

  let pathLength = 0;
  if (threadPath) {
    pathLength = threadPath.getTotalLength();
    threadPath.style.strokeDasharray = `${pathLength}`;
    threadPath.style.strokeDashoffset = `${pathLength}`;
  }

  function onScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    if (threadPath && pathLength > 0) {
      threadPath.style.strokeDashoffset = `${pathLength * (1 - progress)}`;
    }
    if (progressBar) {
      progressBar.style.width = `${(progress * 100).toFixed(1)}%`;
    }

    // Show navbar after passing 60% of hero
    const heroHeight = scenes[0]?.offsetHeight || 600;
    if (scrollTop > heroHeight * 0.6) {
      navbar?.classList.add("visible");
    } else {
      navbar?.classList.remove("visible");
    }

    // Active scene detection for sky crossfade & nav highlight
    const viewportMid = scrollTop + window.innerHeight * 0.45;
    let activeIdx = 0;

    // Force last scene when scrolled to bottom
    if (scrollTop + window.innerHeight >= document.documentElement.scrollHeight - 10) {
      activeIdx = scenes.length - 1;
    } else {
      scenes.forEach((sec, idx) => {
        if (viewportMid >= sec.offsetTop) {
          activeIdx = idx;
        }
      });
    }

    const sceneIdx = Number(scenes[activeIdx]?.dataset.sceneIndex ?? activeIdx);
    skyLayers.forEach((layer, idx) => {
      layer.classList.toggle("active", idx === sceneIdx);
    });

    const activeId = scenes[activeIdx]?.id;
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
    });
  }

  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        onScroll();
        scrollTicking = false;
      });
    },
    { passive: true }
  );
  onScroll();

  // Mobile nav toggle
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  navToggle?.addEventListener("click", () => {
    const isOpen = navMenu?.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
  });
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navMenu?.classList.remove("open");
      navToggle?.setAttribute("aria-expanded", "false");
    });
  });
}

/* ==========================================================================
   4. IntersectionObserver for Fade-Up Reveal
   ========================================================================== */
function initRevealObserver() {
  const reveals = document.querySelectorAll(".reveal");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("in-view"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  reveals.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   5. Hero Starfield Canvas
   ========================================================================== */
function initHeroStarfield() {
  const canvas = document.getElementById("hero-starfield");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let stars = [];
  let inView = true;
  let rafId = null;

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const count = canvas.width < 768 ? 55 : 115;
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.6 + 0.4,
      a: Math.random() * 0.7 + 0.2,
      speed: Math.random() * 0.015 + 0.005,
    }));
  }

  function draw() {
    if (!inView) {
      rafId = null;
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
      if (!prefersReducedMotion) {
        s.a += s.speed;
      }
      const alpha = 0.35 + 0.55 * Math.abs(Math.sin(s.a));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 244, 214, ${alpha.toFixed(2)})`;
      ctx.fill();
    }
    if (!prefersReducedMotion && !document.hidden) rafId = requestAnimationFrame(draw);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
      if (inView && !rafId && !prefersReducedMotion && !document.hidden) rafId = requestAnimationFrame(draw);
    }).observe(canvas);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && inView && !rafId && !prefersReducedMotion) rafId = requestAnimationFrame(draw);
  });

  window.addEventListener("resize", resize);
  resize();
  draw();
}

/* ==========================================================================
   6. Falling Cherry Blossom Petals Canvas (Scene 4: Journey)
   ========================================================================== */
function initPetalsCanvas() {
  const canvas = document.getElementById("petals-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let petals = [];
  let inView = false;
  let rafId = null;

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const count = canvas.width < 768 ? 16 : 32;
    petals = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 6 + 4,
      vx: Math.random() * 0.7 + 0.3,
      vy: Math.random() * 1.0 + 0.6,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.03,
    }));
  }

  function draw() {
    if (!inView && !prefersReducedMotion) {
      rafId = null;
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of petals) {
      if (!prefersReducedMotion) {
        p.x += p.vx + Math.sin(p.y * 0.01) * 0.35;
        p.y += p.vy;
        p.rot += p.vRot;
        if (p.y > canvas.height + 20) {
          p.y = -15;
          p.x = Math.random() * canvas.width;
        }
        if (p.x > canvas.width + 20) p.x = -15;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = "rgba(253, 164, 175, 0.78)";
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (!prefersReducedMotion && !document.hidden) rafId = requestAnimationFrame(draw);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? false;
      if (inView && !rafId && !prefersReducedMotion && !document.hidden) rafId = requestAnimationFrame(draw);
    }).observe(canvas);

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && inView && !rafId && !prefersReducedMotion) rafId = requestAnimationFrame(draw);
    });
  } else {
    inView = true;
  }

  window.addEventListener("resize", resize);
  resize();
  draw();
}

/* ==========================================================================
   7. Interactive Skills Constellation Canvas (Scene 5: Skills)
   ========================================================================== */
function initSkillsConstellation() {
  const canvas = document.getElementById("skills-canvas");
  const tooltip = document.getElementById("skill-tooltip");
  const pillList = document.getElementById("skills-pill-list");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const skills = [
    { name: "Python", x: 0.22, y: 0.32, links: ["FastAPI", "DuckDB", "ChromaDB", "Git"] },
    { name: "C++", x: 0.12, y: 0.58, links: ["Python", "Java"] },
    { name: "Java", x: 0.20, y: 0.70, links: ["C++", "SQL", "MySQL"] },
    { name: "JavaScript", x: 0.65, y: 0.25, links: ["Node.js", "Express.js", "Git"] },
    { name: "SQL", x: 0.42, y: 0.64, links: ["DuckDB", "MySQL", "SQLite"] },
    { name: "FastAPI", x: 0.36, y: 0.22, links: ["Python", "DuckDB", "Docker"] },
    { name: "Node.js", x: 0.78, y: 0.38, links: ["JavaScript", "Express.js", "MongoDB"] },
    { name: "Express.js", x: 0.78, y: 0.55, links: ["Node.js", "JavaScript", "MongoDB"] },
    { name: "DuckDB", x: 0.38, y: 0.44, links: ["Python", "FastAPI", "SQL"] },
    { name: "ChromaDB", x: 0.26, y: 0.48, links: ["Python", "SQLite"] },
    { name: "MySQL", x: 0.52, y: 0.72, links: ["SQL", "Java"] },
    { name: "MongoDB", x: 0.74, y: 0.68, links: ["Node.js", "Express.js"] },
    { name: "SQLite", x: 0.32, y: 0.72, links: ["SQL", "ChromaDB"] },
    { name: "Docker", x: 0.53, y: 0.20, links: ["FastAPI", "Git"] },
    { name: "Git", x: 0.55, y: 0.45, links: ["Python", "JavaScript", "Docker"] },
  ];

  let hovered = null;

  if (pillList) {
    pillList.innerHTML = skills
      .map((s) => `<li><button type="button" class="skill-pill" data-skill="${s.name}">${s.name}</button></li>`)
      .join("");
    pillList.querySelectorAll(".skill-pill").forEach((btn) => {
      btn.addEventListener("mouseenter", () => setHovered(btn.dataset.skill));
      btn.addEventListener("focus", () => setHovered(btn.dataset.skill));
      btn.addEventListener("mouseleave", () => setHovered(null));
      btn.addEventListener("blur", () => setHovered(null));
    });
  }

  function setHovered(name) {
    hovered = name ? skills.find((s) => s.name === name) : null;
    if (tooltip) {
      tooltip.textContent = hovered
        ? `${hovered.name} · Connected to ${hovered.links.join(", ")}`
        : "Hover a star to inspect";
    }
    pillList?.querySelectorAll(".skill-pill").forEach((btn) => {
      btn.classList.toggle("active", Boolean(hovered && btn.dataset.skill === hovered.name));
    });
    draw();
  }

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw edges
    skills.forEach((s) => {
      const x1 = s.x * canvas.width;
      const y1 = s.y * canvas.height;
      s.links.forEach((targetName) => {
        const t = skills.find((k) => k.name === targetName);
        if (!t) return;
        const isHighlighted =
          hovered && (hovered.name === s.name || hovered.name === t.name);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(t.x * canvas.width, t.y * canvas.height);
        ctx.strokeStyle = isHighlighted
          ? "rgba(255, 216, 155, 0.85)"
          : "rgba(148, 163, 184, 0.22)";
        ctx.lineWidth = isHighlighted ? 1.8 : 1;
        ctx.stroke();
      });
    });

    // Draw stars
    skills.forEach((s) => {
      const x = s.x * canvas.width;
      const y = s.y * canvas.height;
      const isMain = hovered && hovered.name === s.name;
      const isLinked = hovered && hovered.links.includes(s.name);
      const radius = isMain ? 7 : isLinked ? 5.5 : 4;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = isMain ? "#e94560" : isLinked ? "#ffd89b" : "#f8fafc";
      ctx.shadowBlur = isMain || isLinked ? 16 : 6;
      ctx.shadowColor = isMain ? "#e94560" : "#ffd89b";
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.font = isMain ? "600 13px Inter, sans-serif" : "400 11.5px Inter, sans-serif";
      ctx.fillStyle = isMain || isLinked ? "#ffffff" : "rgba(226, 232, 240, 0.78)";
      const labelX = Math.min(x + 10, canvas.width - ctx.measureText(s.name).width - 6);
      const labelY = Math.min(y + 4, canvas.height - 10);
      ctx.fillText(s.name, labelX, labelY);
    });
  }

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const found = skills.find((s) => {
      const dx = s.x * canvas.width - mx;
      const dy = s.y * canvas.height - my;
      return Math.hypot(dx, dy) < 22;
    });
    setHovered(found ? found.name : null);
  });

  canvas.addEventListener("mouseleave", () => setHovered(null));
  window.addEventListener("resize", resize);
  resize();
}

/* ==========================================================================
   8. Soft Glowing Cursor Trail
   ========================================================================== */
function initCursorTrail() {
  if (prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) return;
  const canvas = document.getElementById("cursor-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const points = [];
  let rafId = null;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = points.length - 1; i >= 0; i--) {
      const p = points[i];
      p.life -= 0.06;
      if (p.life <= 0) {
        points.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6 * p.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 216, 155, ${(p.life * 0.38).toFixed(2)})`;
      ctx.fill();
    }
    if (points.length > 0) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = null;
    }
  }

  window.addEventListener("mousemove", (e) => {
    points.push({ x: e.clientX, y: e.clientY, life: 1 });
    if (points.length > 18) points.shift();
    if (!rafId) rafId = requestAnimationFrame(render);
  });

  window.addEventListener("resize", resize);
  resize();
}

/* ==========================================================================
   8B. Contact Form Submission (FastAPI Backend with Offline Fallback)
   ========================================================================== */
function buildMailtoFallback(name, email, message) {
  const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
  return `mailto:gouravmotwani961@gmail.com?subject=${subject}&body=${body}`;
}

function showContactFallback(statusEl, name, email, message) {
  statusEl.textContent = "Direct form API is offline on static hosting — ";
  const link = document.createElement("a");
  link.href = buildMailtoFallback(name, email, message);
  link.textContent = "Open Pre-filled Email Draft ↗";
  link.className = "contact-fallback-link";
  statusEl.appendChild(link);
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("contact-status");
  if (!form || !statusEl) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("contact-name")?.value.trim() || "";
    const email = document.getElementById("contact-email")?.value.trim() || "";
    const message = document.getElementById("contact-message")?.value.trim() || "";
    const website = document.getElementById("contact-website")?.value.trim() || "";

    if (name.length < 2 || !email.includes("@") || message.length < 10) {
      statusEl.textContent = "Please enter a valid name, email, and message (min 10 chars).";
      return;
    }

    if (!API_BASE) {
      showContactFallback(statusEl, name, email, message);
      return;
    }

    statusEl.textContent = "Sending…";
    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, website }),
      });

      if (res.ok) {
        statusEl.textContent = "Message received! Thank you for reaching out.";
        form.reset();
      } else {
        const err = await res.json().catch(() => ({}));
        statusEl.textContent = err.detail || "Could not send message right now.";
      }
    } catch {
      showContactFallback(statusEl, name, email, message);
    }
  });
}

/* ==========================================================================
   8C. Grounded "Ask My Portfolio" Assistant
   ========================================================================== */
function initPortfolioAssistant() {
  const fab = document.getElementById("assistant-fab");
  const drawer = document.getElementById("assistant-drawer");
  const closeBtn = document.getElementById("assistant-close");
  const messagesEl = document.getElementById("assistant-messages");
  const form = document.getElementById("assistant-form");
  const input = document.getElementById("assistant-input");
  const promptChips = document.querySelectorAll(".prompt-chip");

  if (!fab || !drawer || !messagesEl || !form || !input) return;

  const projectSummaryList = PROJECTS.map(
    (p, i) => `${i + 1}. ${p.title} (${p.category}) — ${p.description}`
  ).join("\n");

  const knowledgeBase = [
    {
      source: "Overview & Projects",
      keywords: "projects project work built portfolio overview summary list all apps tools software",
      answer: `Gourav has built ${PROJECTS.length} core projects:\n${projectSummaryList}\n\nAsk about any project by name (e.g., "OmniRecall", "Abhedya-Chakra", "ContractGuard") for Problem, Architecture, Verified Result, and GitHub link.`,
    },
    ...PROJECTS.map((p) => ({
      source: `Project: ${p.title}`,
      keywords: `${p.title} ${p.category} ${p.description} ${p.details.problem} ${p.details.built} ${p.details.evidence} ${p.details.decisions} ${p.tech.join(" ")}`.toLowerCase(),
      answer: `${p.title} (${p.category})\n• Problem: ${p.details.problem}\n• Built: ${p.details.built}\n• Verified Result: ${p.details.evidence}\n• Stack: ${p.tech.join(", ")}\n• Code: ${p.github}`,
    })),
    {
      source: "About, Education & Internship",
      keywords: "about who candidate profile bio background summary person developer engineer student gourav motwani education college svvv indore dhar madhya pradesh btech cgpa 7.1 internship intern available availability hire role",
      answer:
        "Candidate Profile — Gourav Motwani:\n• Role: Backend & On-Device AI Developer (Available for Internships)\n• Education: B.Tech in Computer Science & Engineering, SVVV Indore (2024–2028, CGPA: 7.1)\n• Location: Dhar, Madhya Pradesh\n• Core Focus: FastAPI backends, vectorized DuckDB pipelines, local ONNX/LLM RAG systems, and schema-diffing CI tools\n• Resume: https://gourav127-byte.github.io/gourav-portfolio/resume.pdf\n• Contact: gouravmotwani961@gmail.com | +91-8770750738",
    },
    {
      source: "Experience & Tutoring",
      keywords: "experience work freelance academic tutor teaching mathematics science problem sets assessments",
      answer:
        "Freelance Academic Tutor (Aug 2024 – Present, Indore): Teaches Mathematics and Science to secondary school students using concept-based structured frameworks, and designs concept-based problem sets and assessments to track student progress.",
    },
    {
      source: "Certifications & Hackathons",
      keywords: "certifications certificates hackathons achievements void hacks team cid snapdragon ai lab micro1 agentic nptel dbms deloitte forage",
      answer:
        "Certifications & Hackathons:\n• Void Hacks() 8.0 — Cybersecurity Domain (Team CID): Built Operation Abhedya-Chakra.\n• Snapdragon AI Lab Build & Present Challenge 2026: On-device edge AI participant (OmniRecall).\n• micro1 Agentic Workflows Hackathon: Evaluated agentic workflows with reproducible baselines.\n• NPTEL Certification — Database Management Systems (DBMS).\n• Deloitte Technology Job Simulation (Forage, Aug 2026).",
    },
    {
      source: "Skills & Tech Stack",
      keywords: "skills tech stack languages python c++ java javascript sql fastapi uvicorn node nodejs express duckdb parquet chromadb mysql mongodb sqlite onnx huggingface qwen scikit-learn docker git",
      answer:
        "Technical Stack:\n• Languages: Python, C++, Java, JavaScript (ES6+), SQL\n• Backend & Systems: FastAPI, Uvicorn, RESTful APIs, Node.js, Express.js\n• Databases & OLAP: DuckDB, Apache Parquet, ChromaDB, MySQL, MongoDB, SQLite\n• AI & Retrieval: On-Device Local RAG, LLM Guardrails, Isolation Forest, ONNX Runtime, HuggingFace, Scikit-Learn, Qwen2.5\n• Tools: Git, GitHub, Docker, Postman, Vite, Pytest",
    },
    {
      source: "Contact, Resume & Links",
      keywords: "contact email phone call number mobile github linkedin resume pdf portfolio link reach hire",
      answer:
        "Contact & Links:\n• Email: gouravmotwani961@gmail.com\n• Phone: +91-8770750738\n• Portfolio: https://gourav127-byte.github.io/gourav-portfolio/\n• Resume PDF: https://gourav127-byte.github.io/gourav-portfolio/resume.pdf\n• GitHub: https://github.com/Gourav127-byte\n• LinkedIn: https://linkedin.com/in/gourav-motwani-77a95a245",
    },
  ];

  const stopWords = new Set([
    "what", "are", "is", "the", "and", "or", "his", "her", "for", "you", "can",
    "give", "more", "tell", "me", "about", "has", "have", "he", "she", "built",
    "build", "with", "this", "that", "from", "into", "detail", "details", "does", "did",
    "ka", "ke", "ki", "ko", "kya", "hai", "hain", "batao", "bata", "dikhao",
  ]);

  let lastEntry = null;

  function retrieveAnswer(query) {
    const clean = query.trim().toLowerCase();
    if (/^(hi|hello|hey|namaste|yo|help|start)\b[!.?]*$/i.test(clean)) {
      return {
        text: "Hi! I'm JARVIS, Gourav's portfolio assistant. Ask me about:\n• Projects (Abhedya-Chakra, OmniRecall, ContractGuard, ULTRON, Lumina, LockIn)\n• Skills & Tech Stack\n• Education, Experience & Hackathons\n• Resume PDF or Contact details\n• Or say \"open OmniRecall\" / \"open sorting lab\" to navigate!",
        source: "JARVIS Assistant",
      };
    }

    const rawTokens = clean
      .replace(/[^a-z0-9+.\s-]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !stopWords.has(w));

    if (rawTokens.length === 0 && lastEntry && /detail|more|explain|aur/i.test(clean)) {
      return { text: lastEntry.answer, source: lastEntry.source };
    }

    let best = null;
    let bestScore = 0;

    for (const entry of knowledgeBase) {
      const kwList = entry.keywords.replace(/[^a-z0-9+.\s-]/g, " ").split(/\s+/).filter(Boolean);
      const words = new Set(kwList);
      const titleWords = new Set(entry.source.toLowerCase().replace(/[^a-z0-9+.\s-]/g, " ").split(/\s+/));
      let score = 0;
      for (const t of rawTokens) {
        if (titleWords.has(t)) {
          score += 4;
        } else if (words.has(t)) {
          score += 2;
        } else if (t.length >= 4 && kwList.some((kw) => kw.length >= 4 && (kw.startsWith(t) || t.startsWith(kw)))) {
          score += 1;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        best = entry;
      }
    }

    if (!best || bestScore === 0) {
      return {
        text: "I only answer from verified facts in Gourav's portfolio. Try asking about his projects (Abhedya-Chakra, OmniRecall, ContractGuard, ULTRON), skills, education, hackathons, resume, or contact details.",
        source: "Strict Grounding Policy",
      };
    }

    lastEntry = best;
    return { text: best.answer, source: best.source };
  }

  function appendMsg(text, who, source = "") {
    const div = document.createElement("div");
    div.className = `assistant-msg ${who}`;
    div.textContent = text;
    if (source) {
      const cite = document.createElement("span");
      cite.className = "assistant-cite";
      cite.textContent = `Source: ${source}`;
      div.appendChild(cite);
    }
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function toggleDrawer(open) {
    drawer.hidden = !open;
    fab.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
  }

  fab.addEventListener("click", () => toggleDrawer(drawer.hidden));
  closeBtn?.addEventListener("click", () => {
    toggleDrawer(false);
    fab.focus();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !drawer.hidden) {
      toggleDrawer(false);
      fab.focus();
    }
  });

  function speakReply(text) {
    if (!voiceEnabled || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text || "").slice(0, 260));
      u.rate = 1.04;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore speech errors
    }
  }

  function executeSiteAction(rawQuery) {
    const q = rawQuery.toLowerCase();
    const wantsOpen = /\b(open|show|view|launch|run|go|jump|scroll|khol|dikhao|batao)\b/.test(q);

    // 1. Engineering Lab tabs
    const labMap = [
      ["sorting", /\bsort(ing)?\b/],
      ["bsearch", /\bbinary\s*search\b|\bbsearch\b/],
      ["cpu", /\bcpu\b|\bscheduling\b|\bgantt\b/],
      ["cache", /\blru\b|\bcache\b/],
    ];
    for (const [tabId, rx] of labMap) {
      if (rx.test(q)) {
        document.getElementById("lab")?.scrollIntoView({ behavior: "smooth" });
        document.querySelector(`.lab-tab[data-lab-tab="${tabId}"]`)?.click();
        return { text: `Opened the ${tabId.toUpperCase()} Engineering Lab visualizer.`, source: "JARVIS Site Control" };
      }
    }

    // 2. Open specific project modal
    const projectAliases = [
      ["Operation Abhedya-Chakra", /\babhedya\b|\bchakra\b|\bduckdb\b|\bforensic\b/],
      ["OmniRecall", /\bomnirecall\b|\bonnx\b/],
      ["ContractGuard", /\bcontractguard\b|\bschema\b/],
      ["Matching Engine Bug Hunter", /\bmatching\b|\border\s*book\b|\bddmin\b|\bhft\b/],
      ["ULTRON (JARVIS 2.0)", /\bultron\b|\bjarvis\b/],
      ["Lumina", /\blumina\b/],
      ["LockIn", /\blockin\b|\bextension\b/],
    ];
    for (const [ptitle, rx] of projectAliases) {
      if (rx.test(q)) {
        const idx = PROJECTS.findIndex((p) => p.title === ptitle);
        if (idx >= 0) {
          const p = PROJECTS[idx];
          if (wantsOpen) {
            document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
            openProjectModal(idx);
            return { text: `Opened ${p.title} (${p.category}): ${p.details.built}`, source: `JARVIS Site Control · ${p.title}` };
          }
        }
      }
    }

    // 3. Section navigation & tools
    const sections = ["hero", "about", "projects", "journey", "lab", "skills", "contact"];
    for (const sec of sections) {
      if (wantsOpen && new RegExp(`\\b${sec}\\b`).test(q)) {
        document.getElementById(sec)?.scrollIntoView({ behavior: "smooth" });
        return { text: `Scrolled to the ${sec} section.`, source: "JARVIS Site Control" };
      }
    }
    if (/\bterminal\b/.test(q)) {
      document.getElementById("term-trigger")?.click();
      return { text: "Opened the interactive developer terminal.", source: "JARVIS Site Control" };
    }
    if (/\bresume\b|\bcv\b/.test(q) && wantsOpen) {
      const a = document.createElement("a");
      a.href = "resume.pdf";
      a.download = "Gourav_Motwani_Resume.pdf";
      a.click();
      return { text: "Started downloading Gourav's resume PDF.", source: "JARVIS Site Control" };
    }
    return null;
  }

  let voiceEnabled = false;
  const voiceToggleBtn = document.getElementById("assistant-voice-toggle");
  const micBtn = document.getElementById("assistant-mic");
  voiceToggleBtn?.addEventListener("click", () => {
    voiceEnabled = !voiceEnabled;
    voiceToggleBtn.textContent = voiceEnabled ? "Voice: ON" : "Voice: OFF";
    voiceToggleBtn.setAttribute("aria-pressed", String(voiceEnabled));
    if (!voiceEnabled && "speechSynthesis" in window) window.speechSynthesis.cancel();
  });

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (micBtn) {
    if (!SpeechRec) {
      micBtn.hidden = true;
    } else {
      micBtn.addEventListener("click", () => {
        try {
          const rec = new SpeechRec();
          rec.lang = "en-IN";
          rec.interimResults = false;
          rec.maxAlternatives = 1;
          micBtn.classList.add("listening");
          rec.onresult = (ev) => {
            const spoken = ev.results?.[0]?.[0]?.transcript || "";
            if (spoken) handleQuestion(spoken);
          };
          rec.onerror = () => appendMsg("Mic unavailable or permission denied — type your command below.", "bot");
          rec.onend = () => micBtn.classList.remove("listening");
          rec.start();
        } catch {
          micBtn.classList.remove("listening");
        }
      });
    }
  }

  function handleQuestion(q) {
    const clean = q.trim();
    if (!clean) return;
    appendMsg(clean, "user");
    const actionRes = executeSiteAction(clean);
    const res = actionRes || retrieveAnswer(clean);
    appendMsg(res.text, "bot", res.source);
    speakReply(res.text);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value;
    input.value = "";
    handleQuestion(q);
  });

  promptChips.forEach((chip) => {
    chip.addEventListener("click", () => handleQuestion(chip.dataset.q || ""));
  });
}

/* ==========================================================================
   8D. Command Palette (Ctrl + K / Cmd + K)
   ========================================================================== */
function initCommandPalette() {
  const backdrop = document.getElementById("cmd-palette");
  const input = document.getElementById("cmd-input");
  const listEl = document.getElementById("cmd-list");
  const closeBtn = document.getElementById("cmd-close");
  const triggerBtn = document.getElementById("cmd-trigger");
  if (!backdrop || !input || !listEl) return;

  const commands = [
    { label: "Go to Hero", tag: "Scene", action: () => document.getElementById("hero")?.scrollIntoView() },
    { label: "Go to About", tag: "Scene", action: () => document.getElementById("about")?.scrollIntoView() },
    { label: "Go to Projects", tag: "Scene", action: () => document.getElementById("projects")?.scrollIntoView() },
    { label: "Go to Journey", tag: "Scene", action: () => document.getElementById("journey")?.scrollIntoView() },
    { label: "Go to Engineering Lab", tag: "Scene", action: () => document.getElementById("lab")?.scrollIntoView() },
    { label: "Go to Skills Constellation", tag: "Scene", action: () => document.getElementById("skills")?.scrollIntoView() },
    { label: "Go to Contact", tag: "Scene", action: () => document.getElementById("contact")?.scrollIntoView() },
    ...["sorting", "bsearch", "cpu", "cache"].map((tab) => ({
      label: `Lab: Open ${tab === "bsearch" ? "Binary Search" : tab === "cpu" ? "CPU Scheduling" : tab === "cache" ? "LRU Cache" : "Sorting"}`,
      tag: "Lab",
      action: () => {
        document.getElementById("lab")?.scrollIntoView();
        document.querySelector(`.lab-tab[data-lab-tab="${tab}"]`)?.click();
      },
    })),
    ...PROJECTS.map((p, idx) => ({
      label: `Project: ${p.title}`,
      tag: p.category,
      action: () => {
        document.getElementById("projects")?.scrollIntoView();
        if (!document.querySelector(`.project-card[data-project-index="${idx}"]`)) {
          document.querySelector('.filter-chip[data-filter="All"]')?.click();
        }
        document.querySelector(`.project-card[data-project-index="${idx}"]`)?.click();
      },
    })),
    {
      label: "Open Interactive Terminal",
      tag: "Tool",
      action: () => document.getElementById("term-trigger")?.click(),
    },
    {
      label: "Open Ask Portfolio Assistant",
      tag: "AI",
      action: () => document.getElementById("assistant-fab")?.click(),
    },
    {
      label: "Open GitHub Profile",
      tag: "Link",
      action: () => window.open("https://github.com/Gourav127-byte", "_blank", "noopener,noreferrer"),
    },
    {
      label: "Open LinkedIn Profile",
      tag: "Link",
      action: () => window.open("https://linkedin.com/in/gourav-motwani-77a95a245", "_blank", "noopener,noreferrer"),
    },
    {
      label: "Email Gourav (gouravmotwani961@gmail.com)",
      tag: "Contact",
      action: () => {
        window.location.href = "mailto:gouravmotwani961@gmail.com";
      },
    },
  ];

  let filtered = [...commands];
  let selectedIdx = 0;
  let lastFocused = null;

  function render() {
    if (filtered.length === 0) {
      listEl.innerHTML = `<li class="cmd-item"><span>No matching commands</span></li>`;
      return;
    }
    listEl.innerHTML = filtered
      .map(
        (c, i) => `
      <li class="cmd-item ${i === selectedIdx ? "selected" : ""}" role="option" aria-selected="${i === selectedIdx}" data-cmd-idx="${i}">
        <span>${c.label}</span>
        <span class="cmd-item-tag">${c.tag}</span>
      </li>
    `
      )
      .join("");

    listEl.querySelectorAll(".cmd-item[data-cmd-idx]").forEach((el) => {
      el.addEventListener("click", () => runCommand(Number(el.dataset.cmdIdx)));
    });
  }

  function open() {
    const termModal = document.getElementById("term-modal");
    const projModal = document.getElementById("project-modal");
    if (termModal && !termModal.hidden) termModal.hidden = true;
    if (projModal && !projModal.hidden) projModal.hidden = true;
    lastFocused = document.activeElement;
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    input.value = "";
    filtered = [...commands];
    selectedIdx = 0;
    render();
    input.focus();
  }

  function close() {
    if (backdrop.hidden) return;
    backdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  function runCommand(idx) {
    const cmd = filtered[idx];
    if (!cmd) return;
    close();
    cmd.action();
  }

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    filtered = commands.filter((c) => c.label.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q));
    selectedIdx = 0;
    render();
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length) selectedIdx = (selectedIdx + 1) % filtered.length;
      render();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length) selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
      render();
    } else if (e.key === "Enter") {
      e.preventDefault();
      runCommand(selectedIdx);
    }
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (backdrop.hidden) open();
      else close();
    } else if (e.key === "Escape" && !backdrop.hidden) {
      close();
    }
  });

  triggerBtn?.addEventListener("click", open);
  closeBtn?.addEventListener("click", close);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) close();
  });
}

/* ==========================================================================
   8E. Interactive Terminal (History, Tab Autocomplete, Functional Commands)
   ========================================================================== */
function initInteractiveTerminal() {
  const modal = document.getElementById("term-modal");
  const outputEl = document.getElementById("term-output");
  const form = document.getElementById("term-form");
  const input = document.getElementById("term-input");
  const triggerBtn = document.getElementById("term-trigger");
  const closeBtn = document.getElementById("term-close");
  if (!modal || !outputEl || !form || !input) return;

  const history = [];
  let histIdx = 0;
  let lastFocused = null;

  const COMMANDS = {
    help: () =>
      [
        "Available commands:",
        "  help      Show available commands",
        "  about     Developer introduction",
        "  projects  List portfolio projects",
        "  skills    Show core tech stack",
        "  lab       Jump to Engineering Lab",
        "  whoami    Developer profile summary",
        "  github    Open GitHub profile",
        "  clear     Clear terminal output",
      ].join("\n"),
    about: () =>
      "Gourav Motwani — B.Tech CS student at SVVV (2024–2028) from Dhar, MP.\nBuilding backend APIs, local AI systems, and browser tools; tutors Math & Science.",
    projects: () =>
      PROJECTS.map((p, i) => `${i + 1}. ${p.title} [${p.category}] — ${p.tech.join(", ")}`).join("\n"),
    skills: () =>
      "Languages: Python, C++, Java, JavaScript, SQL\nBackend & DB: FastAPI, Node.js, Express.js, DuckDB, ChromaDB, MySQL, MongoDB, SQLite\nTools: Docker, Git",
    whoami: () =>
      "user: gourav-motwani\nrole: CS Undergraduate & Builder\nlocation: Dhar, Madhya Pradesh\ngithub: github.com/Gourav127-byte",
    lab: () => {
      close();
      document.getElementById("lab")?.scrollIntoView();
      return "Opening Engineering Lab…";
    },
    github: () => {
      window.open("https://github.com/Gourav127-byte", "_blank", "noopener,noreferrer");
      return "Opening https://github.com/Gourav127-byte …";
    },
    clear: () => {
      outputEl.innerHTML = "";
      return null;
    },
  };

  function printLine(text, className = "") {
    if (text === null || text === undefined) return;
    const div = document.createElement("div");
    if (className) div.className = className;
    div.textContent = text;
    outputEl.appendChild(div);
    outputEl.scrollTop = outputEl.scrollHeight;
  }

  function open() {
    const cmdBackdrop = document.getElementById("cmd-palette");
    const projModal = document.getElementById("project-modal");
    if (cmdBackdrop && !cmdBackdrop.hidden) cmdBackdrop.hidden = true;
    if (projModal && !projModal.hidden) projModal.hidden = true;
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (!outputEl.hasChildNodes()) {
      printLine("Welcome to Gourav's portfolio shell. Type 'help' to begin.");
    }
    input.focus();
  }

  function close() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = input.value.trim();
    input.value = "";
    if (!raw) return;

    history.push(raw);
    histIdx = history.length;
    printLine(`$ ${raw}`, "term-line-cmd");

    const cmd = raw.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(COMMANDS, cmd)) {
      const res = COMMANDS[cmd]();
      if (res) printLine(res);
    } else {
      printLine(`command not found: ${raw}. Type 'help' for available commands.`, "term-line-err");
    }
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (histIdx > 0) {
        histIdx--;
        input.value = history[histIdx];
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx < history.length - 1) {
        histIdx++;
        input.value = history[histIdx];
      } else {
        histIdx = history.length;
        input.value = "";
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const q = input.value.trim().toLowerCase();
      if (!q) return;
      const matches = Object.keys(COMMANDS).filter((c) => c.startsWith(q));
      if (matches.length === 1) {
        input.value = matches[0];
      } else if (matches.length > 1) {
        printLine(matches.join("  "));
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.key === "`") {
      e.preventDefault();
      if (modal.hidden) open();
      else close();
    } else if (e.key === "Escape" && !modal.hidden) {
      close();
    }
  });

  triggerBtn?.addEventListener("click", open);
  closeBtn?.addEventListener("click", close);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });
}

function initHoloGreeting() {
  const widget = document.getElementById("holo-greeting");
  const tagEl = document.getElementById("holo-time-tag");
  const textEl = document.getElementById("holo-text");
  const speakBtn = document.getElementById("holo-speak");
  const closeBtn = document.getElementById("holo-close");
  if (!widget || !tagEl || !textEl) return;

  const h = new Date().getHours();
  let tag = "EVENING · HOLOGRAM";
  let greeting = "Good Evening! Welcome to Gourav's portfolio.";
  if (h >= 5 && h < 12) {
    tag = "MORNING · HOLOGRAM";
    greeting = "Good Morning! Welcome to Gourav's portfolio.";
  } else if (h >= 12 && h < 17) {
    tag = "AFTERNOON · HOLOGRAM";
    greeting = "Good Afternoon! Welcome to Gourav's portfolio.";
  } else if (h >= 21 || h < 5) {
    tag = "NIGHT · HOLOGRAM";
    greeting = "Good Evening! Exploring Gourav's portfolio tonight?";
  }

  tagEl.textContent = tag;
  textEl.textContent = greeting;

  let dismissed = false;
  let spokenOnce = false;

  function speakGreeting(force = false) {
    if (dismissed || !("speechSynthesis" in window)) return;
    if (spokenOnce && !force) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(greeting);
      u.rate = 1.02;
      u.pitch = 1.02;
      u.onstart = () => {
        spokenOnce = true;
      };
      window.speechSynthesis.speak(u);
    } catch {
      // ignore browser speech errors
    }
  }

  // Try greeting speech on load; if blocked by browser autoplay, speak on first interaction
  speakGreeting(false);
  const unlock = () => {
    if (!spokenOnce && !dismissed) speakGreeting(false);
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  };
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });

  speakBtn?.addEventListener("click", () => speakGreeting(true));
  closeBtn?.addEventListener("click", () => {
    dismissed = true;
    widget.hidden = true;
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // ignore
    }
  });
}

/* ==========================================================================
   Initialize Everything
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initHoloGreeting();
  initProjectsSection();
  initGitHubPulse();
  initScrollExperience();
  initRevealObserver();
  initHeroStarfield();
  initPetalsCanvas();
  initSkillsConstellation();
  initCursorTrail();
  initContactForm();
  initPortfolioAssistant();
  initCommandPalette();
  initInteractiveTerminal();
});
