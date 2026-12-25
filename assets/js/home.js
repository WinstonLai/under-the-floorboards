/* Home page: story scenes */
(function () {
  "use strict";
  const { onVisible, lazyChart, reduceMotion } = window.UTF;

  /* ---------- 1. House: lift floorboards ---------- */
  const house = document.getElementById("house");
  const liftBtn = document.getElementById("lift-btn");
  function setLift(on) {
    house.classList.toggle("lifted", on);
    liftBtn.setAttribute("aria-pressed", String(on));
    liftBtn.textContent = on ? "Put the floorboards back" : "Lift the floorboards";
  }
  liftBtn.addEventListener("click", () => setLift(!house.classList.contains("lifted")));
  onVisible(house, () => setTimeout(() => setLift(true), reduceMotion ? 0 : 900), { threshold: 0.5 });

  /* ---------- 3. Pipeline journey ---------- */
  const stages = [
    { name: "Source", short: "Where data is born", color: "--pipe",
      analogy: "The farm: ingredients are grown in many places, each with its own habits.",
      leak: "Missing data", detail: "Sales come from the online shop, the stores and a partner's spreadsheet. Each records them differently, and one store's system was offline for two days.",
      we: "Map every source, who owns it and how reliable it is." },
    { name: "Ingest", short: "Collecting it reliably", color: "--pipe",
      analogy: "The delivery truck: picks up from every farm on schedule, even when a farm is late.",
      leak: "Late file", detail: "The partner's file usually arrives at 2am. Tonight it arrived at 7am, after the dashboard had already refreshed.",
      we: "Build retries, late-arrival handling and alerts when data doesn't show up." },
    { name: "Clean", short: "Fixing the mess", color: "--leaf",
      analogy: "Washing and sorting vegetables: removing bruised ones, catching the same delivery counted twice.",
      leak: "Duplicates", detail: "A payment retry created the same order twice. Dates arrive as 03/04 (March 4 or April 3?) and amounts come in mixed currencies.",
      we: "Write rules for duplicates, formats, currencies and time zones, and test them." },
    { name: "Model", short: "Applying business logic", color: "--plum",
      analogy: "The recipe: turning ingredients into a dish everyone recognises.",
      leak: "Renamed field", detail: "\"Revenue\" means net of refunds, excluding tax, recognised at shipping. The source just renamed `amt` to `amount_gross`.",
      we: "Encode agreed definitions once so every report uses the same logic." },
    { name: "Serve", short: "Delivering to you", color: "--sun",
      analogy: "Plating and serving: the right portion, to the right table, at the right time.",
      leak: "Wrong access", detail: "Regional managers should only see their own region. The CEO wants it on a phone at 8am, Finance wants it in Excel.",
      we: "Set up access control, fast queries and the formats people actually use." },
    { name: "Monitor", short: "Keeping it healthy", color: "--brick",
      analogy: "The smoke alarm and health inspector: catch problems before the customer does.",
      leak: "Silent drift", detail: "Nothing crashed, but revenue quietly dropped 40% because one source stopped sending data. Without checks, nobody would notice until the board meeting.",
      we: "Add freshness, volume and sanity checks, with alerts and a runbook." }
  ];

  const path = document.getElementById("pipe-path");
  const packet = document.getElementById("packet");
  const stationsG = document.getElementById("stations");
  const leaksG = document.getElementById("leaks");
  const cardsEl = document.getElementById("stage-cards");
  const detailEl = document.getElementById("stage-detail");
  const statusEl = document.getElementById("pipe-status");
  const playBtn = document.getElementById("pipe-play");
  const NS = "http://www.w3.org/2000/svg";
  const total = path.getTotalLength();
  const stopAt = stages.map((_, i) => total * (0.02 + i * 0.96 / (stages.length - 1)));

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    if (parent) parent.appendChild(n);
    return n;
  }

  stages.forEach((s, i) => {
    const p = path.getPointAtLength(stopAt[i]);
    const g = el("g", { transform: `translate(${p.x},${p.y})`, style: "cursor:pointer", tabindex: "-1" }, stationsG);
    el("circle", { r: 26, fill: "var(--surface)", stroke: `var(${s.color})`, "stroke-width": 4 }, g);
    const t = el("text", { y: 5, "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: `var(${s.color})` }, g);
    t.textContent = i + 1;
    const lbl = el("text", { y: p.y < 100 ? -40 : 50, "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: "var(--ink)" }, g);
    lbl.textContent = s.name;
    g.addEventListener("click", () => select(i));

    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "stage-card";
    btn.innerHTML = `<div class="num">Station ${i + 1}</div><h4>${s.name}</h4><p>${s.short}</p>`;
    btn.addEventListener("click", () => select(i));
    cardsEl.appendChild(btn);

    // One panel per station; presenter mode stacks them so the slide keeps one size throughout
    const panel = document.createElement("div");
    panel.className = "stage-panel";
    panel.innerHTML = `
      <h3 style="margin-bottom:6px">${i + 1}. ${s.name} <span class="chip brick">⚠ ${s.leak}</span></h3>
      <p class="muted" style="margin-bottom:10px"><em>${s.analogy}</em></p>
      <p style="margin-bottom:8px"><strong>What can go wrong:</strong> ${s.detail}</p>
      <p style="margin:0"><strong>What we build to prevent it:</strong> ${s.we}</p>`;
    detailEl.appendChild(panel);
  });

  function placePacket(len) {
    const p = path.getPointAtLength(len);
    packet.setAttribute("transform", `translate(${p.x},${p.y})`);
  }
  placePacket(stopAt[0]);

  function showLeak(i) {
    const p = path.getPointAtLength(stopAt[i]);
    const above = p.y > 100;
    const y = above ? p.y - 62 : p.y + 64;
    const pos = el("g", { transform: `translate(${p.x},${y})` }, leaksG);   // position on outer group;
    const g = el("g", { class: "leak" }, pos);                                // CSS pop animation on inner
    const w = stages[i].leak.length * 7.4 + 34;
    el("rect", { x: -w / 2, y: -15, width: w, height: 30, rx: 15, fill: "var(--brick-soft)", stroke: "var(--brick)", "stroke-width": 2 }, g);
    const t = el("text", { y: 5, "text-anchor": "middle", "font-size": 12.5, "font-weight": 700, fill: "var(--brick)" }, g);
    t.textContent = "⚠ " + stages[i].leak;
  }

  function select(i) {
    cardsEl.querySelectorAll(".stage-card").forEach((c, j) => c.classList.toggle("active", j === i));
    placePacket(stopAt[i]);
    detailEl.querySelectorAll(".stage-panel").forEach((d, j) => d.classList.toggle("active", j === i));
  }
  select(0);

  let playing = false;
  function play() {
    if (playing) return;
    playing = true; playBtn.disabled = true;
    leaksG.innerHTML = "";
    let i = 0;
    function leg() {
      select(i); showLeak(i);
      statusEl.textContent = `Station ${i + 1}: ${stages[i].name}. Watch out for ${stages[i].leak.toLowerCase()}.`;
      if (i === stages.length - 1) {
        setTimeout(() => {
          statusEl.textContent = "6 stations, 6 places it can break. This is what engineers spend most of their time protecting.";
          playing = false; playBtn.disabled = false; playBtn.textContent = "↻ Replay";
        }, 600);
        return;
      }
      const from = stopAt[i], to = stopAt[i + 1];
      const dur = reduceMotion ? 0 : 1300;
      setTimeout(() => {
        const t0 = performance.now();
        (function frame(now) {
          const k = dur ? Math.min(1, (now - t0) / dur) : 1;
          const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;   // ease-in-out
          placePacket(from + (to - from) * e);
          if (k < 1) requestAnimationFrame(frame); else { i++; leg(); }
        })(t0);
      }, reduceMotion ? 0 : 700);
    }
    leg();
  }
  playBtn.addEventListener("click", play);

  /* ---------- 4. Count-up numbers ---------- */
  const answers = document.getElementById("answers");
  onVisible(answers, () => {
    answers.querySelectorAll("[data-count]").forEach((n, idx) => {
      const target = Number(n.dataset.count);
      if (reduceMotion) { n.textContent = target.toLocaleString(); return; }
      const dur = 1400 + idx * 250, t0 = performance.now();
      (function f(now) {
        const k = Math.min(1, (now - t0) / dur);
        n.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString();
        if (k < 1) requestAnimationFrame(f);
      })(t0);
    });
  }, { threshold: 0.4 });

  /* ---------- 5. Triangle ---------- */
  const tri = document.getElementById("triangle");
  const triResult = document.getElementById("tri-result");
  const edge = document.getElementById("tri-edge");
  const pts = { fast: [190, 40], cheap: [40, 290], good: [340, 290] };
  const outcomes = {
    "cheap,fast": "<strong>Fast + cheap = not so good.</strong> A quick fix with few checks. Fine for a one-off exploration, risky for a board report.",
    "fast,good": "<strong>Fast + good = not cheap.</strong> More people, more compute, other work paused. Possible for a real priority.",
    "cheap,good": "<strong>Cheap + good = not fast.</strong> Done properly with the current team, slotted in behind other priorities."
  };
  let picked = [];
  function renderTri() {
    tri.querySelectorAll(".corner").forEach(c => {
      const on = picked.includes(c.dataset.k);
      c.classList.toggle("on", on); c.setAttribute("aria-pressed", String(on));
    });
    if (picked.length === 2) {
      const [a, b] = picked.map(k => pts[k]);
      edge.setAttribute("d", `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`);
      triResult.innerHTML = outcomes[[...picked].sort().join(",")];
    } else {
      edge.setAttribute("d", "");
      triResult.textContent = picked.length ? "Now pick a second corner…" : "Pick any two corners.";
    }
  }
  tri.querySelectorAll(".corner").forEach(c => {
    const toggle = () => {
      const k = c.dataset.k;
      if (picked.includes(k)) picked = picked.filter(x => x !== k);
      else { picked.push(k); if (picked.length > 2) picked.shift(); }
      renderTri();
    };
    c.addEventListener("click", toggle);
    c.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
  });

  /* ---------- Charts ---------- */
  lazyChart(document.getElementById("fresh-chart"), p => ({
    type: "line",
    data: {
      labels: ["Weekly", "Daily", "Hourly", "Every 15 min", "Real-time"],
      datasets: [
        { label: "Running cost", data: [1, 1.4, 3.5, 7, 20], borderColor: p.brick, backgroundColor: p.brick + "22", fill: true, tension: .35, borderWidth: 3, pointRadius: 5, pointBackgroundColor: p.brick },
        { label: "Build & maintenance effort", data: [1, 1.2, 2, 3.5, 8], borderColor: p.pipe, backgroundColor: "transparent", tension: .35, borderWidth: 3, borderDash: [6, 5], pointRadius: 5, pointBackgroundColor: p.pipe }
      ]
    },
    options: {
      interaction: { mode: "index", intersect: false },
      scales: {
        y: { beginAtZero: true, title: { display: true, text: "× relative to weekly" }, grid: { color: p.line } },
        x: { grid: { display: false } }
      },
      plugins: { tooltip: { callbacks: { label: c => ` ${c.dataset.label}: ~${c.parsed.y}×` } } },
      animation: { duration: 1400, easing: "easeOutQuart" }
    }
  }));

  lazyChart(document.getElementById("life-chart"), p => ({
    type: "doughnut",
    data: {
      labels: ["Initial build", "Monitoring & fixing breaks", "Change requests", "Upgrades & cost tuning", "Answering questions"],
      datasets: [{ data: [30, 25, 25, 10, 10], backgroundColor: [p.pipe, p.brick, p.sun, p.plum, p.leaf], borderColor: p.surface, borderWidth: 3, hoverOffset: 10 }]
    },
    options: {
      cutout: "58%",
      plugins: {
        legend: { position: "right", labels: { padding: 14 } },
        tooltip: { callbacks: { label: c => ` ${c.label}: ~${c.parsed}%` } }
      },
      animation: { animateRotate: true, duration: 1400 }
    }
  }));

  /* ---------- 7. Question flip cards ---------- */
  const qa = [
    ["What decision will this help you make?", "It tells us what level of accuracy and freshness is good enough, which is often far cheaper than \"perfect\"."],
    ["How fresh does it need to be?", "Daily vs real-time can mean a 10× difference in cost and complexity. Most decisions don't change minute to minute."],
    ["How far back do you need history?", "Each extra year may mean recovering old, messier data. Filling in history can take longer than building the pipeline."],
    ["Who should be able to see it?", "Personal or sensitive data needs access controls and privacy review. Retrofitting security later is painful."],
    ["What does \"customer\" or \"revenue\" mean here?", "Different definitions give different numbers. We need one agreed definition and an owner to settle disputes."],
    ["What happens if it's late or wrong?", "A board report needs alerts, tests and backups. An exploratory analysis can be lighter and cheaper."]
  ];
  const grid = document.getElementById("qa-grid");
  qa.forEach(([q, a], i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = `qa-card reveal d${i % 3}`;
    b.setAttribute("aria-label", `${q} Tap to reveal why we ask.`);
    b.innerHTML = `<div class="qa-inner"><div class="qa-face qa-front"><span class="q">${q}</span><span class="tap">Tap to see why →</span></div><div class="qa-face qa-back" aria-hidden="true"><strong>Why we ask</strong><p>${a}</p></div></div>`;
    b.addEventListener("click", () => {
      const f = b.classList.toggle("flipped");
      b.querySelector(".qa-back").setAttribute("aria-hidden", String(!f));
      b.querySelector(".qa-front").setAttribute("aria-hidden", String(f));
    });
    grid.appendChild(b);
    onVisible(b, t => t.classList.add("in"), { threshold: 0.1 });
  });

  /* ---------- Progress rail ---------- */
  const rail = Array.from(document.querySelectorAll(".progress-rail a"));
  const scenes = rail.map(a => document.querySelector(a.getAttribute("href")));
  function updateRail() {
    const mid = window.innerHeight * 0.45;
    let idx = 0;
    scenes.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= mid) idx = i; });
    rail.forEach((a, i) => a.classList.toggle("active", i === idx));
  }
  window.addEventListener("scroll", updateRail, { passive: true });
  updateRail();
})();
