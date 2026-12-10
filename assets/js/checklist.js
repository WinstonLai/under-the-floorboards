/* Requirements checklist / data request brief */
(function () {
  "use strict";
  const { store, toast, copyText } = window.UTF;
  const KEY = "utf-checklist";

  // type: text | area | select | date. `why` explains the question in plain terms.
  const sections = [
    { title: "1. The why", fields: [
      { id: "title", label: "Request name", type: "text", ph: "e.g. Weekly churn dashboard by region" },
      { id: "goal", label: "What business problem are we solving?", type: "area", ph: "e.g. We're losing customers in the North region and don't know why.", why: "Lets us suggest a simpler solution if one exists." },
      { id: "decision", label: "What decision or action will this data drive?", type: "area", ph: "e.g. Decide which accounts get a retention call each Monday.", why: "Sets how accurate and fresh it really needs to be." },
      { id: "owner", label: "Business owner (who decides when there's a question)", type: "text", ph: "Name, role", why: "Someone must settle definitions and priorities." },
      { id: "users", label: "Who will use it, and how often?", type: "text", ph: "e.g. 12 account managers, every Monday morning", why: "Affects access, performance and format." }
    ]},
    { title: "2. The what", fields: [
      { id: "metrics", label: "Key metrics and their exact definitions", type: "area", ph: "e.g. Churned customer = no paid invoice for 60+ days, excluding test accounts. Time zone: UTC.", why: "Different definitions give different numbers." },
      { id: "dims", label: "How do you need to slice it?", type: "text", ph: "e.g. by region, product, month", why: "Each breakdown may need extra data or matching." },
      { id: "sources", label: "Where do you think the data lives?", type: "area", ph: "e.g. CRM for accounts, billing system for invoices, a spreadsheet of regions", why: "Each source is a connection to build and maintain." },
      { id: "truth", label: "If sources disagree, which one wins?", type: "text", ph: "e.g. Billing is the source of truth for revenue", why: "Avoids endless reconciliation debates." },
      { id: "format", label: "How should it be delivered?", type: "select", options: ["", "Dashboard", "Spreadsheet / export", "Scheduled email / report", "Feed into another system", "One-off analysis", "Not sure yet"], why: "Different outputs need different engineering." }
    ]},
    { title: "3. How good, how fast", fields: [
      { id: "fresh", label: "How fresh must the data be?", type: "select", options: ["", "Monthly", "Weekly", "Daily (overnight)", "Hourly", "Within minutes / real-time"], why: "Real-time can cost 10× more than daily." },
      { id: "freshwhy", label: "Why that freshness? What happens if it's a day old?", type: "area", ph: "e.g. A day old is fine; calls are planned weekly.", why: "Helps us find the cheapest option that works." },
      { id: "history", label: "How much history is needed on day one?", type: "select", options: ["", "None, start from today", "3 months", "1 year", "2–5 years", "Everything available"], why: "Backfilling history can take as long as the build." },
      { id: "accuracy", label: "How accurate must it be?", type: "select", options: ["", "Directional: trends are enough", "Close: within a few %", "Exact: must reconcile to source", "Audit-grade: regulators / finance"], why: "Decides how much testing and reconciliation we build." },
      { id: "wrong", label: "What happens if it's wrong or late?", type: "area", ph: "e.g. Wrong accounts get called; minor cost. / Board decision made on bad numbers.", why: "Sets monitoring, alerts and support level." }
    ]},
    { title: "4. Access & safety", fields: [
      { id: "pii", label: "Does it include personal or sensitive data?", type: "select", options: ["", "No", "Yes: names / emails / IDs", "Yes: highly sensitive (health, salary, financial)", "Not sure"], why: "Triggers privacy review and access controls." },
      { id: "access", label: "Who should (and shouldn't) see it?", type: "area", ph: "e.g. Managers see only their own region; Finance sees all.", why: "Row-level access rules take design work." },
      { id: "retention", label: "How long should the data be kept?", type: "text", ph: "e.g. 2 years, then delete", why: "Some data has legal limits." }
    ]},
    { title: "5. Scope & timing", fields: [
      { id: "deadline", label: "Target date", type: "date", why: "So we can plan and flag conflicts early." },
      { id: "deadlinewhy", label: "What's driving that date?", type: "text", ph: "e.g. Quarterly business review on the 15th", why: "Fixed vs flexible deadlines change our options." },
      { id: "mvp", label: "What's the smallest useful first version?", type: "area", ph: "e.g. North region only, no history, weekly refresh", why: "Phasing gets value to you sooner." },
      { id: "later", label: "What can wait for a later phase?", type: "area", ph: "e.g. Other regions, 2 years of history, drill-down by product", why: "Keeps phase 1 focused and on time." },
      { id: "out", label: "Explicitly out of scope", type: "area", ph: "e.g. Forecasting, mobile view", why: "Prevents scope creep for both sides." }
    ]},
    { title: "6. Done & after", fields: [
      { id: "success", label: "How will we know it's done and correct?", type: "area", ph: "e.g. Matches Finance's churn report for Q3 within 1%; owner signs off.", why: "An agreed finish line." },
      { id: "support", label: "Who will people contact when numbers look odd?", type: "text", ph: "e.g. #data-help channel, business owner first", why: "Fast triage, fewer escalations." },
      { id: "review", label: "When should we review whether it's still needed?", type: "select", options: ["", "In 3 months", "In 6 months", "In 12 months", "When the project ends"], why: "Unused pipelines still cost money." },
      { id: "notes", label: "Anything else we should know?", type: "area", ph: "Upcoming system changes, related projects, sensitivities…" }
    ]}
  ];

  const form = document.getElementById("cl-form");
  const allFields = sections.flatMap(s => s.fields);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  form.innerHTML = sections.map(s => `
    <fieldset><legend>${s.title}</legend>
      ${s.fields.map(f => {
        const why = f.why ? `<p class="hint"><span class="why-tag">Why we ask:</span> ${f.why}</p>` : "";
        let input;
        if (f.type === "area") input = `<textarea id="f-${f.id}" name="${f.id}" placeholder="${esc(f.ph || "")}"></textarea>`;
        else if (f.type === "select") input = `<select id="f-${f.id}" name="${f.id}">${f.options.map(o => `<option value="${esc(o)}">${o || "Choose…"}</option>`).join("")}</select>`;
        else input = `<input type="${f.type === "date" ? "date" : "text"}" id="f-${f.id}" name="${f.id}" placeholder="${esc(f.ph || "")}">`;
        return `<div class="field"><label for="f-${f.id}">${f.label}</label>${why}${input}</div>`;
      }).join("")}
    </fieldset>`).join("");

  // Restore draft
  let data = {};
  try { data = JSON.parse(store.get(KEY) || "{}") || {}; } catch (e) { data = {}; }
  if (!data.title) {
    try { const est = JSON.parse(store.get("utf-estimator") || "{}"); if (est && est.title) data.title = est.title; } catch (e) { /* ignore */ }
  }
  allFields.forEach(f => { const el = form.elements[f.id]; if (el && typeof data[f.id] === "string") el.value = data[f.id]; });

  document.getElementById("cl-total").textContent = allFields.length;
  function progress() {
    const n = allFields.filter(f => (form.elements[f.id].value || "").trim()).length;
    document.getElementById("cl-count").textContent = n;
    document.getElementById("cl-bar").style.width = `${Math.round(n / allFields.length * 100)}%`;
  }
  form.addEventListener("input", () => {
    allFields.forEach(f => { data[f.id] = form.elements[f.id].value; });
    store.set(KEY, JSON.stringify(data));
    progress();
  });
  progress();

  // Auto-grow textareas so print shows all content
  function grow(t) { t.style.height = "auto"; t.style.height = (t.scrollHeight + 2) + "px"; }
  form.querySelectorAll("textarea").forEach(t => { grow(t); t.addEventListener("input", () => grow(t)); });

  document.getElementById("cl-copy").addEventListener("click", () => {
    const md = [`# Data request brief${data.title ? `: ${data.title}` : ""}`, ""];
    sections.forEach(s => {
      md.push(`## ${s.title.replace(/^\d+\.\s*/, "")}`);
      s.fields.forEach(f => { if (f.id === "title") return; const v = (form.elements[f.id].value || "").trim(); md.push(`- **${f.label}**: ${v || "_to discuss_"}`); });
      md.push("");
    });
    md.push("---", "Agreed by: ____________ (business) · ____________ (data team) · Date: ________");
    copyText(md.join("\n"), "Brief copied as Markdown");
  });
  document.getElementById("cl-print").addEventListener("click", () => {
    form.querySelectorAll("textarea").forEach(grow);
    window.print();
  });
  document.getElementById("cl-clear").addEventListener("click", () => {
    const btn = document.getElementById("cl-clear");
    if (btn.dataset.confirm !== "1") {
      btn.dataset.confirm = "1"; btn.textContent = "Click again to clear";
      setTimeout(() => { btn.dataset.confirm = ""; btn.textContent = "Clear"; }, 3000);
      return;
    }
    form.reset(); data = {}; store.del(KEY); progress();
    form.querySelectorAll("textarea").forEach(grow);
    btn.dataset.confirm = ""; btn.textContent = "Clear";
    toast("Brief cleared");
  });
})();
