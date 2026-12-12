# ADVOCATE PRO: Advocate & Law Firm Website, Admin Dashboard and Client Portal

A bilingual (English / हिंदी) law-firm website with a working admin dashboard and a secure client portal.
It's a single Spring Boot application: the REST API and the static frontend are served from the same JAR.

- **Backend:** Java 17, Spring Boot 3.3, Spring Security (JWT, BCrypt), Spring Data JPA, MySQL 8, Maven
- **Frontend:** HTML, CSS and vanilla JS, with GSAP + ScrollTrigger stored locally (no CDN needed). Fonts: Poppins and Noto Sans Devanagari.
- **Database:** `advocate_management_db`. Tables are created automatically on first start.

---

## 1. What you need to provide

| Item | Where | Why |
|---|---|---|
| **MySQL password** | `.env` → `DB_PASSWORD` | Required. The app could not connect as `root` with an empty password. I did **not** copy credentials from any other project. |
| **JWT secret** | `.env` → `JWT_SECRET` | A random value is already in `.env`. Use a new random string of 32+ characters for production. |
| **Admin password** | `.env` → `ADMIN_PASSWORD` | Change it before going live. The app logs a warning while the default is in use. |
| **Firm details** | Admin → Website Settings | Phone, WhatsApp and email are pre-filled with Sachin Nagar's details. The address, map location, office hours, social links and homepage statistics are still placeholders. |
| **Advocate profiles** | Admin → Advocate Management | **Adv. Sachin Nagar** is seeded with his real name, phone/WhatsApp (+91 82799 67385) and email, and a gold "SN" monogram in place of a photo. Add his photo, enrolment number and experience there. The other 3 profiles are labelled "Sample Profile": delete or replace them. |
| **Testimonials** | `static/js/i18n.js` keys `tst.*` | The three testimonials are marked as sample content. Use only real client feedback you have permission to publish, or remove the section. |
| **Payment gateway** *(optional)* | not integrated | Payments are recorded by staff (cash / UPI / bank / cheque). Online collection (Razorpay, Stripe, etc.) would need merchant keys and an integration. |
| **Email/SMS** *(optional)* | not integrated | Notifications appear in-app (bell icon / portal). Sending email or SMS would need SMTP or SMS-provider credentials. |
| **Legal text review** | Privacy Policy / Terms | These are templates and must be reviewed by the firm before publishing. |

## 2. Run it

**Prerequisites:** Java 17+, and MySQL 8 running locally (the `MySQL80` service). Maven isn't required because the wrapper is included.

1. Open `.env` and set `DB_PASSWORD=` to your MySQL root password (or create a dedicated user and set `DB_USERNAME`).
2. Start the app:
   ```powershell
   .\run.ps1
   ```
3. Open http://localhost:8080

The database `advocate_management_db` and all tables are created automatically on first start.
`database/schema.sql` contains the equivalent DDL if you'd rather create the schema yourself.

**Run from VS Code:**
1. Open the `advocate-pro` folder (File → Open Folder) and install the recommended extensions when prompted (Extension Pack for Java, Spring Boot Tools).
2. Set `DB_PASSWORD` in `.env`.
3. Open the Run and Debug panel (Ctrl+Shift+D), choose **Advocate Pro (MySQL)**, and press F5. Choose **Advocate Pro (no MySQL - H2 demo)** to try it without MySQL.
4. Open http://localhost:8080 when the console shows `Started AdvocateProApplication`.

You can also use Terminal → Run Task → *Run Advocate Pro (MySQL)*.

**Try it without MySQL.** This uses an in-memory H2 database, and data is lost when the app stops:
```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=h2"
```

**Production build:**
```powershell
.\mvnw.cmd -DskipTests package
```
```powershell
java -jar target\advocate-pro-1.0.0.jar
```
Set the same environment variables listed in `.env.example`, and set `SEED_DEMO_DATA=false` in production.

## 3. Logins (development seed data)

The accounts are created on first start from the values in `.env` / `application.properties`:

- **Super admin:** `ADMIN_EMAIL` / `ADMIN_PASSWORD` → redirected to `/admin.html`
- **Demo client:** `DEMO_CLIENT_EMAIL` / `DEMO_CLIENT_PASSWORD` → redirected to `/portal.html`. This account has a demo case, hearings and payments.

New visitors can register at `/register.html`. Self-registration always creates a **CLIENT** account.
Staff and advocate logins are created by the super admin under *Staff & Login Accounts*.

## 4. Roles & permissions (enforced on the server)

| Area | SUPER_ADMIN | ADVOCATE | STAFF | CLIENT |
|---|---|---|---|---|
| Dashboard, appointments, inquiries, messages, hearings, notifications | ✔ | ✔ | ✔ | — |
| Cases, blog, delete clients/documents/hearings | ✔ | ✔ | read | — |
| Payments (create/edit) | ✔ | read | ✔ | — |
| Delete payments, staff accounts, advocate profiles, website settings | ✔ | — | — | — |
| Client portal (own records only) | — | — | — | ✔ |

Clients can only read their own cases, hearings, documents, payments, appointments, messages and notifications. Every portal query is scoped to the logged-in user, and document downloads check ownership and visibility.

## 5. What's included

**Public site (22 pages):** Home (video hero, particles, animated stats, practice areas, team, articles, testimonials, map, contact form), About, Advocate Profile, Practice Areas, 6 practice pages (Criminal, Civil, Family, Divorce, Property, Corporate), Our Team, Appointment Booking, Case Inquiry, Legal Blog (search and category filter), Blog Details, FAQ (search and filter), Contact, Login, Register, Privacy Policy, Terms, and Photo Credits.

- The **हिंदी | English** switch translates the whole site, including dynamic content, and is remembered per browser.
- Includes the Bar Council of India disclaimer modal, a reduced-motion fallback, mobile navigation, and Content-Security-Policy headers.

**Admin dashboard** (`/admin.html`): analytics (KPIs, 6-month fee and appointment charts, cases by status and type, upcoming hearings).

- Full CRUD for clients, staff, advocates, cases, hearings, appointments, payments, documents (upload and download) and blog.
- Inquiries and contact messages with status tracking and replies.
- Notifications: per-user or broadcast to a role, plus a personal notification bell.
- Website settings, profile and password change. Search, filters and pagination on every table.

**Client portal** (`/portal.html`, bilingual): overview, cases (with hearing history), hearing dates, documents (download and upload), appointments, payments, notifications, contacting the advocate (with replies), and profile/password.

**Automatic notifications:** clients are notified about new cases, status changes, hearings, shared documents, payments and replies to their messages. Staff are notified of new bookings, inquiries and messages.

## 6. Testing that was done

- `node tools/smoke-test.js` runs **97 end-to-end API checks** against a running server, and all pass. They cover public forms and validation, login, registration and role escalation, admin CRUD, the role restrictions, client data isolation (cases, documents, downloads, notifications), file-type blocking, password change and cascading deletes.
- Browser checks, run against the H2 profile:
  - every page at desktop and 375px mobile;
  - Hindi translation on every public page (no untranslated text found);
  - appointment form validation and submission;
  - login redirects;
  - all portal tabs in both languages;
  - admin create, edit and delete through the UI;
  - document upload;
  - settings save.
- **Not tested:** running against your MySQL server, because no password was available. The schema was generated with the MySQL dialect, and the same JPA code ran on H2 in MySQL mode. Run `.\run.ps1` after setting `DB_PASSWORD`, then `node tools/smoke-test.js` to confirm.

## 7. Project layout

```
advocate-pro/
├─ src/main/java/com/advocatepro/   config, controller, dto, entity, exception, repository, security, service
├─ src/main/resources/
│  ├─ application.properties        env-driven configuration
│  ├─ application-h2.properties     optional no-MySQL profile
│  └─ static/                       HTML pages, css/, js/ (i18n.js holds all EN/HI text), assets/
├─ database/schema.sql              MySQL DDL (reference)
├─ tools/build-pages.js             regenerates the public HTML pages (node tools/build-pages.js)
├─ tools/smoke-test.js              API test suite
├─ .env.example / .env              configuration (.env is git-ignored)
└─ run.ps1                          loads .env and starts the app
```

**Editing content:**
- Text: `static/js/i18n.js`, with an `[English, Hindi]` pair per key.
- Page structure: `tools/build-pages.js`, then run `node tools/build-pages.js`.
- Firm details, team and blog: the admin dashboard.

## 8. Media credits

All photos are from Unsplash (Unsplash License) and the hero video is from Pexels (Pexels License). The files are stored in `static/assets/`, and full attribution is on `/credits.html`. Portrait photos show models, not the firm's advocates.

## 9. Deploying live

The project includes a `Dockerfile`, so any Docker-capable host can build and run it (Railway, Render, a VPS, etc.).

1. Put the code in a **private** GitHub repository. `.env` is git-ignored and must never be uploaded.
2. Create the app on the host from that repository. It builds with the `Dockerfile`.
3. Add a **MySQL 8** database, either on the same host or a managed one.
4. Set these environment variables in the host's dashboard. They replace `.env`.
   - `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, and `DB_SSL=true` if the database requires SSL.
   - `JWT_SECRET`: a new random string of 40+ characters.
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`.
   - `SEED_DEMO_DATA=false`. Sachin Nagar's profile and the blog articles are still created; the sample team and demo client are not.
5. Attach a **persistent volume** at `/app/uploads`. Without one, uploaded client documents are lost on every redeploy.
6. Connect your domain and enable HTTPS (most hosts do this automatically).
