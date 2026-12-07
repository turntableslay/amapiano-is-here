/* ============================================================
   AMAPIANO IS HERE — 2027 sign-up page
   Content lives in js/config.js
   ============================================================ */
(() => {
  "use strict";
  const C = window.AIH || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Links (static in the HTML; config can override) ---------- */
  $("#year").textContent = new Date().getFullYear();
  const L = C.links || {};
  if (L.instagram) $$('a[href*="instagram.com"]').forEach(a => { a.href = L.instagram; });
  if (L.email) { $("#mailLink").href = "mailto:" + L.email; $("#mailLink").textContent = L.email; }
  if (L.presenter) $("#presenterLink").href = L.presenter;

  /* ---------- Nav + sticky sign-up button ---------- */
  const nav = $("#nav");
  const sticky = $("#stickyCta");
  const formCard = $("#join");
  let formVisible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(es => es.forEach(e => { formVisible = e.isIntersecting; onScroll(); }), { threshold: 0.2 }).observe(formCard);
  }
  function onScroll() {
    nav.classList.toggle("is-solid", window.scrollY > 40);
    const pastHero = window.scrollY > window.innerHeight * 0.6;
    sticky.hidden = !(pastHero && !formVisible);
    document.body.classList.toggle("has-sticky", !sticky.hidden);
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Who's played the room: scrolling names, built from the list in the HTML ---------- */
  const rowStyle = { Headliners: ["marquee__row--big", 1], Residents: ["marquee__row--outline", -0.8], Guests: ["marquee__row--gold", 1.25] };
  $("#marquee").innerHTML = $$("#artistList li").map(li => {
    const label = li.dataset.group;
    const names = $$("span", li).map(s => s.textContent);
    const [cls, speed] = rowStyle[label] || ["marquee__row--gold", 1];
    const unit = `<em>${esc(label)}</em>` + names.map(n => `<span>${esc(n)}</span><i></i>`).join("");
    const half = Array(4).fill(unit).join("");
    return `<div class="marquee__row ${cls}" data-speed="${speed}"><div class="marquee__track">${half}${half}</div></div>`;
  }).join("");

  /* ---------- Photo wall: tiles are in the HTML; JS adds motion and the viewer ---------- */
  const gridEl = $("#galleryGrid");
  const flat = $$(".tile", gridEl).sort((a, b) => a.dataset.i - b.dataset.i).map(t => {
    const img = $("img", t);
    return t.dataset.clip
      ? { clip: t.dataset.clip, poster: t.dataset.poster, alt: t.getAttribute("aria-label").replace(/^Open video: /, "") }
      : { full: t.dataset.full, fallback: img ? img.currentSrc || img.src : "", alt: img ? img.alt : "" };
  });

  // pause clips that are off screen
  const vio = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !reduceMotion) e.target.play().catch(() => {}); else e.target.pause();
  }), { threshold: 0.15 }) : null;
  const watchVideos = () => { if (vio) $$("#galleryGrid video").forEach(v => { v.preload = "metadata"; vio.observe(v); }); };
  if (reduceMotion) $$("video").forEach(v => { v.removeAttribute("autoplay"); v.pause(); });

  const reels = $$(".reel").map(el => ({
    el, viewport: $(".reel__viewport", el), track: $(".reel__track", el),
    dir: parseFloat(el.dataset.dir), travel: 0, cur: null, target: 0
  }));
  function layoutReels() {
    if (reduceMotion) return;
    reels.forEach(r => {
      $$(".is-clone", r.track).forEach(n => n.remove());
      const originals = $$(".tile", r.track);
      const setW = r.track.scrollWidth, vw = r.viewport.clientWidth;
      if (!setW || !vw) return;
      const need = Math.max(vw * 2, setW + vw * 0.5);
      let total = setW, copies = 0;
      while (total < need && copies++ < 6) {
        originals.forEach(t => {
          const c = t.cloneNode(true);
          c.classList.add("is-clone"); c.tabIndex = -1; c.setAttribute("aria-hidden", "true");
          r.track.appendChild(c);
        });
        total += setW;
      }
      total = r.track.scrollWidth;
      r.travel = Math.min(total - vw, Math.max(setW - vw + 80, vw * 0.4));
      r.cur = null;
    });
    watchVideos();
  }
  layoutReels();
  watchVideos();
  let reelTimer;
  window.addEventListener("resize", () => { clearTimeout(reelTimer); reelTimer = setTimeout(layoutReels, 200); });

  /* ---------- Lightbox ---------- */
  const lb = $("#lightbox"), lbMedia = $("#lbMedia"), lbCap = $("#lbCap");
  let lbIndex = 0, lastFocus = null;
  function showLb(i) {
    lbIndex = (i + flat.length) % flat.length;
    const g = flat[lbIndex];
    lbMedia.innerHTML = g.clip
      ? `<video src="${esc(g.clip)}" poster="${esc(g.poster || "")}" muted loop playsinline autoplay controls></video>`
      : `<picture><source type="image/webp" srcset="${esc(g.full)}"><img src="${esc(g.fallback)}" alt="${esc(g.alt)}"></picture>`;
    lbCap.textContent = `${lbIndex + 1} of ${flat.length}`;
  }
  function openLb(i) {
    lastFocus = document.activeElement;
    showLb(i); lb.hidden = false; document.body.style.overflow = "hidden";
    $(".lightbox__close", lb).focus();
  }
  function closeLb() { lb.hidden = true; lbMedia.innerHTML = ""; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }
  gridEl.addEventListener("click", e => { const t = e.target.closest(".tile"); if (t) openLb(+t.dataset.i); });
  $(".lightbox__close", lb).addEventListener("click", closeLb);
  $(".lightbox__nav--prev", lb).addEventListener("click", () => showLb(lbIndex - 1));
  $(".lightbox__nav--next", lb).addEventListener("click", () => showLb(lbIndex + 1));
  lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") showLb(lbIndex - 1);
    if (e.key === "ArrowRight") showLb(lbIndex + 1);
    if (e.key === "Tab") {
      const f = $$("button", lb).filter(b => b.offsetParent !== null);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let tx = null;
  lb.addEventListener("touchstart", e => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", e => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 45) showLb(lbIndex + (dx < 0 ? 1 : -1));
    tx = null;
  });

  /* ---------- Playlist ---------- */
  const player = $("#player");
  const follow = $("#spotifyFollow");
  const m = (C.spotifyPlaylistUrl || "").match(/playlist[/:]([A-Za-z0-9]+)/);
  const vinyl = (title, line) => `<div class="player__empty"><div><div class="player__vinyl" aria-hidden="true"></div><p><strong>${title}</strong></p><p style="margin:0 auto">${line}</p></div></div>`;
  if (m) {
    const url = `https://open.spotify.com/playlist/${m[1]}`;
    follow.href = url;
    $$('a[href*="open.spotify.com/playlist"]').forEach(a => { a.href = url; });
    player.innerHTML = C.preview
      ? vinyl("The Amapiano Is Here playlist", `The Spotify player shows here on the live site. <a href="${url}" target="_blank" rel="noopener">Open it on Spotify</a>.`)
      : `<iframe title="Amapiano Is Here playlist on Spotify" style="border-radius:12px" src="https://open.spotify.com/embed/playlist/${m[1]}?utm_source=generator" width="100%" height="352" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
  } else {
    $("#playlist").remove();
  }

  /* ---------- Gentle motion: photo rows + name rows follow the scroll ---------- */
  const marqueeRows = $$(".marquee__row").map(row => ({ track: $(".marquee__track", row), speed: parseFloat(row.dataset.speed) || 1, off: 0 }));
  marqueeRows.forEach(r => { if (r.speed < 0) r.off = -r.track.scrollWidth / 2; });
  let lastY = window.scrollY, boost = 0, dir = -1;
  function updateReelTargets() {
    const vh = window.innerHeight;
    reels.forEach(r => {
      const rect = r.el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
      r.target = r.dir < 0 ? -r.travel * p : -r.travel * (1 - p);
      if (r.cur === null) r.cur = r.target;
    });
  }
  window.addEventListener("scroll", () => {
    const y = window.scrollY, v = y - lastY;
    lastY = y;
    if (v) { dir = v > 0 ? -1 : 1; boost = Math.max(boost, Math.min(Math.abs(v), 120) * 0.35); }
    if (!reduceMotion) updateReelTargets();
  }, { passive: true });
  if (!reduceMotion) {
    updateReelTargets();
    let prev = performance.now();
    const loop = now => {
      const dt = Math.min(48, now - prev) / 16.67; prev = now;
      boost *= Math.pow(0.9, dt);
      reels.forEach(r => {
        if (r.cur === null) return;
        r.cur += (r.target - r.cur) * Math.min(1, 0.12 * dt);
        r.track.style.transform = `translate3d(${r.cur.toFixed(1)}px, 0, 0)`;
      });
      marqueeRows.forEach(r => {
        const half = r.track.scrollWidth / 2 || 1;
        r.off += dir * r.speed * (0.9 + boost * 0.8) * dt;
        if (r.off <= -half) r.off += half;
        if (r.off > 0) r.off -= half;
        r.track.style.transform = `translate3d(${r.off.toFixed(1)}px, 0, 0)`;
      });
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- Sign-up form: Cymbal widget ----------
     Cymbal renders its form in a frame from app.cymbal.co. Fields, button, colours,
     consent text and the thank-you message are set in Cymbal's form editor. */
  const CYM = Object.assign({ pageId: 130661, atomFormId: 1700, elementId: "cymbal-form-widget-74591773" }, C.cymbal || {});
  const cymLoading = $("#cymbalLoading"), cymFallback = $("#cymbalFallback"), cymMount = $("#" + CYM.elementId);
  let cymStarted = false;
  function startCymbal() {
    if (cymStarted || !window.LegoFormWidget) return;
    cymStarted = true;
    try {
      window.LegoFormWidget.create({ pageId: CYM.pageId, atomFormId: CYM.atomFormId, elementId: CYM.elementId });
    } catch (err) { showCymFallback(); return; }
    // hide the loader once Cymbal's frame appears (now or after it renders)
    const ready = () => {
      const f = cymMount.querySelector("iframe");
      if (!f) return false;
      f.title = "Amapiano Is Here 2027 sign-up form";
      f.addEventListener("load", () => { cymLoading.hidden = true; }, { once: true });
      setTimeout(() => { cymLoading.hidden = true; }, 2500);
      return true;
    };
    if (!ready()) {
      const mo = new MutationObserver(() => { if (ready()) mo.disconnect(); });
      mo.observe(cymMount, { childList: true, subtree: true });
    }
  }
  function showCymFallback() { if (cymMount.querySelector("iframe")) return; cymLoading.hidden = true; cymFallback.hidden = false; }
  if (C.preview) {
    cymLoading.querySelector("span:last-child").textContent = "The Cymbal sign-up form appears here on the live site.";
    cymLoading.querySelector(".cymbal__spinner").remove();
  } else {
    const s = $("#cymbalScript");
    if (window.LegoFormWidget) startCymbal();
    else if (s) { s.addEventListener("load", startCymbal); s.addEventListener("error", showCymFallback); }
    setTimeout(() => { startCymbal(); showCymFallback(); }, 10000);
  }

  onScroll();
})();
