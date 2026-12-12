/* ADVOCATE PRO — motion: GSAP scroll reveals, hero text, parallax, counters, golden particles.
   Honours prefers-reduced-motion and degrades gracefully if GSAP is unavailable. */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const animate = hasGsap && !reduce;
  const isMobile = window.matchMedia("(max-width: 768px)").matches;
  if (animate) {
    document.documentElement.classList.add("js-anim");
    gsap.registerPlugin(ScrollTrigger);
  }

  const FROM = {
    up: { y: 50, opacity: 0 },
    down: { y: -40, opacity: 0 },
    left: { x: -60, opacity: 0 },
    right: { x: 60, opacity: 0 },
    zoom: { scale: .9, opacity: 0 },
    fade: { opacity: 0 }
  };

  function reveal(root = document) {
    const els = [...root.querySelectorAll("[data-reveal]:not([data-revealed])")];
    if (root !== document && root.matches && root.matches("[data-reveal]:not([data-revealed])")) els.unshift(root);
    els.forEach(el => el.setAttribute("data-revealed", ""));
    if (!animate) { els.forEach(el => { el.style.opacity = 1; }); return; }
    ScrollTrigger.batch(els, {
      start: "top 88%",
      once: true,
      onEnter: batch => batch.forEach((el, i) => {
        const type = el.dataset.reveal || "up";
        gsap.fromTo(el, FROM[type] || FROM.up, {
          x: 0, y: 0, scale: 1, opacity: 1, duration: isMobile ? .7 : 1, ease: "power3.out",
          delay: (Number(el.dataset.delay) || 0) + i * .08, clearProps: "transform"
        });
      })
    });
    ScrollTrigger.refresh();
    counters(root);
  }

  function counters(root = document) {
    root.querySelectorAll("[data-count]:not([data-counted])").forEach(el => {
      el.setAttribute("data-counted", "");
      const target = parseFloat(el.dataset.count) || 0;
      const suffix = el.dataset.suffix || "";
      const fmt = v => Math.round(v).toLocaleString("en-IN") + suffix;
      if (!animate || typeof IntersectionObserver === "undefined") { el.textContent = fmt(target); return; }
      el.textContent = fmt(0);
      const io = new IntersectionObserver((entries) => {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        const o = { v: 0 };
        gsap.to(o, { v: target, duration: 2.2, ease: "power2.out", onUpdate: () => { el.textContent = fmt(o.v); } });
      }, { threshold: .4 });
      io.observe(el);
    });
  }

  function heroIntro() {
    const hero = document.querySelector(".hero, .page-banner");
    if (!hero || !animate) return;
    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.from(hero.querySelectorAll(".eyebrow"), { y: 20, opacity: 0, duration: .8 })
      .from(hero.querySelectorAll("h1 .line > span"), { yPercent: 115, duration: 1.2, stagger: .14 }, "-=.4")
      .from(hero.querySelectorAll(".page-banner h1"), { y: 40, opacity: 0, duration: 1 }, "<")
      .from(hero.querySelectorAll(".lead, .breadcrumb"), { y: 24, opacity: 0, duration: .9 }, "-=.7")
      .from(hero.querySelectorAll(".hero-ctas .btn"), { y: 20, opacity: 0, duration: .8, stagger: .12 }, "-=.6")
      .from(hero.querySelectorAll(".hero-badges span"), { y: 16, opacity: 0, duration: .7, stagger: .1 }, "-=.5");
  }

  function parallax() {
    if (!animate || isMobile) return;
    document.querySelectorAll("[data-parallax]").forEach(el => {
      const speed = parseFloat(el.dataset.parallax) || 0.2;
      gsap.fromTo(el, { yPercent: -speed * 40 }, {
        yPercent: speed * 40, ease: "none",
        scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true }
      });
    });
  }

  /* golden particle field on a canvas — light, paused when hidden */
  function particles() {
    const canvas = document.getElementById("particles");
    if (!canvas || reduce) return;
    const ctx = canvas.getContext("2d");
    let w, h, dpr, parts = [], running = true, raf;
    const count = isMobile ? 28 : 70;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn(initial) {
      return { x: Math.random() * w, y: initial ? Math.random() * h : h + 10, r: Math.random() * 1.8 + .4,
        vy: Math.random() * .35 + .12, vx: (Math.random() - .5) * .2, a: Math.random() * .6 + .25, tw: Math.random() * Math.PI * 2 };
    }
    resize();
    for (let i = 0; i < count; i++) parts.push(spawn(true));
    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.y -= p.vy; p.x += p.vx; p.tw += .03;
        if (p.y < -10) Object.assign(p, spawn(false));
        const alpha = p.a * (.6 + .4 * Math.sin(p.tw));
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, `rgba(247,225,154,${alpha})`);
        g.addColorStop(1, "rgba(212,175,55,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }
    frame();
    window.addEventListener("resize", resize);
    const io = new IntersectionObserver(([e]) => {
      const vis = e.isIntersecting && !document.hidden;
      if (vis && !running) { running = true; frame(); } else if (!vis) { running = false; cancelAnimationFrame(raf); }
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { running = false; cancelAnimationFrame(raf); }
      else if (!running) { running = true; frame(); }
    });
  }

  function heroVideo() {
    const video = document.querySelector(".hero-media video");
    const btn = document.querySelector(".video-toggle");
    if (!video) return;
    if (reduce) { video.pause(); video.removeAttribute("autoplay"); if (btn) btn.hidden = true; return; }
    video.muted = true;
    const p = video.play();
    if (p && p.catch) p.catch(() => { /* autoplay blocked: poster image stays visible */ });
    if (!btn) return;
    const sync = () => {
      btn.innerHTML = video.paused ? APL.ICONS.play : APL.ICONS.pause;
      btn.setAttribute("aria-label", t(video.paused ? "common.playVideo" : "common.pauseVideo"));
    };
    btn.addEventListener("click", () => { video.paused ? video.play() : video.pause(); });
    video.addEventListener("play", sync); video.addEventListener("pause", sync);
    document.addEventListener("langchange", sync);
    sync();
  }

  window.APA = { reveal, counters, animate };

  document.addEventListener("DOMContentLoaded", () => {
    // run after layout.js has injected header/footer
    requestAnimationFrame(() => {
      heroIntro();
      reveal();
      parallax();
      particles();
      heroVideo();
    });
  });
})();
