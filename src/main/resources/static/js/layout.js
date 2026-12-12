/* ADVOCATE PRO — language engine, shared header/footer, disclaimer, navigation behaviour. */
(function () {
  const { T } = window.I18N;
  const LANG_KEY = "ap_lang";
  let lang = localStorage.getItem(LANG_KEY) === "hi" ? "hi" : "en";

  /* ---------- i18n ---------- */
  function t(key, vars) {
    const e = T[key];
    let s = e ? (e[lang === "hi" ? 1 : 0] || e[0]) : key;
    if (vars) Object.keys(vars).forEach(k => { s = s.replace("{" + k + "}", vars[k]); });
    return s;
  }
  /** Pick the language variant of a [en, hi] pair or an object with en/hi fields. */
  function pick(pair) { return Array.isArray(pair) ? (lang === "hi" ? pair[1] || pair[0] : pair[0]) : pair; }
  function field(obj, base) {
    if (!obj) return "";
    const hi = obj[base + "Hi"], en = obj[base + "En"];
    return lang === "hi" ? (hi && String(hi).trim() ? hi : en) : en;
  }
  function applyI18n(root = document) {
    root.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll("[data-i18n-html]").forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    root.querySelectorAll("[data-i18n-placeholder]").forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    root.querySelectorAll("[data-i18n-aria]").forEach(el => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
    root.querySelectorAll("[data-i18n-title]").forEach(el => { el.title = t(el.dataset.i18nTitle); });
  }
  function setLang(l) {
    lang = l === "hi" ? "hi" : "en";
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
    applyI18n();
    document.querySelectorAll(".lang-switch button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    const pt = document.body.dataset.titleKey;
    if (pt) document.title = t(pt) + " | Advocate Pro";
    document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
  }
  window.t = t;
  window.APL = { t, pick, field, applyI18n, setLang, get lang() { return lang; } };
  document.documentElement.lang = lang;

  /* ---------- icons ---------- */
  const P = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICONS = {
    scale: P('<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 006 0L5 7zM19 7l-3 7a3 3 0 006 0l-3-7zM12 3l-1 2h2z"/>'),
    gavel: P('<path d="M14 4l6 6M11 7l6 6M8.5 9.5l6 6M12.5 5.5l-4 4M17.5 10.5l-4 4M10 13l-7 7M3 21h9"/>'),
    family: P('<circle cx="8" cy="6" r="2.5"/><circle cx="16" cy="6" r="2.5"/><circle cx="12" cy="13" r="2"/><path d="M4 21v-5a4 4 0 014-4M20 21v-5a4 4 0 00-4-4M9 21v-2a3 3 0 016 0v2"/>'),
    rings: P('<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M9 6l1.5-3h3L15 6"/>'),
    home: P('<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>'),
    briefcase: P('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M3 13h18"/>'),
    book: P('<path d="M4 4h6a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-6a3 3 0 00-3 3v13a2 2 0 012-2h7z"/>'),
    shield: P('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
    clock: P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    user: P('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>'),
    chat: P('<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/>'),
    doc: P('<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
    phone: P('<path d="M5 3h4l2 5-2.5 1.5a11 11 0 005 5L15 12l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2"/>'),
    mail: P('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
    pin: P('<path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
    arrow: P('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    search: P('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
    quote: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 7H6a3 3 0 00-3 3v4h5v-4H5.5A1.5 1.5 0 017 8.5h3zm11 0h-4a3 3 0 00-3 3v4h5v-4h-2.5A1.5 1.5 0 0118 8.5h3z"/></svg>',
    globe: P('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>'),
    lock: P('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>'),
    video: P('<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>'),
    handshake: P('<path d="M2 12l4-4 4 2 3-2 3 1 6 5-3 3M8 14l2 2M11 13l3 3M14 12l3 3M2 12l4 4"/>'),
    search2: P('<circle cx="11" cy="11" r="7"/><path d="M11 8v6M8 11h6"/>'),
    pen: P('<path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3"/>'),
    bell: P('<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 20a2 2 0 004 0"/>'),
    up: P('<path d="M12 19V5M6 11l6-6 6 6"/>'),
    play: P('<path d="M7 5l12 7-12 7z"/>'),
    pause: P('<path d="M8 5v14M16 5v14"/>'),
    fb: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8h3V4h-3a4 4 0 00-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8z"/></svg>',
    ig: P('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>'),
    li: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9h4v12H4zM6 3a2 2 0 110 4 2 2 0 010-4zM10 9h4v2c.6-1 2-2.2 4-2.2 4 0 4 2.7 4 6.2v6h-4v-5.4c0-1.6 0-3.4-2-3.4s-2.3 1.5-2.3 3.3V21h-4z"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 3h3.3l-7.2 8.2L22 21h-6.6l-5.2-6.8L4.3 21H1l7.7-8.8L1 3h6.8l4.7 6.2zm-1.1 16h1.8L7.7 4.9H5.8z"/></svg>',
    yt: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 7.5a3 3 0 00-2-2C19 5 12 5 12 5s-7 0-9 .5a3 3 0 00-2 2A31 31 0 001 12a31 31 0 00.5 4.5 3 3 0 002 2c2 .5 9 .5 9 .5s7 0 9-.5a3 3 0 002-2A31 31 0 0023 12a31 31 0 00-.5-4.5zM10 15.5v-7l6 3.5z"/></svg>'
  };
  const AREA_ICON = { criminal: "gavel", civil: "scale", family: "family", divorce: "rings", property: "home", corporate: "briefcase" };
  const AREA_PAGE = { criminal: "criminal-law.html", civil: "civil-law.html", family: "family-law.html", divorce: "divorce-matters.html", property: "property-disputes.html", corporate: "corporate-law.html" };
  window.APL.ICONS = ICONS;
  window.APL.AREA_ICON = AREA_ICON;
  window.APL.AREA_PAGE = AREA_PAGE;

  const LOGO = `<svg class="brand-mark" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e19a"/><stop offset=".45" stop-color="#d4af37"/><stop offset="1" stop-color="#a8842a"/></linearGradient></defs><circle cx="24" cy="24" r="22.5" fill="#081227" stroke="url(#lg)" stroke-width="1.5"/><path d="M24 11v26M17 37h14M13 17h22M13 17l-4 9a4 4 0 008 0l-4-9zM35 17l-4 9a4 4 0 008 0l-4-9z" fill="none" stroke="url(#lg)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  /* ---------- settings (public) ---------- */
  let settingsPromise;
  function settings() {
    if (!settingsPromise) settingsPromise = AP.api.get("/api/public/settings").catch(() => ({}));
    return settingsPromise;
  }
  window.APL.settings = settings;

  /* ---------- header ---------- */
  function header() {
    const page = document.body.dataset.page || "";
    const user = AP.Auth.user();
    const act = (p) => (page === p ? " active" : "");
    const areaLinks = window.I18N.AREAS.map(a => `<li><a href="/${AREA_PAGE[a]}" data-i18n="area.${a}"></a></li>`).join("");
    const authItems = user
      ? `<li><a class="nav-link" href="${AP.Auth.homeFor(user)}" data-i18n="${user.role === "CLIENT" ? "nav.portal" : "nav.dashboard"}"></a></li>
         <li><button type="button" class="nav-link" data-action="logout" data-i18n="nav.logout"></button></li>`
      : `<li><a class="nav-link${act("login")}" href="login.html" data-i18n="nav.login"></a></li>`;
    return `
    <a class="skip-link" href="#main" data-i18n="nav.skip"></a>
    <header class="site-header" id="siteHeader">
      <div class="nav-wrap">
        <a class="brand" href="index.html" aria-label="Advocate Pro">${LOGO}<span>ADVOCATE PRO<small data-i18n="brand.tag"></small></span></a>
        <nav aria-label="Main">
          <ul class="nav-menu" id="navMenu">
            <li><a class="nav-link${act("home")}" href="index.html" data-i18n="nav.home"></a></li>
            <li class="has-dropdown"><button type="button" class="nav-link${act("about") || act("profile") || act("team")}" aria-expanded="false" data-dropdown><span data-i18n="nav.about"></span> <span aria-hidden="true">▾</span></button>
              <ul class="dropdown">
                <li><a href="about.html" data-i18n="nav.about"></a></li>
                <li><a href="advocate-profile.html" data-i18n="nav.profile"></a></li>
                <li><a href="team.html" data-i18n="nav.team"></a></li>
              </ul></li>
            <li class="has-dropdown"><button type="button" class="nav-link${act("practice")}" aria-expanded="false" data-dropdown><span data-i18n="nav.practice"></span> <span aria-hidden="true">▾</span></button>
              <ul class="dropdown"><li><a href="practice-areas.html" data-i18n="nav.allPractice"></a></li>${areaLinks}</ul></li>
            <li><a class="nav-link${act("blog")}" href="blog.html" data-i18n="nav.blog"></a></li>
            <li><a class="nav-link${act("faq")}" href="faq.html" data-i18n="nav.faq"></a></li>
            <li><a class="nav-link${act("inquiry")}" href="case-inquiry.html" data-i18n="nav.inquiry"></a></li>
            <li><a class="nav-link${act("contact")}" href="contact.html" data-i18n="nav.contact"></a></li>
            ${authItems}
            <li class="mobile-only" style="margin-top:14px"><a class="btn btn-gold btn-block" href="appointment.html" data-i18n="nav.book"></a></li>
          </ul>
        </nav>
        <div class="nav-actions">
          <div class="lang-switch" role="group" aria-label="Language / भाषा">
            <button type="button" class="hi-btn" data-lang="hi" aria-pressed="false">हिंदी</button>
            <button type="button" data-lang="en" aria-pressed="false">English</button>
          </div>
          <a class="btn btn-gold btn-sm btn-book" href="appointment.html" data-i18n="nav.book"></a>
          <button type="button" class="menu-toggle" id="menuToggle" aria-controls="navMenu" aria-expanded="false" data-i18n-aria="nav.menu"><span></span><span></span><span></span></button>
        </div>
      </div>
    </header>`;
  }

  /* ---------- footer ---------- */
  function footer() {
    const areaLinks = window.I18N.AREAS.map(a => `<li><a href="/${AREA_PAGE[a]}" data-i18n="area.${a}"></a></li>`).join("");
    return `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-about">
            <a class="brand" href="index.html">${LOGO}<span>ADVOCATE PRO<small data-i18n="brand.tag"></small></span></a>
            <p data-i18n="foot.about"></p>
            <div class="socials" id="footSocials"></div>
          </div>
          <div><h4 data-i18n="foot.quick"></h4><ul class="footer-links">
            <li><a href="about.html" data-i18n="nav.about"></a></li>
            <li><a href="team.html" data-i18n="nav.team"></a></li>
            <li><a href="appointment.html" data-i18n="nav.book"></a></li>
            <li><a href="case-inquiry.html" data-i18n="nav.inquiry"></a></li>
            <li><a href="blog.html" data-i18n="nav.blog"></a></li>
            <li><a href="faq.html" data-i18n="nav.faq"></a></li>
            <li><a href="register.html" data-i18n="nav.register"></a></li>
          </ul></div>
          <div><h4 data-i18n="foot.practice"></h4><ul class="footer-links">${areaLinks}</ul></div>
          <div><h4 data-i18n="foot.contact"></h4>
            <ul class="info-list" style="gap:16px">
              <li>${ICONS.pin}<span data-setting="address"></span></li>
              <li>${ICONS.phone}<a data-setting="phone" href="#"></a></li>
              <li data-wa-item hidden><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.7 11.8 11.8 0 004.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.3-.2-.5-.3z"/></svg><a data-setting="whatsapp" target="_blank" rel="noopener" href="#"></a></li>
              <li>${ICONS.mail}<a data-setting="email" href="#"></a></li>
              <li>${ICONS.clock}<span data-setting="hours"></span></li>
            </ul>
          </div>
        </div>
        <p class="footer-disclaimer" data-i18n="foot.disclaimer"></p>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} Advocate Pro. <span data-i18n="foot.rights"></span></span>
          <span><a href="privacy-policy.html" data-i18n="foot.privacy"></a> · <a href="terms.html" data-i18n="foot.terms"></a> · <a href="credits.html" data-i18n="foot.credits"></a></span>
        </div>
      </div>
    </footer>
    <a class="wa-float" id="waFloat" hidden target="_blank" rel="noopener" aria-label="WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.7 11.8 11.8 0 004.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.3-.2-.5-.3z"/></svg></a>
    <button type="button" class="back-to-top" id="backTop" data-i18n-aria="common.backTop">${ICONS.up}</button>
    <div class="modal-backdrop" id="discModal" role="dialog" aria-modal="true" aria-labelledby="discTitle">
      <div class="modal">
        <h2 id="discTitle" data-i18n="disc.title"></h2>
        <p data-i18n="disc.p1"></p>
        <ul class="check-list" style="margin-bottom:0"><li data-i18n="disc.l1"></li><li data-i18n="disc.l2"></li><li data-i18n="disc.l3"></li></ul>
        <div class="modal-actions">
          <button type="button" class="btn btn-gold" id="discAgree" data-i18n="disc.agree"></button>
          <a class="btn btn-outline" href="https://www.google.com" rel="noopener" data-i18n="disc.leave"></a>
        </div>
      </div>
    </div>`;
  }

  /* fill contact details anywhere on the page from settings */
  function fillSettings(s) {
    const phone = s.phone || "", email = s.email || "";
    document.querySelectorAll('[data-setting="phone"]').forEach(el => { el.textContent = phone; if (el.tagName === "A") el.href = "tel:" + phone.replace(/[^\d+]/g, ""); });
    document.querySelectorAll('[data-setting="email"]').forEach(el => { el.textContent = email; if (el.tagName === "A") el.href = "mailto:" + email; });
    document.querySelectorAll('[data-setting="address"]').forEach(el => { el.textContent = (lang === "hi" ? s.addressHi : s.addressEn) || s.addressEn || ""; });
    document.querySelectorAll('[data-setting="hours"]').forEach(el => { el.textContent = (lang === "hi" ? s.officeHoursHi : s.officeHoursEn) || ""; });
    // WhatsApp: digits only; a 10-digit Indian mobile number gets the 91 country code.
    let wa = String(s.whatsapp || "").replace(/\D/g, "");
    if (wa.length === 10) wa = "91" + wa;
    const waUrl = wa ? "https://wa.me/" + wa : "";
    document.querySelectorAll('[data-setting="whatsapp"]').forEach(el => { el.textContent = wa ? "WhatsApp: +" + wa.replace(/^91(\d{5})(\d{5})$/, "91 $1 $2") : ""; el.href = waUrl || "#"; });
    document.querySelectorAll("[data-wa-item]").forEach(el => { el.hidden = !wa; });
    const waBtn = document.getElementById("waFloat");
    if (waBtn) { waBtn.hidden = !wa; if (wa) waBtn.href = waUrl; }
    const soc = document.getElementById("footSocials");
    if (soc) {
      const map = [["facebook", "fb", "Facebook"], ["instagram", "ig", "Instagram"], ["linkedin", "li", "LinkedIn"], ["twitter", "x", "X"], ["youtube", "yt", "YouTube"]];
      soc.innerHTML = map.filter(([k]) => /^https?:\/\//.test(s[k] || ""))
        .map(([k, ic, label]) => `<a href="${AP.esc(s[k])}" target="_blank" rel="noopener" aria-label="${label}">${ICONS[ic]}</a>`).join("");
    }
  }
  window.APL.fillSettings = fillSettings;

  /* ---------- behaviour ---------- */
  function initHeader() {
    const hdr = document.getElementById("siteHeader");
    const toggle = document.getElementById("menuToggle");
    const menu = document.getElementById("navMenu");
    let lastY = 0;
    const onScroll = () => {
      const y = window.scrollY;
      hdr.classList.toggle("scrolled", y > 40);
      hdr.classList.toggle("hide", y > 400 && y > lastY && !menu.classList.contains("open"));
      lastY = y;
      document.getElementById("backTop").classList.toggle("show", y > 700);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toggle.addEventListener("click", () => {
      const open = !menu.classList.contains("open");
      menu.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });
    menu.addEventListener("click", (e) => {
      const dd = e.target.closest("[data-dropdown]");
      if (dd) {
        const li = dd.parentElement;
        const open = !li.classList.contains("open");
        menu.querySelectorAll(".has-dropdown.open").forEach(x => { if (x !== li) { x.classList.remove("open"); x.firstElementChild.setAttribute("aria-expanded", "false"); } });
        li.classList.toggle("open", open);
        dd.setAttribute("aria-expanded", String(open));
        return;
      }
      if (e.target.closest("a") && menu.classList.contains("open")) { menu.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; }
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".has-dropdown")) menu.querySelectorAll(".has-dropdown.open").forEach(x => { x.classList.remove("open"); x.firstElementChild.setAttribute("aria-expanded", "false"); });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        menu.querySelectorAll(".has-dropdown.open").forEach(x => x.classList.remove("open"));
        if (menu.classList.contains("open")) toggle.click();
      }
    });
    document.querySelectorAll(".lang-switch button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));
    document.querySelectorAll('[data-action="logout"]').forEach(b => b.addEventListener("click", () => { AP.Auth.clear(); location.href = "index.html"; }));
    document.getElementById("backTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  function initDisclaimer() {
    const modal = document.getElementById("discModal");
    if (localStorage.getItem("ap_disclaimer") === "1") return;
    modal.classList.add("show");
    const btn = document.getElementById("discAgree");
    setTimeout(() => btn.focus(), 50);
    btn.addEventListener("click", () => { localStorage.setItem("ap_disclaimer", "1"); modal.classList.remove("show"); });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const h = document.getElementById("site-header");
    const f = document.getElementById("site-footer");
    if (h) h.outerHTML = header();
    if (f) f.outerHTML = footer();
    // replace inline icon placeholders: <i data-icon="gavel"></i>
    document.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = ICONS[el.dataset.icon] || ""; });
    setLang(lang);
    if (document.getElementById("siteHeader")) { initHeader(); initDisclaimer(); }
    settings().then(s => { fillSettings(s); document.addEventListener("langchange", () => fillSettings(s)); });
  });
})();
