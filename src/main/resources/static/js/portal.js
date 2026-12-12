/* ADVOCATE PRO — client portal. Every request goes to /api/portal/*, which the server scopes to the logged-in client. */
(function () {
  const { api, Auth, esc, toast, fmtDate, fmtTime, fmtMoney } = window.AP;
  const $ = (s, r = document) => r.querySelector(s);
  const t = (k, v) => window.APL.t(k, v);
  let ICONS, me;

  const VIEWS = [
    ["overview", "pt.overview", "home"], ["cases", "pt.cases", "briefcase"], ["hearings", "pt.hearings", "clock"],
    ["documents", "pt.documents", "doc"], ["appointments", "pt.appointments", "chat"], ["payments", "pt.payments", "scale"],
    ["notifications", "pt.notifications", "bell"], ["contact", "pt.contact", "mail"], ["profile", "pt.profile", "user"]
  ];
  const st = s => s ? `<span class="badge ${({ PAID: "green", COMPLETED: "green", CONFIRMED: "green", WON: "green", SETTLED: "green", PENDING: "gold", SCHEDULED: "gold", HEARING_SCHEDULED: "gold", PARTIAL: "gold", ADJOURNED: "gold", CANCELLED: "red", REFUNDED: "red", CLOSED: "gray", ON_HOLD: "gray" })[s] || "blue"}">${esc(t("st." + s))}</span>` : "—";
  const L = () => window.APL.lang;
  const D = d => fmtDate(d, L());
  const empty = () => `<div class="empty-state">${esc(t("pt.empty"))}</div>`;

  function gate() { Auth.clear(); location.replace("login.html?next=" + encodeURIComponent("portal.html" + location.hash)); }
  let seq = 0;
  const STALE = new Error("stale");
  // Ignore responses that arrive after the user has already moved to another view.
  const get = async url => { const s = seq; const r = await api.get(url, { onUnauthorized: gate }); if (s !== seq) throw STALE; return r; };

  function shell() {
    $("#app").innerHTML = `
    <div class="app-shell">
      <aside class="app-side" id="appSide">
        <a class="brand" href="index.html"><img src="assets/favicon.svg" alt="" width="38" height="38"><span>ADVOCATE PRO<small data-i18n="pt.title"></small></span></a>
        <ul class="side-nav">${VIEWS.map(([k, lbl, ic]) => `<li><button type="button" data-view="${k}">${ICONS[ic]}<span data-i18n="${lbl}"></span>${k === "notifications" ? '<span class="count" id="navUnread" hidden></span>' : ""}</button></li>`).join("")}</ul>
        <div class="side-label" data-i18n="pt.website"></div>
        <ul class="side-nav">
          <li><a href="index.html">${ICONS.globe}<span data-i18n="nav.home"></span></a></li>
          <li><a href="appointment.html">${ICONS.chat}<span data-i18n="nav.book"></span></a></li>
          <li><button type="button" data-logout>${ICONS.lock}<span data-i18n="nav.logout"></span></button></li>
        </ul>
      </aside>
      <div class="app-main">
        <header class="app-top">
          <div style="display:flex;align-items:center;gap:12px">
            <button type="button" class="icon-btn app-menu-btn" id="sideToggle" aria-label="Menu">☰</button>
            <h1 id="viewTitle"></h1>
          </div>
          <div class="top-actions">
            <div class="lang-switch" role="group" aria-label="Language / भाषा">
              <button type="button" class="hi-btn" data-lang="hi" aria-pressed="false">हिंदी</button>
              <button type="button" data-lang="en" aria-pressed="false">English</button>
            </div>
            <button type="button" class="icon-btn" data-goto="notifications" data-i18n-aria="pt.notifications">${ICONS.bell}<span class="dot" id="bellDot" hidden></span></button>
            <span class="user-chip"><span class="avatar">${esc((me.fullName || "?")[0].toUpperCase())}</span><span class="uname">${esc(me.fullName)}</span></span>
          </div>
        </header>
        <main class="app-content" id="view"></main>
      </div>
    </div>
    <div class="modal-backdrop" id="caseModal" role="dialog" aria-modal="true"><div class="modal" style="width:min(820px,100%)" id="caseModalBody"></div></div>`;
    document.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => { location.hash = b.dataset.view; $("#appSide").classList.remove("open"); }));
    document.querySelectorAll("[data-goto]").forEach(b => b.addEventListener("click", () => { location.hash = b.dataset.goto; }));
    document.querySelectorAll(".lang-switch button").forEach(b => b.addEventListener("click", () => window.APL.setLang(b.dataset.lang)));
    $("[data-logout]").addEventListener("click", () => { Auth.clear(); location.href = "login.html"; });
    $("#sideToggle").addEventListener("click", () => $("#appSide").classList.toggle("open"));
    $("#caseModal").addEventListener("click", e => { if (e.target.id === "caseModal" || e.target.closest("[data-close]")) $("#caseModal").classList.remove("show"); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") $("#caseModal").classList.remove("show"); });
    window.addEventListener("hashchange", route);
    document.addEventListener("langchange", route);
    window.APL.setLang(window.APL.lang);
    unread();
  }

  async function unread() {
    try {
      const { unread: n } = await get("/api/notifications/unread-count");
      [$("#bellDot"), $("#navUnread")].forEach(el => { el.hidden = !n; el.textContent = n; });
    } catch { /* ignore */ }
  }

  function route() {
    seq++;
    const key = (location.hash || "#overview").slice(1);
    const v = VIEWS.find(x => x[0] === key) || VIEWS[0];
    document.querySelectorAll("[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === v[0]));
    $("#viewTitle").textContent = t(v[1]);
    $("#view").innerHTML = '<div class="skeleton"></div>';
    window.APL.applyI18n($("#appSide"));
    ({ overview, cases, hearings, documents, appointments, payments, notifications, contact, profile })[v[0]]()
      .catch(e => { if (e === STALE) return; $("#view").innerHTML = `<div class="panel">${esc(e.message)}</div>`; });
  }

  const table = (heads, rows) => `<div class="table-wrap"><table class="data"><thead><tr>${heads.map(h => `<th scope="col">${esc(t(h))}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;

  async function overview() {
    const s = await get("/api/portal/summary");
    const n = s.nextHearing;
    const dt = n ? new Date(n.hearingDate + "T00:00:00") : null;
    $("#view").innerHTML = `
      <div class="portal-hero"><h2>${esc(t("pt.welcome"))}, ${esc(me.fullName)}</h2><p class="muted" style="margin:0">${esc(t("login.sideD"))}</p></div>
      <div class="kpis">
        <a class="kpi" href="#cases" style="color:inherit"><div class="kpi-label">${esc(t("pt.activeCases"))}</div><div class="kpi-value">${s.activeCases}</div><div class="kpi-sub">${esc(t("pt.totalCases", { n: s.totalCases }))}</div></a>
        <a class="kpi" href="#hearings" style="color:inherit"><div class="kpi-label">${esc(t("pt.upcoming"))}</div><div class="kpi-value">${s.upcomingHearings}</div></a>
        <a class="kpi" href="#documents" style="color:inherit"><div class="kpi-label">${esc(t("pt.docs"))}</div><div class="kpi-value">${s.documents}</div></a>
        <a class="kpi" href="#payments" style="color:inherit"><div class="kpi-label">${esc(t("pt.due"))}</div><div class="kpi-value">${esc(fmtMoney(s.amountDue, L()))}</div><div class="kpi-sub">${esc(t("pt.paid"))}: ${esc(fmtMoney(s.amountPaid, L()))}</div></a>
      </div>
      <section class="panel"><div class="panel-head"><h2>${esc(t("pt.nextHearing"))}</h2></div>
        ${n ? `<div class="next-hearing"><div class="date-box"><b>${dt.getDate()}</b><span>${dt.toLocaleDateString(L() === "hi" ? "hi-IN" : "en-IN", { month: "short" })}</span></div>
          <div><strong>${esc(n.caseNumber)} — ${esc(n.caseTitle)}</strong><div class="muted">${esc(D(n.hearingDate))} · ${esc(fmtTime(n.hearingTime))} · ${esc(n.courtName || "")} ${esc(n.courtRoom || "")}</div>
          <div class="muted">${esc(t("pt.purpose"))}: ${esc(n.purpose || "—")}</div></div></div>` : `<p class="muted">${esc(t("pt.noNext"))}</p>`}
      </section>`;
  }

  // Swap #view for a clean copy so listeners from a previous render do not stack up.
  function freshView() { const old = $("#view"); const el = old.cloneNode(false); old.replaceWith(el); return el; }

  async function cases() {
    const list = await get("/api/portal/cases");
    freshView();
    $("#view").innerHTML = `<section class="panel">${list.length ? table(["pt.caseNo", "pt.caseTitle", "pt.type", "pt.court", "pt.advocate", "pt.status", ""],
      list.map(c => `<tr><td><strong>${esc(c.caseNumber)}</strong></td><td>${esc(c.title)}</td><td>${esc(c.caseType || "—")}</td><td>${esc(c.courtName || "—")}</td><td>${esc(c.advocateName || "—")}</td><td>${st(c.status)}</td>
        <td class="actions"><button type="button" class="btn-icon" data-case="${c.id}">${esc(t("pt.view"))}</button></td></tr>`)) : empty()}</section>`;
    $("#view").addEventListener("click", async e => {
      const b = e.target.closest("[data-case]");
      if (!b) return;
      const d = await get("/api/portal/cases/" + b.dataset.case);
      const c = d.case;
      $("#caseModalBody").innerHTML = `<div class="panel-head"><h2>${esc(c.caseNumber)}</h2><button type="button" class="icon-btn" data-close aria-label="${esc(t("pt.close"))}">✕</button></div>
        <dl class="detail-list">
          <dt>${esc(t("pt.caseTitle"))}</dt><dd>${esc(c.title)}</dd><dt>${esc(t("pt.status"))}</dt><dd>${st(c.status)}</dd>
          <dt>${esc(t("pt.type"))}</dt><dd>${esc(c.caseType || "—")}</dd><dt>${esc(t("pt.court"))}</dt><dd>${esc(c.courtName || "—")}</dd>
          <dt>${esc(t("pt.advocate"))}</dt><dd>${esc(c.advocateName || "—")}</dd><dt>${esc(t("pt.filed"))}</dt><dd>${esc(D(c.filingDate))}</dd>
          <dt>${esc(t("pt.details"))}</dt><dd>${esc(c.description || "—")}</dd></dl>
        <h3 style="margin-top:24px;font-size:1.05rem">${esc(t("pt.caseHearings"))}</h3>
        ${d.hearings.length ? table(["pt.date", "pt.time", "pt.purpose", "pt.status", "pt.next"], d.hearings.map(h => `<tr><td>${esc(D(h.hearingDate))}</td><td>${esc(fmtTime(h.hearingTime))}</td><td>${esc(h.purpose || "—")}</td><td>${st(h.status)}</td><td>${esc(D(h.nextHearingDate))}</td></tr>`)) : empty()}`;
      $("#caseModal").classList.add("show");
    });
  }

  async function hearings() {
    const list = await get("/api/portal/hearings");
    $("#view").innerHTML = `<section class="panel">${list.length ? table(["pt.date", "pt.time", "pt.caseNo", "pt.court", "pt.purpose", "pt.status", "pt.next"],
      list.map(h => `<tr><td><strong>${esc(D(h.hearingDate))}</strong></td><td>${esc(fmtTime(h.hearingTime))}</td><td>${esc(h.caseNumber)}<span class="cell-sub">${esc(h.caseTitle)}</span></td><td>${esc(h.courtName || "—")}<span class="cell-sub">${esc(h.courtRoom || "")}</span></td><td>${esc(h.purpose || "—")}</td><td>${st(h.status)}</td><td>${esc(D(h.nextHearingDate))}</td></tr>`)) : empty()}</section>`;
  }

  async function documents() {
    const [list, myCases] = await Promise.all([get("/api/portal/documents"), get("/api/portal/cases")]);
    freshView();
    $("#view").innerHTML = `
      <section class="panel">${list.length ? table(["pt.docTitle", "pt.caseNo", "pt.date", ""],
        list.map(d => `<tr><td><strong>${esc(d.title)}</strong><span class="cell-sub">${esc(d.originalFilename)} · ${(d.sizeBytes / 1024).toFixed(0)} KB</span></td><td>${esc(d.caseNumber || "—")}</td><td>${esc(D(d.createdAt))}</td>
          <td class="actions"><button type="button" class="btn-icon" data-dl="${d.id}" data-name="${esc(d.originalFilename)}">${esc(t("pt.download"))}</button></td></tr>`)) : empty()}</section>
      <section class="panel"><div class="panel-head"><h2>${esc(t("pt.upload"))}</h2></div>
        <form id="upForm" novalidate><div class="form-alert"></div><div class="form-grid">
          <div class="field"><label for="upTitle">${esc(t("pt.docTitle"))}</label><input id="upTitle" name="title" maxlength="200"></div>
          <div class="field"><label for="upCase">${esc(t("pt.relatedCase"))}</label><select id="upCase" name="caseId"><option value="">${esc(t("pt.noCase"))}</option>${myCases.map(c => `<option value="${c.id}">${esc(c.caseNumber)} — ${esc(c.title)}</option>`).join("")}</select></div>
          <div class="field full"><label for="upFile">${esc(t("pt.file"))} <span class="req">*</span></label><input id="upFile" name="file" type="file" required accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.webp"></div>
          <div class="full"><button type="submit" class="btn btn-gold">${esc(t("pt.uploadBtn"))}</button></div></div></form></section>`;
    $("#view").addEventListener("click", e => { const b = e.target.closest("[data-dl]"); if (b) api.download(`/api/documents/${b.dataset.dl}/download`, b.dataset.name).catch(err => toast(err.message, "error")); });
    $("#upForm").addEventListener("submit", async e => {
      e.preventDefault();
      const f = e.target, a = f.querySelector(".form-alert");
      if (!f.file.files.length) { a.className = "form-alert show error"; a.textContent = t("common.required"); return; }
      if (f.file.files[0].size > 10 * 1024 * 1024) { a.className = "form-alert show error"; a.textContent = "Max 10 MB"; return; }
      const fd = new FormData();
      fd.append("file", f.file.files[0]);
      if (f.title.value.trim()) fd.append("title", f.title.value.trim());
      if (f.caseId.value) fd.append("caseId", f.caseId.value);
      const btn = f.querySelector("[type=submit]"); btn.disabled = true;
      try { await api.post("/api/portal/documents", fd); toast(t("pt.uploaded"), "success"); documents(); }
      catch (err) { a.className = "form-alert show error"; a.textContent = err.message; }
      finally { btn.disabled = false; }
    });
  }

  async function appointments() {
    const list = await get("/api/portal/appointments");
    $("#view").innerHTML = `<section class="panel"><div class="panel-head"><span></span><a class="btn btn-gold btn-sm" href="appointment.html">${esc(t("pt.bookNew"))}</a></div>
      ${list.length ? table(["pt.date", "pt.time", "pt.area", "pt.mode", "pt.advocate", "pt.status"],
        list.map(a => `<tr><td><strong>${esc(D(a.preferredDate))}</strong></td><td>${esc(fmtTime(a.preferredTime))}</td><td>${esc(a.practiceArea || "—")}</td><td>${esc(t("mode." + a.mode))}</td><td>${esc(a.advocateName || "—")}</td><td>${st(a.status)}</td></tr>`)) : empty()}</section>`;
  }

  async function payments() {
    const list = await get("/api/portal/payments");
    $("#view").innerHTML = `<section class="panel">${list.length ? table(["pt.invoice", "pt.description", "pt.caseNo", "pt.amount", "pt.status", "pt.due2", "pt.paidOn"],
      list.map(p => `<tr><td><strong>${esc(p.invoiceNo || "—")}</strong></td><td>${esc(p.description || "—")}</td><td>${esc(p.caseNumber || "—")}</td><td><strong>${esc(fmtMoney(p.amount, L()))}</strong></td><td>${st(p.status)}</td><td>${esc(D(p.dueDate))}</td><td>${esc(D(p.paidDate))}</td></tr>`)) : empty()}</section>`;
  }

  async function notifications() {
    const list = await get("/api/notifications");
    $("#view").innerHTML = `<section class="panel"><div class="panel-head"><span></span>${list.some(n => !n.read) ? `<button type="button" class="btn btn-outline btn-sm" id="readAll">${esc(t("pt.markAll"))}</button>` : ""}</div>
      ${list.length ? list.map(n => `<button type="button" class="notif${n.read ? "" : " unread"}" data-id="${n.id}" data-link="${esc(n.link || "")}"><strong>${esc(n.title)}</strong><span>${esc(n.message || "")}</span><time>${esc(D(n.createdAt))}</time></button>`).join("") : empty()}</section>`;
    const ra = $("#readAll");
    if (ra) ra.addEventListener("click", async () => { await api.put("/api/notifications/read-all"); unread(); notifications(); });
    $("#view").querySelectorAll(".notif").forEach(b => b.addEventListener("click", async () => {
      await api.put(`/api/notifications/${b.dataset.id}/read`).catch(() => {});
      unread();
      const map = { cases: "cases", hearings: "hearings", documents: "documents", payments: "payments", appointments: "appointments", messages: "contact" };
      if (map[b.dataset.link]) location.hash = map[b.dataset.link]; else { b.classList.remove("unread"); }
    }));
  }

  async function contact() {
    const list = await get("/api/portal/messages");
    $("#view").innerHTML = `
      <section class="panel"><div class="panel-head"><h2>${esc(t("pt.contact"))}</h2></div>
        <form id="msgForm" novalidate><div class="form-alert"></div><div class="form-grid">
          <div class="field full"><label for="mSubj">${esc(t("f.subject"))} <span class="req">*</span></label><input id="mSubj" name="subject" required maxlength="200"></div>
          <div class="field full"><label for="mBody">${esc(t("f.message"))} <span class="req">*</span></label><textarea id="mBody" name="message" required minlength="10" maxlength="5000"></textarea></div>
          <div class="full"><button type="submit" class="btn btn-gold">${esc(t("pt.sendMsg"))}</button></div></div></form></section>
      <section class="panel"><div class="panel-head"><h2>${esc(t("pt.myMessages"))}</h2></div>
        ${list.length ? list.map(m => `<div class="msg-item"><strong>${esc(m.subject)}</strong> <span class="cell-sub">${esc(D(m.createdAt))}</span><p style="margin:8px 0 0;white-space:pre-wrap">${esc(m.message)}</p>
          ${m.reply ? `<div class="reply"><strong>${esc(t("pt.reply"))}:</strong> <span style="white-space:pre-wrap">${esc(m.reply)}</span></div>` : `<span class="badge gold" style="margin-top:10px">${esc(t("pt.awaiting"))}</span>`}</div>`).join("") : empty()}</section>`;
    $("#msgForm").addEventListener("submit", async e => {
      e.preventDefault();
      const f = e.target, a = f.querySelector(".form-alert");
      const subject = f.subject.value.trim(), message = f.message.value.trim();
      if (!subject || message.length < 10) { a.className = "form-alert show error"; a.textContent = !subject ? t("common.required") : t("common.minChars", { n: 10 }); return; }
      try { await api.post("/api/portal/messages", { subject, message }); toast(t("pt.msgSent"), "success"); contact(); }
      catch (err) { a.className = "form-alert show error"; a.textContent = err.message; }
    });
  }

  async function profile() {
    me = await get("/api/auth/me");
    $("#view").innerHTML = `
      <section class="panel"><div class="panel-head"><h2>${esc(t("pt.profile"))}</h2></div>
        <form id="profForm" novalidate><div class="form-alert"></div><div class="form-grid">
          <div class="field"><label for="pName">${esc(t("f.name"))} <span class="req">*</span></label><input id="pName" name="fullName" value="${esc(me.fullName)}" required maxlength="120"></div>
          <div class="field"><label for="pEmail">${esc(t("f.email"))}</label><input id="pEmail" value="${esc(me.email)}" disabled></div>
          <div class="field"><label for="pPhone">${esc(t("f.phone"))}</label><input id="pPhone" name="phone" value="${esc(me.phone || "")}" maxlength="20"></div>
          <div class="field"><label for="pCity">${esc(t("f.city"))}</label><input id="pCity" name="city" value="${esc(me.city || "")}" maxlength="80"></div>
          <div class="field full"><label for="pAddr">${esc(t("pt.address"))}</label><input id="pAddr" name="address" value="${esc(me.address || "")}" maxlength="255"></div>
          <div class="field"><label for="pLang">${esc(t("pt.language"))}</label><select id="pLang" name="preferredLanguage"><option value="en"${me.preferredLanguage !== "hi" ? " selected" : ""}>English</option><option value="hi"${me.preferredLanguage === "hi" ? " selected" : ""}>हिंदी</option></select></div>
          <div class="full"><button type="submit" class="btn btn-gold">${esc(t("pt.saveProfile"))}</button></div></div></form></section>
      <section class="panel"><div class="panel-head"><h2>${esc(t("pt.changePw"))}</h2></div>
        <form id="pwForm" novalidate><div class="form-alert"></div><div class="form-grid">
          <div class="field"><label for="pwC">${esc(t("pt.currentPw"))}</label><input id="pwC" type="password" name="currentPassword" required autocomplete="current-password"></div>
          <div class="field"><label for="pwN">${esc(t("pt.newPw"))}</label><input id="pwN" type="password" name="newPassword" required autocomplete="new-password"><small class="muted">${esc(t("f.pwHint"))}</small></div>
          <div class="full"><button type="submit" class="btn btn-outline">${esc(t("pt.changePw"))}</button></div></div></form></section>`;
    $("#profForm").addEventListener("submit", async e => {
      e.preventDefault();
      const f = e.target, a = f.querySelector(".form-alert");
      try {
        me = await api.put("/api/auth/profile", { fullName: f.fullName.value.trim(), phone: f.phone.value.trim(), city: f.city.value.trim(), address: f.address.value.trim(), preferredLanguage: f.preferredLanguage.value });
        Auth.setUser(me);
        a.className = "form-alert show success"; a.textContent = t("pt.saved");
        if (me.preferredLanguage !== window.APL.lang) window.APL.setLang(me.preferredLanguage);
      } catch (err) { a.className = "form-alert show error"; a.textContent = err.message + Object.values(err.fieldErrors || {}).map(m => " · " + m).join(""); }
    });
    $("#pwForm").addEventListener("submit", async e => {
      e.preventDefault();
      const f = e.target, a = f.querySelector(".form-alert");
      try { await api.put("/api/auth/password", { currentPassword: f.currentPassword.value, newPassword: f.newPassword.value }); a.className = "form-alert show success"; a.textContent = t("pt.saved"); f.reset(); }
      catch (err) { a.className = "form-alert show error"; a.textContent = err.message + Object.values(err.fieldErrors || {}).map(m => " · " + m).join(""); }
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    ICONS = window.APL.ICONS;
    if (!Auth.token()) return gate();
    try { me = await get("/api/auth/me"); } catch { return gate(); }
    if (me.role !== "CLIENT") { location.replace("admin.html"); return; }
    Auth.setUser(me);
    shell();
  });
})();
