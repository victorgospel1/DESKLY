/* BizSuite motion: scroll reveals, count-ups, rotating words, tilt, parallax, sticky header. */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function countUp(el) {
    const end = parseFloat(el.dataset.count), dur = 1600, pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
    if (reduce) { el.textContent = pre + end.toLocaleString("en-NG") + suf; return; }
    const t0 = performance.now();
    const step = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = pre + Math.round(end * e).toLocaleString("en-NG") + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  function initReveal(root = document) {
    root.querySelectorAll("[data-stagger]").forEach((wrap) => {
      const gap = parseFloat(wrap.dataset.stagger) || 90;
      [...wrap.querySelectorAll(":scope > [data-reveal]")].forEach((c, i) => { if (!c.dataset.delay) c.dataset.delay = i * gap; });
    });
    const items = root.querySelectorAll("[data-reveal]:not(.is-in), [data-count], .bz-bars, .bz-draw, .bz-draw-y");
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach((el) => { el.classList.add("is-in"); if (el.dataset.count) countUp(el); }); return;
    }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target; io.unobserve(el);
      setTimeout(() => { el.classList.add("is-in"); if (el.dataset.count && !el.dataset.done) { el.dataset.done = 1; countUp(el); } }, Number(el.dataset.delay) || 0);
    }), { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    items.forEach((el) => io.observe(el));
  }

  function initRotate() {
    document.querySelectorAll("[data-rotate]").forEach((el) => {
      const words = JSON.parse(el.dataset.rotate); el.classList.add("bz-rotate");
      el.innerHTML = words.map((w, i) => `<span class="${i === 0 ? "is-on" : ""}">${w}</span>`).join("");
      if (reduce) return;
      let i = 0; const spans = el.children;
      setInterval(() => { spans[i].className = "is-out"; const prev = i; i = (i + 1) % spans.length; spans[i].className = "is-on";
        setTimeout(() => { if (spans[prev].className === "is-out") spans[prev].className = ""; }, 650); }, 2600);
    });
  }

  function initTilt() {
    if (reduce || window.matchMedia("(hover: none)").matches) return;
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      const max = parseFloat(el.dataset.tilt) || 8;
      el.addEventListener("mousemove", (e) => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg) translateY(-4px)`; });
      el.addEventListener("mouseleave", () => (el.style.transform = ""));
    });
  }

  function initParallax() {
    const els = [...document.querySelectorAll("[data-parallax]")];
    if (reduce || !els.length) return;
    let ticking = false;
    const run = () => { els.forEach((el) => { const r = el.getBoundingClientRect(), s = parseFloat(el.dataset.parallax) || .15;
      el.style.transform = `translate3d(0, ${(r.top + r.height / 2 - innerHeight / 2) * -s}px, 0)`; }); ticking = false; };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true }); run();
  }

  function initHeader() {
    const h = document.querySelector("[data-shrink]"); if (!h) return;
    const on = () => h.classList.toggle("is-scrolled", scrollY > 12); addEventListener("scroll", on, { passive: true }); on();
  }

  function initMarquee() {
    document.querySelectorAll(".bz-marquee-track").forEach((t) => { if (!t.dataset.cloned) { t.dataset.cloned = 1; t.innerHTML += t.innerHTML; } });
  }

  document.addEventListener("DOMContentLoaded", () => { initMarquee(); initRotate(); initReveal(); initTilt(); initParallax(); initHeader(); });
  window.BZMotion = { reveal: initReveal };
})();
