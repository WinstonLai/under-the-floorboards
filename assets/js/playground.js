/* Trade-off playground. All weights are illustrative and easy to tune below. */
(function () {
  "use strict";
  const { themedChart, store } = window.UTF;

  const dials = [
    { id: "fresh", label: "How fresh?", hint: "How soon after something happens must it show up?",
      steps: ["Weekly", "Daily", "Hourly", "Every 15 min", "Real-time"], def: 1 },
    { id: "hist", label: "How much history?", hint: "How far back must the data go on day one?",
      steps: ["None (from today)", "3 months", "1 year", "3 years", "Everything we've got"], def: 2 },
    { id: "quality", label: "How sure must we be?", hint: "How much checking, testing and reconciliation?",
      steps: ["Rough is fine", "Spot-checked", "Tested & monitored", "Audit-grade"], def: 1 },
    { id: "sources", label: "How many sources?", hint: "Separate systems to combine.",
      steps: ["1", "2–3", "4–6", "7–10", "10+"], def: 1 },
    { id: "flex", label: "How flexible?", hint: "A fixed report, or slice-and-dice any way you like?",
      steps: ["One fixed report", "A few filters", "Self-serve exploration", "Ad-hoc anything"], def: 1 }
  ];

  const presets = {
    explore: { fresh: 0, hist: 1, quality: 0, sources: 0, flex: 2 },
    board:   { fresh: 1, hist: 3, quality: 3, sources: 2, flex: 1 },
    ops:     { fresh: 4, hist: 1, quality: 2, sources: 1, flex: 0 },
    max:     { fresh: 4, hist: 4, quality: 3, sources: 4, flex: 3 }
  };

  const freshCost = [2, 6, 22, 45, 80];  // running cost rises steeply with freshness
  const clamp = v => Math.max(3, Math.min(100, Math.round(v)));

  function score(s) {
    return {
      build: clamp(8 + s.fresh * 9 + s.hist * 6 + s.quality * 8 + s.sources * 8 + s.flex * 6),
      run:   clamp(4 + freshCost[s.fresh] * 0.75 + s.hist * 3.5 + s.flex * 5 + s.sources * 2),
      risk:  clamp(28 + s.sources * 8 + s.fresh * 6 + s.hist * 2 + s.flex * 4 - s.quality * 13),
      maint: clamp(8 + s.sources * 9 + s.fresh * 8 + s.flex * 6 + s.quality * 2 + s.hist * 1.5)
    };
  }

  function comments(s, r) {
    const out = [];
    if (s.fresh >= 3) out.push(["hot", `<strong>${dials[0].steps[s.fresh]}</strong> needs always-on infrastructure and on-call cover. Running cost is roughly ${s.fresh === 4 ? "15–20×" : "5–8×"} a daily refresh. Does someone act within minutes?`]);
    else if (s.fresh <= 1) out.push(["ok", `<strong>${dials[0].steps[s.fresh]}</strong> refreshes are the cheapest, most reliable option, and right for most reporting.`]);
    if (s.hist >= 3) out.push(["hot", `Loading <strong>${dials[1].steps[s.hist].toLowerCase()}</strong> of history often means older, messier formats. The backfill alone can take as long as the build.`]);
    if (s.quality === 0 && (s.hist >= 3 || s.sources >= 2)) out.push(["hot", "Rough-and-ready checks across many sources or years of history is a recipe for numbers nobody trusts. Is this really exploration only?"]);
    if (s.quality === 3) out.push(["", "<strong>Audit-grade</strong> means reconciliation with source systems, sign-offs and documentation. Essential for finance or regulators, overkill for a trend chart."]);
    if (s.sources >= 3) out.push(["hot", `<strong>${dials[3].steps[s.sources]} sources</strong> means ${dials[3].steps[s.sources]} things that can change or break, and matching records across them (is "ACME Ltd" the same as "Acme Limited"?).`]);
    if (s.flex >= 2) out.push(["", "<strong>Self-serve</strong> flexibility needs a well-designed model, clear definitions and training, so people don't reach different answers from the same data."]);
    if (s.flex === 0 && s.sources <= 1) out.push(["ok", "A fixed report from few sources is the simplest thing we can build. Fast to deliver and easy to maintain."]);
    if (r.risk >= 60) out.push(["hot", "<strong>Risk is high.</strong> Consider more testing, fewer sources in phase 1, or a less ambitious freshness target."]);
    if (Object.values(r).every(v => v < 35)) out.push(["ok", "This is a light request. It's a good candidate to deliver quickly."]);
    if (Object.values(r).filter(v => v >= 70).length >= 3) out.push(["hot", "<strong>Everything, now, perfect</strong> is the most expensive point on every axis. Which dial matters most? Phase the rest."]);
    return out.length ? out : [["", "A balanced request. Ask us which single dial would save the most if turned down a notch."]];
  }

  // Build dials
  const state = {};
  let saved = {};
  try { saved = JSON.parse(store.get("utf-playground") || "{}") || {}; } catch (e) { saved = {}; }
  const host = document.getElementById("dials");
  dials.forEach(d => {
    state[d.id] = Number.isInteger(saved[d.id]) && saved[d.id] >= 0 && saved[d.id] < d.steps.length ? saved[d.id] : d.def;
    const wrap = document.createElement("div");
    wrap.className = "q-step";
    wrap.innerHTML = `
      <div class="field" style="margin:0">
        <label for="pg-${d.id}">${d.label} <span class="range-value" id="pg-${d.id}-v"></span></label>
        <p class="hint">${d.hint}</p>
        <input type="range" id="pg-${d.id}" min="0" max="${d.steps.length - 1}" step="1" value="${state[d.id]}">
        <div class="range-labels"><span>${d.steps[0]}</span><span>${d.steps[d.steps.length - 1]}</span></div>
      </div>`;
    host.appendChild(wrap);
    wrap.querySelector("input").addEventListener("input", e => { state[d.id] = Number(e.target.value); update(); });
  });

  const labels = ["Build effort", "Running cost", "Risk of issues", "Ongoing upkeep"];
  const holder = themedChart(document.getElementById("pg-chart"), p => {
    const r = score(state);
    return {
      type: "bar",
      data: { labels, datasets: [{ data: [r.build, r.run, r.risk, r.maint], backgroundColor: [p.pipe, p.sun, p.brick, p.plum], borderRadius: 10, barPercentage: .65 }] },
      options: {
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ${c.parsed.y} / 100` } } },
        scales: { y: { min: 0, max: 100, grid: { color: p.line } }, x: { grid: { display: false } } },
        animation: { duration: 450 }
      }
    };
  });

  function update() {
    dials.forEach(d => {
      document.getElementById(`pg-${d.id}-v`).textContent = d.steps[state[d.id]];
      document.getElementById(`pg-${d.id}`).value = state[d.id];
    });
    const r = score(state);
    if (holder && holder.chart) {
      holder.chart.data.datasets[0].data = [r.build, r.run, r.risk, r.maint];
      holder.chart.update();
    }
    document.getElementById("pg-comments").innerHTML = comments(state, r).map(([c, t]) => `<li class="${c}">${t}</li>`).join("");
    store.set("utf-playground", JSON.stringify(state));
  }

  document.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", () => {
    Object.assign(state, presets[b.dataset.preset]); update();
  }));
  update();
})();
