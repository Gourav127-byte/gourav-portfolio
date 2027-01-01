/* ==========================================================================
   Engineering Lab — Phase A (Sorting & Binary Search Visualizers)
   ========================================================================== */
(function () {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function escapeHtml(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function initLabTabs() {
    const tabs = document.querySelectorAll(".lab-tab");
    const panels = document.querySelectorAll(".lab-panel");
    if (!tabs.length) return;

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.labTab;
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", String(active));
        });
        panels.forEach((p) => {
          const show = p.id === `lab-panel-${target}`;
          p.hidden = !show;
          p.classList.toggle("active", show);
        });
      });

      tab.addEventListener("keydown", (e) => {
        let nextIdx = null;
        if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
        else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = tabs.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          tabs[nextIdx].focus();
          tabs[nextIdx].click();
        }
      });
    });
  }

  /* ---------- 1. Sorting Visualizer ---------- */
  function initSortingVisualizer() {
    const barsEl = document.getElementById("sort-bars");
    const algoSelect = document.getElementById("sort-algo");
    const speedInput = document.getElementById("sort-speed");
    const playBtn = document.getElementById("sort-play");
    const stepBtn = document.getElementById("sort-step");
    const resetBtn = document.getElementById("sort-reset");
    const narrationEl = document.getElementById("sort-narration");
    const statsEl = document.getElementById("sort-stats");
    const complexityEl = document.getElementById("sort-complexity");
    if (!barsEl || !algoSelect || !playBtn) return;

    const COMPLEXITIES = {
      bubble: "Time: O(N²) · Space: O(1)",
      insertion: "Time: O(N²) · Space: O(1)",
      merge: "Time: O(N log N) · Space: O(N)",
      quick: "Time: O(N log N) avg · Space: O(log N)",
    };

    let baseArr = [];
    let steps = [];
    let stepIdx = 0;
    let timer = null;

    function randomArray(len = 16) {
      return Array.from({ length: len }, () => Math.floor(Math.random() * 80) + 15);
    }

    function buildBubbleSteps(arr) {
      const a = [...arr];
      const out = [];
      let comp = 0;
      let swap = 0;
      const sorted = new Set();
      for (let i = 0; i < a.length; i++) {
        for (let j = 0; j < a.length - i - 1; j++) {
          comp++;
          out.push({ arr: [...a], comparing: [j, j + 1], swapping: [], sorted: [...sorted], comp, swap, msg: `Comparing ${a[j]} and ${a[j + 1]}` });
          if (a[j] > a[j + 1]) {
            [a[j], a[j + 1]] = [a[j + 1], a[j]];
            swap++;
            out.push({ arr: [...a], comparing: [], swapping: [j, j + 1], sorted: [...sorted], comp, swap, msg: `Swapped ${a[j + 1]} and ${a[j]}` });
          }
        }
        sorted.add(a.length - i - 1);
      }
      out.push({ arr: [...a], comparing: [], swapping: [], sorted: a.map((_, i) => i), comp, swap, msg: "Array is sorted!" });
      return out;
    }

    function buildInsertionSteps(arr) {
      const a = [...arr];
      const out = [];
      let comp = 0;
      let swap = 0;
      for (let i = 1; i < a.length; i++) {
        let j = i;
        while (j > 0) {
          comp++;
          out.push({ arr: [...a], comparing: [j - 1, j], swapping: [], sorted: [], comp, swap, msg: `Comparing ${a[j - 1]} and ${a[j]}` });
          if (a[j - 1] > a[j]) {
            [a[j - 1], a[j]] = [a[j], a[j - 1]];
            swap++;
            out.push({ arr: [...a], comparing: [], swapping: [j - 1, j], sorted: [], comp, swap, msg: `Shifted ${a[j]} right` });
            j--;
          } else {
            break;
          }
        }
      }
      out.push({ arr: [...a], comparing: [], swapping: [], sorted: a.map((_, i) => i), comp, swap, msg: "Array is sorted!" });
      return out;
    }

    function buildMergeSteps(arr) {
      const a = [...arr];
      const out = [];
      let comp = 0;
      let swap = 0;

      function mergeSort(l, r) {
        if (l >= r) return;
        const m = Math.floor((l + r) / 2);
        mergeSort(l, m);
        mergeSort(m + 1, r);
        const left = a.slice(l, m + 1);
        const right = a.slice(m + 1, r + 1);
        let i = 0, j = 0, k = l;
        while (i < left.length && j < right.length) {
          comp++;
          out.push({ arr: [...a], comparing: [l + i, m + 1 + j], swapping: [], sorted: [], comp, swap, msg: `Merging ${left[i]} and ${right[j]}` });
          if (left[i] <= right[j]) {
            a[k++] = left[i++];
          } else {
            a[k++] = right[j++];
          }
          swap++;
          out.push({ arr: [...a], comparing: [], swapping: [k - 1], sorted: [], comp, swap, msg: `Placed ${a[k - 1]} at index ${k - 1}` });
        }
        while (i < left.length) { a[k++] = left[i++]; swap++; }
        while (j < right.length) { a[k++] = right[j++]; swap++; }
      }

      mergeSort(0, a.length - 1);
      out.push({ arr: [...a], comparing: [], swapping: [], sorted: a.map((_, i) => i), comp, swap, msg: "Array is sorted!" });
      return out;
    }

    function buildQuickSteps(arr) {
      const a = [...arr];
      const out = [];
      let comp = 0;
      let swap = 0;
      const sorted = new Set();

      function quickSort(l, r) {
        if (l >= r) {
          if (l === r) sorted.add(l);
          return;
        }
        const pivot = a[r];
        let i = l;
        for (let j = l; j < r; j++) {
          comp++;
          out.push({ arr: [...a], comparing: [j, r], swapping: [], sorted: [...sorted], comp, swap, msg: `Comparing ${a[j]} with pivot ${pivot}` });
          if (a[j] < pivot) {
            [a[i], a[j]] = [a[j], a[i]];
            swap++;
            out.push({ arr: [...a], comparing: [], swapping: [i, j], sorted: [...sorted], comp, swap, msg: `Swapped ${a[i]} and ${a[j]}` });
            i++;
          }
        }
        [a[i], a[r]] = [a[r], a[i]];
        swap++;
        sorted.add(i);
        out.push({ arr: [...a], comparing: [], swapping: [i, r], sorted: [...sorted], comp, swap, msg: `Pivot ${pivot} placed at index ${i}` });
        quickSort(l, i - 1);
        quickSort(i + 1, r);
      }

      quickSort(0, a.length - 1);
      out.push({ arr: [...a], comparing: [], swapping: [], sorted: a.map((_, i) => i), comp, swap, msg: "Array is sorted!" });
      return out;
    }

    function compileSteps() {
      const algo = algoSelect.value;
      if (complexityEl) complexityEl.textContent = COMPLEXITIES[algo];
      if (algo === "bubble") steps = buildBubbleSteps(baseArr);
      else if (algo === "insertion") steps = buildInsertionSteps(baseArr);
      else if (algo === "merge") steps = buildMergeSteps(baseArr);
      else steps = buildQuickSteps(baseArr);
      stepIdx = 0;
      renderState({ arr: baseArr, comparing: [], swapping: [], sorted: [], comp: 0, swap: 0, msg: "Ready. Press Play or Step." });
    }

    function renderState(st) {
      barsEl.innerHTML = st.arr
        .map((val, idx) => {
          const cls = ["sort-bar"];
          if (st.sorted.includes(idx)) cls.push("sorted");
          else if (st.swapping.includes(idx)) cls.push("swapping");
          else if (st.comparing.includes(idx)) cls.push("comparing");
          return `<div class="${cls.join(" ")}" style="height:${val + 10}%">${val}</div>`;
        })
        .join("");
      if (narrationEl) narrationEl.textContent = st.msg;
      if (statsEl) statsEl.textContent = `Comparisons: ${st.comp} · Swaps: ${st.swap}`;
    }

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      playBtn.textContent = "Play";
    }

    function advance() {
      if (stepIdx >= steps.length) {
        stop();
        return;
      }
      renderState(steps[stepIdx++]);
      if (stepIdx >= steps.length) stop();
    }

    playBtn.addEventListener("click", () => {
      if (timer) {
        stop();
        return;
      }
      if (stepIdx >= steps.length) stepIdx = 0;
      playBtn.textContent = "Pause";
      const delay = prefersReducedMotion ? 450 : 480 - Number(speedInput.value) * 80;
      timer = setInterval(advance, Math.max(60, delay));
    });

    stepBtn?.addEventListener("click", () => {
      stop();
      advance();
    });

    resetBtn?.addEventListener("click", () => {
      stop();
      baseArr = randomArray();
      compileSteps();
    });

    algoSelect.addEventListener("change", () => {
      stop();
      compileSteps();
    });

    baseArr = randomArray();
    compileSteps();
  }

  /* ---------- 2. Binary Search Visualizer ---------- */
  function initBinarySearchVisualizer() {
    const cellsEl = document.getElementById("bs-cells");
    const targetInput = document.getElementById("bs-target");
    const playBtn = document.getElementById("bs-play");
    const stepBtn = document.getElementById("bs-step");
    const resetBtn = document.getElementById("bs-reset");
    const narrationEl = document.getElementById("bs-narration");
    const pointersEl = document.getElementById("bs-pointers");
    if (!cellsEl || !targetInput || !playBtn) return;

    let arr = [];
    let low = 0;
    let high = 0;
    let mid = -1;
    let foundIdx = -1;
    let done = false;
    let timer = null;

    function generateSortedArray() {
      const s = new Set();
      while (s.size < 12) s.add(Math.floor(Math.random() * 90) + 5);
      arr = [...s].sort((a, b) => a - b);
      targetInput.value = String(arr[Math.floor(Math.random() * arr.length)]);
      resetState();
    }

    function resetState() {
      stop();
      low = 0;
      high = arr.length - 1;
      mid = -1;
      foundIdx = -1;
      done = false;
      render("Ready. Press Play or Step.");
    }

    function render(msg) {
      cellsEl.innerHTML = arr
        .map((val, idx) => {
          const cls = ["bs-cell"];
          if (idx === foundIdx) cls.push("found");
          else if (idx === mid) cls.push("mid");
          else if (idx < low || idx > high) cls.push("eliminated");
          else cls.push("in-range");
          return `<div class="${cls.join(" ")}"><span class="bs-cell-idx">[${idx}]</span><span class="bs-cell-val">${val}</span></div>`;
        })
        .join("");
      if (narrationEl) narrationEl.textContent = msg;
      if (pointersEl) pointersEl.textContent = `low: ${low} · mid: ${mid === -1 ? "-" : mid} · high: ${high}`;
    }

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      playBtn.textContent = "Play";
    }

    function step() {
      if (done) {
        stop();
        return;
      }
      const target = Number(targetInput.value);
      if (low > high) {
        done = true;
        render(`Target ${target} not found in array.`);
        stop();
        return;
      }
      mid = Math.floor((low + high) / 2);
      if (arr[mid] === target) {
        foundIdx = mid;
        done = true;
        render(`Found ${target} at index ${mid}!`);
        stop();
      } else if (arr[mid] < target) {
        render(`arr[${mid}] = ${arr[mid]} < ${target} → moving low to ${mid + 1}`);
        low = mid + 1;
      } else {
        render(`arr[${mid}] = ${arr[mid]} > ${target} → moving high to ${mid - 1}`);
        high = mid - 1;
      }
    }

    playBtn.addEventListener("click", () => {
      if (timer) {
        stop();
        return;
      }
      if (done) resetState();
      playBtn.textContent = "Pause";
      timer = setInterval(step, prefersReducedMotion ? 700 : 650);
    });

    stepBtn?.addEventListener("click", () => {
      stop();
      if (done) resetState();
      step();
    });

    resetBtn?.addEventListener("click", generateSortedArray);
    targetInput.addEventListener("change", resetState);

    generateSortedArray();
  }

  /* ---------- 3. CPU Scheduling Simulator ---------- */
  function initCpuScheduler() {
    const algoSelect = document.getElementById("cpu-algo");
    const quantumWrap = document.getElementById("cpu-quantum-wrap");
    const quantumInput = document.getElementById("cpu-quantum");
    const runBtn = document.getElementById("cpu-run");
    const randomBtn = document.getElementById("cpu-random");
    const ganttEl = document.getElementById("cpu-gantt");
    const tableWrap = document.getElementById("cpu-table-wrap");
    const narrationEl = document.getElementById("cpu-narration");
    const statsEl = document.getElementById("cpu-stats");
    if (!algoSelect || !runBtn || !ganttEl) return;

    let processes = [
      { id: "P1", at: 0, bt: 5 },
      { id: "P2", at: 1, bt: 3 },
      { id: "P3", at: 2, bt: 6 },
      { id: "P4", at: 3, bt: 2 },
    ];

    function randomizeProcesses() {
      processes = Array.from({ length: 4 }, (_, i) => ({
        id: `P${i + 1}`,
        at: i === 0 ? 0 : Math.floor(Math.random() * 5),
        bt: Math.floor(Math.random() * 6) + 2,
      }));
      simulate();
    }

    function simulate() {
      const algo = algoSelect.value;
      const quantum = Math.max(1, Number(quantumInput?.value || 2));
      if (quantumWrap) quantumWrap.hidden = algo !== "rr";

      const procs = processes.map((p) => ({ ...p, rem: p.bt, ct: 0, tat: 0, wt: 0 }));
      const gantt = [];
      let time = 0;

      if (algo === "fcfs") {
        procs.sort((a, b) => a.at - b.at);
        for (const p of procs) {
          if (time < p.at) {
            gantt.push({ id: "IDLE", start: time, end: p.at });
            time = p.at;
          }
          gantt.push({ id: p.id, start: time, end: time + p.bt });
          time += p.bt;
          p.ct = time;
        }
      } else if (algo === "sjf") {
        let completed = 0;
        const done = new Set();
        while (completed < procs.length) {
          const ready = procs.filter((p) => !done.has(p.id) && p.at <= time);
          if (ready.length === 0) {
            const nextAt = Math.min(...procs.filter((p) => !done.has(p.id)).map((p) => p.at));
            gantt.push({ id: "IDLE", start: time, end: nextAt });
            time = nextAt;
            continue;
          }
          ready.sort((a, b) => a.bt - b.bt || a.at - b.at);
          const cur = ready[0];
          gantt.push({ id: cur.id, start: time, end: time + cur.bt });
          time += cur.bt;
          cur.ct = time;
          done.add(cur.id);
          completed++;
        }
      } else {
        // Round Robin
        const sorted = [...procs].sort((a, b) => a.at - b.at);
        const queue = [];
        let idx = 0;
        while (idx < sorted.length || queue.length > 0) {
          if (queue.length === 0) {
            if (time < sorted[idx].at) {
              gantt.push({ id: "IDLE", start: time, end: sorted[idx].at });
              time = sorted[idx].at;
            }
            while (idx < sorted.length && sorted[idx].at <= time) queue.push(sorted[idx++]);
          }
          const cur = queue.shift();
          const slice = Math.min(quantum, cur.rem);
          gantt.push({ id: cur.id, start: time, end: time + slice });
          time += slice;
          cur.rem -= slice;
          while (idx < sorted.length && sorted[idx].at <= time) queue.push(sorted[idx++]);
          if (cur.rem > 0) queue.push(cur);
          else cur.ct = time;
        }
      }

      let sumWt = 0;
      let sumTat = 0;
      for (const p of procs) {
        p.tat = p.ct - p.at;
        p.wt = p.tat - p.bt;
        sumWt += p.wt;
        sumTat += p.tat;
      }

      ganttEl.innerHTML = gantt
        .map(
          (g) => `
        <div class="gantt-block ${g.id === "IDLE" ? "idle" : ""}" style="flex:${Math.max(1, g.end - g.start)}">
          <span>${g.id}</span>
          <span class="gantt-time">${g.start}–${g.end}</span>
        </div>
      `
        )
        .join("");

      const ordered = [...procs].sort((a, b) => a.id.localeCompare(b.id));
      if (tableWrap) {
        tableWrap.innerHTML = `
          <table class="cpu-table">
            <thead><tr><th>Process</th><th>Arrival</th><th>Burst</th><th>Completion</th><th>Turnaround</th><th>Waiting</th></tr></thead>
            <tbody>
              ${ordered
                .map(
                  (p) => `<tr><td>${p.id}</td><td>${p.at}</td><td>${p.bt}</td><td>${p.ct}</td><td>${p.tat}</td><td>${p.wt}</td></tr>`
                )
                .join("")}
            </tbody>
          </table>
        `;
      }

      const avgWt = (sumWt / procs.length).toFixed(2);
      const avgTat = (sumTat / procs.length).toFixed(2);
      if (statsEl) statsEl.textContent = `Avg WT: ${avgWt} · Avg TAT: ${avgTat}`;
      if (narrationEl) {
        narrationEl.textContent =
          algo === "fcfs"
            ? "FCFS executes processes strictly in arrival order (non-preemptive)."
            : algo === "sjf"
              ? "SJF picks the shortest available burst time next to minimize average waiting time."
              : `Round Robin cycles through ready processes in ${quantum}-unit time slices (preemptive).`;
      }
    }

    algoSelect.addEventListener("change", simulate);
    quantumInput?.addEventListener("change", simulate);
    runBtn.addEventListener("click", simulate);
    randomBtn?.addEventListener("click", randomizeProcesses);
    simulate();
  }

  /* ---------- 4. LRU Cache Simulator ---------- */
  function initCacheSimulator() {
    const capSelect = document.getElementById("cache-cap");
    const keyInput = document.getElementById("cache-key");
    const valInput = document.getElementById("cache-val");
    const putBtn = document.getElementById("cache-put");
    const getBtn = document.getElementById("cache-get");
    const resetBtn = document.getElementById("cache-reset");
    const slotsEl = document.getElementById("cache-slots");
    const narrationEl = document.getElementById("cache-narration");
    const statsEl = document.getElementById("cache-stats");
    if (!capSelect || !putBtn || !slotsEl) return;

    let capacity = Number(capSelect.value || 3);
    // Map preserves insertion order: oldest = first key, newest (MRU) = last key
    const cache = new Map();
    let hits = 0;
    let misses = 0;
    let lastHitKey = null;

    function render(msg) {
      const entries = [...cache.entries()].reverse(); // MRU first
      const html = [];
      for (let i = 0; i < capacity; i++) {
        if (i < entries.length) {
          const [k, v] = entries[i];
          html.push(`
            <div class="cache-slot ${lastHitKey === k ? "hit" : ""}">
              <span class="cache-slot-key">Key: ${escapeHtml(k)}</span>
              <span class="cache-slot-val">${escapeHtml(v)}</span>
            </div>
          `);
        } else {
          html.push(`<div class="cache-slot empty"><span class="cache-slot-key">Empty</span></div>`);
        }
      }
      slotsEl.innerHTML = html.join("");
      const total = hits + misses;
      const rate = total > 0 ? Math.round((hits / total) * 100) : 0;
      if (statsEl) statsEl.textContent = `Hits: ${hits} · Misses: ${misses} · Hit Rate: ${rate}%`;
      if (narrationEl && msg) narrationEl.textContent = msg;
    }

    function put() {
      const k = (keyInput?.value || "").trim();
      const v = (valInput?.value || "").trim() || "0";
      if (!k) return;
      lastHitKey = null;

      if (cache.has(k)) {
        cache.delete(k);
        cache.set(k, v);
        hits++;
        lastHitKey = k;
        render(`CACHE HIT (PUT): Updated key "${k}" and moved to MRU.`);
      } else {
        misses++;
        let evictedMsg = "";
        if (cache.size >= capacity) {
          const lruKey = cache.keys().next().value;
          cache.delete(lruKey);
          evictedMsg = ` Evicted LRU key "${lruKey}".`;
        }
        cache.set(k, v);
        render(`CACHE MISS (PUT): Inserted (${k} → ${v}) at MRU.${evictedMsg}`);
      }
    }

    function get() {
      const k = (keyInput?.value || "").trim();
      if (!k) return;
      lastHitKey = null;
      if (cache.has(k)) {
        const v = cache.get(k);
        cache.delete(k);
        cache.set(k, v);
        hits++;
        lastHitKey = k;
        render(`CACHE HIT (GET): Key "${k}" = ${v}, promoted to MRU.`);
      } else {
        misses++;
        render(`CACHE MISS (GET): Key "${k}" is not in cache.`);
      }
    }

    function reset() {
      capacity = Number(capSelect.value || 3);
      cache.clear();
      hits = 0;
      misses = 0;
      lastHitKey = null;
      render("Cache cleared. Ready for PUT / GET operations.");
    }

    capSelect.addEventListener("change", reset);
    putBtn.addEventListener("click", put);
    getBtn?.addEventListener("click", get);
    resetBtn?.addEventListener("click", reset);

    // Pre-seed 2 items so the visual isn't blank on first open
    cache.set("A", "10");
    cache.set("B", "20");
    render("Seeded keys A and B. Try GET A or PUT C / D to see LRU eviction.");
  }

  document.addEventListener("DOMContentLoaded", () => {
    initLabTabs();
    initSortingVisualizer();
    initBinarySearchVisualizer();
    initCpuScheduler();
    initCacheSimulator();
  });
})();
