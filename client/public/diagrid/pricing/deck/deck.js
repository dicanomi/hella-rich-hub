/* Diagrid · Pricing review · presentation controller.
   Native scroll-snap does the paging; this file adds keys, wheel, contents, deep links,
   the live previews and the slide-in motion. */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const track = $("[data-track]");
  const slides = $$(".slide", track);
  const N = slides.length;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const reflow = matchMedia("(max-width: 760px) and (orientation: portrait)");
  const store = (v) => { try { sessionStorage.setItem("diagrid-slide", v); } catch (e) {} };
  let cur = -1;

  // ── canvas scale: the 1920×1080 Figma canvas fills each 16:9 frame ──────
  const frame0 = $(".frame", slides[0]);
  const fit = () => { if (!reflow.matches) document.documentElement.style.setProperty("--k", frame0.clientWidth / 1920); };
  new ResizeObserver(fit).observe(frame0);

  // ── ruler glyph ticks (slides 1 and 13) ───────────────────────────────
  $$(".gr-ticks").forEach((g) => {
    let h = "";
    for (let i = 0; i < 25; i++) {
      const x = Math.round(i * 15), major = i % 6 === 0, on = x <= 198;
      h += `<rect x="${x}" y="${major ? 34 : 42}" width="1.5" height="${major ? 20 : 12}" fill="${on ? "#41BD9B" : major ? "#9AA5A1" : "#2C3330"}"/>`;
    }
    g.innerHTML = h;
  });

  // ── live previews: the real option pages, loaded near the current slide ─
  function loadComps(i) {
    [i - 1, i, i + 1].forEach((j) => {
      if (j < 0 || j >= N) return;
      $$(".comp[data-src]", slides[j]).forEach(mount);
    });
  }
  function mount(comp) {
    if (comp.dataset.mounted) return;
    comp.dataset.mounted = "1";
    const vw = +comp.dataset.vw, f = document.createElement("iframe");
    f.title = comp.getAttribute("aria-label") || "Preview";
    f.tabIndex = -1; f.setAttribute("aria-hidden", "true"); f.setAttribute("scrolling", "no");
    f.name = comp.dataset.name || "comp";
    f.width = vw;
    const size = () => {
      const s = comp.clientWidth / vw;
      if (!s) return;
      f.style.transform = `scale(${s})`;
      f.style.width = vw + "px";
      f.style.height = Math.ceil(comp.clientHeight / s) + "px";
    };
    new ResizeObserver(size).observe(comp);
    f.addEventListener("load", () => {
      const done = () => f.classList.add("is-ready");
      try {
        const w = f.contentWindow, d = f.contentDocument;
        const go = () => {
          let y = +(comp.dataset.top || 0);
          if (comp.dataset.target) {
            const el = d.querySelector(comp.dataset.target);
            if (el) y = el.getBoundingClientRect().top + w.scrollY - +(comp.dataset.off || 0);
          }
          w.scrollTo(0, y);
        };
        (d.fonts ? d.fonts.ready : Promise.resolve()).then(() => setTimeout(() => { go(); done(); }, 120));
      } catch (e) { done(); } // file:// in some browsers: show the top of the page
    });
    f.src = comp.dataset.src;
    comp.prepend(f);
    size();
  }

  // ── current slide ─────────────────────────────────────────────────────
  const bar = { title: $("[data-cur-title]"), num: $("[data-cur]"), prog: $("[data-progress]"), prev: $("[data-prev]"), next: $("[data-next]") };
  function setCurrent(i, fromLoad) {
    if (i === cur) return;
    cur = i;
    slides.forEach((s, j) => { s.toggleAttribute("inert", false); s.setAttribute("aria-hidden", j === i ? "false" : "true"); });
    bar.title.textContent = slides[i].dataset.title;
    bar.num.textContent = i + 1;
    bar.prog.parentElement.style.setProperty("--p", ((i + 1) / N) * 100 + "%");
    bar.prog.style.setProperty("--p", ((i + 1) / N) * 100 + "%");
    bar.prev.disabled = i === 0; bar.next.disabled = i === N - 1;
    history.replaceState(null, "", "#slide-" + (i + 1));
    store(String(i + 1));
    $$(".toc__item").forEach((b) => b.setAttribute("aria-current", +b.dataset.i === i ? "true" : "false"));
    // replay the entrance on the slide you land on
    slides.forEach((s) => s.classList.remove("is-in"));
    if (!fromLoad && !reduce.matches) requestAnimationFrame(() => slides[i].classList.add("is-in"));
    loadComps(i);
  }
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting && e.intersectionRatio > 0.55) setCurrent(slides.indexOf(e.target)); });
  }, { root: track, threshold: [0.55, 0.9] });
  slides.forEach((s) => io.observe(s));

  function go(i, instant) {
    i = Math.max(0, Math.min(N - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: instant || reduce.matches ? "auto" : "smooth" });
    if (instant) setCurrent(i, true);
  }
  const next = () => go(cur + 1), prev = () => go(cur - 1);
  bar.next.addEventListener("click", next);
  bar.prev.addEventListener("click", prev);

  // keep the same slide in view when the window changes size
  let rs; addEventListener("resize", () => { clearTimeout(rs); rs = setTimeout(() => go(cur, true), 120); });

  // ── keyboard ──────────────────────────────────────────────────────────
  const toc = $("[data-toc]");
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (toc.open) return; // the dialog handles its own keys (Esc closes)
    const k = e.key;
    if (k === "ArrowRight" || k === "PageDown" || (k === " " && !e.shiftKey)) { e.preventDefault(); next(); }
    else if (k === "ArrowLeft" || k === "PageUp" || (k === " " && e.shiftKey)) { e.preventDefault(); prev(); }
    else if (k === "Home") { e.preventDefault(); go(0); }
    else if (k === "End") { e.preventDefault(); go(N - 1); }
    else if (k === "g" || k === "G" || k === ".") { e.preventDefault(); openToc(); }
  });

  // ── wheel: on the 16:9 canvas a vertical flick turns the page ─────────
  let acc = 0, lock = 0;
  track.addEventListener("wheel", (e) => {
    if (reflow.matches) return;              // phones read vertically inside a card
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // horizontal: native paging
    e.preventDefault();
    const now = Date.now();
    if (now < lock) return;
    acc += e.deltaY;
    if (Math.abs(acc) > 60) { acc > 0 ? next() : prev(); acc = 0; lock = now + 650; }
  }, { passive: false });

  // ── contents ──────────────────────────────────────────────────────────
  const list = $("[data-toc-list]");
  let grp = "";
  list.innerHTML = slides.map((s, i) => {
    const g = s.dataset.group, head = g !== grp ? `<p class="toc__grp">${g}</p>` : "";
    grp = g;
    return `${head}<button type="button" class="toc__item" data-i="${i}" aria-current="false"><span class="num">${String(i + 1).padStart(2, "0")}</span><span>${s.dataset.title}</span></button>`;
  }).join("");
  $$(".toc__item", list).forEach((b) => b.addEventListener("click", () => { closeToc(); go(+b.dataset.i); }));
  function openToc() { if (!toc.open) { toc.showModal(); const c = $('.toc__item[aria-current="true"]', toc); (c || $(".toc__item", toc)).focus(); } }
  function closeToc() { if (toc.open) toc.close(); }
  $("[data-toc-open]").addEventListener("click", () => (toc.open ? closeToc() : openToc()));
  $("[data-toc-close]").addEventListener("click", closeToc);
  toc.addEventListener("click", (e) => { if (e.target === toc) closeToc(); }); // backdrop
  toc.addEventListener("close", () => $("[data-toc-open]").focus({ preventScroll: true }));

  // ── start: deep link (#slide-5) or the slide you left ─────────────────
  const m = /^#slide-(\d+)$/.exec(location.hash);
  const start = m ? +m[1] - 1 : 0;
  requestAnimationFrame(() => { fit(); go(start, true); });
  addEventListener("hashchange", () => { const h = /^#slide-(\d+)$/.exec(location.hash); if (h && +h[1] - 1 !== cur) go(+h[1] - 1); });
})();
