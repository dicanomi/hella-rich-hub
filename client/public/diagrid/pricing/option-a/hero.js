/* Diagrid · Pricing · Option A hero: sizing ruler over five plan cards. */
(() => {
  "use strict";
  let $, $$, fmt, reduce, desk, isDesk, ICON, DED, BYOC, BYOC_EQ, state, swapText, transition, announce, bindSeg, api;
  let syncModel;

  const PLANS = {
    free: { name: "Cloud Free", sub: "For trying Diagrid and prototypes", cap: "10 workflows at once", cta: "Start free", primary: true,
      features: ["50 workflows total", "100K API requests / month", "Community support"], sticky: "No credit card" },
    plus: { name: "Cloud Plus", badge: "POPULAR", sub: "For production apps and small teams", cap: "100 workflows at once", cta: "Get Cloud Plus", primary: true,
      features: ["1,000 workflows total", "1M API requests / month", "99.9% SLA · email support"] },
    ded: { name: "Cloud Dedicated", sub: "Single-tenant, fully managed", cap: "200 – 2,000 workflows at once", cta: "Start 14-day trial",
      features: ["Single-tenant", "Unlimited workflows", "Standard support · 99.5% SLA"], sticky: "14-day trial" },
    byoc: { name: "BYOC", sub: "Runs in your cloud account", cap: "8 – 40 vCPUs", cta: "Start 14-day trial",
      features: ["Data stays in your network", "Pay your cloud directly", "Select support · 99.9% SLA"], sticky: "14-day trial" },
    ent: { name: "Enterprise Server", sub: "On-prem and air-gapped", cap: "From 16 vCPUs", cta: "Talk to sales",
      features: ["On-prem and air-gapped", "Volume pricing above 32 vCPUs", "Standard to Premium support"], sticky: "Custom contract" },
    custom: { name: "Custom", sub: "More than 2,000 at once", cap: "Sized with an engineer", cta: "Talk to an engineer",
      features: ["An engineer sizes it with you", "Custom contract and SLA", "Premium support available"], sticky: "Custom quote" },
  };

  // Desktop node positions mirror the Figma ruler (percent of each track).
  const TRACKS = {
    cloud: { title: "On Diagrid Cloud", unit: "workflows at once", flex: 762, steps: [
      { plan: "free", label: "10", m: "10", pos: 16 },
      { plan: "plus", label: "100", m: "100", pos: 50 },
      { plan: "ded", size: 200, label: "200", m: "200", pos: 72 },
      { plan: "ded", size: 500, label: "500", m: "500", pos: 80 },
      { plan: "ded", size: 1000, label: "1,000", m: "1K", pos: 88 },
      { plan: "ded", size: 2000, label: "2,000", m: "2K", pos: 96 },
      { plan: "custom", label: "2,000+", m: "2K+", mobileOnly: true },
    ], groups: [["FREE", 0, 0], ["PLUS", 1, 1], ["DEDICATED", 2, 5], ["CUSTOM", 6, 6]] },
    env: { title: "In your environment", unit: "vCPUs", flex: 502, steps: [
      { plan: "byoc", size: 8, label: "8", m: "8", pos: 6 },
      { plan: "byoc", size: 16, label: "16", m: "16", pos: 18 },
      { plan: "byoc", size: 24, label: "24", m: "24", pos: 30 },
      { plan: "byoc", size: 40, label: "40", m: "40", pos: 42 },
      { plan: "ent", label: "40+", m: "40+", pos: 76 },
    ], groups: [["BYOC", 0, 3], ["ENTERPRISE", 4, 4]] },
  };
  const DESK_ORDER = ["free", "plus", "ded", "byoc", "ent"];

  // ── state ───────────────────────────────────────────────────────────
  const step = () => TRACKS[state.track].steps[state.idx];
  const activePlan = () => step().plan;
  function stepsFor(track) {
    return TRACKS[track].steps.filter((s) => !(s.mobileOnly && isDesk()));
  }

  function setStep(track, idx, opts = {}) {
    const max = stepsFor(track).length - 1;
    idx = Math.max(0, Math.min(max, idx));
    if (track === state.track && idx === state.idx && !opts.force) return;
    state.track = track; state.idx = idx;
    state.last[track] = idx;
    const s = step();
    if (s.plan === "ded") state.last.ded = idx;
    if (s.plan === "byoc") state.last.byoc = idx;
    render(opts);
  }

  function selectPlan(plan) {
    const map = { free: ["cloud", 0], plus: ["cloud", 1], ded: ["cloud", state.last.ded], custom: ["cloud", 6], byoc: ["env", state.last.byoc], ent: ["env", 4] };
    const [t, i] = map[plan];
    setStep(t, i);
  }

  // Price view for any plan, given the current step and billing.
  function view(plan, active) {
    const p = PLANS[plan], y = state.billing === "yearly", s = step();
    const v = { ...p, from: false, price: "", per: "", note: p.sub, cap: p.cap, price2: "" };
    if (plan === "free") { v.price = "$0"; v.note = active ? "Free forever · No credit card" : p.sub; }
    if (plan === "plus") {
      v.price = fmt(y ? 31 : 39); v.per = "/mo";
      if (active) v.note = y ? "Billed yearly · $39 monthly" : "Billed monthly · $31/mo yearly";
    }
    if (plan === "ded") {
      if (active && s.size) {
        const [yy, mm] = DED[s.size];
        v.price = fmt(y ? yy : mm); v.per = "/mo";
        v.note = y ? `Billed yearly · ${fmt(mm)} monthly` : `Billed monthly · ${fmt(yy)}/mo yearly`;
        v.cap = `About ${s.size.toLocaleString("en-US")} workflows at once*`;
      } else { v.from = true; v.price = fmt(y ? 1199 : 1499); v.per = "/mo"; }
    }
    if (plan === "byoc") {
      if (active && s.size) {
        const [yy, mm] = BYOC[s.size];
        if (y || !mm) { v.price = fmt(yy); v.note = y ? (mm ? `Billed yearly · ${fmt(mm)} monthly` : "Billed yearly") : "Yearly billing only at this size"; }
        else { v.price = fmt(mm); v.note = `Billed monthly · ${fmt(yy)}/mo yearly`; }
        v.per = "/mo";
        v.cap = `${s.size} vCPUs · about ${BYOC_EQ[s.size]} at once*`;
      } else { v.from = true; v.price = fmt(y ? 1599 : 1999); v.per = "/mo"; }
    }
    if (plan === "ent" || plan === "custom") { v.price = "Custom"; }
    return v;
  }


  // ── ruler ───────────────────────────────────────────────────────────
  let rulersEl;
  let handle, nodes = []; // nodes: {track, idx, el, tick}

  function buildRulers() {
    const tracks = isDesk() ? ["cloud", "env"] : [state.track];
    rulersEl.innerHTML = "";
    nodes = [];
    tracks.forEach((t) => {
      const T = TRACKS[t], steps = stepsFor(t);
      const r = document.createElement("div");
      r.className = "ruler"; r.dataset.track = t;
      r.style.flex = isDesk() ? `${T.flex} 1 0` : "1 1 auto";
      const title = isDesk() ? T.title : "Slide to your size";
      r.innerHTML = `<div class="ruler__head"><span class="ruler__title">${title}</span><span class="ruler__unit">${T.unit}</span></div>
        <div class="ruler__area" data-area="${t}"><div class="ruler__track"><div class="ruler__fill"></div></div></div>`;
      const area = $(".ruler__area", r);
      steps.forEach((s, i) => {
        const x = isDesk() ? s.pos : 5 + (i * 90) / (steps.length - 1);
        const n = document.createElement("span"); n.className = "node"; n.style.setProperty("--x", x + "%");
        const k = document.createElement("span"); k.className = "tick num"; k.style.setProperty("--x", x + "%");
        k.textContent = isDesk() ? s.label : s.m;
        area.append(n, k);
        nodes.push({ track: t, idx: i, el: n, tick: k, x });
      });
      if (!isDesk()) {
        const g = document.createElement("div"); g.className = "rgroups";
        T.groups.forEach(([label, a, b]) => {
          const last = steps.length - 1;
          const xa = 5 + (a * 90) / last, xb = 5 + (b * 90) / last;
          const el = document.createElement("span");
          el.className = "rgroup" + (b === last && a !== 0 ? " rgroup--end" : "");
          el.dataset.a = a; el.dataset.b = b;
          const left = a === 0 ? 0 : xa - 4;
          const right = b === last ? 100 : xb + 4;
          el.style.setProperty("--x", left + "%"); el.style.setProperty("--w", (right - left) + "%");
          el.textContent = label; g.append(el);
        });
        r.append(g);
      }
      rulersEl.append(r);
    });
    handle = document.createElement("div");
    handle.className = "handle"; handle.tabIndex = 0;
    handle.setAttribute("role", "slider");
    handle.setAttribute("aria-label", "Plan size");
    handle.innerHTML = '<span class="handle__knob"></span><span class="handle__pill num"></span><span class="handle__line"></span>';
    rulersEl.append(handle);
    handle.addEventListener("keydown", onKey);
  }

  function flat() { // combined order for keyboard: cloud then env (desktop) / current track (mobile)
    return isDesk() ? nodes : nodes.filter((n) => n.track === state.track);
  }

  function placeHandle(px) {
    const cur = nodes.find((n) => n.track === state.track && n.idx === state.idx);
    if (!cur) return;
    const box = rulersEl.getBoundingClientRect();
    const area = cur.el.parentElement.getBoundingClientRect();
    const x = px != null ? px : area.left - box.left + (cur.x / 100) * area.width;
    const y = area.top - box.top + 18;
    handle.style.setProperty("--hx", x + "px");
    handle.style.setProperty("--hy", y + "px");
    // fill + node states
    $$(".ruler", rulersEl).forEach((r) => {
      const on = r.dataset.track === state.track;
      r.classList.toggle("is-off", !on);
      const a = $(".ruler__area", r).getBoundingClientRect();
      $(".ruler__fill", r).style.setProperty("--fill", on ? Math.max(0, x - (a.left - box.left)) + "px" : "0px");
    });
    nodes.forEach((n) => {
      n.el.classList.toggle("is-on", n.track === state.track && n.idx <= state.idx);
      n.tick.classList.toggle("is-hidden", n.track === state.track && n.idx === state.idx);
    });
    $$(".rgroup", rulersEl).forEach((g) => g.classList.toggle("is-on", state.idx >= +g.dataset.a && state.idx <= +g.dataset.b));
  }

  function updateHandleAria() {
    const s = step(), v = view(s.plan, true), f = flat();
    const pos = f.findIndex((n) => n.track === state.track && n.idx === state.idx);
    handle.setAttribute("aria-valuemin", 0);
    handle.setAttribute("aria-valuemax", f.length - 1);
    handle.setAttribute("aria-valuenow", pos);
    const unit = state.track === "cloud" ? (s.plan === "custom" ? "more than 2,000 workflows at once" : `${s.label} workflows at once`) : (s.plan === "ent" ? "more than 40 vCPUs" : `${s.label} vCPUs`);
    handle.setAttribute("aria-valuetext", `${unit}: ${v.name}, ${v.price}${v.per ? " per month" : ""}`);
    $(".handle__pill", handle).textContent = isDesk() ? s.label : s.m;
  }

  function onKey(e) {
    const f = flat();
    let pos = f.findIndex((n) => n.track === state.track && n.idx === state.idx);
    const k = e.key;
    if (["ArrowRight", "ArrowUp"].includes(k)) pos++;
    else if (["ArrowLeft", "ArrowDown"].includes(k)) pos--;
    else if (k === "Home") pos = 0;
    else if (k === "End") pos = f.length - 1;
    else if (k === "PageUp") pos += 3;
    else if (k === "PageDown") pos -= 3;
    else return;
    e.preventDefault();
    pos = Math.max(0, Math.min(f.length - 1, pos));
    const n = f[pos];
    setStep(n.track, n.idx);
    announce(handle.getAttribute("aria-valuetext"));
  }

  // pointer: drag anywhere on the rulers, snap to the nearest node
  let drag = null;
  function nearest(clientX) {
    const box = rulersEl.getBoundingClientRect();
    let best = null, bd = Infinity, bx = 0;
    flat().forEach((n) => {
      const a = n.el.parentElement.getBoundingClientRect();
      const x = a.left + (n.x / 100) * a.width;
      const d = Math.abs(clientX - x);
      if (d < bd) { bd = d; best = n; bx = x - box.left; }
    });
    return { n: best, x: bx };
  }
  function bindRuler() {
  rulersEl.addEventListener("pointerdown", (e) => {
    if (!e.target.closest(".ruler__area, .handle")) return;
    if (e.button !== 0) return;
    drag = { id: e.pointerId, startX: e.clientX, moved: false };
    rulersEl.setPointerCapture(e.pointerId);
    if (!e.target.closest(".handle")) { const { n } = nearest(e.clientX); setStep(n.track, n.idx); }
    handle.focus({ preventScroll: true });
  });
  rulersEl.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.abs(e.clientX - drag.startX) < 4) return; // drag threshold
    drag.moved = true;
    rulersEl.classList.add("is-dragging");
    const box = rulersEl.getBoundingClientRect();
    const { n } = nearest(e.clientX);
    if (n.track !== state.track || n.idx !== state.idx) setStep(n.track, n.idx, { quiet: true });
    // follow the finger within the current track
    const a = n.el.parentElement.getBoundingClientRect();
    const px = Math.max(a.left, Math.min(a.right, e.clientX)) - box.left;
    placeHandle(px);
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    rulersEl.classList.remove("is-dragging");
    placeHandle();
    announce(handle.getAttribute("aria-valuetext"));
  };
  rulersEl.addEventListener("pointerup", endDrag);
  rulersEl.addEventListener("pointercancel", endDrag);
  }

  // ── desktop cards ───────────────────────────────────────────────────
  let cardsEl;
  function buildCards() {
    cardsEl.innerHTML = DESK_ORDER.map((k) => {
      const p = PLANS[k];
      return `<article class="card" data-plan="${k}">
        <div class="card__head"><h2 class="card__name"><button type="button" class="card__select" data-select="${k}" aria-pressed="false">${p.name}</button></h2>${p.badge ? `<span class="badge">${p.badge}</span>` : ""}</div>
        <p class="card__from"></p>
        <p class="card__price num"><span class="card__amt"></span><span class="card__per"></span></p>
        <p class="card__note"></p>
        <p class="card__cap"></p>
        <ul class="card__feat card__more">${p.features.map((f) => `<li>${ICON.check}<span>${f}</span></li>`).join("")}</ul>
        <div class="card__cta">
          <a class="btn btn--primary" href="#">${p.cta}</a>
          <a class="link" href="#">${p.cta}${ICON.arrow}</a>
        </div>
      </article>`;
    }).join("");
    $$("[data-select]", cardsEl).forEach((b) => b.addEventListener("click", () => selectPlan(b.dataset.select)));
  }
  function updateCards() {
    const ap = activePlan();
    $$(".card", cardsEl).forEach((c) => {
      const k = c.dataset.plan, on = k === ap, v = view(k, on);
      c.classList.toggle("is-active", on);
      $(".card__select", c).setAttribute("aria-pressed", on);
      $(".card__from", c).textContent = v.from ? "from" : "";
      swapText($(".card__amt", c), v.price);
      $(".card__per", c).textContent = v.per;
      swapText($(".card__note", c), on ? v.note : PLANS[k].sub, "fade-swap");
      swapText($(".card__cap", c), v.cap, "fade-swap");
      $(".card__more", c).setAttribute("aria-hidden", !on);
    });
  }

  // ── mobile live card ────────────────────────────────────────────────
  let liveEl;
  let lastLivePlan = null;
  function updateLive() {
    const ap = activePlan(), v = view(ap, true);
    const tag = ap === "free" ? "START HERE" : ap === "plus" ? "MOST POPULAR" : "";
    const up = ap === "free" ? `<a class="link mcard__up" href="#" data-goto="plus">Need a 99.9% SLA? Cloud Plus is ${state.billing === "yearly" ? "$31" : "$39"}/mo${ICON.arrow}</a>` : "";
    const body = `<div class="mcard__body">
        <div class="mcard__head"><h2 class="mcard__name">${v.name}</h2>${tag ? `<span class="mcard__tag">${tag}</span>` : ""}</div>
        <p class="mcard__price num">${v.price}${v.per ? `<span class="card__per">${v.per}</span>` : ""}</p>
        <p class="mcard__note">${v.note}</p>
        <p class="mcard__cap">${v.cap}</p>
        <ul class="mcard__feat">${v.features.map((f) => `<li>${ICON.check}<span>${f}</span></li>`).join("")}</ul>
      </div>
      <a class="btn ${v.primary || ap !== "ent" ? "btn--primary" : "btn--ghost"}" href="#">${v.cta}</a>${up}`;
    let card = $(".mcard", liveEl);
    if (!card) {
      liveEl.innerHTML = `<div class="mcard" aria-live="off"></div><div class="others"><p class="eyebrow">Other plans</p><div data-others></div></div>`;
      card = $(".mcard", liveEl);
    }
    card.innerHTML = body;
    if (lastLivePlan !== null && !reduce.matches) {
      const b = $(".mcard__body", card); b.classList.add("swap");
    }
    lastLivePlan = ap;
    const goto = $("[data-goto]", card);
    if (goto) goto.addEventListener("click", (e) => { e.preventDefault(); selectPlan("plus"); });

    // other plans for this model
    const pool = state.track === "cloud" ? ["free", "plus", "ded", "custom"] : ["byoc", "ent"];
    const rows = pool.filter((k) => k !== ap).map((k) => {
      const o = view(k, false);
      const right = k === "custom" ? "Talk to an engineer" : `${o.from ? "from " : ""}${o.price}${o.per}`;
      return `<button type="button" class="others__row" data-pick="${k}"><span>${o.name}</span><span class="num">${right}${ICON.chev}</span></button>`;
    });
    if (state.track === "env") rows.push(`<button type="button" class="others__row" data-model-go="cloud"><span>Prefer fully managed?</span><span>Diagrid Cloud${ICON.chev}</span></button>`);
    else rows.push(`<button type="button" class="others__row" data-model-go="env"><span>Run it in your cloud?</span><span>BYOC${ICON.chev}</span></button>`);
    const others = $("[data-others]", liveEl);
    others.innerHTML = rows.join("");
    $$("[data-pick]", others).forEach((b) => b.addEventListener("click", () => {
      selectPlan(b.dataset.pick);
      $(".mcard", liveEl).scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "center" });
    }));
    $$("[data-model-go]", others).forEach((b) => b.addEventListener("click", () => {
      const t = b.dataset.modelGo;
      transition(() => setStep(t, state.last[t], { rebuild: true }));
      $("[data-model-switch]").scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" });
    }));
  }


  // ── master render ───────────────────────────────────────────────────
  let built = null;
  function render(opts = {}) {
    const mode = isDesk() ? "d" : "m:" + state.track;
    if (built !== mode || opts.rebuild) {
      if (isDesk() && step().mobileOnly) { state.idx = 5; }
      buildRulers(); built = mode;
      handle.style.transition = "none";
      requestAnimationFrame(() => { placeHandle(); requestAnimationFrame(() => (handle.style.transition = "")); });
    } else if (!rulersEl.classList.contains("is-dragging") || !opts.quiet) {
      placeHandle();
    }
    syncModel(state.track);
    api.syncBilling(state.billing);
    updateHandleAria();
    if (isDesk()) updateCards(); else updateLive();
    api.updateSticky();
  }


  window.PricingHero = {
    init(a) {
      api = a;
      ({ $, $$, fmt, reduce, desk, isDesk, ICON, DED, BYOC, BYOC_EQ, state, swapText, transition, announce, bindSeg } = a);
      Object.assign(state, { track: "cloud", idx: 0, last: { cloud: 0, env: 0, ded: 2, byoc: 0 } });
      // presentation previews set a starting position, e.g. window.name "comp:env:2"
      const pre = /^comp:(cloud|env):(\d+)/.exec(window.name);
      if (pre) { state.track = pre[1]; state.idx = +pre[2]; state.last[pre[1]] = +pre[2]; }
      rulersEl = $("[data-rulers]"); cardsEl = $("[data-cards]"); liveEl = $("[data-live]");
      syncModel = bindSeg($("[data-model-switch]"), "data-model", (val) => {
        if (state.track === val) return;
        transition(() => setStep(val, state.last[val], { rebuild: true }));
      });
      bindRuler();
      buildCards();
      let rz; addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => placeHandle()); });
      if (document.fonts) document.fonts.ready.then(() => placeHandle());
    },
    render: (o) => render(o || {}),
    onLayout: () => render({ rebuild: true }),
    sticky() {
      const ap = activePlan(), v = view(ap, true);
      return { name: `${v.name} · ${v.price}${v.per}`, note: PLANS[ap].sticky || (state.billing === "yearly" ? "Billed yearly" : "Billed monthly"), cta: v.cta === "Start 14-day trial" ? "Start trial" : v.cta };
    },
  };
})();
