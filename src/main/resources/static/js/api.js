/* ADVOCATE PRO — API client, auth storage and small shared helpers. */
(function () {
  const TOKEN_KEY = "ap_token";
  const USER_KEY = "ap_user";

  const Auth = {
    token() { return localStorage.getItem(TOKEN_KEY); },
    user() { try { return JSON.parse(localStorage.getItem(USER_KEY) || "null"); } catch { return null; } },
    save(res) {
      localStorage.setItem(TOKEN_KEY, res.token);
      localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    },
    setUser(u) { localStorage.setItem(USER_KEY, JSON.stringify(u)); },
    clear() { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); },
    isStaff() { const u = Auth.user(); return !!u && u.role !== "CLIENT"; },
    homeFor(u) { return u && u.role === "CLIENT" ? "portal.html" : "admin.html"; }
  };

  class ApiError extends Error {
    constructor(status, message, fieldErrors) { super(message); this.status = status; this.fieldErrors = fieldErrors || {}; }
  }

  async function request(method, url, body, opts = {}) {
    const headers = { Accept: "application/json" };
    const token = Auth.token();
    if (token) headers.Authorization = "Bearer " + token;
    let payload;
    if (body instanceof FormData) payload = body;
    else if (body !== undefined) { headers["Content-Type"] = "application/json"; payload = JSON.stringify(body); }
    let res;
    try {
      res = await fetch(url, { method, headers, body: payload });
    } catch (e) {
      throw new ApiError(0, (window.t ? t("common.offline") : "Network error"));
    }
    if (res.status === 401 && token && !opts.noAuthRedirect) {
      Auth.clear();
      if (opts.onUnauthorized) opts.onUnauthorized();
    }
    if (res.status === 204) return null;
    const text = await res.text();
    let data = null;
    if (text) { try { data = JSON.parse(text); } catch { data = text; } }
    if (!res.ok) {
      const msg = (data && data.message) || res.statusText || "Request failed";
      throw new ApiError(res.status, msg, data && data.fieldErrors);
    }
    return data;
  }

  const api = {
    get: (u, o) => request("GET", u, undefined, o),
    post: (u, b, o) => request("POST", u, b, o),
    put: (u, b, o) => request("PUT", u, b, o),
    del: (u, o) => request("DELETE", u, undefined, o),
    /** Download a protected file using the bearer token, then save it. */
    async download(url, fallbackName) {
      const res = await fetch(url, { headers: { Authorization: "Bearer " + Auth.token() } });
      if (!res.ok) throw new ApiError(res.status, "Download failed");
      const blob = await res.blob();
      const cd = res.headers.get("Content-Disposition") || "";
      const m = /filename\*=UTF-8''([^;]+)/i.exec(cd) || /filename="?([^";]+)"?/i.exec(cd);
      const name = m ? decodeURIComponent(m[1]) : (fallbackName || "document");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }
  };

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /** Allow-list HTML sanitizer for article content. */
  function sanitize(html) {
    const allowed = new Set(["P", "H2", "H3", "H4", "UL", "OL", "LI", "STRONG", "EM", "B", "I", "A", "BR", "BLOCKQUOTE"]);
    const doc = new DOMParser().parseFromString("<div>" + (html || "") + "</div>", "text/html");
    const walk = (node) => {
      [...node.childNodes].forEach(ch => {
        if (ch.nodeType === 1) {
          if (!allowed.has(ch.tagName)) {
            if (["SCRIPT", "STYLE", "IFRAME", "OBJECT"].includes(ch.tagName)) { ch.remove(); return; }
            walk(ch);
            ch.replaceWith(...ch.childNodes);
            return;
          }
          [...ch.attributes].forEach(a => {
            const keep = ch.tagName === "A" && a.name === "href" && /^(https?:|mailto:|\/)/i.test(a.value);
            if (!keep) ch.removeAttribute(a.name);
          });
          if (ch.tagName === "A") { ch.setAttribute("rel", "noopener noreferrer"); ch.setAttribute("target", "_blank"); }
          walk(ch);
        } else if (ch.nodeType !== 3) ch.remove();
      });
    };
    walk(doc.body.firstChild);
    return doc.body.firstChild.innerHTML;
  }

  function toast(msg, type = "info") {
    let stack = document.querySelector(".toast-stack");
    if (!stack) { stack = document.createElement("div"); stack.className = "toast-stack"; stack.setAttribute("role", "status"); document.body.appendChild(stack); }
    const el = document.createElement("div");
    el.className = "toast " + type;
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 4500);
  }

  function qs(name) { return new URLSearchParams(location.search).get(name); }

  function fmtDate(d, lang) {
    if (!d) return "—";
    const dt = new Date(d.length === 10 ? d + "T00:00:00" : d);
    if (isNaN(dt)) return d;
    return dt.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" });
  }
  function fmtTime(t) { return t ? String(t).slice(0, 5) : "—"; }
  function fmtMoney(n, lang) {
    const v = Number(n || 0);
    return "₹" + v.toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", { maximumFractionDigits: 2 });
  }

  window.AP = { api, Auth, ApiError, esc, sanitize, toast, qs, fmtDate, fmtTime, fmtMoney };
})();

/* Opened straight from disk (file://)? Images and styles still load, but the API needs the server. */
if (location.protocol === "file:") {
  document.addEventListener("DOMContentLoaded", () => {
    const bar = document.createElement("div");
    bar.setAttribute("role", "status");
    bar.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:9999;padding:12px 18px;background:#b8860b;color:#08111f;font:600 14px/1.5 Poppins,Arial,sans-serif;text-align:center";
    bar.textContent = "This page was opened as a file, so team, blog, login and forms cannot load. Start the server (run.ps1) and open http://localhost:8080 — सर्वर चालू करें (run.ps1) और http://localhost:8080 खोलें।";
    document.body.appendChild(bar);
  });
}

/* Admin & portal: copy each table header onto its cells (data-label) so tables can stack as cards on phones. */
document.addEventListener("DOMContentLoaded", () => {
  if (!document.body.classList.contains("app")) return;
  const label = () => document.querySelectorAll("table.data").forEach(tbl => {
    const heads = [...tbl.querySelectorAll("thead th")].map(th => th.textContent.trim());
    if (!heads.length) return;
    tbl.querySelectorAll("tbody tr").forEach(tr => [...tr.children].forEach((td, i) => {
      if (td.dataset.label !== (heads[i] || "")) td.dataset.label = heads[i] || "";
    }));
  });
  new MutationObserver(label).observe(document.body, { childList: true, subtree: true });
  label();
});

/* Admin & portal on tablet/phone: tapping outside the open side menu (or picking an item) closes it. */
document.addEventListener("click", (e) => {
  const side = document.querySelector(".app-side.open");
  if (!side || e.target.closest(".app-side") || e.target.closest("#sideToggle")) return;
  side.classList.remove("open");
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") document.querySelector(".app-side.open")?.classList.remove("open");
});
