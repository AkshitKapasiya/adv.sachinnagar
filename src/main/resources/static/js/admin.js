/* ADVOCATE PRO — admin dashboard. A schema-driven CRUD engine over the /api/admin REST endpoints.
   Permissions shown here mirror the server-side @PreAuthorize rules (the server is the authority). */
(function () {
  const { api, Auth, esc, toast, fmtDate, fmtTime, fmtMoney } = window.AP;
  const $ = (s, r = document) => r.querySelector(s);
  let ICONS;
  let me;

  /* ---------- permissions ---------- */
  const SA = ["SUPER_ADMIN"], LEGAL = ["SUPER_ADMIN", "ADVOCATE"], ALL = ["SUPER_ADMIN", "ADVOCATE", "STAFF"], FIN = ["SUPER_ADMIN", "STAFF"];
  const can = (roles) => roles.includes(me.role);

  /* ---------- option sources (cached per render) ---------- */
  const cache = {};
  async function source(name) {
    if (cache[name]) return cache[name];
    const urls = { clients: "/api/admin/clients", advocates: "/api/admin/advocates", cases: "/api/admin/cases", staff: "/api/admin/staff" };
    cache[name] = api.get(urls[name], { onUnauthorized: gate }).catch(() => []);
    return cache[name];
  }
  const invalidate = (...names) => names.forEach(n => delete cache[n]);

  const AREAS = ["Criminal Law", "Civil Law", "Family Law", "Divorce Matters", "Property Disputes", "Corporate Law", "Other / Not sure"];
  const CASE_STATUS = ["NEW", "OPEN", "IN_PROGRESS", "HEARING_SCHEDULED", "ON_HOLD", "CLOSED", "WON", "SETTLED"];
  const HEARING_STATUS = ["SCHEDULED", "COMPLETED", "ADJOURNED", "CANCELLED"];
  const APPT_STATUS = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];
  const PAY_STATUS = ["PENDING", "PAID", "PARTIAL", "REFUNDED", "CANCELLED"];
  const INQ_STATUS = ["NEW", "IN_REVIEW", "RESPONDED", "CLOSED"];
  const MSG_STATUS = ["NEW", "READ", "REPLIED", "ARCHIVED"];
  const PHOTOS = ["assets/img/advocate-1.jpg", "assets/img/advocate-2.jpg", "assets/img/advocate-3.jpg", "assets/img/advocate-4.jpg", "assets/img/justice-statue.jpg"];
  const IMAGES = ["assets/img/gavel.jpg", "assets/img/books-1.jpg", "assets/img/books-2.jpg", "assets/img/books-3.jpg", "assets/img/courtroom-1.jpg", "assets/img/courtroom-2.jpg", "assets/img/courtroom-3.jpg", "assets/img/consult-1.jpg", "assets/img/consult-2.jpg", "assets/img/consult-3.jpg", "assets/img/scales-1.jpg", "assets/img/justice-statue.jpg", "assets/img/office-2.jpg"];

  const label = s => String(s || "").replace(/_/g, " ").toLowerCase().replace(/^\w/, c => c.toUpperCase());
  const badgeColor = s => ({ NEW: "blue", PENDING: "gold", OPEN: "blue", IN_PROGRESS: "blue", HEARING_SCHEDULED: "gold", SCHEDULED: "gold", IN_REVIEW: "gold", CONFIRMED: "green", COMPLETED: "green", PAID: "green", WON: "green", SETTLED: "green", REPLIED: "green", RESPONDED: "green", PARTIAL: "gold", ON_HOLD: "gray", CLOSED: "gray", ARCHIVED: "gray", READ: "gray", ADJOURNED: "gold", CANCELLED: "red", REFUNDED: "red" }[s] || "gray");
  const badge = s => s ? `<span class="badge ${badgeColor(s)}">${esc(label(s))}</span>` : "—";
  const yes = v => v ? '<span class="badge green">Yes</span>' : '<span class="badge gray">No</span>';
  const opts = arr => arr.map(v => ({ value: v, label: label(v) }));
  const same = arr => arr.map(v => ({ value: v, label: v }));

  /* ---------- resource definitions ---------- */
  const R = {
    clients: {
      title: "Client Management", icon: "user", endpoint: "/api/admin/clients", write: ALL, del: LEGAL, singular: "client",
      search: ["fullName", "email", "phone", "city"], filter: { key: "active", label: "Status", options: [{ value: "true", label: "Active" }, { value: "false", label: "Inactive" }] },
      columns: [["Name", r => `${esc(r.fullName)}<span class="cell-sub">${esc(r.email)}</span>`], ["Phone", r => esc(r.phone || "—")], ["City", r => esc(r.city || "—")], ["Active", r => yes(r.active)], ["Joined", r => esc(fmtDate(r.createdAt))]],
      fields: [
        { name: "fullName", label: "Full name", required: true }, { name: "email", label: "Email", type: "email", required: true },
        { name: "phone", label: "Phone" }, { name: "city", label: "City" }, { name: "address", label: "Address", full: true },
        { name: "active", label: "Account active", type: "checkbox", default: true },
        { name: "password", label: "Password (min 8 chars; leave blank to keep)", type: "password", requiredOnCreate: true, full: true }
      ], after: () => invalidate("clients")
    },
    staff: {
      title: "Staff & Login Accounts", icon: "shield", endpoint: "/api/admin/staff", write: SA, del: SA, singular: "staff account",
      search: ["fullName", "email"], filter: { key: "role", label: "Role", options: opts(["SUPER_ADMIN", "ADVOCATE", "STAFF"]) },
      columns: [["Name", r => `${esc(r.fullName)}<span class="cell-sub">${esc(r.email)}</span>`], ["Role", r => `<span class="badge blue">${esc(label(r.role))}</span>`], ["Phone", r => esc(r.phone || "—")], ["Active", r => yes(r.active)]],
      fields: [
        { name: "fullName", label: "Full name", required: true }, { name: "email", label: "Email", type: "email", required: true },
        { name: "role", label: "Role", type: "select", required: true, options: opts(["STAFF", "ADVOCATE", "SUPER_ADMIN"]) },
        { name: "phone", label: "Phone" }, { name: "active", label: "Account active", type: "checkbox", default: true },
        { name: "password", label: "Password (min 8 chars; leave blank to keep)", type: "password", requiredOnCreate: true, full: true }
      ], after: () => invalidate("staff")
    },
    advocates: {
      title: "Advocate Management", icon: "scale", endpoint: "/api/admin/advocates", write: SA, del: SA, singular: "advocate profile",
      search: ["nameEn", "nameHi", "specializationEn", "email"],
      note: "These profiles appear on the public Team, Profile and Home pages. Replace the sample profiles with verified details.",
      columns: [["Advocate", r => `<div style="display:flex;gap:10px;align-items:center"><img src="${esc(r.photoUrl || "assets/img/justice-statue.jpg")}" alt="" width="40" height="40" style="width:40px;height:40px;border-radius:50%;object-fit:cover"><div>${esc(r.nameEn)}<span class="cell-sub">${esc(r.designationEn || "")}</span></div></div>`],
        ["Specialisation", r => esc(r.specializationEn || "—")], ["Featured", r => yes(r.featured)], ["Public", r => yes(r.active)], ["Login", r => esc(r.userEmail || "—")]],
      fields: [
        { name: "nameEn", label: "Name (English)", required: true }, { name: "nameHi", label: "Name (हिंदी)" },
        { name: "designationEn", label: "Designation (English)" }, { name: "designationHi", label: "Designation (हिंदी)" },
        { name: "specializationEn", label: "Specialisation (English)" }, { name: "specializationHi", label: "Specialisation (हिंदी)" },
        { name: "bioEn", label: "Biography (English)", type: "textarea", full: true }, { name: "bioHi", label: "Biography (हिंदी)", type: "textarea", full: true },
        { name: "email", label: "Public email", type: "email" }, { name: "phone", label: "Phone (internal)" },
        { name: "barRegistrationNo", label: "Bar enrolment no." }, { name: "experienceYears", label: "Years of experience", type: "number", min: 0, max: 80 },
        { name: "photoUrl", label: "Photo URL", list: PHOTOS, full: true },
        { name: "displayOrder", label: "Display order", type: "number" },
        { name: "userId", label: "Linked login (advocate role)", type: "select", source: async () => (await source("staff")).filter(u => u.role !== "STAFF").map(u => ({ value: u.id, label: `${u.fullName} (${u.email})` })) },
        { name: "featured", label: "Featured on home page", type: "checkbox" }, { name: "active", label: "Show on website", type: "checkbox", default: true }
      ], after: () => invalidate("advocates")
    },
    cases: {
      title: "Case Management", icon: "briefcase", endpoint: "/api/admin/cases", write: LEGAL, del: LEGAL, singular: "case",
      search: ["caseNumber", "title", "clientName", "courtName", "advocateName"], filter: { key: "status", label: "Status", options: opts(CASE_STATUS) },
      columns: [["Case", r => `<strong>${esc(r.caseNumber)}</strong><span class="cell-sub truncate">${esc(r.title)}</span>`], ["Client", r => esc(r.clientName)], ["Type", r => esc(r.caseType || "—")], ["Court", r => esc(r.courtName || "—")], ["Advocate", r => esc(r.advocateName || "—")], ["Status", r => badge(r.status)]],
      fields: [
        { name: "caseNumber", label: "Case number (auto if blank)" }, { name: "title", label: "Title", required: true },
        { name: "clientId", label: "Client", type: "select", required: true, source: async () => (await source("clients")).map(c => ({ value: c.id, label: `${c.fullName} (${c.email})` })) },
        { name: "advocateId", label: "Advocate", type: "select", source: async () => (await source("advocates")).map(a => ({ value: a.id, label: a.nameEn })) },
        { name: "caseType", label: "Case type", type: "select", options: same(AREAS) }, { name: "status", label: "Status", type: "select", options: opts(CASE_STATUS), default: "NEW" },
        { name: "courtName", label: "Court" }, { name: "opposingParty", label: "Opposing party" },
        { name: "filingDate", label: "Filing date", type: "date" }, { name: "feeAmount", label: "Agreed fee (₹)", type: "number", min: 0, step: "0.01" },
        { name: "description", label: "Description / notes", type: "textarea", full: true }
      ], after: () => invalidate("cases")
    },
    hearings: {
      title: "Hearing Management", icon: "clock", endpoint: "/api/admin/hearings", write: ALL, del: LEGAL, singular: "hearing",
      search: ["caseNumber", "caseTitle", "clientName", "courtName", "purpose"], filter: { key: "status", label: "Status", options: opts(HEARING_STATUS) },
      extraFilter: { label: "When", options: [{ value: "upcoming", label: "Upcoming" }, { value: "past", label: "Past" }], test: (r, v) => v === "upcoming" ? r.hearingDate >= today() : r.hearingDate < today() },
      columns: [["Date", r => `<strong>${esc(fmtDate(r.hearingDate))}</strong><span class="cell-sub">${esc(fmtTime(r.hearingTime))}</span>`], ["Case", r => `${esc(r.caseNumber)}<span class="cell-sub truncate">${esc(r.caseTitle)}</span>`], ["Client", r => esc(r.clientName)], ["Court", r => `${esc(r.courtName || "—")}<span class="cell-sub">${esc(r.courtRoom || "")}</span>`], ["Purpose", r => esc(r.purpose || "—")], ["Status", r => badge(r.status)], ["Next date", r => esc(fmtDate(r.nextHearingDate))]],
      fields: [
        { name: "caseId", label: "Case", type: "select", required: true, full: true, source: async () => (await source("cases")).map(c => ({ value: c.id, label: `${c.caseNumber} — ${c.title} (${c.clientName})` })) },
        { name: "hearingDate", label: "Hearing date", type: "date", required: true }, { name: "hearingTime", label: "Time", type: "time" },
        { name: "courtName", label: "Court (defaults to case court)" }, { name: "courtRoom", label: "Court room" },
        { name: "judgeName", label: "Judge / bench" }, { name: "status", label: "Status", type: "select", options: opts(HEARING_STATUS), default: "SCHEDULED" },
        { name: "purpose", label: "Purpose", full: true }, { name: "nextHearingDate", label: "Next hearing date", type: "date" },
        { name: "notes", label: "Notes", type: "textarea", full: true }
      ]
    },
    appointments: {
      title: "Appointment Management", icon: "chat", endpoint: "/api/admin/appointments", write: ALL, del: ALL, singular: "appointment",
      search: ["fullName", "email", "phone", "practiceArea"], filter: { key: "status", label: "Status", options: opts(APPT_STATUS) },
      columns: [["Requested for", r => `<strong>${esc(fmtDate(r.preferredDate))}</strong><span class="cell-sub">${esc(fmtTime(r.preferredTime))} · ${esc(label(r.mode))}</span>`], ["Name", r => `${esc(r.fullName)}<span class="cell-sub">${esc(r.phone)} · ${esc(r.email)}</span>`], ["Area", r => esc(r.practiceArea || "—")], ["Advocate", r => esc(r.advocateName || "Any")], ["Status", r => badge(r.status)]],
      fields: [
        { name: "fullName", label: "Full name", required: true }, { name: "email", label: "Email", type: "email", required: true },
        { name: "phone", label: "Phone", required: true }, { name: "practiceArea", label: "Practice area", type: "select", options: same(AREAS) },
        { name: "preferredDate", label: "Date", type: "date", required: true }, { name: "preferredTime", label: "Time", type: "time" },
        { name: "mode", label: "Mode", type: "select", options: opts(["IN_PERSON", "VIDEO", "PHONE"]), default: "IN_PERSON" },
        { name: "advocateId", label: "Advocate", type: "select", source: async () => (await source("advocates")).map(a => ({ value: a.id, label: a.nameEn })) },
        { name: "status", label: "Status", type: "select", options: opts(APPT_STATUS), default: "PENDING" },
        { name: "message", label: "Client message", type: "textarea", full: true }, { name: "adminNotes", label: "Internal notes", type: "textarea", full: true }
      ]
    },
    payments: {
      title: "Payment Management", icon: "doc", endpoint: "/api/admin/payments", write: FIN, del: SA, singular: "payment",
      search: ["invoiceNo", "clientName", "caseNumber", "referenceNo", "description"], filter: { key: "status", label: "Status", options: opts(PAY_STATUS) },
      note: "Payment records are maintained here. No online payment gateway is connected (see README).",
      columns: [["Invoice", r => `<strong>${esc(r.invoiceNo || "—")}</strong><span class="cell-sub">${esc(r.description || "")}</span>`], ["Client", r => `${esc(r.clientName)}<span class="cell-sub">${esc(r.caseNumber || "")}</span>`], ["Amount", r => `<strong>${esc(fmtMoney(r.amount))}</strong>`], ["Status", r => badge(r.status)], ["Due", r => esc(fmtDate(r.dueDate))], ["Paid", r => esc(fmtDate(r.paidDate))], ["Method", r => esc(r.method || "—")]],
      fields: [
        { name: "clientId", label: "Client", type: "select", required: true, source: async () => (await source("clients")).map(c => ({ value: c.id, label: `${c.fullName} (${c.email})` })) },
        { name: "caseId", label: "Case (must belong to client)", type: "select", source: async () => (await source("cases")).map(c => ({ value: c.id, label: `${c.caseNumber} — ${c.clientName}` })) },
        { name: "amount", label: "Amount (₹)", type: "number", required: true, min: 0.01, step: "0.01" }, { name: "status", label: "Status", type: "select", options: opts(PAY_STATUS), default: "PENDING" },
        { name: "invoiceNo", label: "Invoice no. (auto if blank)" }, { name: "method", label: "Method", type: "select", options: same(["Cash", "UPI", "Bank transfer", "Cheque", "Card"]) },
        { name: "referenceNo", label: "Transaction reference" }, { name: "description", label: "Description" },
        { name: "dueDate", label: "Due date", type: "date" }, { name: "paidDate", label: "Paid date (auto when PAID)", type: "date" }
      ]
    },
    documents: {
      title: "Document Management", icon: "doc", endpoint: "/api/admin/documents", write: ALL, del: LEGAL, singular: "document", upload: true,
      search: ["title", "originalFilename", "clientName", "caseNumber", "category"], filter: { key: "visibleToClient", label: "Visibility", options: [{ value: "true", label: "Shared with client" }, { value: "false", label: "Internal only" }] },
      columns: [["Document", r => `<strong>${esc(r.title)}</strong><span class="cell-sub">${esc(r.originalFilename)} · ${(r.sizeBytes / 1024).toFixed(0)} KB</span>`], ["Client / Case", r => `${esc(r.clientName || "—")}<span class="cell-sub">${esc(r.caseNumber || "")}</span>`], ["Category", r => esc(r.category || "—")], ["Shared", r => yes(r.visibleToClient)], ["Uploaded", r => `${esc(fmtDate(r.createdAt))}<span class="cell-sub">${esc(r.uploadedByName || "")}</span>`]],
      fields: [
        { name: "file", label: "File (PDF, DOC/DOCX, XLS/XLSX, TXT, JPG/PNG/WEBP · max 10 MB)", type: "file", requiredOnCreate: true, createOnly: true, full: true },
        { name: "title", label: "Title", full: true },
        { name: "caseId", label: "Case", type: "select", createOnly: true, source: async () => (await source("cases")).map(c => ({ value: c.id, label: `${c.caseNumber} — ${c.clientName}` })) },
        { name: "clientId", label: "Client (if no case)", type: "select", createOnly: true, source: async () => (await source("clients")).map(c => ({ value: c.id, label: c.fullName })) },
        { name: "category", label: "Category", type: "select", options: same(["Pleadings", "Evidence", "Court order", "Agreement", "Notice", "Identity proof", "Invoice", "Other"]) },
        { name: "visibleToClient", label: "Share with client", type: "checkbox", default: true }
      ],
      rowActions: [{ label: "Download", run: r => api.download("/api/documents/" + r.id + "/download", r.originalFilename).catch(e => toast(e.message, "error")) }]
    },
    blog: {
      title: "Blog Management", icon: "book", endpoint: "/api/admin/blog", write: LEGAL, del: LEGAL, singular: "article",
      search: ["titleEn", "titleHi", "category", "slug"], filter: { key: "published", label: "Status", options: [{ value: "true", label: "Published" }, { value: "false", label: "Draft" }] },
      columns: [["Article", r => `<strong>${esc(r.titleEn)}</strong><span class="cell-sub">/${esc(r.slug)}</span>`], ["Category", r => esc(r.category || "—")], ["Published", r => yes(r.published)], ["Date", r => esc(fmtDate(r.publishedDate))], ["View", r => r.published ? `<a href="blog-details.html?slug=${encodeURIComponent(r.slug)}" target="_blank" rel="noopener">Open ↗</a>` : "—"]],
      fields: [
        { name: "titleEn", label: "Title (English)", required: true, full: true }, { name: "titleHi", label: "Title (हिंदी)", full: true },
        { name: "slug", label: "Slug (auto from title if blank)" }, { name: "category", label: "Category", type: "select", options: same(["Criminal Law", "Civil Law", "Family Law", "Property Law", "Corporate Law"]) },
        { name: "excerptEn", label: "Excerpt (English)", type: "textarea", full: true }, { name: "excerptHi", label: "Excerpt (हिंदी)", type: "textarea", full: true },
        { name: "contentEn", label: "Content (English) — HTML: p, h3, ul, li, strong, em, a", type: "textarea", tall: true, required: true, full: true },
        { name: "contentHi", label: "Content (हिंदी)", type: "textarea", tall: true, full: true },
        { name: "imageUrl", label: "Cover image URL", list: IMAGES }, { name: "author", label: "Author" },
        { name: "publishedDate", label: "Publish date", type: "date" }, { name: "published", label: "Published", type: "checkbox", default: true }
      ]
    },
    inquiries: {
      title: "Case Inquiries", icon: "search2", endpoint: "/api/admin/inquiries", write: ALL, del: LEGAL, singular: "inquiry", noCreate: true,
      search: ["fullName", "email", "phone", "caseType", "details"], filter: { key: "status", label: "Status", options: opts(INQ_STATUS) },
      columns: [["Received", r => esc(fmtDate(r.createdAt))], ["Name", r => `${esc(r.fullName)}<span class="cell-sub">${esc(r.phone)} · ${esc(r.email)}</span>`], ["Matter", r => `${esc(r.caseType)}<span class="cell-sub truncate">${esc(r.details)}</span>`], ["Urgency", r => r.urgency === "Urgent" ? '<span class="badge red">Urgent</span>' : esc(r.urgency || "—")], ["Status", r => badge(r.status)]],
      fields: [
        { name: "fullName", label: "Full name", required: true }, { name: "email", label: "Email", type: "email", required: true },
        { name: "phone", label: "Phone", required: true }, { name: "city", label: "City" },
        { name: "caseType", label: "Case type", required: true }, { name: "urgency", label: "Urgency" },
        { name: "opposingParty", label: "Opposing party", full: true }, { name: "details", label: "Details", type: "textarea", required: true, full: true },
        { name: "status", label: "Status", type: "select", options: opts(INQ_STATUS) }, { name: "adminNotes", label: "Internal notes", type: "textarea", full: true }
      ]
    },
    messages: {
      title: "Contact Messages", icon: "mail", endpoint: "/api/admin/messages", write: ALL, del: ALL, singular: "message", noCreate: true,
      search: ["fullName", "email", "subject", "message"], filter: { key: "status", label: "Status", options: opts(MSG_STATUS) },
      extraFilter: { label: "Source", options: [{ value: "WEBSITE", label: "Website" }, { value: "CLIENT_PORTAL", label: "Client portal" }], test: (r, v) => r.source === v },
      columns: [["Received", r => esc(fmtDate(r.createdAt))], ["From", r => `${esc(r.fullName)}<span class="cell-sub">${esc(r.email)}</span>`], ["Subject", r => `${esc(r.subject)}<span class="cell-sub truncate">${esc(r.message)}</span>`], ["Source", r => r.source === "CLIENT_PORTAL" ? '<span class="badge blue">Portal</span>' : '<span class="badge gray">Website</span>'], ["Status", r => badge(r.status)]],
      viewFields: ["fullName", "email", "phone", "subject", "message", "source", "createdAt"],
      fields: [
        { name: "status", label: "Status", type: "select", options: opts(MSG_STATUS) },
        { name: "reply", label: "Reply / notes (portal clients are notified of replies)", type: "textarea", full: true }
      ]
    },
    notifications: {
      title: "Notifications", icon: "bell", endpoint: "/api/admin/notifications", write: ALL, del: ALL, singular: "notification", noEdit: true,
      search: ["title", "message", "userName"], filter: { key: "read", label: "Read", options: [{ value: "true", label: "Read" }, { value: "false", label: "Unread" }] },
      note: "Recent notifications across all users (most are created automatically for hearings, appointments, documents and payments). Use “Send notification” to message a user or a whole role.",
      createLabel: "Send notification",
      columns: [["Sent", r => esc(fmtDate(r.createdAt))], ["To", r => esc(r.userName)], ["Title", r => `<strong>${esc(r.title)}</strong><span class="cell-sub truncate">${esc(r.message || "")}</span>`], ["Type", r => `<span class="badge gray">${esc(r.type)}</span>`], ["Read", r => yes(r.read)]],
      fields: [
        { name: "userId", label: "Recipient user", type: "select", source: async () => { const [c, s] = await Promise.all([source("clients"), source("staff")]); return [...c, ...s].map(u => ({ value: u.id, label: `${u.fullName} (${label(u.role)})` })); } },
        { name: "role", label: "…or every user with role", type: "select", options: opts(["CLIENT", "ADVOCATE", "STAFF", "SUPER_ADMIN"]) },
        { name: "title", label: "Title", required: true, full: true }, { name: "message", label: "Message", type: "textarea", full: true },
        { name: "type", label: "Type", type: "select", options: same(["INFO", "HEARING", "PAYMENT", "DOCUMENT", "APPOINTMENT"]), default: "INFO" }
      ]
    }
  };

  const NAV = [
    ["Overview", [["dashboard", "Dashboard Analytics", "home"]]],
    ["Practice", [["cases", null], ["hearings", null], ["clients", null], ["documents", null], ["appointments", null]]],
    ["Inbox", [["inquiries", null], ["messages", null], ["notifications", null]]],
    ["Firm", [["advocates", null], ["staff", null], ["payments", null], ["blog", null], ["settings", "Website Settings", "pen"]]]
  ];

  function today() { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }

  /* ---------- shell ---------- */
  function gate() {
    Auth.clear();
    location.replace("login.html?next=" + encodeURIComponent("admin.html" + location.hash));
  }

  function shell() {
    const nav = NAV.map(([group, items]) => `<div class="side-label">${group}</div><ul class="side-nav">${items.map(([key, title, ic]) => {
      const r = R[key];
      return `<li><button type="button" data-view="${key}">${ICONS[ic || r.icon]}<span>${esc(title || r.title)}</span><span class="count" data-count-for="${key}" hidden></span></button></li>`;
    }).join("")}</ul>`).join("");
    $("#app").innerHTML = `
    <div class="app-shell">
      <aside class="app-side" id="appSide" aria-label="Admin navigation">
        <a class="brand" href="index.html"><img src="assets/favicon.svg" alt="" width="38" height="38"><span>ADVOCATE PRO<small>ADMIN</small></span></a>
        ${nav}
        <div class="side-label">Website</div>
        <ul class="side-nav"><li><a href="index.html" target="_blank" rel="noopener">${ICONS.globe}<span>View website ↗</span></a></li></ul>
      </aside>
      <div class="app-main">
        <header class="app-top">
          <div style="display:flex;align-items:center;gap:12px">
            <button type="button" class="icon-btn app-menu-btn" id="sideToggle" aria-label="Toggle navigation">☰</button>
            <h1 id="viewTitle">Dashboard</h1>
          </div>
          <div class="top-actions">
            <div style="position:relative">
              <button type="button" class="icon-btn" id="bellBtn" aria-label="My notifications" aria-haspopup="true">${ICONS.bell}<span class="dot" id="bellDot" hidden></span></button>
              <div class="popover" id="bellPop"></div>
            </div>
            <div style="position:relative">
              <button type="button" class="user-chip" id="userBtn" aria-haspopup="true"><span class="avatar">${esc((me.fullName || "?")[0].toUpperCase())}</span><span class="uname">${esc(me.fullName)} · ${esc(label(me.role))}</span></button>
              <div class="popover" id="userPop" style="width:220px">
                <button type="button" class="menu-item" data-act="profile">My profile</button>
                <button type="button" class="menu-item" data-act="password">Change password</button>
                <button type="button" class="menu-item" data-act="logout">Log out</button>
              </div>
            </div>
          </div>
        </header>
        <main class="app-content" id="view"></main>
      </div>
    </div>
    <div class="drawer-backdrop" id="drawerBg"></div>
    <aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="drawerTitle">
      <div class="drawer-head"><h2 id="drawerTitle"></h2><button type="button" class="icon-btn" data-close aria-label="Close">✕</button></div>
      <div class="drawer-body" id="drawerBody"></div>
      <div class="drawer-foot" id="drawerFoot"></div>
    </aside>`;

    document.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => { location.hash = b.dataset.view; $("#appSide").classList.remove("open"); }));
    $("#sideToggle").addEventListener("click", () => $("#appSide").classList.toggle("open"));
    $("#bellBtn").addEventListener("click", (e) => { e.stopPropagation(); togglePop("bellPop"); loadBell(); });
    $("#userBtn").addEventListener("click", (e) => { e.stopPropagation(); togglePop("userPop"); });
    $("#userPop").addEventListener("click", (e) => {
      const act = e.target.dataset.act;
      if (act === "logout") { Auth.clear(); location.href = "login.html"; }
      if (act === "password") passwordDrawer();
      if (act === "profile") profileDrawer();
    });
    document.addEventListener("click", (e) => { if (!e.target.closest(".popover")) document.querySelectorAll(".popover.show").forEach(p => p.classList.remove("show")); });
    $("#drawerBg").addEventListener("click", closeDrawer);
    $("#drawer").addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeDrawer(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
    window.addEventListener("hashchange", route);
    route();
    refreshCounts();
    setInterval(refreshCounts, 60000);
  }

  function togglePop(id) {
    document.querySelectorAll(".popover.show").forEach(p => { if (p.id !== id) p.classList.remove("show"); });
    $("#" + id).classList.toggle("show");
  }

  async function refreshCounts() {
    try {
      const [{ unread }, d] = await Promise.all([api.get("/api/notifications/unread-count", { onUnauthorized: gate }), api.get("/api/admin/dashboard", { onUnauthorized: gate })]);
      const dot = $("#bellDot");
      dot.hidden = !unread; dot.textContent = unread > 99 ? "99+" : unread;
      const set = (k, n) => { const el = document.querySelector(`[data-count-for="${k}"]`); if (el) { el.hidden = !n; el.textContent = n; } };
      set("appointments", d.pendingAppointments); set("inquiries", d.newInquiries); set("messages", d.newMessages);
    } catch { /* ignore */ }
  }

  async function loadBell() {
    const pop = $("#bellPop");
    pop.innerHTML = '<p class="muted" style="padding:12px">Loading…</p>';
    try {
      const list = await api.get("/api/notifications");
      pop.innerHTML = `<div class="pop-head"><strong>My notifications</strong><button type="button" id="readAll">Mark all read</button></div>` +
        (list.length ? list.map(n => `<button type="button" class="notif${n.read ? "" : " unread"}" data-id="${n.id}" data-link="${esc(n.link || "")}"><strong>${esc(n.title)}</strong><span>${esc(n.message || "")}</span><time>${esc(fmtDate(n.createdAt))}</time></button>`).join("") : '<p class="muted" style="padding:12px">No notifications.</p>');
      $("#readAll").addEventListener("click", async () => { await api.put("/api/notifications/read-all"); refreshCounts(); loadBell(); });
      pop.querySelectorAll(".notif").forEach(b => b.addEventListener("click", async () => {
        await api.put(`/api/notifications/${b.dataset.id}/read`).catch(() => {});
        refreshCounts();
        pop.classList.remove("show");
        if (b.dataset.link && (R[b.dataset.link] || b.dataset.link === "dashboard")) location.hash = b.dataset.link;
      }));
    } catch (e) { pop.innerHTML = `<p class="muted" style="padding:12px">${esc(e.message)}</p>`; }
  }

  function route() {
    const key = (location.hash || "#dashboard").slice(1);
    document.querySelectorAll("[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === key));
    if (key === "settings") return settingsView();
    if (R[key]) return listView(key);
    return dashboardView();
  }

  /* ---------- dashboard ---------- */
  function barChart(el, data, fmt) {
    const keys = Object.keys(data), vals = keys.map(k => Number(data[k]) || 0);
    const W = 560, H = 220, pad = { l: 46, r: 10, t: 14, b: 28 };
    const max = Math.max(1, ...vals);
    const nice = Math.pow(10, Math.floor(Math.log10(max)));
    const top = Math.ceil(max / nice) * nice;
    const bw = (W - pad.l - pad.r) / keys.length;
    const y = v => pad.t + (H - pad.t - pad.b) * (1 - v / top);
    const month = k => new Date(k + "-01T00:00:00").toLocaleDateString("en-IN", { month: "short" });
    const ticks = [0, .5, 1].map(f => top * f);
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart">
      <g class="grid">${ticks.map(v => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}"/>`).join("")}</g>
      <g class="axis">${ticks.map(v => `<text x="${pad.l - 8}" y="${y(v) + 4}" text-anchor="end">${esc(fmt(v, true))}</text>`).join("")}
      ${keys.map((k, i) => `<text x="${pad.l + bw * i + bw / 2}" y="${H - 8}" text-anchor="middle">${month(k)}</text>`).join("")}</g>
      ${keys.map((k, i) => { const h = H - pad.b - y(vals[i]); const x = pad.l + bw * i + bw * .22, w = bw * .56;
        return `<g><rect x="${pad.l + bw * i}" y="${pad.t}" width="${bw}" height="${H - pad.t - pad.b}" fill="transparent" data-i="${i}"/>
        ${vals[i] > 0 ? `<path class="bar" data-i="${i}" d="M${x},${H - pad.b} v${-(h - 4)} q0,-4 4,-4 h${w - 8} q4,0 4,4 v${h - 4} z"/>` : ""}</g>`; }).join("")}
    </svg><div class="chart-tip"></div>
    <details class="table-view"><summary>Table view</summary><table class="data" style="margin-top:8px">${keys.map((k, i) => `<tr><td>${esc(k)}</td><td>${esc(fmt(vals[i]))}</td></tr>`).join("")}</table></details>`;
    const tip = el.querySelector(".chart-tip"), svg = el.querySelector("svg");
    svg.addEventListener("mousemove", (e) => {
      const i = e.target.dataset && e.target.dataset.i;
      el.querySelectorAll(".bar").forEach(b => b.classList.toggle("hl", b.dataset.i === i));
      if (i === undefined) { tip.style.display = "none"; return; }
      const r = el.getBoundingClientRect();
      tip.style.display = "block"; tip.style.left = (e.clientX - r.left) + "px"; tip.style.top = (e.clientY - r.top) + "px";
      tip.textContent = `${month(keys[i])}: ${fmt(vals[i])}`;
    });
    svg.addEventListener("mouseleave", () => { tip.style.display = "none"; el.querySelectorAll(".bar").forEach(b => b.classList.remove("hl")); });
  }

  function hbars(el, data) {
    const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
    const max = Math.max(1, ...entries.map(e => e[1]));
    el.innerHTML = entries.length ? entries.map(([k, v]) => `<div class="hbar"><span>${esc(label(k))}</span><div class="hbar-track"><div class="hbar-fill" style="width:${(v / max) * 100}%"></div></div><strong>${v}</strong></div>`).join("") : '<p class="muted">No cases yet.</p>';
  }

  async function dashboardView() {
    $("#viewTitle").textContent = "Dashboard Analytics";
    const v = $("#view");
    v.innerHTML = '<div class="skeleton"></div>';
    try {
      const d = await api.get("/api/admin/dashboard", { onUnauthorized: gate });
      const k = (lbl, val, sub, hash) => `<a class="kpi" href="#${hash}" style="color:inherit"><div class="kpi-label">${lbl}</div><div class="kpi-value">${esc(val)}</div><div class="kpi-sub">${sub}</div></a>`;
      v.innerHTML = `
        <div class="kpis">
          ${k("Active cases", d.activeCases, `${d.totalCases} total`, "cases")}
          ${k("Clients", d.totalClients, "registered client accounts", "clients")}
          ${k("Upcoming hearings", d.upcomingHearings, "scheduled from today", "hearings")}
          ${k("Pending appointments", d.pendingAppointments, "awaiting confirmation", "appointments")}
          ${k("New inquiries", d.newInquiries, `${d.newMessages} new messages`, "inquiries")}
          ${k("Fees received", fmtMoney(d.revenuePaid), `${fmtMoney(d.revenuePending)} pending`, "payments")}
        </div>
        <div class="dash-grid">
          <section class="panel"><div class="panel-head"><h2>Fees received · last 6 months</h2></div><div class="chart" id="revChart"></div></section>
          <section class="panel"><div class="panel-head"><h2>Appointment requests · last 6 months</h2></div><div class="chart" id="apptChart"></div></section>
          <section class="panel"><div class="panel-head"><h2>Cases by status</h2></div><div id="statusBars"></div></section>
          <section class="panel"><div class="panel-head"><h2>Cases by type</h2></div><div id="typeBars"></div></section>
          <section class="panel"><div class="panel-head"><h2>Next hearings</h2><a href="#hearings" class="btn-icon">All</a></div>
            ${d.nextHearings.length ? `<div class="table-wrap"><table class="data"><tbody>${d.nextHearings.map(h => `<tr><td><strong>${esc(fmtDate(h.hearingDate))}</strong><span class="cell-sub">${esc(fmtTime(h.hearingTime))}</span></td><td>${esc(h.caseNumber)}<span class="cell-sub">${esc(h.clientName)}</span></td><td>${esc(h.courtName || "")}</td></tr>`).join("")}</tbody></table></div>` : '<p class="muted">No upcoming hearings.</p>'}</section>
          <section class="panel"><div class="panel-head"><h2>Pending appointment requests</h2><a href="#appointments" class="btn-icon">All</a></div>
            ${d.recentAppointments.length ? `<div class="table-wrap"><table class="data"><tbody>${d.recentAppointments.map(a => `<tr><td><strong>${esc(fmtDate(a.preferredDate))}</strong><span class="cell-sub">${esc(fmtTime(a.preferredTime))}</span></td><td>${esc(a.fullName)}<span class="cell-sub">${esc(a.phone)}</span></td><td>${esc(a.practiceArea || "")}</td></tr>`).join("")}</tbody></table></div>` : '<p class="muted">No pending requests.</p>'}</section>
        </div>`;
      barChart($("#revChart"), d.monthlyRevenue, (n, short) => short && n >= 1000 ? "₹" + (n / 1000).toFixed(n >= 10000 ? 0 : 1) + "k" : fmtMoney(n));
      barChart($("#apptChart"), d.monthlyAppointments, n => String(Math.round(n)));
      hbars($("#statusBars"), d.casesByStatus);
      hbars($("#typeBars"), d.casesByType);
    } catch (e) { v.innerHTML = `<div class="panel">${esc(e.message)}</div>`; }
  }

  /* ---------- generic list view ---------- */
  const state = {};
  async function listView(key) {
    const r = R[key];
    $("#viewTitle").textContent = r.title;
    const st = state[key] || (state[key] = { q: "", f: "", x: "", page: 1 });
    const v = $("#view");
    v.innerHTML = `
      <section class="panel">
        ${r.note ? `<p class="notice-box" style="margin-bottom:18px">${esc(r.note)}</p>` : ""}
        <div class="panel-head">
          <div class="toolbar">
            <input class="input" type="search" id="q" placeholder="Search…" value="${esc(st.q)}" aria-label="Search">
            ${r.filter ? `<select class="input" id="f" aria-label="${esc(r.filter.label)}"><option value="">${esc(r.filter.label)}: all</option>${r.filter.options.map(o => `<option value="${esc(o.value)}"${String(st.f) === String(o.value) ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select>` : ""}
            ${r.extraFilter ? `<select class="input" id="x" aria-label="${esc(r.extraFilter.label)}"><option value="">${esc(r.extraFilter.label)}: all</option>${r.extraFilter.options.map(o => `<option value="${esc(o.value)}"${st.x === o.value ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select>` : ""}
          </div>
          ${!r.noCreate && can(r.write) ? `<button type="button" class="btn btn-gold btn-sm" id="addBtn">+ ${esc(r.createLabel || (r.upload ? "Upload document" : "Add " + r.singular))}</button>` : ""}
        </div>
        <div id="tableBox"><div class="skeleton" style="min-height:200px"></div></div>
      </section>`;
    let rows = [];
    try { rows = await api.get(r.endpoint, { onUnauthorized: gate }); }
    catch (e) { $("#tableBox").innerHTML = `<p class="muted">${esc(e.message)}</p>`; return; }

    const PAGE = 15;
    const draw = () => {
      const q = st.q.trim().toLowerCase();
      const filtered = rows.filter(row =>
        (!q || r.search.some(f => String(row[f] ?? "").toLowerCase().includes(q))) &&
        (!st.f || String(row[r.filter.key]) === String(st.f)) &&
        (!st.x || r.extraFilter.test(row, st.x)));
      const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
      st.page = Math.min(st.page, pages);
      const slice = filtered.slice((st.page - 1) * PAGE, st.page * PAGE);
      $("#tableBox").innerHTML = filtered.length ? `
        <div class="table-wrap"><table class="data">
          <thead><tr>${r.columns.map(c => `<th scope="col">${esc(c[0])}</th>`).join("")}<th scope="col"><span class="sr-only">Actions</span></th></tr></thead>
          <tbody>${slice.map(row => `<tr data-id="${row.id}">${r.columns.map(c => `<td>${c[1](row)}</td>`).join("")}<td class="actions">
            ${(r.rowActions || []).map((a, i) => `<button type="button" class="btn-icon" data-row-act="${i}">${esc(a.label)}</button>`).join("")}
            ${r.viewFields ? `<button type="button" class="btn-icon" data-act="view">View</button>` : ""}
            ${!r.noEdit && can(r.write) ? `<button type="button" class="btn-icon" data-act="edit">Edit</button>` : ""}
            ${!r.noEdit && !can(r.write) ? `<button type="button" class="btn-icon" data-act="view">View</button>` : ""}
            ${can(r.del) ? `<button type="button" class="btn-icon danger" data-act="del">Delete</button>` : ""}
          </td></tr>`).join("")}</tbody></table></div>
        <div class="table-foot"><span>${filtered.length} record(s)${filtered.length !== rows.length ? ` of ${rows.length}` : ""}</span>
          <div class="pager"><button type="button" class="btn-icon" data-pg="-1"${st.page <= 1 ? " disabled" : ""}>‹ Prev</button><span style="padding:6px">${st.page} / ${pages}</span><button type="button" class="btn-icon" data-pg="1"${st.page >= pages ? " disabled" : ""}>Next ›</button></div></div>`
        : `<div class="empty-state">${rows.length ? "No records match your filters." : "No records yet."}</div>`;
    };
    draw();
    $("#q").addEventListener("input", e => { st.q = e.target.value; st.page = 1; draw(); });
    if (r.filter) $("#f").addEventListener("change", e => { st.f = e.target.value; st.page = 1; draw(); });
    if (r.extraFilter) $("#x").addEventListener("change", e => { st.x = e.target.value; st.page = 1; draw(); });
    const add = $("#addBtn");
    if (add) add.addEventListener("click", () => formDrawer(key, null));
    $("#tableBox").addEventListener("click", async (e) => {
      const pg = e.target.closest("[data-pg]");
      if (pg) { st.page += Number(pg.dataset.pg); draw(); return; }
      const tr = e.target.closest("tr[data-id]");
      if (!tr) return;
      const row = rows.find(x => String(x.id) === tr.dataset.id);
      const ra = e.target.closest("[data-row-act]");
      if (ra) { r.rowActions[ra.dataset.rowAct].run(row); return; }
      const act = e.target.closest("[data-act]")?.dataset.act;
      if (act === "edit") formDrawer(key, row);
      if (act === "view") viewDrawer(key, row);
      if (act === "del") {
        if (!confirm(`Delete this ${r.singular}? This cannot be undone.`)) return;
        try { await api.del(`${r.endpoint}/${row.id}`); toast("Deleted", "success"); r.after && r.after(); listView(key); refreshCounts(); }
        catch (err) { toast(err.message, "error"); }
      }
    });
  }

  /* ---------- drawers ---------- */
  function openDrawer(title, body, foot) {
    $("#drawerTitle").textContent = title;
    $("#drawerBody").innerHTML = body;
    $("#drawerFoot").innerHTML = foot || "";
    $("#drawerBg").classList.add("show");
    $("#drawer").classList.add("show");
    setTimeout(() => { const f = $("#drawerBody input, #drawerBody select, #drawerBody textarea"); if (f) f.focus(); }, 300);
  }
  function closeDrawer() { $("#drawerBg").classList.remove("show"); $("#drawer").classList.remove("show"); }

  function viewDrawer(key, row) {
    const r = R[key];
    const names = r.viewFields || r.fields.filter(f => f.type !== "password" && f.type !== "file").map(f => f.name);
    const lbl = n => (r.fields.find(f => f.name === n) || {}).label || label(n.replace(/([A-Z])/g, " $1"));
    const val = n => { const v = row[n]; if (typeof v === "boolean") return v ? "Yes" : "No"; if (n === "createdAt") return fmtDate(v); return v ?? "—"; };
    const editable = r.viewFields && can(r.write);
    openDrawer(r.singular.replace(/^\w/, c => c.toUpperCase()),
      `<dl class="detail-list">${names.map(n => `<dt>${esc(lbl(n))}</dt><dd>${esc(String(val(n)))}</dd>`).join("")}</dl>
       ${editable ? `<hr style="border-color:rgba(255,255,255,.08);margin:24px 0"><div id="inlineForm"></div>` : ""}`,
      `<button type="button" class="btn btn-outline btn-sm" data-close>Close</button>`);
    if (editable) formDrawer(key, row, $("#inlineForm"));
    if (key === "messages" && row.status === "NEW" && can(r.write)) {
      api.put(`${r.endpoint}/${row.id}`, { status: "READ" }).then(() => { row.status = "READ"; refreshCounts(); }).catch(() => {});
    }
  }

  async function fieldHtml(f, row, isEdit) {
    const id = "fld_" + f.name;
    const v = row ? row[f.name] : f.default;
    const req = f.required || (f.requiredOnCreate && !isEdit);
    const lab = `<label for="${id}">${esc(f.label)}${req ? ' <span class="req">*</span>' : ""}</label>`;
    const cls = `field${f.full ? " full" : ""}`;
    if (f.type === "checkbox") return `<label class="checkbox ${f.full ? "full" : ""}"><input type="checkbox" id="${id}" name="${f.name}"${(row ? v : f.default) ? " checked" : ""}><span>${esc(f.label)}</span></label>`;
    if (f.type === "select") {
      const options = f.options || (f.source ? await f.source() : []);
      return `<div class="${cls}">${lab}<select id="${id}" name="${f.name}"${req ? " required" : ""}><option value="">— Select —</option>${options.map(o => `<option value="${esc(o.value)}"${String(v ?? "") === String(o.value) ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select></div>`;
    }
    if (f.type === "textarea") return `<div class="${cls}">${lab}<textarea id="${id}" name="${f.name}"${f.tall ? ' class="tall"' : ""}${req ? " required" : ""}>${esc(v ?? "")}</textarea></div>`;
    if (f.type === "file") return `<div class="${cls}">${lab}<input type="file" id="${id}" name="${f.name}" accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.webp"${req ? " required" : ""}></div>`;
    const val = f.type === "password" ? "" : (f.type === "time" && v ? String(v).slice(0, 5) : (v ?? ""));
    const list = f.list ? `<datalist id="${id}_list">${f.list.map(x => `<option value="${esc(x)}">`).join("")}</datalist>` : "";
    return `<div class="${cls}">${lab}<input id="${id}" name="${f.name}" type="${f.type || "text"}" value="${esc(val)}"${f.min !== undefined ? ` min="${f.min}"` : ""}${f.max !== undefined ? ` max="${f.max}"` : ""}${f.step ? ` step="${f.step}"` : ""}${f.list ? ` list="${id}_list"` : ""}${req ? " required" : ""}${f.type === "password" ? ' autocomplete="new-password"' : ""}>${list}</div>`;
  }

  async function formDrawer(key, row, inlineTarget) {
    const r = R[key];
    const isEdit = !!row;
    const fields = r.fields.filter(f => !(isEdit && f.createOnly));
    const title = (isEdit ? "Edit " : (r.createLabel || (r.upload ? "Upload document" : "Add " + r.singular))).replace(/^\w/, c => c.toUpperCase());
    if (!inlineTarget) openDrawer(title, '<p class="muted">Loading…</p>', "");
    const inner = `<form id="crudForm" novalidate><div class="form-alert"></div><div class="form-grid">${(await Promise.all(fields.map(f => fieldHtml(f, row, isEdit)))).join("")}</div>
      ${inlineTarget ? `<div style="margin-top:18px;text-align:right"><button type="submit" class="btn btn-gold btn-sm">Save</button></div>` : ""}</form>`;
    if (inlineTarget) inlineTarget.innerHTML = inner;
    else openDrawer(title, inner,
      `<button type="button" class="btn btn-outline btn-sm" data-close>Cancel</button><button type="submit" form="crudForm" class="btn btn-gold btn-sm">${isEdit ? "Save changes" : (r.upload ? "Upload" : "Create")}</button>`);
    const form = $("#crudForm");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const alert = form.querySelector(".form-alert");
      form.querySelectorAll(".invalid").forEach(x => x.classList.remove("invalid"));
      // client-side required check
      const missing = fields.filter(f => (f.required || (f.requiredOnCreate && !isEdit)) && f.type !== "checkbox" && !(f.type === "file" ? form.elements[f.name].files.length : form.elements[f.name].value.trim()));
      if (missing.length) {
        missing.forEach(f => form.elements[f.name].closest(".field").classList.add("invalid"));
        alert.className = "form-alert show error"; alert.textContent = "Please fill in: " + missing.map(f => f.label).join(", ");
        return;
      }
      const submitBtns = document.querySelectorAll('[form="crudForm"], #crudForm [type="submit"]');
      submitBtns.forEach(b => b.disabled = true);
      try {
        let body;
        if (r.upload && !isEdit) {
          body = new FormData();
          fields.forEach(f => {
            const el = form.elements[f.name];
            if (f.type === "file") body.append("file", el.files[0]);
            else if (f.type === "checkbox") body.append(f.name, el.checked);
            else if (el.value.trim()) body.append(f.name, el.value.trim());
          });
        } else {
          body = isEdit && r.viewFields ? {} : { ...(row || {}) };
          fields.forEach(f => {
            const el = form.elements[f.name];
            if (f.type === "checkbox") body[f.name] = el.checked;
            else {
              const val = el.value.trim();
              if (val === "") body[f.name] = null;
              else if (f.type === "number" || (f.type === "select" && f.source)) body[f.name] = Number(val);
              else body[f.name] = val;
            }
          });
          if (body.password === null) delete body.password;
        }
        if (isEdit) await api.put(`${r.endpoint}/${row.id}`, body);
        else await api.post(r.endpoint, body);
        toast(isEdit ? "Saved" : (r.upload ? "Uploaded" : "Created"), "success");
        r.after && r.after();
        closeDrawer();
        listView(key);
        refreshCounts();
      } catch (err) {
        alert.className = "form-alert show error";
        alert.textContent = err.message;
        Object.entries(err.fieldErrors || {}).forEach(([n, m]) => {
          const el = form.elements[n];
          if (el) { const fd = el.closest(".field"); fd.classList.add("invalid"); alert.textContent += ` · ${n}: ${m}`; }
        });
      } finally { submitBtns.forEach(b => b.disabled = false); }
    });
  }

  /* ---------- settings ---------- */
  async function settingsView() {
    $("#viewTitle").textContent = "Website Settings";
    const v = $("#view");
    v.innerHTML = '<div class="skeleton"></div>';
    const s = await api.get("/api/admin/settings", { onUnauthorized: gate });
    const editable = can(SA);
    const groups = [
      ["General", [["siteName", "Site name"], ["taglineEn", "Tagline (English)"], ["taglineHi", "Tagline (हिंदी)"]]],
      ["Contact & location", [["phone", "Phone"], ["whatsapp", "WhatsApp number"], ["email", "Email"], ["addressEn", "Address (English)", "textarea"], ["addressHi", "Address (हिंदी)", "textarea"], ["officeHoursEn", "Office hours (English)"], ["officeHoursHi", "Office hours (हिंदी)"], ["mapQuery", "Google Maps search query (address or place name)"]]],
      ["Homepage statistics", [["statYears", "Years of practice", "number"], ["statCases", "Matters handled", "number"], ["statClients", "Clients served", "number"], ["statAdvocates", "Legal professionals", "number"], ["statsAreSample", "Label statistics as sample figures", "checkbox"]]],
      ["Social links (full https:// URLs)", [["facebook", "Facebook"], ["instagram", "Instagram"], ["linkedin", "LinkedIn"], ["twitter", "X / Twitter"], ["youtube", "YouTube"]]]
    ];
    v.innerHTML = `<form id="settingsForm" novalidate>
      ${!editable ? '<p class="notice-box">Only a Super Admin can change website settings.</p>' : ""}
      ${groups.map(([g, items]) => `<section class="panel"><div class="panel-head"><h2>${esc(g)}</h2></div><div class="form-grid">${items.map(([k, l, type]) =>
        type === "checkbox" ? `<label class="checkbox full"><input type="checkbox" name="${k}"${s[k] === "true" ? " checked" : ""}${editable ? "" : " disabled"}><span>${esc(l)}</span></label>`
        : type === "textarea" ? `<div class="field full"><label for="s_${k}">${esc(l)}</label><textarea id="s_${k}" name="${k}"${editable ? "" : " disabled"}>${esc(s[k] || "")}</textarea></div>`
        : `<div class="field"><label for="s_${k}">${esc(l)}</label><input id="s_${k}" name="${k}" type="${type || "text"}" value="${esc(s[k] || "")}"${editable ? "" : " disabled"}></div>`).join("")}</div></section>`).join("")}
      ${editable ? '<div style="margin-top:20px;text-align:right"><button type="submit" class="btn btn-gold">Save settings</button></div>' : ""}
    </form>`;
    if (!editable) return;
    $("#settingsForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const out = {};
      [...e.target.elements].forEach(el => { if (el.name) out[el.name] = el.type === "checkbox" ? String(el.checked) : el.value; });
      try { await api.put("/api/admin/settings", out); toast("Settings saved", "success"); } catch (err) { toast(err.message, "error"); }
    });
  }

  /* ---------- own profile / password ---------- */
  function profileDrawer() {
    document.querySelectorAll(".popover.show").forEach(p => p.classList.remove("show"));
    openDrawer("My profile", `<form id="profForm" novalidate><div class="form-alert"></div><div class="form-grid">
      <div class="field full"><label for="pfName">Full name</label><input id="pfName" name="fullName" value="${esc(me.fullName)}" required></div>
      <div class="field"><label for="pfPhone">Phone</label><input id="pfPhone" name="phone" value="${esc(me.phone || "")}"></div>
      <div class="field"><label for="pfCity">City</label><input id="pfCity" name="city" value="${esc(me.city || "")}"></div>
      <div class="field full"><label for="pfAddr">Address</label><input id="pfAddr" name="address" value="${esc(me.address || "")}"></div>
      <p class="muted full">Email: ${esc(me.email)} · Role: ${esc(label(me.role))}</p></div></form>`,
      `<button type="button" class="btn btn-outline btn-sm" data-close>Cancel</button><button type="submit" form="profForm" class="btn btn-gold btn-sm">Save</button>`);
    $("#profForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target;
      try {
        me = await api.put("/api/auth/profile", { fullName: f.fullName.value.trim(), phone: f.phone.value.trim(), city: f.city.value.trim(), address: f.address.value.trim() });
        Auth.setUser(me); toast("Profile saved", "success"); closeDrawer();
        $(".uname").textContent = `${me.fullName} · ${label(me.role)}`;
      } catch (err) { const a = f.querySelector(".form-alert"); a.className = "form-alert show error"; a.textContent = err.message; }
    });
  }

  function passwordDrawer() {
    document.querySelectorAll(".popover.show").forEach(p => p.classList.remove("show"));
    openDrawer("Change password", `<form id="pwForm" novalidate><div class="form-alert"></div><div class="form-grid" style="grid-template-columns:1fr">
      <div class="field"><label for="pwCur">Current password</label><input id="pwCur" type="password" name="currentPassword" required autocomplete="current-password"></div>
      <div class="field"><label for="pwNew">New password (8+ chars, letters and numbers)</label><input id="pwNew" type="password" name="newPassword" required autocomplete="new-password"></div></div></form>`,
      `<button type="button" class="btn btn-outline btn-sm" data-close>Cancel</button><button type="submit" form="pwForm" class="btn btn-gold btn-sm">Update password</button>`);
    $("#pwForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target;
      try { await api.put("/api/auth/password", { currentPassword: f.currentPassword.value, newPassword: f.newPassword.value }); toast("Password updated", "success"); closeDrawer(); }
      catch (err) { const a = f.querySelector(".form-alert"); a.className = "form-alert show error"; a.textContent = err.message + Object.values(err.fieldErrors || {}).map(m => " · " + m).join(""); }
    });
  }

  /* ---------- boot ---------- */
  document.addEventListener("DOMContentLoaded", async () => {
    ICONS = window.APL.ICONS;
    if (!Auth.token()) return gate();
    try {
      me = await api.get("/api/auth/me", { onUnauthorized: gate });
    } catch { return gate(); }
    if (me.role === "CLIENT") { location.replace("portal.html"); return; }
    Auth.setUser(me);
    shell();
  });
})();
