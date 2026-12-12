/* End-to-end API smoke test. Start the app first, then:  node tools/smoke-test.js [baseUrl]
   Uses the seeded admin and demo-client accounts from application.properties defaults (override with env vars). */
const BASE = process.argv[2] || "http://localhost:8080";
const ADMIN = { email: process.env.ADMIN_EMAIL || "admin@advocatepro.local", password: process.env.ADMIN_PASSWORD || "Admin@12345" };
const CLIENT = { email: process.env.DEMO_CLIENT_EMAIL || "client@advocatepro.local", password: process.env.DEMO_CLIENT_PASSWORD || "Client@12345" };
let pass = 0, fail = 0;
const ok = (cond, msg, extra) => { if (cond) { pass++; console.log("  PASS", msg); } else { fail++; console.log("  FAIL", msg, extra !== undefined ? JSON.stringify(extra).slice(0, 300) : ""); } };

async function req(method, path, { token, body, form, raw } = {}) {
  const headers = {};
  if (token) headers.Authorization = "Bearer " + token;
  let payload;
  if (form) payload = form; else if (body !== undefined) { headers["Content-Type"] = "application/json"; payload = JSON.stringify(body); }
  const res = await fetch(BASE + path, { method, headers, body: payload });
  if (raw) return res;
  const text = await res.text();
  let data; try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: res.status, data, headers: res.headers };
}

(async () => {
  console.log("Static pages");
  const pages = ["index", "about", "advocate-profile", "practice-areas", "criminal-law", "civil-law", "family-law", "divorce-matters", "property-disputes", "corporate-law", "team", "appointment", "case-inquiry", "blog", "blog-details", "faq", "contact", "login", "register", "privacy-policy", "terms", "credits", "admin", "portal"];
  for (const p of pages) { const r = await req("GET", `/${p}.html`, { raw: true }); ok(r.status === 200, `GET /${p}.html`, r.status); }
  for (const a of ["/assets/video/hero-gavel.mp4", "/assets/img/courtroom-1.jpg", "/js/vendor/gsap.min.js", "/css/style.css", "/assets/favicon.svg"]) { const r = await req("GET", a, { raw: true }); ok(r.status === 200, "GET " + a, r.status); }
  const home = await req("GET", "/", { raw: true });
  ok(home.status === 200 && (home.headers.get("content-security-policy") || "").includes("script-src 'self'"), "home served with CSP");

  console.log("Public API");
  let r = await req("GET", "/api/public/settings"); ok(r.status === 200 && r.data.siteName, "settings", r.data);
  r = await req("GET", "/api/public/advocates"); ok(r.status === 200 && r.data.length >= 1, "advocates list", r.data);
  ok(r.data.every(a => a.phone == null && a.userId == null && a.userEmail == null), "public advocate view hides phone / login link", r.data[0]);
  const advId = r.data[0]?.id;
  r = await req("GET", "/api/public/blog"); ok(r.status === 200 && r.data.length >= 5, "blog list", r.data?.length);
  const slug = r.data[0]?.slug;
  r = await req("GET", "/api/public/blog/" + slug); ok(r.status === 200 && r.data.contentEn, "blog detail");
  r = await req("GET", "/api/public/blog?q=divorce"); ok(r.status === 200 && r.data.length >= 1, "blog search");
  r = await req("GET", "/api/public/blog/does-not-exist"); ok(r.status === 404, "blog 404", r.status);
  const future = new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10);
  r = await req("POST", "/api/public/appointments", { body: { fullName: "Smoke Test", email: "smoke@example.com", phone: "+91 98765 43210", practiceArea: "Civil Law", preferredDate: future, preferredTime: "11:00:00", mode: "VIDEO", message: "test", advocateId: advId } });
  ok(r.status === 201 || r.status === 200, "book appointment", r.data);
  r = await req("POST", "/api/public/appointments", { body: { fullName: "X", email: "bad", phone: "1", preferredDate: "2000-01-01" } });
  ok(r.status === 400 && r.data.fieldErrors, "appointment validation errors", r.data);
  r = await req("POST", "/api/public/inquiries", { body: { fullName: "Smoke Inquiry", email: "inq@example.com", phone: "+91 98765 43210", caseType: "Property Disputes", urgency: "Urgent", details: "Neighbour has encroached two feet onto my plot." } });
  ok(r.status === 201 || r.status === 200, "case inquiry", r.data);
  r = await req("POST", "/api/public/contact", { body: { fullName: "Smoke Contact", email: "c@example.com", subject: "Hello", message: "Please call me back tomorrow." } });
  ok(r.status === 201 || r.status === 200, "contact message", r.data);

  console.log("Auth & security");
  r = await req("GET", "/api/admin/dashboard"); ok(r.status === 401, "admin API needs auth", r.status);
  r = await req("POST", "/api/auth/login", { body: { email: ADMIN.email, password: "wrong-password" } }); ok(r.status === 401, "wrong password rejected", r.status);
  r = await req("POST", "/api/auth/login", { body: ADMIN }); ok(r.status === 200 && r.data.token, "admin login", r.data);
  const A = r.data.token;
  r = await req("POST", "/api/auth/login", { body: CLIENT }); ok(r.status === 200 && r.data.user.role === "CLIENT", "demo client login", r.data);
  const C = r.data.token;
  r = await req("GET", "/api/admin/clients", { token: C }); ok(r.status === 403, "client blocked from admin API", r.status);
  r = await req("GET", "/api/portal/cases", { token: A }); ok(r.status === 403, "staff blocked from portal API", r.status);
  const email = `smoke${Date.now()}@example.com`;
  r = await req("POST", "/api/auth/register", { body: { fullName: "New Client", email, phone: "+91 90000 00001", password: "weak" } }); ok(r.status === 400, "weak password rejected", r.status);
  r = await req("POST", "/api/auth/register", { body: { fullName: "New Client", email, phone: "+91 90000 00001", password: "Strong123", role: "SUPER_ADMIN" } });
  ok(r.status === 201 || r.status === 200, "register", r.data);
  ok(r.data?.user?.role === "CLIENT", "register always creates CLIENT", r.data?.user);
  const N = r.data?.token;
  r = await req("POST", "/api/auth/register", { body: { fullName: "Dup", email, phone: "+91 90000 00001", password: "Strong123" } }); ok(r.status === 409, "duplicate email 409", r.status);
  r = await req("GET", "/api/auth/me", { token: N }); ok(r.status === 200 && r.data.email === email && r.data.passwordHash === undefined, "me (no hash leaked)", r.data);
  r = await req("GET", "/api/auth/me", { token: "garbage.token.value" }); ok(r.status === 401, "invalid token 401", r.status);

  console.log("Admin CRUD");
  r = await req("GET", "/api/admin/dashboard", { token: A }); ok(r.status === 200 && typeof r.data.totalCases === "number", "dashboard", r.data);
  ok(r.data.pendingAppointments >= 1 && r.data.newInquiries >= 1, "dashboard counts reflect public submissions", r.data);
  r = await req("GET", "/api/admin/clients", { token: A });
  const newClient = r.data.find(c => c.email === email); ok(!!newClient, "new client listed");
  r = await req("POST", "/api/admin/cases", { token: A, body: { title: "Smoke v. Test", clientId: newClient.id, advocateId: advId, caseType: "Civil Law", courtName: "District Court", status: "OPEN" } });
  ok(r.status === 201 || r.status === 200, "create case", r.data);
  const caseId = r.data.id; ok(/^AP-\d{4}-\d+/.test(r.data.caseNumber), "auto case number", r.data.caseNumber);
  r = await req("PUT", "/api/admin/cases/" + caseId, { token: A, body: { ...r.data, status: "IN_PROGRESS", clientId: newClient.id, advocateId: advId } }); ok(r.status === 200 && r.data.status === "IN_PROGRESS", "update case", r.data);
  r = await req("POST", "/api/admin/hearings", { token: A, body: { caseId, hearingDate: future, hearingTime: "10:30:00", purpose: "Arguments", status: "SCHEDULED" } });
  ok(r.status === 201 || r.status === 200, "create hearing", r.data);
  r = await req("POST", "/api/admin/payments", { token: A, body: { clientId: newClient.id, caseId, amount: 15000, status: "PENDING", description: "Retainer" } });
  ok((r.status === 201 || r.status === 200) && r.data.invoiceNo, "create payment w/ invoice no", r.data);
  const fd = new FormData(); fd.append("file", new Blob(["%PDF-1.4 smoke"], { type: "application/pdf" }), "petition.pdf"); fd.append("title", "Draft petition"); fd.append("caseId", caseId); fd.append("visibleToClient", "true");
  r = await req("POST", "/api/admin/documents", { token: A, form: fd }); ok(r.status === 201 || r.status === 200, "upload document", r.data);
  const docId = r.data.id;
  const bad = new FormData(); bad.append("file", new Blob(["MZ"], { type: "application/octet-stream" }), "virus.exe"); bad.append("caseId", caseId);
  r = await req("POST", "/api/admin/documents", { token: A, form: bad }); ok(r.status === 400, "disallowed file type rejected", r.status);
  r = await req("POST", "/api/admin/blog", { token: A, body: { titleEn: "Smoke Article", contentEn: "<p>Hello</p><script>alert(1)</script>", category: "Civil Law", published: true } });
  ok(r.status === 201 || r.status === 200, "create blog post", r.data);
  const blogId = r.data.id;
  r = await req("PUT", "/api/admin/settings", { token: A, body: { phone: "+91 11111 22222", notARealKey: "x" } }); ok(r.status === 200, "update settings", r.data);
  r = await req("GET", "/api/public/settings"); ok(r.data.phone === "+91 11111 22222" && r.data.notARealKey === undefined, "settings applied, unknown key ignored", r.data);
  r = await req("POST", "/api/admin/staff", { token: A, body: { fullName: "Staff Member", email: `staff${Date.now()}@example.com`, role: "STAFF", password: "Staff1234", active: true } });
  ok(r.status === 201 || r.status === 200, "create staff", r.data);
  const staffEmail = r.data.email;
  r = await req("POST", "/api/auth/login", { body: { email: staffEmail, password: "Staff1234" } }); const S = r.data.token; ok(!!S, "staff login");
  r = await req("POST", "/api/admin/cases", { token: S, body: { title: "x", clientId: newClient.id } }); ok(r.status === 403, "STAFF cannot create cases", r.status);
  r = await req("DELETE", "/api/admin/payments/1", { token: S }); ok(r.status === 403, "STAFF cannot delete payments", r.status);
  r = await req("PUT", "/api/admin/settings", { token: S, body: { phone: "x" } }); ok(r.status === 403, "STAFF cannot change settings", r.status);
  r = await req("GET", "/api/admin/appointments", { token: S }); ok(r.status === 200, "STAFF can read appointments", r.status);
  r = await req("POST", "/api/admin/notifications", { token: A, body: { role: "CLIENT", title: "Office closed Friday", message: "Holiday", type: "INFO" } }); ok(r.status === 200 || r.status === 201, "broadcast notification", r.data);
  r = await req("GET", "/api/admin/messages", { token: A }); const msg = r.data.find(m => m.subject === "Hello");
  r = await req("PUT", "/api/admin/messages/" + msg.id, { token: A, body: { status: "REPLIED", reply: "We will call you." } }); ok(r.status === 200 && r.data.status === "REPLIED", "reply to message", r.data);

  console.log("Client portal isolation");
  r = await req("GET", "/api/portal/summary", { token: N }); ok(r.status === 200 && r.data.totalCases === 1, "portal summary", r.data);
  r = await req("GET", "/api/portal/cases", { token: N }); ok(r.data.length === 1 && r.data[0].id === caseId, "client sees only own case", r.data.map(c => c.caseNumber));
  r = await req("GET", "/api/portal/cases", { token: C }); ok(r.data.every(c => c.id !== caseId), "other client cannot see it", r.data.map(c => c.caseNumber));
  r = await req("GET", "/api/portal/cases/" + caseId, { token: C }); ok(r.status === 404 || r.status === 403, "other client cannot open case by id", r.status);
  r = await req("GET", "/api/portal/hearings", { token: N }); ok(r.data.length === 1, "client hearings", r.data);
  r = await req("GET", "/api/portal/payments", { token: N }); ok(r.data.length === 1, "client payments", r.data);
  r = await req("GET", "/api/portal/documents", { token: N }); ok(r.data.length === 1, "client documents", r.data);
  let d = await req("GET", `/api/documents/${docId}/download`, { token: N, raw: true }); ok(d.status === 200 && (await d.text()).startsWith("%PDF"), "client downloads own document", d.status);
  d = await req("GET", `/api/documents/${docId}/download`, { token: C, raw: true }); ok(d.status === 403 || d.status === 404, "other client cannot download it", d.status);
  d = await req("GET", `/api/documents/${docId}/download`, { raw: true }); ok(d.status === 401, "anonymous cannot download", d.status);
  const up = new FormData(); up.append("file", new Blob(["hello"], { type: "text/plain" }), "note.txt"); up.append("caseId", caseId);
  r = await req("POST", "/api/portal/documents", { token: C, form: up }); ok(r.status === 403 || r.status === 404 || r.status === 400, "client cannot upload to another's case", r.status);
  const up2 = new FormData(); up2.append("file", new Blob(["hello"], { type: "text/plain" }), "note.txt"); up2.append("caseId", caseId); up2.append("title", "My note");
  r = await req("POST", "/api/portal/documents", { token: N, form: up2 }); ok(r.status === 201 || r.status === 200, "client uploads to own case", r.data);
  r = await req("POST", "/api/portal/messages", { token: N, body: { subject: "Next date?", message: "When is my next hearing please?" } }); ok(r.status === 201 || r.status === 200, "client sends message", r.data);
  r = await req("GET", "/api/notifications", { token: N }); ok(r.data.length >= 3, "client notified (case, hearing, payment, document, broadcast)", r.data.map(n => n.title));
  const nid = r.data[0].id;
  r = await req("PUT", `/api/notifications/${nid}/read`, { token: C }); ok(r.status === 403 || r.status === 404, "cannot mark another user's notification", r.status);
  r = await req("PUT", "/api/notifications/read-all", { token: N }); ok(r.status === 200 || r.status === 204, "mark all read", r.status);
  r = await req("GET", "/api/notifications/unread-count", { token: N }); ok(r.data.unread === 0, "unread now 0", r.data);
  r = await req("PUT", "/api/auth/password", { token: N, body: { currentPassword: "Strong123", newPassword: "Stronger456" } }); ok(r.status === 200 || r.status === 204, "change password", r.status);
  r = await req("POST", "/api/auth/login", { body: { email, password: "Stronger456" } }); ok(r.status === 200, "login with new password", r.status);

  console.log("Cleanup / deletes");
  r = await req("DELETE", "/api/admin/clients/" + newClient.id, { token: A }); ok(r.status === 409 || r.status === 400, "cannot delete client with cases", r.status);
  r = await req("DELETE", "/api/admin/blog/" + blogId, { token: A }); ok(r.status === 204 || r.status === 200, "delete blog", r.status);
  r = await req("DELETE", "/api/admin/cases/" + caseId, { token: A }); ok(r.status === 204 || r.status === 200, "delete case (cascades)", r.status);
  r = await req("GET", "/api/portal/documents", { token: N }); ok(r.data.length === 0, "case documents removed", r.data);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
