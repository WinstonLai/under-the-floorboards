/* Glossary search + A–Z filter */
(function () {
  "use strict";
  const terms = window.GLOSSARY.slice().sort((a, b) => a.term.localeCompare(b.term));
  const host = document.getElementById("g-terms");
  const search = document.getElementById("g-search");
  const az = document.getElementById("g-az");
  const count = document.getElementById("g-count");
  let letter = "";

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  function hl(text, q) {
    const safe = esc(text);
    if (!q) return safe;
    const re = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig");
    return safe.replace(re, "<mark>$1</mark>");
  }

  const letters = new Set(terms.map(t => t.term[0].toUpperCase()));
  az.innerHTML = `<button type="button" aria-pressed="true" data-l="" style="width:auto;padding:0 10px">All</button>` +
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(l => `<button type="button" data-l="${l}" aria-pressed="false"${letters.has(l) ? "" : " disabled"}>${l}</button>`).join("");
  az.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || b.disabled) return;
    letter = b.dataset.l;
    az.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    render();
  });
  search.addEventListener("input", render);

  function render() {
    const q = search.value.trim();
    const ql = q.toLowerCase();
    const list = terms.filter(t => {
      if (letter && t.term[0].toUpperCase() !== letter) return false;
      if (!ql) return true;
      return [t.term, t.aka, t.def, t.ana, t.care].filter(Boolean).some(s => s.toLowerCase().includes(ql));
    });
    count.textContent = `${list.length} term${list.length === 1 ? "" : "s"}`;
    host.innerHTML = list.length ? list.map(t => `
      <article class="card term" id="${slug(t.term)}">
        <h3>${hl(t.term, q)}</h3>
        ${t.aka ? `<div class="aka">${hl(t.aka, q)}</div>` : `<div class="aka">&nbsp;</div>`}
        <p class="def">${hl(t.def, q)}</p>
        <div class="ana">${hl(t.ana, q)}</div>
        <p class="care">${hl(t.care, q)}</p>
      </article>`).join("") : `<div class="empty">No terms match "${esc(q)}". Try a simpler word, or ask your data team to add it!</div>`;
  }
  render();
  if (location.hash) { const t = document.querySelector(location.hash); if (t) t.scrollIntoView(); }
})();
