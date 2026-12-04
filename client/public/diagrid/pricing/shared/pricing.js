/* Diagrid · Pricing · shared logic for every option.
   An option's hero.js must set window.PricingHero = { init(api), render(), sticky() } before this file runs.
   Prices are the live diagrid.io/pricing values (Dec 2026). */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fmt = (n) => "$" + n.toLocaleString("en-US");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const desk = matchMedia("(min-width: 1080px)");

  const ICON = {
    check: '<svg class="i-check" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2 5 8.5l4.5-5"/></svg>',
    arrow: '<svg class="i-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"/></svg>',
    chev: '<svg class="i-chev" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5"/></svg>',
    down: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5"/></svg>',
    plus: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v11M2.5 8h11"/></svg>',
  };

  const DED = { 200: [1199, 1499], 500: [1999, 2499], 1000: [2799, 3499], 2000: [4399, 5499] };
  const BYOC = { 8: [1599, 1999], 16: [2399, null], 24: [3599, null], 40: [5199, null] };
  const BYOC_EQ = { 8: "200", 16: "500", 24: "1,000", 40: "2,000" };
  const ORDER = ["free", "plus", "ded", "byoc", "ent"];
  const BASE = {
    free: { name: "Cloud Free", cta: "Start free" },
    plus: { name: "Cloud Plus", badge: "POPULAR", cta: "Get Cloud Plus" },
    ded: { name: "Cloud Dedicated", cta: "Start 14-day trial" },
    byoc: { name: "BYOC", cta: "Start 14-day trial" },
    ent: { name: "Enterprise Server", cta: "Talk to sales" },
  };
  const state = { billing: "yearly" };
  const isDesk = () => desk.matches;
  const hero = window.PricingHero;
  // Inside a presentation slide the page runs as a still preview (iframe name "comp…").
  const embed = window.name.startsWith("comp");
  if (embed) document.documentElement.classList.add("is-embed");

  // ── helpers ─────────────────────────────────────────────────────────
  function swapText(el, text, cls = "price-swap") {
    if (!el || el.textContent === text) return;
    el.textContent = text;
    if (reduce.matches) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  }
  function transition(fn) {
    if (document.startViewTransition && !reduce.matches) document.startViewTransition(fn);
    else fn();
  }
  const announce = (() => { let t; return (msg) => { clearTimeout(t); t = setTimeout(() => { $("[data-live-region]").textContent = msg; }, 250); }; })();

  // ── segmented controls ──────────────────────────────────────────────
  function bindSeg(root, attr, onChange) {
    const btns = $$(`[${attr}]`, root);
    const sync = (val) => {
      btns.forEach((b, i) => {
        const on = b.getAttribute(attr) === val;
        b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1;
        if (on) root.style.setProperty("--i", i);
      });
    };
    btns.forEach((b, i) => {
      b.addEventListener("click", () => { onChange(b.getAttribute(attr)); });
      b.addEventListener("keydown", (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        const n = btns[(i + d + btns.length) % btns.length];
        n.focus(); onChange(n.getAttribute(attr));
      });
    });
    root.style.setProperty("--n", btns.length);
    return sync;
  }

  const syncBilling = bindSeg($("[data-billing-switch]"), "data-billing", (val) => {
    if (state.billing === val) return;
    state.billing = val; hero.render(); renderCompare(); updateSticky(); announce(`${val === "yearly" ? "Yearly" : "Monthly"} prices shown`);
  });

  // ── sticky bar (mobile) ─────────────────────────────────────────────
  const sticky = $("[data-sticky]");
  function updateSticky() {
    const s = hero.sticky();
    $("[data-sticky-name]").textContent = s.name;
    $("[data-sticky-note]").textContent = s.note;
    $("[data-sticky-cta]").textContent = s.cta;
  }
  const vis = { plans: true, final: false };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { vis[en.target.dataset.watch] = en.isIntersecting; });
    const show = !vis.plans && !vis.final && !isDesk();
    sticky.classList.toggle("is-shown", show);
    sticky.setAttribute("aria-hidden", !show);
    $("[data-sticky-cta]").tabIndex = show ? 0 : -1;
  }, { rootMargin: "0px 0px -10% 0px" });
  $$("[data-watch]").forEach((el) => io.observe(el));

  // ── compare ─────────────────────────────────────────────────────────
  const COLS = [
    { k: "free", g: "cloud" }, { k: "plus", g: "cloud", tint: true }, { k: "ded", g: "cloud" },
    { k: "byoc", g: "env" }, { k: "ent", g: "env" },
  ];
  const ROWS = [
    ["Capacity", "10 at once, per project", "100 at once, per project", "200 – 2,000 at once*", "8 – 40 vCPUs", "From 16 vCPUs"],
    ["Workflows total", "50", "1,000", "Unlimited", "Unlimited", "Per contract"],
    ["API requests / month", "100K", "1M", "No limit", "No limit", "No limit"],
    ["Runs on", "Shared cloud", "Shared cloud", "Your own tenant", "Your cloud account", "Your data center"],
    ["SLA", "Best effort", "99.9%", "99.5 – 99.95%", "99.9 – 99.95%", "Set by you"],
    ["Support", "Community", "Community + email", "Standard to Premium", "Select or Premium", "Standard to Premium"],
  ];
  const EXTRA = [
    ["LIMITS"],
    ["Requests / second per identity", "100", "500", "No plan limit", "No plan limit", "No plan limit"],
    ["WORKSPACE"],
    ["Projects", "3", "5", "50 per region", "50 per region", "Per contract"],
    ["Identities", "10", "30", "100 per region", "100 per region", "Per contract"],
    ["Components", "21", "30", "100 per region", "100 per region", "Per contract"],
    ["Pub/sub subscriptions", "10", "30", "100 per region", "100 per region", "Per contract"],
    ["State storage per project", "64 MB", "512 MB", "By size tier", "By size tier", "Your infrastructure"],
    ["Users", "3", "11", "11", "11", "Per contract"],
    ["API keys", "1", "50", "50", "50", "Per contract"],
    ["OPERATIONS"],
    ["Idle projects", "Deleted after 7 days", "Never deleted", "Never deleted", "Never deleted", "Never deleted"],
    ["Metrics / log retention", "7 / 3 days", "7 / 3 days", "7 / 3 days", "7 / 3 days", "Set by you"],
    ["GROWING"],
    ["Expansion", "Upgrade to Cloud Plus", "Each +$39/mo adds 5 projects, 100 concurrent or 1,000 total workflows", "Move up a size, or a custom quote above 2,000", "Move up a tier, or a custom quote above 40 vCPUs", "Add vCPUs; volume pricing above 32"],
  ];
  const headPrice = (k) => {
    const y = state.billing === "yearly";
    return { free: "$0", plus: y ? "$31/mo" : "$39/mo", ded: y ? "from $1,199/mo" : "from $1,499/mo", byoc: y ? "from $1,599/mo" : "from $1,999/mo", ent: "Custom" }[k];
  };
  const groups = { cloud: true, env: true };
  let cmpOpen = false;

  function cell(tag, c, html, extraCls = "") {
    const cls = [c.tint ? "tint" : "", extraCls].filter(Boolean).join(" ");
    return `<${tag} data-g="${c.g}"${cls ? ` class="${cls}"` : ""}>${html}</${tag}>`;
  }
  function renderCompare() {
    const d = $("[data-cmp-desk]");
    const vis = COLS.filter((c) => groups[c.g]);
    const nCloud = vis.filter((c) => c.g === "cloud").length, nEnv = vis.filter((c) => c.g === "env").length;
    const row = (r, cls = "row") => `<tr class="${cls}"><td>${r[0]}</td>${COLS.map((c, i) => cell("td", c, r[i + 1])).join("")}</tr>`;
    d.innerHTML = `<table class="tbl" aria-label="Compare plans">
      <colgroup><col style="width:21.875%">${COLS.map((c) => `<col data-g="${c.g}">`).join("")}</colgroup>
      <thead>
        <tr class="grp"><td></td>
          ${nCloud ? `<th colspan="${nCloud}" scope="colgroup"><span>ON DIAGRID CLOUD</span></th>` : ""}
          ${nEnv ? `<th colspan="${nEnv}" scope="colgroup"><span>IN YOUR ENVIRONMENT</span></th>` : ""}
        </tr>
        <tr class="head-row"><td></td>${COLS.map((c) => cell("th", c, `<strong>${BASE[c.k].name}${BASE[c.k].badge ? ' <span class="badge">POPULAR</span>' : ""}</strong><span class="num">${headPrice(c.k)}</span>`, "col-head")).join("")}</tr>
      </thead>
      <tbody>${ROWS.map((r) => row(r)).join("")}</tbody>
      <tbody class="extra" ${cmpOpen ? "" : "hidden"}>${EXTRA.map((r) => r.length === 1 ? `<tr class="sect"><td>${r[0]}</td>${COLS.map((c) => cell("td", c, "")).join("")}</tr>` : row(r)).join("")}</tbody>
      <tbody><tr class="ctas"><td></td>${COLS.map((c) => cell("td", c, `<a class="btn ${["free", "plus"].includes(c.k) ? "btn--primary" : "btn--ghost"}" href="#">${BASE[c.k].cta}</a>`)).join("")}</tr></tbody>
    </table>
    <div class="tbl-foot"><button type="button" class="more" aria-expanded="${cmpOpen}" data-cmp-more>${cmpOpen ? "Show fewer" : "Show every limit"}${ICON.arrow}</button><span>* Estimates. Workflow length and parallelism change how many fit.</span></div>`;
    $$("[data-g]", d).forEach((el) => el.classList.toggle("is-hidden", !groups[el.dataset.g]));
    $("[data-cmp-more]", d).addEventListener("click", () => toggleExtra("cmp"));
    $("[data-cmp-sub]").textContent = `${state.billing === "yearly" ? "Yearly" : "Monthly"} prices · Monthly / Yearly switch above`;
    renderCompareMobile();
  }
  $$("[data-group-toggle]").forEach((b) => b.addEventListener("click", () => {
    const g = b.dataset.groupToggle, other = g === "cloud" ? "env" : "cloud";
    transition(() => {
      groups[g] = !groups[g];
      if (!groups[g] && !groups[other]) groups[other] = true; // never an empty table
      $$("[data-group-toggle]").forEach((x) => x.setAttribute("aria-checked", groups[x.dataset.groupToggle]));
      renderCompare();
    });
  }));

  // mobile compare
  const pick = { a: "free", b: "plus" };
  let cmpMobOpen = false;
  function renderCompareMobile() {
    const m = $("[data-cmp-mob]");
    const idx = (k) => ORDER.indexOf(k) + 1;
    const opts = (sel) => ORDER.map((k) => `<option value="${k}"${k === sel ? " selected" : ""}>${BASE[k].name}</option>`).join("");
    const mrow = (r) => r.length === 1
      ? `<div class="mrow mrow--sect"><div class="mrow__label">${r[0]}</div></div>`
      : `<div class="mrow"><div class="mrow__label">${r[0]}</div><div class="mrow__vals"><span>${r[idx(pick.a)]}</span><span>${r[idx(pick.b)]}</span></div></div>`;
    const priceRow = ["Price", ...ORDER.map(headPrice)];
    const btn = (k) => `<a class="btn ${["free", "plus"].includes(k) ? "btn--primary" : "btn--ghost"}" href="#">${BASE[k].cta}</a>`;
    if (!$(".pickers", m)) {
      m.innerHTML = `<div class="pickers">
        <div class="picker"><label class="eyebrow" for="pk-a">Plan</label><div class="picker__box"><select id="pk-a" data-pk="a">${opts(pick.a)}</select><span class="picker__chev">${ICON.down}</span></div></div>
        <div class="picker"><label class="eyebrow" for="pk-b">Compare with</label><div class="picker__box"><select id="pk-b" data-pk="b">${opts(pick.b)}</select><span class="picker__chev">${ICON.down}</span></div></div>
      </div><div class="mrows" data-mrows></div>`;
      $$("[data-pk]", m).forEach((s) => s.addEventListener("change", () => {
        pick[s.dataset.pk] = s.value; renderCompareMobile();
        const rows = $("[data-mrows]", m); if (!reduce.matches) { rows.classList.remove("fade-swap"); void rows.offsetWidth; rows.classList.add("fade-swap"); }
      }));
    }
    $("[data-mrows]", m).innerHTML = [priceRow, ...ROWS].map(mrow).join("")
      + `<div class="extra" ${cmpMobOpen ? "" : "hidden"}>${EXTRA.map(mrow).join("")}</div>`
      + `<div class="mctas">${btn(pick.a)}${btn(pick.b)}</div>`
      + `<button type="button" class="more" aria-expanded="${cmpMobOpen}" data-cmpm-more>${cmpMobOpen ? "Show fewer" : "Show every limit"}${ICON.arrow}</button>`;
    $("[data-cmpm-more]", m).addEventListener("click", () => toggleExtra("cmpm"));
  }

  function toggleExtra(which) {
    if (which === "cmp") { cmpOpen = !cmpOpen; renderCompare(); revealExtra("[data-cmp-desk]", cmpOpen); }
    if (which === "cmpm") { cmpMobOpen = !cmpMobOpen; renderCompareMobile(); revealExtra("[data-cmp-mob]", cmpMobOpen); }
    if (which === "sup") { supOpen = !supOpen; renderSupport(); revealExtra("[data-sup-desk]", supOpen); }
    if (which === "supm") { supMobOpen = !supMobOpen; renderSupportMobile(); revealExtra("[data-sup-mob]", supMobOpen); }
  }
  function revealExtra(sel, open) {
    const root = $(sel), ex = $(".extra", root), btn = $(".more", root);
    if (btn) btn.focus({ preventScroll: true });
    if (open && ex && !reduce.matches) { ex.classList.add("reveal"); }
  }

  // ── support ─────────────────────────────────────────────────────────
  const TIERS = [["Standard", "99.5% SLA"], ["Select", "99.9% SLA"], ["Premium", "99.95% SLA"]];
  const SUP = [
    ["Available on", "Cloud Dedicated · Enterprise Server", "Cloud Dedicated · BYOC · Enterprise Server", "Cloud Dedicated · BYOC · Enterprise Server"],
    ["Sev1 response", "6 hours, business hours", "4 hours, business hours", "1 hour, 24×7"],
    ["Sev2 response", "3 business days", "2 business days", "4 hours, 24×7"],
    ["Dedicated support engineer", "Shared team", "Shared team", "Yes"],
    ["Training", "—", "5 hours / month of reviews and workshops", "Unlimited, tailored to your team"],
    ["Long-term support", "6 months", "12 months", "18 months"],
  ];
  const SUP_EXTRA = [
    ["RESPONSE"],
    ["Sev3 response", "3 business days", "3 business days", "1 business day"],
    ["Sev4 response", "4 business days", "4 business days", "2 business days"],
    ["HELP"],
    ["Support channels", "Portal, email, Slack", "Portal, email, Slack", "Portal, email, Slack"],
    ["Onboarding", "Yes", "Yes", "Yes"],
    ["DAPR OSS"],
    ["Security updates", "Critical (Sev1)", "Critical (Sev1)", "Critical plus non-critical CVEs, tracking and audits"],
    ["OSS version support", "Current + last 2", "Current + last 2", "Current + last 2"],
    ["Feature prioritization", "—", "—", "Prioritized, with agreed timelines"],
    ["Temporary Dapr versions", "—", "—", "Hotfix builds for Sev1 issues"],
  ];
  let supOpen = false, supMobOpen = false, tier = 1;
  function renderSupport() {
    const d = $("[data-sup-desk]");
    const row = (r) => r.length === 1 ? `<tr class="sect"><td colspan="4">${r[0]}</td></tr>` : `<tr class="row"><td>${r[0]}</td>${r.slice(1).map((v) => `<td>${v}</td>`).join("")}</tr>`;
    d.innerHTML = `<table class="tbl" aria-label="Support levels">
      <colgroup><col style="width:23%"><col><col><col></colgroup>
      <thead><tr><td></td>${TIERS.map(([n, s]) => `<th class="col-head" scope="col"><strong>${n}</strong><span class="num">${s}</span></th>`).join("")}</tr></thead>
      <tbody>${SUP.map(row).join("")}</tbody>
      <tbody class="extra" ${supOpen ? "" : "hidden"}>${SUP_EXTRA.map(row).join("")}</tbody>
    </table>
    <div class="tbl-foot" style="border-top:1px solid var(--line)"><button type="button" class="more" aria-expanded="${supOpen}" data-sup-more>${supOpen ? "Show fewer" : "See every support detail"}${ICON.arrow}</button><a class="link" href="#">Need something custom? Talk to an engineer${ICON.arrow}</a></div>`;
    $("[data-sup-more]", d).addEventListener("click", () => toggleExtra("sup"));
    renderSupportMobile();
  }
  function renderSupportMobile() {
    const m = $("[data-sup-mob]");
    if (!$(".seg", m)) {
      m.innerHTML = `<div class="seg seg--support" role="radiogroup" aria-label="Support level">
        <span class="seg__thumb" aria-hidden="true"></span>
        ${TIERS.map(([n], i) => `<button type="button" class="seg__btn" role="radio" data-tier="${i}" aria-checked="${i === tier}">${n}</button>`).join("")}
      </div><div class="srows" data-srows></div>`;
      const sync = bindSeg($(".seg", m), "data-tier", (v) => { tier = +v; sync(v); paint(true); });
      sync(String(tier));
    }
    paint(false);
    function paint(anim) {
      const rows = $("[data-srows]", m);
      const r = (x) => x.length === 1 ? `<div class="srow srow--sect">${x[0]}</div>` : `<div class="srow"><span>${x[0]}</span><span>${x[tier + 1]}</span></div>`;
      rows.innerHTML = `<div class="srow"><span>SLA</span><span class="num">${TIERS[tier][1].replace(" SLA", "")}</span></div>`
        + SUP.map(r).join("")
        + `<div class="extra" ${supMobOpen ? "" : "hidden"}>${SUP_EXTRA.map(r).join("")}</div>`
        + `<button type="button" class="more" aria-expanded="${supMobOpen}" data-supm-more>${supMobOpen ? "Show fewer" : "See every support detail"}${ICON.arrow}</button>`;
      $("[data-supm-more]", rows).addEventListener("click", () => toggleExtra("supm"));
      if (anim && !reduce.matches) { rows.classList.remove("fade-swap"); void rows.offsetWidth; rows.classList.add("fade-swap"); }
    }
  }

  // ── FAQ ─────────────────────────────────────────────────────────────
  // Answers marked pending are still open items with Diagrid.
  const FAQ = [
    ["What is a concurrent workflow?", "A workflow running at the same moment as others. On Cloud Dedicated and BYOC the figures are estimates: workflow length, shape and parallelism change how many fit."],
    ["Why capacity instead of per-step pricing?", "Per-step pricing charges for every retry, timer and step, so a busy week costs more. Diagrid charges for how much can run at once, so your bill stays flat however much your workflows do."],
    ["What happens when I reach a plan’s limits?", null],
    ["Cloud Dedicated or BYOC?", "Cloud Dedicated is a single-tenant Diagrid Cloud that Diagrid runs for you. BYOC runs the Diagrid data plane in your own cloud account, so data stays in your network and you pay your cloud provider directly for compute."],
    ["Can I move between plans?", null],
    ["What’s included in the 14-day trial?", null],
  ];
  function renderFaq() {
    $("[data-faq]").innerHTML = FAQ.map(([q, a], i) => `<div class="qa${i === 0 ? " is-open" : ""}">
      <h3><button type="button" class="qa__q" aria-expanded="${i === 0}" aria-controls="qa-${i}" id="qq-${i}">${q}<span class="qa__icon">${ICON.plus}</span></button></h3>
      <div class="qa__a" id="qa-${i}" role="region" aria-labelledby="qq-${i}"><div><p>${a || '<span class="pending">Answer pending from Diagrid.</span>'}</p></div></div>
    </div>`).join("");
    $$(".qa__q").forEach((b) => b.addEventListener("click", () => {
      const qa = b.closest(".qa"), open = !qa.classList.contains("is-open");
      qa.classList.toggle("is-open", open); b.setAttribute("aria-expanded", open);
    }));
  }

  // ── boot ────────────────────────────────────────────────────────────
  hero.init({ $, $$, fmt, reduce, desk, isDesk, ICON, DED, BYOC, BYOC_EQ, ORDER, state, swapText, transition, announce, bindSeg, syncBilling, updateSticky });
  hero.render();
  renderCompare();
  renderSupport();
  renderFaq();
  updateSticky();
  desk.addEventListener("change", () => { hero.onLayout ? hero.onLayout() : hero.render(); updateSticky(); });
})();
