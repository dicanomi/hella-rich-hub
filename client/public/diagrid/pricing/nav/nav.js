/* Review switch shared by the presentation and both option pages.
   <script src=".../nav/nav.js" data-root="../" data-view="a" defer></script> */
(() => {
  "use strict";
  if (window.name.startsWith("comp")) return; // still previews inside slides
  const me = document.currentScript;
  const root = me.dataset.root || "";
  const view = me.dataset.view || "deck";
  const lastSlide = () => { try { return sessionStorage.getItem("diagrid-slide") || ""; } catch (e) { return ""; } };

  const items = [
    { v: "deck", label: "Presentation", href: () => root + "index.html" + (lastSlide() ? "#slide-" + lastSlide() : "") },
    { v: "a", label: "Option A", tag: "REC", href: () => root + "option-a/index.html" },
    { v: "b", label: "Option B", href: () => root + "option-b/index.html" },
  ];
  const nav = document.createElement("nav");
  nav.className = "topnav"; nav.setAttribute("aria-label", "Pricing review");
  nav.innerHTML = '<span class="topnav__thumb" aria-hidden="true"></span>' + items.map((it) =>
    `<a href="${it.href()}" data-v="${it.v}"${it.v === view ? ' aria-current="page"' : ""}>${it.label}${it.tag ? ` <span class="topnav__tag">${it.tag}</span>` : ""}</a>`).join("");
  document.body.prepend(nav);
  if (view !== "deck") document.body.classList.add("has-topnav");

  // keep the Presentation link pointing at the slide you left
  const deckLink = nav.querySelector('[data-v="deck"]');
  deckLink.addEventListener("pointerenter", () => { deckLink.href = items[0].href(); });
  deckLink.addEventListener("focus", () => { deckLink.href = items[0].href(); });
  deckLink.addEventListener("click", () => { deckLink.href = items[0].href(); });

  const thumb = nav.querySelector(".topnav__thumb");
  const place = (el, instant) => {
    if (instant) thumb.style.transition = "none";
    thumb.style.width = el.offsetWidth + "px";
    thumb.style.transform = `translateX(${el.offsetLeft}px)`;
    if (instant) requestAnimationFrame(() => (thumb.style.transition = ""));
  };
  const cur = nav.querySelector("[aria-current]");
  place(cur, true);
  if (document.fonts) document.fonts.ready.then(() => place(cur, true));
  // the thumb slides to the target before the page changes, so the switch feels continuous
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", (e) => {
    if (a === cur || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    place(a);
    cur.removeAttribute("aria-current"); a.setAttribute("aria-current", "page");
    setTimeout(() => { location.href = a.href; }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 180);
  }));

  // option pages: tuck away while scrolling down, return on scroll up or near the top
  if (view !== "deck") {
    let y = scrollY, ticking = false;
    addEventListener("scroll", () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const ny = scrollY, d = ny - y;
        if (ny < 80 || d < -6) nav.classList.remove("is-hidden");
        else if (d > 6) nav.classList.add("is-hidden");
        y = ny; ticking = false;
      });
    }, { passive: true });
    nav.addEventListener("focusin", () => nav.classList.remove("is-hidden"));
  }
})();
