/* Request-to-reality estimator */
(function () {
  "use strict";
  const { themedChart, store, copyText } = window.UTF;
  const E = window.ESTIMATOR;
  const KEY = "utf-estimator";
  const catKeys = Object.keys(E.categories);
  const maxScore = E.questions.reduce((s, q) => s + Math.max(...q.options.map(o => o.pts)), 0);

  let answers = {};
  let saved = {};
  try { saved = JSON.parse(store.get(KEY) || "{}") || {}; } catch (e) { saved = {}; }
  if (saved && typeof saved.answers === "object") answers = saved.answers;

  const qHost = document.getElementById("est-questions");
  const title = document.getElementById("est-title");
  title.value = typeof saved.title === "string" ? saved.title : "";

  E.questions.forEach((q, qi) => {
    const fs = document.createElement("fieldset");
    fs.className = "q-step";
    fs.style.border = "1px solid var(--line)";
    fs.innerHTML = `<legend class="label" style="font-weight:700;padding:0 6px">${qi + 1}. ${q.q}</legend>
      <div class="options">${q.options.map((o, oi) => `
        <label class="option"><input type="radio" name="q-${q.id}" value="${oi}"${answers[q.id] === oi ? " checked" : ""}>
          <span>${o.label}${o.sub ? `<small>${o.sub}</small>` : ""}</span></label>`).join("")}
      </div><p class="why">${q.why}</p>`;
    fs.addEventListener("change", e => {
      if (e.target.name === `q-${q.id}`) { answers[q.id] = Number(e.target.value); update(); }
    });
    qHost.appendChild(fs);
  });
  title.addEventListener("input", save);

  function compute() {
    let score = 0; const work = Object.fromEntries(catKeys.map(k => [k, 1])); const clarify = [];
    E.questions.forEach(q => {
      const a = answers[q.id];
      if (a == null || !q.options[a]) return;
      const o = q.options[a];
      score += o.pts;
      Object.entries(o.work || {}).forEach(([k, v]) => { work[k] = (work[k] || 0) + v; });
      if (o.clarify) clarify.push(o.clarify);
    });
    const band = E.bands.find(b => score <= b.max);
    return { score, work, clarify, band, answered: Object.keys(answers).filter(k => answers[k] != null).length };
  }

  const holder = themedChart(document.getElementById("est-chart"), p => {
    const r = compute();
    const colors = [p.sun, p.plum, p.pipe, p.leaf, p.water, p.wood, p.brick];
    return {
      type: "bar",
      data: { labels: catKeys.map(k => E.categories[k]), datasets: [{ data: catKeys.map(k => r.work[k]), backgroundColor: colors, borderRadius: 6, barThickness: 16 }] },
      options: {
        indexAxis: "y",
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: { x: { beginAtZero: true, suggestedMax: 12, ticks: { display: false }, grid: { color: p.line } }, y: { grid: { display: false }, ticks: { font: { size: 12 } } } },
        animation: { duration: 400 }
      }
    };
  });

  function save() { store.set(KEY, JSON.stringify({ answers, title: title.value })); }

  function update() {
    const r = compute();
    const badge = document.getElementById("est-badge");
    badge.textContent = r.band.band;
    badge.className = `band-badge band-${r.band.band}`;
    document.getElementById("est-name").textContent = r.band.name;
    document.getElementById("est-range").textContent = r.band.range;
    document.getElementById("est-text").textContent = r.answered ? r.band.text : "Start answering on the left. The size updates as you go.";
    document.getElementById("est-answered").textContent = `${r.answered} of ${E.questions.length} answered`;
    document.getElementById("est-bar").style.width = `${Math.round((r.score / maxScore) * 100)}%`;
    const cl = document.getElementById("est-clarify");
    cl.innerHTML = r.clarify.length ? r.clarify.map(c => `<li>${c}</li>`).join("") : `<li>${r.answered ? "Nothing major flagged. Nice and clear!" : "Answer a few questions to see what's worth settling up front."}</li>`;
    if (holder && holder.chart) { holder.chart.data.datasets[0].data = catKeys.map(k => r.work[k]); holder.chart.update(); }
    save();
  }

  document.getElementById("est-reset").addEventListener("click", () => {
    answers = {}; title.value = "";
    qHost.querySelectorAll("input[type=radio]").forEach(i => { i.checked = false; });
    update();
  });

  document.getElementById("est-copy").addEventListener("click", () => {
    const r = compute();
    const lines = [
      `# Data request estimate${title.value ? `: ${title.value}` : ""}`,
      `Size: ${r.band.band} (${r.band.name}), typical timeframe ${r.band.range} (illustrative)`,
      "",
      "## Answers",
      ...E.questions.map(q => `- ${q.q} → ${answers[q.id] != null ? q.options[answers[q.id]].label : "(not answered)"}`),
      "",
      "## Clarify first",
      ...(r.clarify.length ? r.clarify.map(c => `- ${c}`) : ["- Nothing major flagged"])
    ];
    const text = lines.join("\n");
    copyText(text, "Summary copied to clipboard");
  });

  update();
})();
