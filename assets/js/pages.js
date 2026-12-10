/* Deep-dive pages: interactive illustrations and charts */
(function () {
  "use strict";
  const { lazyChart, reduceMotion } = window.UTF;
  const NS = "http://www.w3.org/2000/svg";
  const $ = id => document.getElementById(id);
  function el(tag, attrs, parent, text) {
    const n = document.createElementNS(NS, tag);
    Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, v));
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }

  /* ---------- Seesaws (tradeoffs page) ---------- */
  document.querySelectorAll(".seesaw-host").forEach((host, hi) => {
    const L = host.dataset.left, R = host.dataset.right;
    const lc = host.dataset.lc, rc = host.dataset.rc;
    const msgs = JSON.parse(host.dataset.msg);
    const id = `seesaw-${hi}`;
    host.innerHTML = `
      <div class="card">
        <svg class="seesaw" viewBox="0 0 420 220" aria-hidden="true">
          <path d="M210 152l-30 52h60z" fill="var(--wood)" stroke="var(--wood-dark)" stroke-width="2"/>
          <rect x="60" y="204" width="300" height="8" rx="4" fill="var(--line-strong)"/>
          <g class="beam">
            <rect x="30" y="144" width="360" height="12" rx="6" fill="var(--ink-soft)"/>
            <rect class="box-l" rx="10" fill="var(${lc})" opacity=".9"/>
            <text class="txt-l" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${L}</text>
            <rect class="box-r" rx="10" fill="var(${rc})" opacity=".9"/>
            <text class="txt-r" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${R}</text>
          </g>
        </svg>
        <div class="field" style="margin:8px 0 6px">
          <label for="${id}" class="visually-hidden">Balance between ${R} and ${L}</label>
          <input type="range" id="${id}" min="0" max="${msgs.length - 1}" step="1" value="1">
          <div class="range-labels"><span>More ${R.toLowerCase()}</span><span>More ${L.toLowerCase()}</span></div>
        </div>
        <p class="seesaw-msg" aria-live="polite" style="margin:10px 0 0;font-weight:600;min-height:3.2em"></p>
      </div>`;
    const svg = host.querySelector("svg");
    const beam = svg.querySelector(".beam");
    const input = host.querySelector("input");
    const msgEl = host.querySelector(".seesaw-msg");
    const max = msgs.length - 1;
    function render() {
      const v = Number(input.value);
      const lw = 70 + v * 22, rw = 70 + (max - v) * 22;      // box sizes reflect weight
      const lh = 40 + v * 8, rh = 40 + (max - v) * 8;
      const lb = svg.querySelector(".box-l"), rb = svg.querySelector(".box-r");
      lb.setAttribute("x", 40); lb.setAttribute("y", 144 - lh); lb.setAttribute("width", lw); lb.setAttribute("height", lh);
      rb.setAttribute("x", 380 - rw); rb.setAttribute("y", 144 - rh); rb.setAttribute("width", rw); rb.setAttribute("height", rh);
      const tl = svg.querySelector(".txt-l"), tr = svg.querySelector(".txt-r");
      tl.setAttribute("x", 40 + lw / 2); tl.setAttribute("y", 144 - lh / 2 + 5);
      tr.setAttribute("x", 380 - rw / 2); tr.setAttribute("y", 144 - rh / 2 + 5);
      const angle = (max / 2 - v) * (16 / max) * 1.5;        // heavier side tips down
      beam.style.transform = `rotate(${angle}deg)`;
      msgEl.textContent = msgs[v];
    }
    input.addEventListener("input", render);
    render();
  });

  /* ---------- Lifecycle: effort chart ---------- */
  if ($("effort-chart")) {
    lazyChart($("effort-chart"), p => ({
      type: "bar",
      data: {
        labels: ["Discovery & definitions", "Source access & ingest", "Cleaning", "Business logic (model)", "Testing, monitoring & docs", "The dashboard itself"],
        datasets: [{ data: [20, 15, 25, 15, 15, 10], backgroundColor: [p.sun, p.pipe, p.leaf, p.plum, p.brick, p.faint], borderRadius: 8, barThickness: 26 }]
      },
      options: {
        indexAxis: "y",
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ~${c.parsed.x}% of effort` } } },
        scales: { x: { beginAtZero: true, max: 30, ticks: { callback: v => v + "%" }, grid: { color: p.line } }, y: { grid: { display: false } } },
        animation: { duration: 1200 }
      }
    }));
  }

  /* ---------- Quality: ripple / lineage demo ---------- */
  const rsvg = $("ripple-svg");
  if (rsvg) {
    const W = 112, H = 40;
    const nodes = {
      crm:   { x: 6,   y: 120, t: "CRM", kind: "source" },
      logs:  { x: 6,   y: 300, t: "Product logs", kind: "source" },
      cust:  { x: 138, y: 120, t: "Customers table" },
      usage: { x: 138, y: 300, t: "Usage table" },
      sales: { x: 270, y: 60,  t: "Sales model" },
      mkt:   { x: 270, y: 180, t: "Marketing model" },
      rev:   { x: 402, y: 10,  t: "Revenue dash", kind: "report" },
      reg:   { x: 402, y: 80,  t: "Regional targets", kind: "report" },
      roi:   { x: 402, y: 160, t: "Campaign ROI", kind: "report" },
      exec:  { x: 402, y: 240, t: "Exec summary", kind: "report" },
      use:   { x: 402, y: 320, t: "Usage report", kind: "report" }
    };
    const edges = [["crm","cust"],["logs","usage"],["cust","sales"],["cust","mkt"],["sales","rev"],["sales","reg"],["mkt","roi"],["sales","exec"],["usage","exec"],["usage","use"]];
    const waves = [["crm"], ["cust"], ["sales","mkt"], ["rev","reg","roi","exec"]];
    const edgeEls = {}, nodeEls = {};
    const eg = el("g", {}, rsvg), ng = el("g", {}, rsvg);
    edges.forEach(([a, b]) => {
      const A = nodes[a], B = nodes[b];
      const x1 = A.x + W, y1 = A.y + H / 2, x2 = B.x, y2 = B.y + H / 2, mx = (x1 + x2) / 2;
      edgeEls[a + ">" + b] = el("path", { class: "edge", d: `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`, fill: "none", stroke: "var(--line-strong)", "stroke-width": 2.5 }, eg);
    });
    Object.entries(nodes).forEach(([k, n]) => {
      const g = el("g", { class: "node", transform: `translate(${n.x},${n.y})` }, ng);
      const fill = n.kind === "source" ? "var(--pipe-soft)" : n.kind === "report" ? "var(--sun-soft)" : "var(--surface)";
      el("rect", { width: W, height: H, rx: 9, fill, stroke: "var(--line-strong)", "stroke-width": 2 }, g);
      el("text", { x: W / 2, y: H / 2 + 4.5, "text-anchor": "middle", "font-size": 12, "font-weight": 650, fill: "var(--ink)" }, g, n.t);
      nodeEls[k] = g;
    });
    const status = $("ripple-status");
    let timers = [];
    function reset() {
      timers.forEach(clearTimeout); timers = [];
      Object.values(nodeEls).forEach(g => g.classList.remove("broken"));
      Object.values(edgeEls).forEach(e => e.classList.remove("broken"));
      status.textContent = "";
    }
    $("ripple-reset").addEventListener("click", reset);
    $("ripple-go").addEventListener("click", () => {
      reset();
      const step = reduceMotion ? 0 : 650;
      waves.forEach((wave, wi) => {
        timers.push(setTimeout(() => {
          wave.forEach(k => {
            nodeEls[k].classList.add("broken");
            edges.filter(([a, b]) => b === k && nodeEls[a].classList.contains("broken")).forEach(([a, b]) => edgeEls[a + ">" + b].classList.add("broken"));
          });
          status.textContent = wi === 0 ? "The CRM team renames region → sales_region…"
            : wi === waves.length - 1 ? "Result: 4 reports broken from a one-word change. The usage report is fine because it doesn't depend on the CRM. Lineage lets us see this in seconds instead of hearing it from confused colleagues."
            : `…which breaks ${wave.map(k => nodes[k].t).join(" and ")}…`;
        }, wi * step));
      });
    });
  }

  /* ---------- Quality: cost to fix ---------- */
  if ($("fix-chart")) {
    lazyChart($("fix-chart"), p => ({
      type: "bar",
      data: {
        labels: ["While agreeing requirements", "During the build", "After a decision was made on it"],
        datasets: [{ data: [1, 10, 100], backgroundColor: [p.leaf, p.sun, p.brick], borderRadius: 10, barPercentage: .6 }]
      },
      options: {
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ~${c.parsed.y}× effort` } } },
        scales: { y: { beginAtZero: true, title: { display: true, text: "Relative cost" }, grid: { color: p.line } }, x: { grid: { display: false }, ticks: { autoSkip: false, maxRotation: 0, callback: function (v) { const l = this.getLabelForValue(v); return l.length > 18 ? l.replace(/(.{1,18})(\s|$)/g, "$1\n").trim().split("\n") : l; } } } },
        animation: { duration: 1300 }
      }
    }));
  }

  /* ---------- Operations: cost meter ---------- */
  if ($("needle")) {
    const opts = {
      fresh: { labels: ["Weekly", "Daily", "Hourly", "15 min", "Real-time"], f: [0.6, 1, 3, 7, 20] },
      users: { labels: ["5", "50", "500", "2,000", "5,000"], f: [0.8, 1, 2, 4, 7] },
      hist:  { labels: ["3 months", "1 year", "3 years", "5 years", "10 years"], f: [0.7, 1, 1.6, 2.2, 3.5] }
    };
    const min = 0.6 * 0.8 * 0.7, max = 20 * 7 * 3.5;
    function upd() {
      let v = 1;
      Object.entries(opts).forEach(([k, o]) => {
        const i = Number($("m-" + k).value);
        $("m-" + k + "-v").textContent = o.labels[i];
        v *= o.f[i];
      });
      const angle = -90 + 180 * (Math.log(v) - Math.log(min)) / (Math.log(max) - Math.log(min));
      $("needle").style.transform = `rotate(${angle}deg)`;
      $("meter-out").textContent = "×" + (v < 10 ? v.toFixed(1).replace(/\.0$/, "") : Math.round(v).toLocaleString());
      $("meter-note").textContent = v < 1.5 ? "compared with a small daily report: modest"
        : v < 10 ? "compared with a small daily report: worth a conversation"
        : v < 60 ? "compared with a small daily report: needs a clear business case"
        : "compared with a small daily report: make sure minutes really matter";
    }
    ["fresh", "users", "hist"].forEach(k => $("m-" + k).addEventListener("input", upd));
    upd();
  }

  /* ---------- Operations: tech debt chart ---------- */
  if ($("debt-chart")) {
    lazyChart($("debt-chart"), p => ({
      type: "line",
      data: {
        labels: ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8"],
        datasets: [
          { label: "Quick patches", data: [2, 5, 9, 14, 20, 27, 35, 44], borderColor: p.brick, backgroundColor: p.brick + "1f", fill: true, tension: .35, borderWidth: 3, pointRadius: 4, pointBackgroundColor: p.brick },
          { label: "Built properly", data: [8, 10, 12, 14, 16, 18, 20, 22], borderColor: p.leaf, backgroundColor: "transparent", tension: .2, borderWidth: 3, pointRadius: 4, pointBackgroundColor: p.leaf }
        ]
      },
      options: {
        interaction: { mode: "index", intersect: false },
        scales: { y: { beginAtZero: true, title: { display: true, text: "Cumulative effort (relative)" }, grid: { color: p.line } }, x: { grid: { display: false } } },
        animation: { duration: 1400 }
      }
    }));
  }
})();
