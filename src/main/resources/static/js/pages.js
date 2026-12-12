/* ADVOCATE PRO — page logic for the public website. Each page sets <body data-page="...">. */
(function () {
  const { api, Auth, esc, sanitize, toast, qs, fmtDate } = window.AP;
  const L = window.APL;
  const { PRACTICE, FAQ, AREAS } = window.I18N;
  const t = (k, v) => L.t(k, v);
  const onLang = (fn) => document.addEventListener("langchange", fn);
  const $ = (s, r = document) => r.querySelector(s);

  /* ---------- reusable renderers ---------- */
  function practiceCards(el, opts = {}) {
    const render = () => {
      el.innerHTML = AREAS.map((a, i) => `
        <article class="card" data-reveal="up">
          <span class="card-num">0${i + 1}</span>
          <div class="icon-badge">${L.ICONS[L.AREA_ICON[a]]}</div>
          <h3>${esc(t("area." + a))}</h3>
          <p>${esc(t("pa." + a))}</p>
          <a class="card-link" href="/${L.AREA_PAGE[a]}">${esc(t("common.learnMore"))} ${L.ICONS.arrow}</a>
        </article>`).join("");
      window.APA.reveal(el);
    };
    render(); onLang(render);
  }

  function teamCard(a) {
    return `
      <article class="card team-card" data-reveal="up">
        <div class="team-photo"><img src="${esc(a.photoUrl || "assets/img/justice-statue.jpg")}" alt="${esc(L.field(a, "name"))}" loading="lazy" width="600" height="750"></div>
        <div class="team-body">
          <h3>${esc(L.field(a, "name"))}</h3>
          <div class="team-role">${esc(L.field(a, "designation"))}</div>
          <p class="team-spec">${esc(L.field(a, "specialization"))}</p>
          <a class="btn btn-outline btn-sm" href="advocate-profile.html?id=${a.id}">${esc(t("common.viewProfile"))}</a>
        </div>
      </article>`;
  }

  let advocatesCache;
  function advocates() {
    if (!advocatesCache) advocatesCache = api.get("/api/public/advocates");
    return advocatesCache;
  }

  async function teamGrid(el, { limit, searchInput } = {}) {
    el.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>';
    try {
      const list = await advocates();
      const render = () => {
        const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
        let items = list.filter(a => !q || [a.nameEn, a.nameHi, a.specializationEn, a.specializationHi, a.designationEn]
          .some(v => (v || "").toLowerCase().includes(q)));
        if (limit) items = items.slice(0, limit);
        el.innerHTML = items.length ? items.map(teamCard).join("") : `<div class="empty-state" style="grid-column:1/-1">${esc(t("team.empty"))}</div>`;
        window.APA.reveal(el);
      };
      render(); onLang(render);
      if (searchInput) searchInput.addEventListener("input", render);
    } catch (e) {
      el.innerHTML = `<div class="empty-state" style="grid-column:1/-1">${esc(e.message)}</div>`;
    }
  }

  function catLabel(c) { const k = "blog.cat." + c; return window.I18N.T[k] ? t(k) : (c || ""); }

  function postCard(p) {
    return `
      <article class="card post-card" data-reveal="up">
        <a class="post-thumb" href="blog-details.html?slug=${encodeURIComponent(p.slug)}" tabindex="-1" aria-hidden="true">
          <img src="${esc(p.imageUrl || "assets/img/books-3.jpg")}" alt="" loading="lazy" width="800" height="500">
          ${p.category ? `<span class="post-cat">${esc(catLabel(p.category))}</span>` : ""}
        </a>
        <div class="post-body">
          <div class="post-meta">${esc(fmtDate(p.publishedDate, L.lang))}</div>
          <h3><a href="blog-details.html?slug=${encodeURIComponent(p.slug)}">${esc(L.field(p, "title"))}</a></h3>
          <p class="muted">${esc(L.field(p, "excerpt"))}</p>
          <a class="card-link" href="blog-details.html?slug=${encodeURIComponent(p.slug)}">${esc(t("common.readMore"))} ${L.ICONS.arrow}</a>
        </div>
      </article>`;
  }

  async function latestPosts(el, limit = 3, exclude) {
    try {
      const list = (await api.get("/api/public/blog")).filter(p => p.slug !== exclude).slice(0, limit);
      const render = () => { el.innerHTML = list.length ? list.map(postCard).join("") : `<div class="empty-state" style="grid-column:1/-1">${esc(t("blog.empty"))}</div>`; window.APA.reveal(el); };
      render(); onLang(render);
    } catch (e) { el.innerHTML = `<div class="empty-state" style="grid-column:1/-1">${esc(e.message)}</div>`; }
  }

  function mapEmbed(el, s) {
    if (!el) return;
    const q = encodeURIComponent(s.mapQuery || "New Delhi");
    el.innerHTML = `<iframe src="https://maps.google.com/maps?q=${q}&z=16&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="${esc(t("loc.mapTitle"))}"></iframe>`;
    const dir = document.querySelector("[data-directions]");
    if (dir) dir.href = "https://www.google.com/maps/search/?api=1&query=" + q;
  }

  function stats(el, s) {
    if (!el) return;
    const items = [["statYears", "stats.years", "+"], ["statCases", "stats.cases", "+"], ["statClients", "stats.clients", "+"], ["statAdvocates", "stats.advocates", ""]];
    const render = () => {
      el.innerHTML = items.map(([k, label, suf]) => `
        <div class="stat" data-reveal="up"><div class="stat-num text-gold" data-count="${Number(s[k]) || 0}" data-suffix="${suf}">0</div>
        <div class="stat-label">${esc(t(label))}</div></div>`).join("");
      window.APA.reveal(el);
    };
    render();
    onLang(() => el.querySelectorAll(".stat-label").forEach((lb, i) => { lb.textContent = t(items[i][1]); }));
    const note = document.getElementById("statsNote");
    if (note) note.hidden = String(s.statsAreSample) !== "true";
  }

  // Seeded demo profiles carry "(Sample Profile)" in their designation; real profiles get no sample badge.
  const isSample = a => /sample profile/i.test(a.designationEn || "");

  async function featuredAdvocate(el) {
    try {
      const list = await advocates();
      const a = list.find(x => x.featured) || list[0];
      if (!a) { el.closest("section").hidden = true; return; }
      const render = () => {
        el.innerHTML = `
          <div class="frame frame-gold intro-photo" data-reveal="left"><img src="${esc(a.photoUrl)}" alt="${esc(L.field(a, "name"))}" loading="lazy" width="600" height="750"></div>
          <div data-reveal="right">
            <span class="eyebrow">${esc(t("intro.eyebrow"))}</span>
            <h2 class="section-title">${esc(t("intro.title"))}</h2>
            <p>${esc(t("intro.p1"))}</p>
            <h3 style="margin:24px 0 4px">${esc(L.field(a, "name"))}</h3>
            <div class="team-role">${esc(L.field(a, "designation"))}</div>
            <p class="team-spec">${esc(L.field(a, "specialization"))}</p>
            ${isSample(a) ? `<span class="sample-tag">${esc(t("common.sample"))}</span><p class="muted" style="font-size:.88rem">${esc(t("intro.p2"))}</p>` : ""}
            ${a.email ? `<p style="margin:6px 0 0"><a href="mailto:${esc(a.email)}">${esc(a.email)}</a></p>` : ""}
            <div class="hero-ctas"><a class="btn btn-gold" href="advocate-profile.html?id=${a.id}">${esc(t("common.viewProfile"))}</a>
            <a class="btn btn-outline" href="appointment.html?advocate=${a.id}">${esc(t("nav.book"))}</a></div>
          </div>`;
        window.APA.reveal(el);
      };
      render(); onLang(render);
    } catch { el.closest("section").hidden = true; }
  }

  /* ---------- forms ---------- */
  const PHONE_RE = /^[0-9+\-\s]{7,20}$/;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setFieldError(form, name, msg) {
    const input = form.elements[name];
    if (!input) return false;
    const field = (input.length && !input.tagName ? input[0] : input).closest(".field, .checkbox");
    if (!field) return false;
    field.classList.toggle("invalid", !!msg);
    let err = field.querySelector(".field-error");
    if (!err) { err = document.createElement("span"); err.className = "field-error"; field.appendChild(err); }
    err.textContent = msg || "";
    return true;
  }

  function validate(form) {
    let ok = true;
    [...form.elements].forEach(el => {
      if (!el.name || el.type === "submit" || el.type === "button") return;
      if (el.type === "radio" && el !== form.elements[el.name][0]) return;
      let msg = "";
      const v = el.type === "checkbox" ? el.checked : (el.type === "radio" ? form.elements[el.name].value : el.value.trim());
      if (el.required && !v) msg = el.type === "checkbox" ? t("f.consentReq") : t("common.required");
      else if (v && el.type === "email" && !EMAIL_RE.test(v)) msg = t("common.invalidEmail");
      else if (v && el.dataset.phone !== undefined && !PHONE_RE.test(v)) msg = t("common.invalidPhone");
      else if (v && el.minLength > 0 && v.length < el.minLength) msg = t("common.minChars", { n: el.minLength });
      else if (v && el.dataset.password !== undefined && !(v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v))) msg = t("f.pwWeak");
      else if (v && el.dataset.match && v !== form.elements[el.dataset.match].value) msg = t("f.pwMismatch");
      else if (v && el.type === "date" && el.dataset.future !== undefined && v < todayStr()) msg = t("f.pastDate");
      setFieldError(form, el.name, msg);
      if (msg) ok = false;
    });
    return ok;
  }

  function todayStr() { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }

  function formData(form) {
    const out = {};
    [...form.elements].forEach(el => {
      if (!el.name || el.dataset.skip !== undefined || el.type === "submit") return;
      if (el.type === "checkbox") return;
      if (el.type === "radio") { if (el.checked) out[el.name] = el.value; return; }
      const v = el.value.trim();
      if (v !== "") out[el.name] = el.dataset.number !== undefined ? Number(v) : v;
    });
    return out;
  }

  function alertBox(form, type, msg) {
    const box = form.querySelector(".form-alert");
    if (!box) { toast(msg, type); return; }
    box.className = "form-alert show " + type;
    box.textContent = msg;
    box.setAttribute("role", type === "error" ? "alert" : "status");
  }

  /** Wire a form: validate, POST JSON, show success/errors. */
  function wireForm(form, { url, successKey, onSuccess, transform }) {
    form.setAttribute("novalidate", "");
    form.addEventListener("input", (e) => { if (e.target.name && e.target.closest(".invalid")) setFieldError(form, e.target.name, ""); });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!validate(form)) { alertBox(form, "error", t("msg.fixErrors")); const bad = form.querySelector(".invalid input, .invalid select, .invalid textarea"); if (bad) bad.focus(); return; }
      const btn = form.querySelector('[type="submit"]');
      const label = btn.innerHTML;
      btn.disabled = true; btn.innerHTML = `<span class="spinner"></span> ${esc(t("common.sending"))}`;
      try {
        let body = formData(form);
        if (transform) body = transform(body);
        const res = await api.post(url, body, { noAuthRedirect: true });
        if (successKey) alertBox(form, "success", t(successKey));
        if (onSuccess) onSuccess(res); else form.reset();
      } catch (err) {
        let mapped = false;
        Object.entries(err.fieldErrors || {}).forEach(([k, m]) => { if (setFieldError(form, k, m)) mapped = true; });
        alertBox(form, "error", err.status === 401 && url.includes("login") ? t("msg.badLogin") : (mapped ? t("msg.fixErrors") + " " + err.message : err.message));
      } finally {
        btn.disabled = false; btn.innerHTML = label;
      }
    });
  }

  function fillAreaSelect(sel, selected) {
    if (!sel) return;
    const render = () => {
      const cur = sel.value || selected || "";
      sel.innerHTML = `<option value="">${esc(t("f.selectArea"))}</option>` +
        [...AREAS, "other"].map(a => `<option value="${esc(t("area." + a) && window.I18N.T["area." + a][0])}">${esc(t("area." + a))}</option>`).join("");
      sel.value = cur;
    };
    render(); onLang(render);
  }

  function pwToggles(root = document) {
    root.querySelectorAll(".pw-toggle").forEach(b => {
      const input = b.previousElementSibling;
      const sync = () => { b.textContent = t(input.type === "password" ? "common.show" : "common.hide"); };
      b.addEventListener("click", () => { input.type = input.type === "password" ? "text" : "password"; sync(); });
      sync(); onLang(sync);
    });
  }

  /* ---------- pages ---------- */
  const PAGES = {
    async home() {
      practiceCards($("#practiceGrid"));
      featuredAdvocate($("#introCard"));
      teamGrid($("#teamGrid"), { limit: 4 });
      latestPosts($("#postGrid"), 3);
      const s = await L.settings();
      stats($("#statsGrid"), s);
      mapEmbed($("#mapFrame"), s);
      wireForm($("#contactForm"), { url: "/api/public/contact", successKey: "msg.contactOk" });
    },

    about() {},

    practice() { practiceCards($("#practiceGrid")); },

    practiceDetail() {
      const key = document.body.dataset.area;
      const d = PRACTICE[key];
      const render = () => {
        $("#pdIntro").textContent = L.pick(d.intro);
        $("#pdHelp").innerHTML = d.help.map(x => `<li>${esc(L.pick(x))}</li>`).join("");
        $("#pdMatters").innerHTML = d.matters.map(x => `<article class="card" data-reveal="up" style="padding:22px 24px"><h3 style="font-size:1rem;margin:0">${esc(L.pick(x))}</h3></article>`).join("");
        $("#pdFaq").innerHTML = d.faqs.map(([q, a]) => accItem(L.pick(q), L.pick(a))).join("");
        $("#pdOther").innerHTML = AREAS.map(a => `<li><a href="/${L.AREA_PAGE[a]}" class="${a === key ? "active" : ""}">${esc(t("area." + a))} <span>›</span></a></li>`).join("");
        window.APA.reveal(document);
      };
      render(); onLang(render);
      $("#pdFaq").addEventListener("click", accordionClick);
    },

    async profile() {
      const box = $("#profileBox");
      try {
        const list = await advocates();
        const id = Number(qs("id"));
        const a = (id && list.find(x => x.id === id)) || list.find(x => x.featured) || list[0];
        if (!a) { box.innerHTML = `<div class="empty-state">${esc(t("prof.notFound"))}</div>`; return; }
        const render = () => {
          box.innerHTML = `
            <div class="intro-card">
              <div class="frame frame-gold intro-photo" data-reveal="left"><img src="${esc(a.photoUrl || "assets/img/justice-statue.jpg")}" alt="${esc(L.field(a, "name"))}" width="600" height="750"></div>
              <div data-reveal="right">
                ${isSample(a) ? `<span class="sample-tag">${esc(t("common.sample"))}</span>` : ""}
                <h2 class="section-title">${esc(L.field(a, "name"))}</h2>
                <div class="team-role" style="font-size:1.05rem">${esc(L.field(a, "designation"))}</div>
                <div class="gold-rule"></div>
                <h3 style="margin-top:28px;font-size:1.1rem">${esc(t("prof.about"))}</h3>
                <p>${esc(L.field(a, "bio"))}</p>
                <ul class="info-list" style="margin:26px 0">
                  <li><div class="icon-badge">${L.ICONS.scale}</div><div><strong>${esc(t("prof.spec"))}</strong><span>${esc(L.field(a, "specialization") || t("prof.notProvided"))}</span></div></li>
                  <li><div class="icon-badge">${L.ICONS.clock}</div><div><strong>${esc(t("prof.exp"))}</strong><span>${a.experienceYears ? esc(a.experienceYears + " " + t("common.years")) : esc(t("prof.notProvided"))}</span></div></li>
                  ${a.email ? `<li><div class="icon-badge">${L.ICONS.mail}</div><div><strong>${esc(t("loc.email"))}</strong><a href="mailto:${esc(a.email)}">${esc(a.email)}</a></div></li>` : ""}
                  <li><div class="icon-badge">${L.ICONS.shield}</div><div><strong>${esc(t("prof.bar"))}</strong><span>${esc(a.barRegistrationNo || t("prof.notProvided"))}</span></div></li>
                </ul>
                <a class="btn btn-gold" href="appointment.html?advocate=${a.id}">${esc(t("prof.book"))}</a>
              </div>
            </div>`;
          const others = list.filter(x => x.id !== a.id);
          $("#otherTeam").innerHTML = others.map(teamCard).join("");
          window.APA.reveal(document);
        };
        render(); onLang(render);
      } catch (e) { box.innerHTML = `<div class="empty-state">${esc(e.message)}</div>`; }
    },

    team() { teamGrid($("#teamGrid"), { searchInput: $("#teamSearch") }); },

    async appointment() {
      const form = $("#apptForm");
      fillAreaSelect(form.elements.practiceArea, qs("area") ? window.I18N.T["area." + qs("area")]?.[0] : "");
      form.elements.preferredDate.min = todayStr();
      const max = new Date(); max.setMonth(max.getMonth() + 6);
      form.elements.preferredDate.max = max.toISOString().slice(0, 10);
      const timeSel = form.elements.preferredTime;
      const slots = ["10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00"];
      const renderTimes = () => { const cur = timeSel.value; timeSel.innerHTML = `<option value="">${esc(t("f.selectTime"))}</option>` + slots.map(s => `<option value="${s}">${s}</option>`).join(""); timeSel.value = cur; };
      renderTimes(); onLang(renderTimes);
      const advSel = form.elements.advocateId;
      try {
        const list = await advocates();
        const renderAdv = () => {
          const cur = advSel.value || qs("advocate") || "";
          advSel.innerHTML = `<option value="">${esc(t("f.anyAdvocate"))}</option>` + list.map(a => `<option value="${a.id}">${esc(L.field(a, "name"))} — ${esc(L.field(a, "specialization"))}</option>`).join("");
          advSel.value = cur;
        };
        renderAdv(); onLang(renderAdv);
      } catch { /* advocate list optional */ }
      const u = Auth.user();
      if (u && u.role === "CLIENT") { form.elements.fullName.value = u.fullName || ""; form.elements.email.value = u.email || ""; form.elements.phone.value = u.phone || ""; }
      wireForm(form, {
        url: "/api/public/appointments", successKey: "msg.apptOk",
        transform: b => { if (b.preferredTime) b.preferredTime += ":00"; return b; },
        onSuccess: () => { form.reset(); window.scrollTo({ top: form.getBoundingClientRect().top + scrollY - 120, behavior: "smooth" }); }
      });
    },

    inquiry() {
      const form = $("#inqForm");
      fillAreaSelect(form.elements.caseType);
      wireForm(form, { url: "/api/public/inquiries", successKey: "msg.inquiryOk" });
    },

    async contact() {
      wireForm($("#contactForm"), { url: "/api/public/contact", successKey: "msg.contactOk" });
      mapEmbed($("#mapFrame"), await L.settings());
    },

    async blog() {
      const grid = $("#postGrid"), search = $("#blogSearch"), chips = $("#blogChips");
      let all = [];
      let cat = "";
      try { all = await api.get("/api/public/blog"); } catch (e) { grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">${esc(e.message)}</div>`; return; }
      const cats = [...new Set(all.map(p => p.category).filter(Boolean))];
      const render = () => {
        chips.innerHTML = [["", t("common.all")], ...cats.map(c => [c, catLabel(c)])]
          .map(([v, l]) => `<button type="button" class="chip${v === cat ? " active" : ""}" data-cat="${esc(v)}" aria-pressed="${v === cat}">${esc(l)}</button>`).join("");
        const q = search.value.trim().toLowerCase();
        const items = all.filter(p => (!cat || p.category === cat) &&
          (!q || [p.titleEn, p.titleHi, p.excerptEn, p.excerptHi].some(v => (v || "").toLowerCase().includes(q))));
        grid.innerHTML = items.length ? items.map(postCard).join("") : `<div class="empty-state" style="grid-column:1/-1">${esc(t("blog.empty"))}</div>`;
        window.APA.reveal(grid);
      };
      chips.addEventListener("click", e => { const b = e.target.closest("[data-cat]"); if (b) { cat = b.dataset.cat; render(); } });
      let timer;
      search.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(render, 200); });
      render(); onLang(render);
    },

    async blogDetail() {
      const slug = qs("slug");
      const box = $("#article");
      if (!slug) { box.innerHTML = `<div class="empty-state">${esc(t("blog.notFound"))}</div>`; return; }
      try {
        const p = await api.get("/api/public/blog/" + encodeURIComponent(slug));
        const render = () => {
          const title = L.field(p, "title");
          document.title = title + " | Advocate Pro";
          $("#artTitle").textContent = title;
          $("#artCrumb").textContent = title;
          $("#artMeta").innerHTML = `<span>${esc(fmtDate(p.publishedDate, L.lang))}</span>${p.category ? `<span>${esc(catLabel(p.category))}</span>` : ""}<span>${esc(t("blog.by"))} ${esc(p.author || "Advocate Pro")}</span>`;
          box.innerHTML = `
            <div class="frame article-cover" data-reveal="zoom"><img src="${esc(p.imageUrl || "assets/img/books-3.jpg")}" alt="" width="1200" height="600"></div>
            <div class="prose" data-reveal="up">${sanitize(L.field(p, "content"))}</div>
            <div class="share-row"><strong>${esc(t("blog.share"))}:</strong>
              <button type="button" class="btn btn-outline btn-sm" id="copyLink">${esc(t("common.copyLink"))}</button>
              <a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(title + " " + location.href)}">WhatsApp</a>
              <a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(location.href)}">LinkedIn</a>
              <a class="btn btn-gold btn-sm" href="blog.html" style="margin-left:auto">← ${esc(t("blog.back"))}</a></div>`;
          $("#copyLink").addEventListener("click", async () => {
            try { await navigator.clipboard.writeText(location.href); toast(t("common.copied"), "success"); } catch { toast(location.href); }
          });
          window.APA.reveal(box);
        };
        render(); onLang(render);
        latestPosts($("#relatedGrid"), 3, slug);
      } catch (e) {
        $("#artTitle").textContent = t("blog.notFound");
        box.innerHTML = `<div class="empty-state">${esc(e.status === 404 ? t("blog.notFound") : e.message)}</div>`;
      }
    },

    faq() {
      const list = $("#faqList"), search = $("#faqSearch"), chips = $("#faqChips");
      let cat = "";
      const cats = ["general", "fees", "portal", "legal"];
      const render = () => {
        chips.innerHTML = [["", t("common.all")], ...cats.map(c => [c, t("faq.cat." + c)])]
          .map(([v, l]) => `<button type="button" class="chip${v === cat ? " active" : ""}" data-cat="${v}" aria-pressed="${v === cat}">${esc(l)}</button>`).join("");
        const q = search.value.trim().toLowerCase();
        const items = FAQ.filter(([c, qq, a]) => (!cat || c === cat) && (!q || (L.pick(qq) + " " + L.pick(a)).toLowerCase().includes(q)));
        list.innerHTML = items.length ? items.map(([, qq, a]) => accItem(L.pick(qq), L.pick(a))).join("") : `<div class="empty-state">${esc(t("common.noResults"))}</div>`;
      };
      chips.addEventListener("click", e => { const b = e.target.closest("[data-cat]"); if (b) { cat = b.dataset.cat; render(); } });
      search.addEventListener("input", render);
      list.addEventListener("click", accordionClick);
      render(); onLang(render);
    },

    login() {
      const u = Auth.user();
      if (u && Auth.token()) { location.replace(Auth.homeFor(u)); return; }
      pwToggles();
      const form = $("#loginForm");
      wireForm(form, {
        url: "/api/auth/login", successKey: "msg.loginOk",
        onSuccess: (res) => {
          Auth.save(res);
          const next = qs("next");
          const safe = next && /^\/?(admin|portal)\.html/.test(next) ? next : Auth.homeFor(res.user);
          setTimeout(() => location.replace(safe), 400);
        }
      });
    },

    register() {
      pwToggles();
      const form = $("#registerForm");
      wireForm(form, {
        url: "/api/auth/register", successKey: "msg.registerOk",
        transform: b => { delete b.confirmPassword; return b; },
        onSuccess: (res) => { Auth.save(res); setTimeout(() => location.replace("portal.html"), 600); }
      });
    },

    legal() {
      const key = document.body.dataset.doc;
      const doc = window.LEGAL && window.LEGAL[key];
      const box = $("#legalDoc");
      if (!doc) return;
      const render = () => {
        box.innerHTML = `<p class="notice-box">${esc(t("legal.template"))}</p>
          <p class="muted">${esc(t("legal.updated"))}: ${esc(fmtDate(doc.updated, L.lang))}</p>` +
          doc.sections.map(([h, body]) => `<section data-reveal="up"><h2>${esc(L.pick(h))}</h2>${L.pick(body).split("\n\n").map(par => `<p>${esc(par)}</p>`).join("")}</section>`).join("");
        window.APA.reveal(box);
      };
      render(); onLang(render);
    },

    credits() {}
  };

  function accItem(q, a) {
    const id = "acc" + Math.random().toString(36).slice(2, 9);
    return `<div class="acc-item"><button type="button" class="acc-btn" aria-expanded="false" aria-controls="${id}"><span>${esc(q)}</span><span class="plus">+</span></button>
      <div class="acc-panel" id="${id}" role="region"><div><p>${esc(a)}</p></div></div></div>`;
  }
  function accordionClick(e) {
    const btn = e.target.closest(".acc-btn");
    if (!btn) return;
    const item = btn.parentElement;
    const open = !item.classList.contains("open");
    item.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
  }

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;
    const fn = page === "practice" && document.body.dataset.area ? PAGES.practiceDetail : PAGES[page];
    if (fn) Promise.resolve(fn()).catch(err => console.error(err));
  });
})();
