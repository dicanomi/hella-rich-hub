/* Diagrid · Pricing · Option B hero: five plan cards with size pickers inside Dedicated and BYOC.
   Cloud Plus keeps the highlight; pickers only change their own card's price. */
(() => {
  "use strict";
  let $, $$, fmt, reduce, isDesk, ICON, DED, BYOC, BYOC_EQ, state, swapText, transition, bindSeg, api;
  let syncModel, root;

  const CARDS = [
    { k: "free", g: "cloud", name: "Cloud Free", sub: "Build, test and experiment.", cta: "Start free", primary: true,
      features: ["10 concurrent workflows per project", "100K API requests / month", "Community support"] },
    { k: "plus", g: "cloud", name: "Cloud Plus", sub: "For production and small teams.", cta: "Get Cloud Plus", primary: true, badge: "MOST POPULAR",
      features: ["100 concurrent workflows per project", "1M API requests / month", "99.9% SLA, email support"] },
    { k: "ded", g: "cloud", name: "Cloud Dedicated", sub: "Single-tenant, fully managed.", cta: "Start 14-day trial",
      sizes: [200, 500, 1000, 2000], features: ["Single-tenant, isolated", "No API request limit", "99.5–99.95% SLA"] },
    { k: "byoc", g: "env", name: "BYOC", sub: "Our data plane, your cloud.", cta: "Start 14-day trial",
      sizes: [8, 16, 24, 40], features: ["Data stays in your network", "Pay your cloud provider directly", "99.9–99.95% SLA"] },
    { k: "ent", g: "env", name: "Enterprise Server", sub: "Self-managed, on-prem.", cta: "Talk to sales",
      features: ["On-prem and air-gapped", "From 16 vCPUs", "Set your own SLA"] },
  ];
  const size = { ded: 200, byoc: 8 };
  const label = (n) => n.toLocaleString("en-US");

  // price, full note (desktop) and short note (mobile, beside the price)
  function price(k) {
    const y = state.billing === "yearly";
    if (k === "free") return { amt: "$0", per: "", note: "Free forever · No credit card", short: "No credit card" };
    if (k === "plus") return { amt: fmt(y ? 31 : 39), per: "/mo", note: y ? "Billed yearly · $39 monthly" : "Billed monthly · $31/mo yearly", short: y ? "Billed yearly" : "Billed monthly" };
    if (k === "ded") {
      const [yy, mm] = DED[size.ded];
      return { amt: fmt(y ? yy : mm), per: "/mo", note: `Billed ${y ? "yearly" : "monthly"} · Standard support`, short: `Billed ${y ? "yearly" : "monthly"} · Standard` };
    }
    if (k === "byoc") {
      const [yy, mm] = BYOC[size.byoc];
      if (!y && mm) return { amt: fmt(mm), per: "/mo", note: "Billed monthly · Select support", short: "Billed monthly · Select" };
      if (!y) return { amt: fmt(yy), per: "/mo", note: "Yearly only · Select support", short: "Yearly only · Select" };
      return { amt: fmt(yy), per: "/mo", note: "Billed yearly · Select support", short: "Billed yearly · Select" };
    }
    return { amt: "Custom", per: "", note: "Licensed per vCPU", short: "Per vCPU" };
  }
  const aboutLine = (k) => k === "ded"
    ? `About ${label(size.ded)} workflows at once*`
    : `${size.byoc} vCPUs, about ${BYOC_EQ[size.byoc]} at once*`;

  function build() {
    root.innerHTML = CARDS.map((c) => `
      <article class="pcard${c.k === "plus" ? " is-featured" : ""}" data-k="${c.k}" data-g="${c.g}">
        <div class="pcard__head">
          <div class="pcard__top">
            <div class="pcard__badge">${c.badge ? `<span class="pill">${c.badge}</span>` : ""}</div>
            <h2 class="pcard__name">${c.name}</h2>
            <p class="pcard__sub">${c.sub}</p>
            ${c.sizes ? `<div class="seg seg--size" role="radiogroup" aria-label="${c.name} size${c.k === "byoc" ? " in vCPUs" : " in workflows at once"}" data-size="${c.k}">
              <span class="seg__thumb" aria-hidden="true"></span>
              ${c.sizes.map((s) => `<button type="button" class="seg__btn num" role="radio" data-s="${s}" aria-checked="${s === size[c.k]}">${label(s)}</button>`).join("")}
            </div>` : ""}
          </div>
          <div class="pcard__price">
            <p class="pcard__amt num"><span data-amt></span><span class="pcard__per" data-per></span><span class="pcard__short" data-short></span></p>
            <p class="pcard__note" data-note></p>
          </div>
        </div>
        <a class="btn ${c.primary ? "btn--primary" : "btn--ghost"}" href="#">${c.cta}</a>
        <ul class="pcard__feat">
          ${c.sizes ? `<li class="pcard__about">${ICON.check}<span data-about></span></li>` : ""}
          ${c.features.map((f) => `<li>${ICON.check}<span>${f}</span></li>`).join("")}
        </ul>
      </article>`).join("");

    $$("[data-size]", root).forEach((g) => {
      const k = g.dataset.size;
      const sync = bindSeg(g, "data-s", (v) => {
        if (size[k] === +v) return;
        size[k] = +v; sync(v); update(k);
        api.announce(`${CARDS.find((c) => c.k === k).name}: ${$("[data-amt]", g.closest(".pcard")).textContent} per month`);
      });
      sync(String(size[k]));
    });
  }

  function update(only) {
    CARDS.forEach((c) => {
      if (only && c.k !== only) return;
      const card = $(`.pcard[data-k="${c.k}"]`, root), p = price(c.k);
      swapText($("[data-amt]", card), p.amt);
      $("[data-per]", card).textContent = p.per;
      swapText($("[data-note]", card), p.note, "fade-swap");
      swapText($("[data-short]", card), p.short, "fade-swap");
      const ab = $("[data-about]", card); if (ab) swapText(ab, aboutLine(c.k), "fade-swap");
    });
  }

  function renderLinks() {
    const el = $("[data-switch-links]");
    const up = '<svg class="i-arrow i-up" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V4M4.5 7.5 8 4l3.5 3.5"/></svg>';
    el.innerHTML = state.model === "cloud"
      ? `<p>Need it in your own cloud or data center? <button type="button" class="link" data-go="env">Switch to Your environment${up}</button></p>
         <a class="link" href="#">More than 2,000 at once? Talk to an engineer${ICON.arrow}</a>`
      : `<p>Prefer fully managed? <button type="button" class="link" data-go="cloud">Switch to Diagrid Cloud${up}</button></p>
         <a class="link" href="#">More than 40 vCPUs? Talk to an engineer${ICON.arrow}</a>`;
    $("[data-go]", el).addEventListener("click", (e) => {
      setModel(e.currentTarget.dataset.go);
      $("[data-model-switch]").scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "center" });
    });
  }

  function setModel(m) {
    if (state.model === m) return;
    transition(() => { state.model = m; root.dataset.model = m; syncModel(m); renderLinks(); });
  }

  window.PricingHero = {
    init(a) {
      api = a;
      ({ $, $$, fmt, reduce, isDesk, ICON, DED, BYOC, BYOC_EQ, state, swapText, transition, bindSeg } = a);
      state.model = "cloud";
      root = $("[data-pcards]");
      syncModel = bindSeg($("[data-model-switch]"), "data-model", setModel);
      build();
    },
    render() {
      syncModel(state.model);
      api.syncBilling(state.billing);
      update();
      renderLinks();
    },
    sticky: () => ({ name: "Cloud Free · $0", note: "No credit card", cta: "Start free" }),
  };
})();
