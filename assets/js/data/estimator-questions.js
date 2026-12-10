/* Request-to-reality estimator: questions and weights.
   Edit freely: `pts` adds to the complexity score; `work` adds hidden effort to each category;
   `clarify` (optional) adds an item to the "things to clarify first" list. */
window.ESTIMATOR = {
  categories: {
    discovery: "Discovery & definitions",
    access:    "Access, security & privacy",
    ingest:    "Connecting sources",
    clean:     "Cleaning & matching",
    model:     "Business logic",
    serve:     "Delivery & performance",
    ops:       "Testing & monitoring"
  },
  bands: [
    { max: 22, band: "S",  name: "Small",       range: "a few days",     text: "A contained request. Likely quick, assuming access is in place and definitions are clear." },
    { max: 42, band: "M",  name: "Medium",      range: "2–4 weeks",      text: "Real engineering work. Expect a few clarifying conversations and some testing." },
    { max: 62, band: "L",  name: "Large",       range: "1–3 months",     text: "A project, not a ticket. Worth a kickoff, a written brief and phased delivery." },
    { max: 999, band: "XL", name: "Extra large", range: "3+ months",     text: "A programme of work. Strongly consider splitting it into phases with a first useful slice early." }
  ],
  questions: [
    { id: "sources", q: "How many different systems does the data come from?", why: "Every source is a separate connection to build, secure, monitor and keep in sync.",
      options: [
        { label: "One system we already use for reporting", pts: 0, work: { ingest: 0 } },
        { label: "One new system", sub: "Not yet connected", pts: 5, work: { ingest: 4, access: 2 }, clarify: "Who owns the new system, and how do we get access to it?" },
        { label: "2–4 systems", pts: 9, work: { ingest: 6, clean: 4, access: 2 }, clarify: "When two systems disagree, which one is the source of truth?" },
        { label: "5 or more", pts: 14, work: { ingest: 9, clean: 7, access: 3 }, clarify: "Can we start with the 1–2 most important sources in phase 1?" }
      ] },
    { id: "fresh", q: "How quickly must new data show up?", why: "Fresher data needs more complex, always-on infrastructure. Cost rises steeply.",
      options: [
        { label: "Weekly or monthly is fine", pts: 0, work: {} },
        { label: "Daily (overnight)", pts: 2, work: { ops: 1 } },
        { label: "Every hour or so", pts: 6, work: { ingest: 3, ops: 3 } },
        { label: "Within minutes / real-time", pts: 14, work: { ingest: 7, ops: 6, serve: 3 }, clarify: "What action is taken within minutes of the data arriving? Would hourly work?" }
      ] },
    { id: "hist", q: "How much history do you need from day one?", why: "Older data is often in different formats or systems. Loading it (a 'backfill') can be a project in itself.",
      options: [
        { label: "None, starting from today", pts: 0, work: {} },
        { label: "Up to a year", pts: 3, work: { clean: 2, ingest: 1 } },
        { label: "2–5 years", pts: 7, work: { clean: 4, ingest: 3 }, clarify: "Is older history needed for launch, or can it follow in a later phase?" },
        { label: "Everything, as far back as possible", pts: 10, work: { clean: 6, ingest: 4, discovery: 2 }, clarify: "Has the business logic changed over that period (pricing, regions, products)?" }
      ] },
    { id: "defs", q: "Are the metrics already clearly defined and agreed?", why: "Unclear definitions are the #1 cause of rework and 'the numbers don't match'.",
      options: [
        { label: "Yes, documented and agreed", pts: 0, work: {} },
        { label: "Mostly, with a few open points", pts: 4, work: { discovery: 3, model: 2 } },
        { label: "No, each team counts differently", pts: 10, work: { discovery: 7, model: 4 }, clarify: "Who is the single owner who can decide the definition when teams disagree?" },
        { label: "Not sure", pts: 7, work: { discovery: 5, model: 2 }, clarify: "Can we schedule a 30-minute session to write the metric definitions down?" }
      ] },
    { id: "pii", q: "Does it involve personal or sensitive data?", why: "Names, emails, health or salary data needs privacy review, access controls and masking.",
      options: [
        { label: "No, aggregated or non-personal only", pts: 0, work: {} },
        { label: "Some customer or employee identifiers", pts: 5, work: { access: 5 }, clarify: "Do you need individual-level data, or would counts or anonymised IDs be enough?" },
        { label: "Highly sensitive (health, finance, salary, IDs)", pts: 11, work: { access: 9, ops: 2 }, clarify: "Has privacy/legal been consulted? What retention and deletion rules apply?" },
        { label: "Not sure", pts: 6, work: { access: 5, discovery: 1 }, clarify: "Can we check the fields involved with the data protection team?" }
      ] },
    { id: "quality", q: "What happens if a number is wrong?", why: "The cost of an error decides how much testing, reconciliation and monitoring we build.",
      options: [
        { label: "Not much, it's for exploration", pts: 0, work: {} },
        { label: "Internal decisions could be off", pts: 3, work: { ops: 3 } },
        { label: "Goes to leadership or the board", pts: 7, work: { ops: 5, model: 2 } },
        { label: "Customers, regulators or money depend on it", pts: 12, work: { ops: 8, model: 3, access: 2 }, clarify: "What sign-off or reconciliation process is required before numbers are released?" }
      ] },
    { id: "users", q: "Who will use it, and how?", why: "More users and more flexibility mean more performance tuning, access rules and support.",
      options: [
        { label: "Just me / my team, a fixed report", pts: 0, work: {} },
        { label: "Several teams, with filters", pts: 4, work: { serve: 3, access: 1 } },
        { label: "Company-wide self-serve", pts: 8, work: { serve: 5, model: 3, access: 2 }, clarify: "Should different users see different rows (e.g. only their region)?" },
        { label: "Fed into another app or an AI model", pts: 9, work: { serve: 6, ops: 3 }, clarify: "What does the receiving system expect: format, frequency, uptime?" }
      ] },
    { id: "existing", q: "Does something similar already exist?", why: "Extending existing pipelines is usually faster than starting fresh, but changes must not break current users.",
      options: [
        { label: "Yes, this is a small tweak to an existing report", pts: 1, work: { ops: 1 }, clarify: "Which other reports use the same data? We'll check impact before changing it." },
        { label: "Partly, some data is already available", pts: 4, work: { discovery: 2 } },
        { label: "No, this is brand new", pts: 8, work: { discovery: 4, model: 2 } }
      ] },
    { id: "volume", q: "Roughly how much data?", why: "Very large volumes need different techniques to stay fast and affordable.",
      options: [
        { label: "Small (fits in a spreadsheet)", pts: 0, work: {} },
        { label: "Medium (millions of rows)", pts: 2, work: { serve: 1 } },
        { label: "Large (billions of rows, or clickstream/IoT)", pts: 7, work: { serve: 4, ingest: 3 }, clarify: "Is full detail needed, or would daily summaries answer the question?" },
        { label: "No idea", pts: 3, work: { discovery: 2 } }
      ] },
    { id: "change", q: "How stable are the source systems and requirements?", why: "Pipelines built on shifting ground have to be rebuilt as things change.",
      options: [
        { label: "Stable, nothing planned", pts: 0, work: {} },
        { label: "Occasional changes", pts: 3, work: { ops: 2 } },
        { label: "A system migration or reorg is coming", pts: 9, work: { discovery: 3, ingest: 4 }, clarify: "Should we wait for the migration, or build now and accept rework later?" },
        { label: "Requirements still evolving", pts: 6, work: { discovery: 4, model: 2 }, clarify: "Can we agree a first version and a change process for the rest?" }
      ] }
  ]
};
