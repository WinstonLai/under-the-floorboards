/* Under the Floorboards — shared behaviour
   - Injects header + footer (one source of truth for navigation)
   - Theme toggle (light/dark/system), presenter mode, scroll reveal
   - Chart.js theming helpers exposed on window.UTF
*/
(function () {
  "use strict";

  const body = document.body;
  const root = body.dataset.root || "";          // "" on home, "../" on sub-pages
  const page = body.dataset.page || "";

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* noop */ } }
  };

  /* ---------------- Theme (applied ASAP to avoid flash) ---------------- */
  const savedTheme = store.get("utf-theme");
  if (savedTheme === "light" || savedTheme === "dark") document.documentElement.dataset.theme = savedTheme;

  function isDark() {
    const t = document.documentElement.dataset.theme;
    if (t) return t === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  /* ---------------- Icons ---------------- */
  const icons = {
    logo: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 15 16 5l12 10" fill="none" stroke="var(--brick)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="7" y="14" width="18" height="6" rx="1" fill="var(--wood)"/><path d="M7 17h18" stroke="var(--wood-dark)" stroke-width="1"/><path d="M10 20v5h12v-3" fill="none" stroke="var(--pipe)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="22" cy="28.5" r="1.6" fill="var(--water)"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`,
    present: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/></svg>`,
    menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`
  };

  /* ---------------- Header ---------------- */
  const nav = [
    { label: "The story", href: "index.html", id: "home" },
    { label: "Deep dives", children: [
      { label: "The pipeline journey", sub: "Where the work actually goes", href: "pages/lifecycle.html", id: "lifecycle" },
      { label: "Trade-offs", sub: "You can't max every dial", href: "pages/tradeoffs.html", id: "tradeoffs" },
      { label: "Quality & definitions", sub: "Why we ask so many questions", href: "pages/quality.html", id: "quality" },
      { label: "Running it", sub: "Ops, cost, security, tech debt", href: "pages/operations.html", id: "operations" }
    ]},
    { label: "Tools", children: [
      { label: "Trade-off playground", sub: "Move the dials, see the cost", href: "tools/playground.html", id: "playground" },
      { label: "Request estimator", sub: "How big is my ask, really?", href: "tools/estimator.html", id: "estimator" },
      { label: "Requirements checklist", sub: "The brief we agree on", href: "tools/checklist.html", id: "checklist" },
      { label: "Glossary", sub: "Jargon, translated", href: "tools/glossary.html", id: "glossary" }
    ]}
  ];

  function navHTML() {
    return nav.map((item, i) => {
      if (!item.children) {
        return `<li><a href="${root}${item.href}"${item.id === page ? ' aria-current="page"' : ""}>${item.label}</a></li>`;
      }
      const kids = item.children.map(c =>
        `<li><a href="${root}${c.href}"${c.id === page ? ' aria-current="page"' : ""}>${c.label}<span>${c.sub}</span></a></li>`
      ).join("");
      return `<li><button class="dd" type="button" aria-expanded="false" aria-controls="dd-${i}">${item.label} ▾</button><ul class="dropdown" id="dd-${i}">${kids}</ul></li>`;
    }).join("");
  }

  const SLIDES = ".scene, .slide";   // presenter mode is offered on any page that has these
  const hasSlides = !!document.querySelector(SLIDES);

  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="container bar">
      <a class="brand" href="${root}index.html">${icons.logo}<span>Under the Floorboards</span></a>
      <nav class="nav" aria-label="Main">
        <ul class="nav-links" id="nav-links">${navHTML()}</ul>
        ${hasSlides ? `<button class="icon-btn" id="present-btn" type="button" aria-pressed="false" title="Presenter mode (P)" aria-label="Presenter mode">${icons.present}</button>` : ""}
        <button class="icon-btn" id="theme-btn" type="button" title="Toggle dark mode" aria-label="Toggle dark mode"></button>
        <button class="icon-btn menu-toggle" id="menu-btn" type="button" aria-expanded="false" aria-controls="nav-links" aria-label="Menu">${icons.menu}</button>
      </nav>
    </div>`;
  const skip = document.createElement("a");
  skip.className = "skip-link"; skip.href = "#main"; skip.textContent = "Skip to content";
  body.prepend(header);
  body.prepend(skip);

  // Dropdown click support (touch / keyboard)
  header.querySelectorAll("button.dd").forEach(btn => {
    btn.addEventListener("click", () => {
      const li = btn.parentElement;
      const open = !li.classList.contains("open");
      header.querySelectorAll(".nav-links li.open").forEach(x => { x.classList.remove("open"); x.querySelector("button.dd").setAttribute("aria-expanded", "false"); });
      if (open) { li.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
    });
  });
  document.addEventListener("click", e => {
    if (!header.contains(e.target)) header.querySelectorAll(".nav-links li.open").forEach(x => x.classList.remove("open"));
  });
  const menuBtn = header.querySelector("#menu-btn");
  const links = header.querySelector("#nav-links");
  menuBtn.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });

  // Theme button
  const themeBtn = header.querySelector("#theme-btn");
  const themeListeners = [];
  function paintThemeBtn() { themeBtn.innerHTML = isDark() ? icons.sun : icons.moon; }
  paintThemeBtn();
  themeBtn.addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    store.set("utf-theme", next);
    paintThemeBtn();
    themeListeners.forEach(fn => fn());
  });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (!document.documentElement.dataset.theme) { paintThemeBtn(); themeListeners.forEach(fn => fn()); }
  });

  /* ---------------- Footer ---------------- */
  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="container">
      <div class="cols">
        <div>
          <a class="brand" href="${root}index.html">${icons.logo}<span>Under the Floorboards</span></a>
          <p class="small" style="margin-top:12px;max-width:34ch">A shared language for business teams and data engineers. You see the tap; this is the plumbing.</p>
        </div>
        ${nav.filter(n => n.children).map(n => `<div><h4>${n.label}</h4><ul>${n.children.map(c => `<li><a href="${root}${c.href}">${c.label}</a></li>`).join("")}</ul></div>`).join("")}
        <div><h4>About the numbers</h4><p class="small">All figures and charts on this site are <em>illustrative</em>: they show the shape of a trade-off, not a benchmark. Your team's actual numbers will vary.</p></div>
      </div>
    </div>`;
  body.appendChild(footer);

  /* ---------------- Scroll reveal ---------------- */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function onVisible(el, cb, opts) {
    if (!("IntersectionObserver" in window)) { cb(el); return; }
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => { if (en.isIntersecting) { cb(en.target); if (!(opts && opts.repeat)) obs.unobserve(en.target); } });
    }, { threshold: (opts && opts.threshold) || 0.2, rootMargin: (opts && opts.rootMargin) || "0px 0px -8% 0px" });
    io.observe(el);
  }
  document.querySelectorAll(".reveal").forEach(el => onVisible(el, t => t.classList.add("in"), { threshold: 0.12 }));
  document.querySelectorAll("[data-inview]").forEach(el => onVisible(el, t => t.classList.add("in"), { threshold: 0.3 }));

  /* ---------------- Presenter mode ---------------- */
  const presentBtn = header.querySelector("#present-btn");
  if (presentBtn) {
    const scenes = () => Array.from(document.querySelectorAll(SLIDES));
    const slideBox = scene => scene.querySelector(":scope > .container, :scope > .slide-box");   // the part that gets scaled
    const hud = document.createElement("div");
    hud.className = "present-hud";
    hud.innerHTML = `<span id="hud-pos">1 / 1</span><button type="button" data-dir="-1" aria-label="Previous scene">←</button><button type="button" data-dir="1" aria-label="Next scene">→</button><button type="button" class="exit">Exit</button>`;
    body.appendChild(hud);

    function current() {
      const list = scenes(); const mid = window.innerHeight * 0.4;
      let idx = 0;
      list.forEach((s, i) => { if (s.getBoundingClientRect().top <= mid) idx = i; });
      return idx;
    }
    function go(dir) {
      const list = scenes(); const i = Math.max(0, Math.min(list.length - 1, current() + dir));
      list[i].scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
    function updateHud() { shown = current(); hud.querySelector("#hud-pos").textContent = `${shown + 1} / ${scenes().length}`; }
    /* Fit each scene to the window like a slide: lay its container out at several widths, keep
       the width that allows the largest scale, and apply that scale. Wider layouts are shorter,
       so this adapts to any screen shape. Small screens, and scenes that would shrink until
       unreadable, get .scene-flow instead: natural size, scrolling if needed. */
    const FIT = { minViewport: 880, minWidth: 1040, maxWidth: 1800, step: 40, minScale: 0.6 };
    function fitScene(scene) {
      const box = slideBox(scene);
      scene.classList.remove("scene-flow");
      box.style.width = box.style.transform = "";
      if (!body.classList.contains("presenting")) return;
      const cs = getComputedStyle(scene);
      const availW = scene.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const availH = scene.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      let best = { scale: 0, width: 0 };
      if (window.innerWidth >= FIT.minViewport) {
        for (let width = FIT.minWidth; width <= FIT.maxWidth; width += FIT.step) {
          box.style.width = `${width}px`;
          const scale = Math.min(availW / width, availH / box.offsetHeight);
          if (scale > best.scale) best = { scale, width };
        }
      }
      if (best.scale < FIT.minScale) {
        box.style.width = "";
        scene.classList.add("scene-flow");
        return;
      }
      box.style.width = `${best.width}px`;
      box.style.transform = `scale(${best.scale})`;
    }
    function fitAll() { scenes().forEach(fitScene); }
    function jumpTo(i) { scenes()[i].scrollIntoView({ behavior: "instant", block: "start" }); }

    let shown = 0;   // scene on screen, so a resize can return to it
    window.addEventListener("resize", () => {
      if (!body.classList.contains("presenting")) return;
      const i = shown;
      fitAll(); jumpTo(i); updateHud();
    });
    // Refit when content changes size (web fonts arriving, scenes filled in by home.js)
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(entries => {
        if (body.classList.contains("presenting")) entries.forEach(en => fitScene(en.target.parentElement));
      });
      scenes().forEach(s => ro.observe(slideBox(s)));
    }

    function setPresent(on) {
      const i = current();   // stay on the same scene when the layout changes
      body.classList.toggle("presenting", on);
      document.documentElement.classList.toggle("presenting", on);
      presentBtn.setAttribute("aria-pressed", String(on));
      const url = new URL(window.location.href);
      if (on) url.searchParams.set("present", "1"); else url.searchParams.delete("present");
      history.replaceState(null, "", url);
      // reveal everything so nothing is hidden mid-talk
      if (on) document.querySelectorAll(".reveal, [data-inview]").forEach(el => el.classList.add("in"));
      fitAll(); jumpTo(i);
      updateHud();
    }
    presentBtn.addEventListener("click", () => setPresent(!body.classList.contains("presenting")));
    hud.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.classList.contains("exit")) setPresent(false); else go(Number(b.dataset.dir));
    });
    document.addEventListener("keydown", e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;   // leave browser shortcuts such as print alone
      if (e.target.closest("input, textarea, select")) return;
      if (e.key === " " && e.target.closest("button")) return;   // Space presses the focused button
      if (e.key === "p" || e.key === "P") { setPresent(!body.classList.contains("presenting")); return; }
      if (!body.classList.contains("presenting")) return;
      if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); go(1); }
      if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); go(-1); }
      if (e.key === "Escape") setPresent(false);
    });
    // After dragging a slider, give the arrow keys back to the slides
    document.addEventListener("pointerup", () => {
      const el = document.activeElement;
      if (body.classList.contains("presenting") && el && el.matches('input[type="range"]')) el.blur();
    });
    window.addEventListener("scroll", () => { if (body.classList.contains("presenting")) updateHud(); }, { passive: true });
    if (new URLSearchParams(location.search).get("present") === "1") setPresent(true);
  }

  /* ---------------- Toast ---------------- */
  let toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(toastEl._t); toastEl._t = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  /* ---------------- Clipboard ---------------- */
  function copyText(text, okMsg) {
    function fallback() {
      const ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      ta.remove();
      toast(ok ? okMsg : "Couldn't copy automatically. Please select and copy manually.");
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(() => toast(okMsg), fallback);
    else fallback();
  }

  /* ---------------- Chart helpers ---------------- */
  function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function palette() {
    return {
      ink: cssVar("--ink"), soft: cssVar("--ink-soft"), faint: cssVar("--ink-faint"), line: cssVar("--line"),
      surface: cssVar("--surface"),
      brick: cssVar("--brick"), pipe: cssVar("--pipe"), leaf: cssVar("--leaf"), sun: cssVar("--sun"), plum: cssVar("--plum"),
      water: cssVar("--water"), wood: cssVar("--wood"),
      brickSoft: cssVar("--brick-soft"), pipeSoft: cssVar("--pipe-soft"), leafSoft: cssVar("--leaf-soft"), sunSoft: cssVar("--sun-soft")
    };
  }
  function applyChartDefaults() {
    if (!window.Chart) return;
    const p = palette();
    Chart.defaults.font.family = getComputedStyle(body).fontFamily;
    Chart.defaults.font.size = 13;
    Chart.defaults.color = p.soft;
    Chart.defaults.borderColor = p.line;
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    Chart.defaults.plugins.legend.labels.boxWidth = 8;
    Chart.defaults.plugins.legend.labels.boxHeight = 8;
    Chart.defaults.plugins.legend.labels.padding = 16;
    Chart.defaults.plugins.tooltip.backgroundColor = p.ink;
    Chart.defaults.plugins.tooltip.titleColor = p.surface;
    Chart.defaults.plugins.tooltip.bodyColor = p.surface;
    Chart.defaults.plugins.tooltip.padding = 10;
    Chart.defaults.plugins.tooltip.cornerRadius = 8;
    Chart.defaults.maintainAspectRatio = false;
    Chart.defaults.devicePixelRatio = Math.max(2, window.devicePixelRatio || 1);   // stay sharp when presenter mode scales up
    if (reduceMotion) Chart.defaults.animation = false;
  }
  /** Build a chart and rebuild it when the theme changes. factory(palette) returns a Chart config. */
  function themedChart(canvas, factory) {
    if (!window.Chart || !canvas) return null;
    const holder = { chart: null };
    function build() {
      applyChartDefaults();
      if (holder.chart) holder.chart.destroy();
      const chart = holder.chart = new Chart(canvas, factory(palette()));
      /* When not told a size, Chart.js measures the box as drawn on screen, which is wrong while
         presenter mode scales it. Use the unscaled layout size instead. */
      const box = canvas.parentElement, resize = chart.resize.bind(chart);
      chart.resize = (w, h) => resize(w ?? box.clientWidth, h ?? box.clientHeight);
      chart.resize();
    }
    build();
    themeListeners.push(build);
    return holder;
  }
  /** Build a chart only when it scrolls into view so its animation is seen. */
  function lazyChart(canvas, factory) {
    const holder = { chart: null };
    onVisible(canvas, () => { const h = themedChart(canvas, factory); if (h) Object.defineProperty(holder, "chart", { get: () => h.chart }); }, { threshold: 0.3 });
    return holder;
  }

  window.UTF = { store, toast, copyText, onVisible, palette, themedChart, lazyChart, onTheme: fn => themeListeners.push(fn), reduceMotion, isDark };
})();
