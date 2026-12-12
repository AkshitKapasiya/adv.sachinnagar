/* Generates the public HTML pages into src/main/resources/static.
   Run:  node tools/build-pages.js
   Content text lives in static/js/i18n.js (English + Hindi); pages only hold structure and translation keys. */
const fs = require("fs");
const path = require("path");
const OUT = path.join(__dirname, "..", "src", "main", "resources", "static");

const head = (titleEn, desc, extraScripts = "") => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titleEn} | Advocate Pro</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#081227">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="css/style.css">
<script src="js/vendor/gsap.min.js" defer></script>
<script src="js/vendor/ScrollTrigger.min.js" defer></script>
<script src="js/i18n.js" defer></script>
<script src="js/api.js" defer></script>
<script src="js/layout.js" defer></script>
<script src="js/animations.js" defer></script>${extraScripts}
<script src="js/pages.js" defer></script>
</head>`;

const shell = ({ file, title, desc, page, titleKey, attrs = "", body, extra = "" }) => {
  const html = `${head(title, desc, extra)}
<body data-page="${page}" data-title-key="${titleKey}"${attrs}>
<div id="site-header"></div>
<main id="main">
${body}
</main>
<div id="site-footer"></div>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, file), html);
  console.log("wrote", file);
};

const banner = (key, img, crumbs = []) => `
<section class="page-banner">
  <div class="banner-bg" data-parallax="0.25" style="background-image:url('assets/img/${img}')"></div>
  <div class="container">
    <span class="eyebrow" data-i18n="brand.tag"></span>
    <h1 data-i18n="${key}"></h1>
    <ol class="breadcrumb"><li><a href="index.html" data-i18n="common.home"></a></li>${crumbs.map(c => `<li>${c}</li>`).join("")}<li aria-current="page" data-i18n="${key}"></li></ol>
  </div>
</section>`;

const heading = (eyebrow, title, lead, center = true) => `
<div class="heading-block${center ? " center" : ""}" data-reveal="up">
  <span class="eyebrow" data-i18n="${eyebrow}"></span>
  <h2 class="section-title" data-i18n="${title}"></h2>
  ${lead ? `<p class="section-lead" data-i18n="${lead}"></p>` : ""}
  <div class="gold-rule"></div>
</div>`;

const icon = (name) => `<i data-icon="${name}" style="display:contents"></i>`;

const whyCards = [1, 2, 3, 4, 5, 6].map(i => {
  const ic = ["user", "doc", "book", "bell", "lock", "globe"][i - 1];
  return `<article class="card" data-reveal="up"><div class="icon-badge">${icon(ic)}</div><h3 data-i18n="why.${i}t"></h3><p data-i18n="why.${i}d"></p></article>`;
}).join("\n");

const serviceItems = [1, 2, 3, 4, 5, 6].map(i => {
  const ic = ["chat", "gavel", "pen", "mail", "handshake", "search2"][i - 1];
  return `<div class="service-item" data-reveal="up"><div class="icon-badge">${icon(ic)}</div><div><h3 data-i18n="svc.${i}t"></h3><p data-i18n="svc.${i}d"></p></div></div>`;
}).join("\n");

const steps = [1, 2, 3, 4].map(i => `<div class="step" data-reveal="up"><h3 data-i18n="step.${i}t"></h3><p data-i18n="step.${i}d"></p></div>`).join("");

const ctaBand = `
<section class="section-sm">
  <div class="container">
    <div class="cta-band" data-reveal="zoom">
      <div class="cta-inner">
        <div><h2 data-i18n="cta.title"></h2><p class="muted" data-i18n="cta.lead"></p></div>
        <div class="hero-ctas"><a class="btn btn-gold" href="appointment.html" data-i18n="hero.cta1"></a><a class="btn btn-outline" href="case-inquiry.html" data-i18n="cta.btn2"></a></div>
      </div>
    </div>
  </div>
</section>`;

const contactInfo = `
<ul class="info-list">
  <li><div class="icon-badge">${icon("pin")}</div><div><strong data-i18n="loc.address"></strong><span data-setting="address"></span></div></li>
  <li><div class="icon-badge">${icon("phone")}</div><div><strong data-i18n="loc.phone"></strong><a data-setting="phone" href="#"></a></div></li>
  <li><div class="icon-badge">${icon("mail")}</div><div><strong data-i18n="loc.email"></strong><a data-setting="email" href="#"></a></div></li>
  <li><div class="icon-badge">${icon("clock")}</div><div><strong data-i18n="loc.hours"></strong><span data-setting="hours"></span></div></li>
</ul>`;

const contactForm = `
<form class="form-card" id="contactForm" data-reveal="up">
  <div class="form-alert" aria-live="polite"></div>
  <div class="form-grid">
    <div class="field"><label for="cName"><span data-i18n="f.name"></span> <span class="req">*</span></label><input id="cName" name="fullName" required maxlength="120" autocomplete="name"></div>
    <div class="field"><label for="cEmail"><span data-i18n="f.email"></span> <span class="req">*</span></label><input id="cEmail" name="email" type="email" required maxlength="160" autocomplete="email"></div>
    <div class="field"><label for="cPhone" data-i18n="f.phone"></label><input id="cPhone" name="phone" type="tel" data-phone maxlength="20" autocomplete="tel"></div>
    <div class="field"><label for="cSubject"><span data-i18n="f.subject"></span> <span class="req">*</span></label><input id="cSubject" name="subject" required maxlength="200"></div>
    <div class="field full"><label for="cMsg"><span data-i18n="f.message"></span> <span class="req">*</span></label><textarea id="cMsg" name="message" required minlength="10" maxlength="5000"></textarea></div>
    <label class="checkbox full"><input type="checkbox" name="consent" required data-skip><span data-i18n="f.consent"></span></label>
    <div class="full"><button class="btn btn-gold btn-block" type="submit" data-i18n="f.send"></button></div>
  </div>
</form>`;

/* ===================== HOME ===================== */
shell({
  file: "index.html", title: "Advocates & Legal Consultants", page: "home", titleKey: "nav.home",
  desc: "Advocate Pro - criminal, civil, family, divorce, property and corporate legal services. Book a consultation online.",
  body: `
<section class="hero" aria-label="Introduction">
  <div class="hero-media">
    <img src="assets/img/courtroom-1.jpg" alt="" width="1600" height="1200" fetchpriority="high">
    <video autoplay muted loop playsinline preload="metadata" poster="assets/img/courtroom-1.jpg" aria-hidden="true">
      <source src="assets/video/hero-gavel.mp4" type="video/mp4">
    </video>
  </div>
  <canvas id="particles" aria-hidden="true"></canvas>
  <div class="container">
    <div class="hero-content">
      <span class="eyebrow" data-i18n="hero.eyebrow"></span>
      <h1><span class="line"><span data-i18n="hero.l1"></span></span><span class="line"><span class="text-gold" data-i18n="hero.l2"></span></span></h1>
      <p class="lead" data-i18n="hero.lead"></p>
      <div class="hero-ctas">
        <a class="btn btn-gold" href="appointment.html"><span data-i18n="hero.cta1"></span> ${icon("arrow")}</a>
        <a class="btn btn-outline" href="practice-areas.html" data-i18n="hero.cta2"></a>
      </div>
      <div class="hero-badges">
        <span>${icon("lock")}<span data-i18n="hero.b1"></span></span>
        <span>${icon("globe")}<span data-i18n="hero.b2"></span></span>
        <span>${icon("clock")}<span data-i18n="hero.b3"></span></span>
      </div>
    </div>
  </div>
  <button type="button" class="video-toggle"></button>
  <span class="scroll-cue" aria-hidden="true"></span>
</section>

<section class="section bg-animated">
  <div class="container"><div class="intro-card" id="introCard"><div class="skeleton"></div><div class="skeleton"></div></div></div>
</section>

<section class="section">
  <div class="container split">
    <div class="collage" data-reveal="left">
      <div class="frame"><img src="assets/img/courtroom-2.jpg" alt="Courtroom interior" loading="lazy" width="1600" height="1067"></div>
      <div class="frame frame-gold"><img src="assets/img/books-2.jpg" alt="Law books on a shelf" loading="lazy" width="1600" height="1067"></div>
      <div class="exp-badge"><strong data-i18n="about.badgeT"></strong><span data-i18n="about.badgeS"></span></div>
    </div>
    <div data-reveal="right">
      <span class="eyebrow" data-i18n="about.eyebrow"></span>
      <h2 class="section-title" data-i18n="about.title"></h2>
      <p data-i18n="about.p1"></p>
      <ul class="check-list"><li data-i18n="about.c1"></li><li data-i18n="about.c2"></li><li data-i18n="about.c3"></li><li data-i18n="about.c4"></li></ul>
      <a class="btn btn-gold" href="about.html" data-i18n="common.learnMore"></a>
    </div>
  </div>
</section>

<section class="section bg-navy bg-pattern">
  <div class="container">${heading("pa.eyebrow", "pa.title", "pa.lead")}<div class="grid grid-3" id="practiceGrid"></div></div>
</section>

<section class="section">
  <div class="container">${heading("why.eyebrow", "why.title")}<div class="grid grid-3">${whyCards}</div></div>
</section>

<section class="section parallax-band">
  <div class="parallax-bg" data-parallax="0.3" style="background-image:url('assets/img/justice-statue.jpg')"></div>
  <div class="container">${heading("svc.eyebrow", "svc.title", "svc.lead", false)}<div class="grid grid-2">${serviceItems}</div></div>
</section>

<section class="section bg-animated">
  <div class="container">${heading("team.eyebrow", "team.title", "team.lead")}
    <div class="grid grid-4" id="teamGrid"></div>
    <div class="center" style="margin-top:40px"><a class="btn btn-outline" href="team.html" data-i18n="common.viewAll"></a></div>
  </div>
</section>

<section class="section-sm stats bg-navy">
  <div class="container"><div class="grid grid-4" id="statsGrid"></div><p class="stats-note" id="statsNote" data-i18n="stats.sample"></p></div>
</section>

${ctaBand}

<section class="section">
  <div class="container">${heading("blog.eyebrow", "blog.title", "blog.lead")}
    <div class="grid grid-3" id="postGrid"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div>
    <div class="center" style="margin-top:40px"><a class="btn btn-outline" href="blog.html" data-i18n="common.viewAll"></a></div>
  </div>
</section>

<section class="section bg-navy bg-pattern">
  <div class="container">${heading("tst.eyebrow", "tst.title")}
    <p class="sample-banner" data-i18n="tst.sample"></p>
    <div class="grid grid-3">
      ${[1, 2, 3].map(i => `<article class="card testimonial" data-reveal="up"><span class="sample-tag" data-i18n="common.sample"></span><div class="quote-icon">${icon("quote")}</div><div class="stars" aria-hidden="true">★★★★★</div><blockquote data-i18n="tst.${i}"></blockquote><div class="t-author"><strong data-i18n="tst.${i}a"></strong><span data-i18n="tst.${i}r"></span></div></article>`).join("\n")}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">${heading("loc.eyebrow", "loc.title")}
    <div class="split" style="align-items:stretch">
      <div class="map-frame" id="mapFrame" data-reveal="left"></div>
      <div data-reveal="right">${contactInfo}<a class="btn btn-outline" style="margin-top:28px" data-directions target="_blank" rel="noopener" href="#" data-i18n="loc.directions"></a></div>
    </div>
  </div>
</section>

<section class="section bg-animated">
  <div class="container split">
    <div data-reveal="left">
      <span class="eyebrow" data-i18n="contact.eyebrow"></span>
      <h2 class="section-title" data-i18n="contact.title"></h2>
      <p class="muted" data-i18n="contact.lead"></p>
      <div class="frame frame-gold" style="aspect-ratio:16/10;margin-top:30px"><img src="assets/img/consult-2.jpg" alt="Client consultation" loading="lazy" width="1600" height="900"></div>
    </div>
    ${contactForm}
  </div>
</section>`
});

/* ===================== ABOUT ===================== */
shell({
  file: "about.html", title: "About Us", page: "about", titleKey: "aboutp.title",
  desc: "About Advocate Pro - our story, mission, values and approach.",
  body: `${banner("aboutp.title", "courtroom-3.jpg")}
<section class="section">
  <div class="container split">
    <div data-reveal="left">
      <span class="eyebrow" data-i18n="aboutp.storyEyebrow"></span>
      <h2 class="section-title" data-i18n="aboutp.storyTitle"></h2>
      <p data-i18n="aboutp.p1"></p><p data-i18n="aboutp.p2"></p>
      <ul class="check-list"><li data-i18n="about.c1"></li><li data-i18n="about.c2"></li><li data-i18n="about.c3"></li><li data-i18n="about.c4"></li></ul>
    </div>
    <div class="collage" data-reveal="right">
      <div class="frame"><img src="assets/img/office-2.jpg" alt="Office corridor" loading="lazy" width="1600" height="1068"></div>
      <div class="frame frame-gold"><img src="assets/img/consult-1.jpg" alt="Consultation meeting" loading="lazy" width="1600" height="900"></div>
    </div>
  </div>
</section>
<section class="section bg-navy bg-pattern">
  <div class="container grid grid-3">
    <article class="card" data-reveal="up"><div class="icon-badge">${icon("scale")}</div><h3 data-i18n="aboutp.mission"></h3><p data-i18n="aboutp.missionD"></p></article>
    <article class="card" data-reveal="up"><div class="icon-badge">${icon("globe")}</div><h3 data-i18n="aboutp.vision"></h3><p data-i18n="aboutp.visionD"></p></article>
    <article class="card" data-reveal="up"><div class="icon-badge">${icon("shield")}</div><h3 data-i18n="aboutp.values"></h3><p data-i18n="aboutp.valuesD"></p></article>
  </div>
</section>
<section class="section">
  <div class="container">${heading("aboutp.processEyebrow", "aboutp.processTitle")}<div class="steps">${steps}</div></div>
</section>
<section class="section parallax-band">
  <div class="parallax-bg" data-parallax="0.3" style="background-image:url('assets/img/books-3.jpg')"></div>
  <div class="container">${heading("why.eyebrow", "why.title", "", false)}<div class="grid grid-3">${whyCards}</div></div>
</section>
${ctaBand}`
});

/* ===================== PROFILE ===================== */
shell({
  file: "advocate-profile.html", title: "Advocate Profile", page: "profile", titleKey: "prof.title",
  desc: "Advocate profile - specialisation and how to book a consultation.",
  body: `${banner("prof.title", "books-1.jpg", ['<a href="team.html" data-i18n="nav.team"></a>'])}
<section class="section"><div class="container" id="profileBox"><div class="skeleton"></div></div></section>
<section class="section bg-navy"><div class="container">
  <div class="heading-block center"><h2 class="section-title" data-i18n="prof.others"></h2><div class="gold-rule"></div></div>
  <div class="grid grid-3" id="otherTeam"></div></div></section>
${ctaBand}`
});

/* ===================== PRACTICE AREAS ===================== */
shell({
  file: "practice-areas.html", title: "Practice Areas", page: "practice", titleKey: "pap.title",
  desc: "Criminal, civil, family, divorce, property and corporate law services.",
  body: `${banner("pap.title", "scales-1.jpg")}
<section class="section"><div class="container">${heading("pa.eyebrow", "pa.title", "pap.lead")}<div class="grid grid-3" id="practiceGrid"></div></div></section>
<section class="section bg-navy bg-pattern"><div class="container">${heading("aboutp.processEyebrow", "aboutp.processTitle")}<div class="steps">${steps}</div></div></section>
<section class="section parallax-band">
  <div class="parallax-bg" data-parallax="0.3" style="background-image:url('assets/img/courtroom-2.jpg')"></div>
  <div class="container">${heading("svc.eyebrow", "svc.title", "svc.lead", false)}<div class="grid grid-2">${serviceItems}</div></div>
</section>
${ctaBand}`
});

/* ===================== PRACTICE DETAIL PAGES ===================== */
const AREAS = [
  ["criminal", "criminal-law.html", "Criminal Law", "gavel.jpg"],
  ["civil", "civil-law.html", "Civil Law", "books-2.jpg"],
  ["family", "family-law.html", "Family Law", "consult-2.jpg"],
  ["divorce", "divorce-matters.html", "Divorce Matters", "consult-3.jpg"],
  ["property", "property-disputes.html", "Property Disputes", "books-1.jpg"],
  ["corporate", "corporate-law.html", "Corporate Law", "consult-1.jpg"]
];
AREAS.forEach(([key, file, title, img]) => shell({
  file, title, page: "practice", titleKey: "area." + key, attrs: ` data-area="${key}"`,
  desc: `${title} services by Advocate Pro - overview, how we help and common questions.`,
  body: `${banner("area." + key, img, ['<a href="practice-areas.html" data-i18n="nav.practice"></a>'])}
<section class="section">
  <div class="container detail-layout">
    <article class="prose">
      <div class="frame detail-hero-img" data-reveal="zoom"><img src="assets/img/${img}" alt="" width="1600" height="900"></div>
      <h2 data-i18n="pd.overview" data-reveal="up"></h2>
      <p id="pdIntro" data-reveal="up"></p>
      <h2 data-i18n="pd.help"></h2>
      <ul class="check-list" id="pdHelp"></ul>
      <h2 data-i18n="pd.matters"></h2>
      <div class="grid grid-2" id="pdMatters" style="gap:16px"></div>
      <h2 data-i18n="pd.faq"></h2>
      <div class="accordion" id="pdFaq"></div>
      <p class="notice-box" style="margin-top:30px" data-i18n="pd.note"></p>
    </article>
    <aside class="sidebar">
      <div class="side-card"><h3 data-i18n="pd.otherAreas"></h3><ul class="side-links" id="pdOther"></ul></div>
      <div class="side-card" style="background:linear-gradient(160deg,rgba(36,86,230,.3),var(--navy-900))">
        <h3 data-i18n="pd.needHelp"></h3><p class="muted" data-i18n="pd.needHelpD"></p>
        <a class="btn btn-gold btn-block" href="appointment.html?area=${key}" data-i18n="nav.book"></a>
        <a class="btn btn-outline btn-block" style="margin-top:10px" href="case-inquiry.html" data-i18n="cta.btn2"></a>
      </div>
      <div class="side-card">${contactInfo}</div>
    </aside>
  </div>
</section>`
}));

/* ===================== TEAM ===================== */
shell({
  file: "team.html", title: "Our Team", page: "team", titleKey: "nav.team",
  desc: "Meet the Advocate Pro legal team.",
  body: `${banner("nav.team", "office-2.jpg")}
<section class="section"><div class="container">
  ${heading("team.eyebrow", "team.title", "team.lead")}
  <div class="filter-bar" style="justify-content:center">
    <div class="field search-box"><label class="sr-only" for="teamSearch" data-i18n="common.search"></label>${icon("search")}<input id="teamSearch" type="search" data-i18n-placeholder="team.searchPh"></div>
  </div>
  <div class="grid grid-4" id="teamGrid"></div>
</div></section>
${ctaBand}`
});

/* ===================== APPOINTMENT ===================== */
shell({
  file: "appointment.html", title: "Book an Appointment", page: "appointment", titleKey: "appt.title",
  desc: "Book a confidential legal consultation in person, by phone or video.",
  body: `${banner("appt.title", "consult-1.jpg")}
<section class="section"><div class="container detail-layout">
  <form class="form-card" id="apptForm" data-reveal="up">
    <h2 data-i18n="appt.formTitle"></h2>
    <p class="muted" data-i18n="appt.lead"></p>
    <div class="form-alert" aria-live="polite"></div>
    <div class="form-grid">
      <div class="field"><label for="aName"><span data-i18n="f.name"></span> <span class="req">*</span></label><input id="aName" name="fullName" required maxlength="120" autocomplete="name"></div>
      <div class="field"><label for="aEmail"><span data-i18n="f.email"></span> <span class="req">*</span></label><input id="aEmail" name="email" type="email" required maxlength="160" autocomplete="email"></div>
      <div class="field"><label for="aPhone"><span data-i18n="f.phone"></span> <span class="req">*</span></label><input id="aPhone" name="phone" type="tel" required data-phone maxlength="20" autocomplete="tel"></div>
      <div class="field"><label for="aArea" data-i18n="f.area"></label><select id="aArea" name="practiceArea"></select></div>
      <div class="field"><label for="aDate"><span data-i18n="f.date"></span> <span class="req">*</span></label><input id="aDate" name="preferredDate" type="date" required data-future></div>
      <div class="field"><label for="aTime" data-i18n="f.time"></label><select id="aTime" name="preferredTime"></select></div>
      <div class="field full"><label for="aAdv" data-i18n="f.advocate"></label><select id="aAdv" name="advocateId" data-number></select></div>
      <div class="field full"><span class="label" style="font-size:.88rem" data-i18n="f.mode"></span>
        <div class="radio-group" role="radiogroup">
          <label class="radio-pill"><input type="radio" name="mode" value="IN_PERSON" checked><span data-i18n="f.inPerson"></span></label>
          <label class="radio-pill"><input type="radio" name="mode" value="VIDEO"><span data-i18n="f.video"></span></label>
          <label class="radio-pill"><input type="radio" name="mode" value="PHONE"><span data-i18n="f.phoneCall"></span></label>
        </div></div>
      <div class="field full"><label for="aMsg" data-i18n="f.brief"></label><textarea id="aMsg" name="message" maxlength="2000"></textarea></div>
      <label class="checkbox full"><input type="checkbox" name="consent" required data-skip><span data-i18n="f.consent"></span></label>
      <div class="full"><button class="btn btn-gold btn-block" type="submit" data-i18n="appt.submit"></button></div>
    </div>
  </form>
  <aside class="sidebar">
    <div class="side-card"><h3 data-i18n="appt.sideTitle"></h3><ul class="check-list" style="margin:0"><li data-i18n="appt.s1"></li><li data-i18n="appt.s2"></li><li data-i18n="appt.s3"></li><li data-i18n="appt.s4"></li></ul></div>
    <div class="side-card">${contactInfo}</div>
  </aside>
</div></section>`
});

/* ===================== CASE INQUIRY ===================== */
shell({
  file: "case-inquiry.html", title: "Case Inquiry", page: "inquiry", titleKey: "inq.title",
  desc: "Send details of your legal matter for review by an advocate.",
  body: `${banner("inq.title", "books-3.jpg")}
<section class="section"><div class="container detail-layout">
  <form class="form-card" id="inqForm" data-reveal="up">
    <h2 data-i18n="inq.formTitle"></h2>
    <p class="muted" data-i18n="inq.lead"></p>
    <div class="form-alert" aria-live="polite"></div>
    <div class="form-grid">
      <div class="field"><label for="iName"><span data-i18n="f.name"></span> <span class="req">*</span></label><input id="iName" name="fullName" required maxlength="120" autocomplete="name"></div>
      <div class="field"><label for="iEmail"><span data-i18n="f.email"></span> <span class="req">*</span></label><input id="iEmail" name="email" type="email" required maxlength="160" autocomplete="email"></div>
      <div class="field"><label for="iPhone"><span data-i18n="f.phone"></span> <span class="req">*</span></label><input id="iPhone" name="phone" type="tel" required data-phone maxlength="20" autocomplete="tel"></div>
      <div class="field"><label for="iCity" data-i18n="f.city"></label><input id="iCity" name="city" maxlength="80" autocomplete="address-level2"></div>
      <div class="field"><label for="iType"><span data-i18n="f.caseType"></span> <span class="req">*</span></label><select id="iType" name="caseType" required></select></div>
      <div class="field"><label for="iUrg" data-i18n="f.urgency"></label><select id="iUrg" name="urgency">
        <option value="General" data-i18n="f.urgLow"></option><option value="Within weeks" data-i18n="f.urgMed"></option><option value="Urgent" data-i18n="f.urgHigh"></option></select></div>
      <div class="field full"><label for="iOpp" data-i18n="f.opposing"></label><input id="iOpp" name="opposingParty" maxlength="160"></div>
      <div class="field full"><label for="iDetails"><span data-i18n="f.details"></span> <span class="req">*</span></label><textarea id="iDetails" name="details" required minlength="20" maxlength="5000" data-i18n-placeholder="f.detailsPh"></textarea></div>
      <label class="checkbox full"><input type="checkbox" name="consent" required data-skip><span data-i18n="f.consent"></span></label>
      <div class="full"><button class="btn btn-gold btn-block" type="submit" data-i18n="inq.submit"></button></div>
    </div>
  </form>
  <aside class="sidebar">
    <div class="side-card"><h3 data-i18n="inq.sideTitle"></h3><ul class="check-list" style="margin:0"><li data-i18n="inq.s1"></li><li data-i18n="inq.s2"></li><li data-i18n="inq.s3"></li></ul></div>
    <div class="side-card">${contactInfo}</div>
  </aside>
</div></section>`
});

/* ===================== BLOG ===================== */
shell({
  file: "blog.html", title: "Legal Blog", page: "blog", titleKey: "nav.blog",
  desc: "Plain-language legal articles and guides.",
  body: `${banner("nav.blog", "books-2.jpg")}
<section class="section"><div class="container">
  ${heading("blog.eyebrow", "blog.title", "blog.lead")}
  <div class="filter-bar">
    <div class="chips" id="blogChips" role="group"></div>
    <div class="field search-box"><label class="sr-only" for="blogSearch" data-i18n="common.search"></label>${icon("search")}<input id="blogSearch" type="search" data-i18n-placeholder="blog.searchPh"></div>
  </div>
  <div class="grid grid-3" id="postGrid"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div>
</div></section>`
});

/* ===================== BLOG DETAILS ===================== */
shell({
  file: "blog-details.html", title: "Article", page: "blogDetail", titleKey: "",
  desc: "Legal article from the Advocate Pro blog.",
  body: `
<section class="page-banner">
  <div class="banner-bg" data-parallax="0.25" style="background-image:url('assets/img/books-3.jpg')"></div>
  <div class="container article-wrap">
    <span class="eyebrow" data-i18n="blog.eyebrow"></span>
    <h1 id="artTitle" data-i18n="common.loading"></h1>
    <ol class="breadcrumb"><li><a href="index.html" data-i18n="common.home"></a></li><li><a href="blog.html" data-i18n="nav.blog"></a></li><li aria-current="page" id="artCrumb"></li></ol>
    <div class="article-meta" id="artMeta"></div>
  </div>
</section>
<section class="section" style="padding-top:40px"><div class="container"><article class="article-wrap" id="article"><div class="skeleton"></div></article></div></section>
<section class="section bg-navy"><div class="container">
  <div class="heading-block center"><h2 class="section-title" data-i18n="blog.related"></h2><div class="gold-rule"></div></div>
  <div class="grid grid-3" id="relatedGrid"></div>
</div></section>`
});

/* ===================== FAQ ===================== */
shell({
  file: "faq.html", title: "FAQ", page: "faq", titleKey: "faq.title",
  desc: "Frequently asked questions about consultations, fees and the client portal.",
  body: `${banner("faq.title", "scales-1.jpg")}
<section class="section"><div class="container" style="max-width:920px">
  <p class="section-lead center" style="margin:0 auto 36px" data-i18n="faq.lead"></p>
  <div class="filter-bar">
    <div class="chips" id="faqChips" role="group"></div>
    <div class="field search-box"><label class="sr-only" for="faqSearch" data-i18n="common.search"></label>${icon("search")}<input id="faqSearch" type="search" data-i18n-placeholder="faq.searchPh"></div>
  </div>
  <div class="accordion" id="faqList"></div>
  <div class="center" style="margin-top:50px"><h3 data-i18n="faq.still"></h3><a class="btn btn-gold" href="contact.html" data-i18n="nav.contact"></a></div>
</div></section>`
});

/* ===================== CONTACT ===================== */
shell({
  file: "contact.html", title: "Contact Us", page: "contact", titleKey: "cp.title",
  desc: "Contact Advocate Pro by phone, email or the online form.",
  body: `${banner("cp.title", "office-2.jpg")}
<section class="section"><div class="container split" style="align-items:start">
  <div data-reveal="left">
    <span class="eyebrow" data-i18n="contact.eyebrow"></span>
    <h2 class="section-title" data-i18n="contact.title"></h2>
    <p class="muted" data-i18n="contact.lead"></p>
    ${contactInfo}
  </div>
  ${contactForm}
</div></section>
<section class="section-sm"><div class="container">
  <div class="map-frame" id="mapFrame" data-reveal="up"></div>
  <div class="center" style="margin-top:24px"><a class="btn btn-outline" data-directions target="_blank" rel="noopener" href="#" data-i18n="loc.directions"></a></div>
</div></section>`
});

/* ===================== LOGIN / REGISTER ===================== */
const authSide = `<div class="auth-side"><img src="assets/img/courtroom-2.jpg" alt="" width="1600" height="1067"><div data-reveal="up"><span class="eyebrow" data-i18n="brand.tag"></span><h2 class="section-title" data-i18n="login.sideT"></h2><p class="muted" data-i18n="login.sideD"></p></div></div>`;
shell({
  file: "login.html", title: "Login", page: "login", titleKey: "nav.login",
  desc: "Log in to the Advocate Pro client portal or admin dashboard.",
  body: `<div class="auth-wrap">${authSide}
<div class="auth-main">
  <form class="form-card" id="loginForm" data-reveal="up">
    <h1 style="font-size:2rem" data-i18n="login.title"></h1>
    <p class="muted" data-i18n="login.lead"></p>
    <div class="form-alert" aria-live="polite"></div>
    <div class="form-grid" style="grid-template-columns:1fr">
      <div class="field"><label for="lEmail" data-i18n="f.email"></label><input id="lEmail" name="email" type="email" required autocomplete="username"></div>
      <div class="field"><label for="lPw" data-i18n="f.password"></label><div class="pw-wrap"><input id="lPw" name="password" type="password" required autocomplete="current-password"><button type="button" class="pw-toggle"></button></div></div>
      <button class="btn btn-gold btn-block" type="submit" data-i18n="login.submit"></button>
    </div>
    <p class="form-note"><span data-i18n="login.noAccount"></span> <a href="register.html" data-i18n="login.create"></a></p>
  </form>
</div></div>`
});
shell({
  file: "register.html", title: "Register", page: "register", titleKey: "nav.register",
  desc: "Create an Advocate Pro client account.",
  body: `<div class="auth-wrap">${authSide}
<div class="auth-main">
  <form class="form-card" id="registerForm" data-reveal="up">
    <h1 style="font-size:2rem" data-i18n="reg.title"></h1>
    <p class="muted" data-i18n="reg.lead"></p>
    <div class="form-alert" aria-live="polite"></div>
    <div class="form-grid">
      <div class="field full"><label for="rName"><span data-i18n="f.name"></span> <span class="req">*</span></label><input id="rName" name="fullName" required maxlength="120" autocomplete="name"></div>
      <div class="field full"><label for="rEmail"><span data-i18n="f.email"></span> <span class="req">*</span></label><input id="rEmail" name="email" type="email" required maxlength="160" autocomplete="email"></div>
      <div class="field"><label for="rPhone"><span data-i18n="f.phone"></span> <span class="req">*</span></label><input id="rPhone" name="phone" type="tel" required data-phone maxlength="20" autocomplete="tel"></div>
      <div class="field"><label for="rCity" data-i18n="f.city"></label><input id="rCity" name="city" maxlength="80"></div>
      <div class="field full"><label for="rPw"><span data-i18n="f.password"></span> <span class="req">*</span></label><div class="pw-wrap"><input id="rPw" name="password" type="password" required data-password maxlength="72" autocomplete="new-password"><button type="button" class="pw-toggle"></button></div><small class="muted" data-i18n="f.pwHint"></small></div>
      <div class="field full"><label for="rPw2"><span data-i18n="f.confirmPassword"></span> <span class="req">*</span></label><input id="rPw2" name="confirmPassword" type="password" required data-match="password" autocomplete="new-password"></div>
      <label class="checkbox full"><input type="checkbox" name="terms" required data-skip><span><span data-i18n="reg.terms"></span> (<a href="terms.html" target="_blank" data-i18n="foot.terms"></a>, <a href="privacy-policy.html" target="_blank" data-i18n="foot.privacy"></a>)</span></label>
      <div class="full"><button class="btn btn-gold btn-block" type="submit" data-i18n="reg.submit"></button></div>
    </div>
    <p class="form-note"><span data-i18n="reg.have"></span> <a href="login.html" data-i18n="nav.login"></a></p>
  </form>
</div></div>`
});

/* ===================== LEGAL ===================== */
shell({
  file: "privacy-policy.html", title: "Privacy Policy", page: "legal", titleKey: "privacy.title", attrs: ' data-doc="privacy"',
  desc: "Privacy Policy of Advocate Pro.", extra: '\n<script src="js/legal.js" defer></script>',
  body: `${banner("privacy.title", "books-1.jpg")}<section class="section"><div class="container"><div class="legal-doc" id="legalDoc"></div></div></section>`
});
shell({
  file: "terms.html", title: "Terms and Conditions", page: "legal", titleKey: "terms.title", attrs: ' data-doc="terms"',
  desc: "Terms and Conditions of Advocate Pro.", extra: '\n<script src="js/legal.js" defer></script>',
  body: `${banner("terms.title", "books-3.jpg")}<section class="section"><div class="container"><div class="legal-doc" id="legalDoc"></div></div></section>`
});

/* ===================== CREDITS ===================== */
const credits = [
  ["assets/video/hero-gavel.mp4", "pickarick", "Pexels", "https://www.pexels.com/video/judge-using-a-gavel-6699964/"],
  ["courtroom-1.jpg", "David Veksler", "Unsplash", "https://unsplash.com/photos/architectural-photography-of-trial-court-interior-view-HpmDAS1Dozs"],
  ["courtroom-2.jpg", "Thanh Ly", "Unsplash", "https://unsplash.com/photos/ornate-courtroom-with-gilded-decorations-and-chandeliers-tdHPQQUjeWg"],
  ["courtroom-3.jpg", "Michael D Beckwith", "Unsplash", "https://unsplash.com/photos/empty-courtroom-featuring-rich-wooden-paneling-and-a-decorative-ceiling-rLIZ_8LUKtY"],
  ["books-1.jpg", "Giammarco Boscaro", "Unsplash", "https://unsplash.com/photos/book-lot-on-black-wooden-shelf-zeH-ljawHtg"],
  ["books-2.jpg", "Antony Hyson Seltran", "Unsplash", "https://unsplash.com/photos/a-row-of-old-books-on-a-shelf-wPCfwvdTdJs"],
  ["books-3.jpg", "Ilya Semenov", "Unsplash", "https://unsplash.com/photos/rows-of-old-books-on-wooden-shelves-uhfABvl9C74"],
  ["scales-1.jpg", "Nellie Adamyan", "Unsplash", "https://unsplash.com/photos/a-golden-scale-with-an-eagle-on-top-of-it-I2Ge7bLAhV4"],
  ["justice-statue.jpg", "Albert Stoynov", "Unsplash", "https://unsplash.com/photos/statue-of-lady-justice-holding-scales-indoors-kIM48Mpp9iY"],
  ["gavel.jpg", "Sasun Bughdaryan", "Unsplash", "https://unsplash.com/photos/wooden-gavel-resting-on-a-dark-surface-next-to-book-FaTLrG5-ViE"],
  ["advocate-1.jpg", "Ratul Puri", "Unsplash", "https://unsplash.com/photos/a-man-in-a-suit-sits-at-a-desk-zLx710peU_k"],
  ["advocate-2.jpg", "Parastoo Maleki", "Unsplash", "https://unsplash.com/photos/man-in-black-suit-standing-near-brown-wooden-table-9l6EZKJYn8A"],
  ["advocate-3.jpg", "Fotos", "Unsplash", "https://unsplash.com/photos/a-woman-in-a-business-suit-with-her-arms-crossed-WNuYDylj104"],
  ["advocate-4.jpg", "Vitaly Gariev", "Unsplash", "https://unsplash.com/photos/a-confident-businesswoman-in-a-blue-suit-smiles-ft1ET-Sizow"],
  ["office-2.jpg", "Nastuh Abootalebi", "Unsplash", "https://unsplash.com/photos/hallway-between-glass-panel-doors-yWwob8kwOCk"],
  ["consult-1.jpg", "Vitaly Gariev", "Unsplash", "https://unsplash.com/photos/two-businessmen-talking-at-a-table-jnBTA_oYO74"],
  ["consult-2.jpg", "Vitaly Gariev", "Unsplash", "https://unsplash.com/photos/two-businessmen-discussing-documents-at-a-table-tOUH9V8V6IE"],
  ["consult-3.jpg", "Gabrielle Henderson", "Unsplash", "https://unsplash.com/photos/woman-signing-on-white-printer-paper-beside-woman-about-to-touch-the-documents-HJckKnwCXxQ"]
];
shell({
  file: "credits.html", title: "Photo & video credits", page: "credits", titleKey: "foot.credits",
  desc: "Credits for photographs and video used on this website.",
  body: `${banner("foot.credits", "courtroom-1.jpg")}
<section class="section"><div class="container legal-doc">
  <p class="notice-box">Photos are used under the Unsplash License and the video under the Pexels License. Portrait photos show models, not the firm's advocates. Sample profiles must be replaced with real photographs before publishing.<br><span lang="hi" style="font-family:var(--font-hi)">फ़ोटो अनस्प्लैश लाइसेंस और वीडियो पेक्सेल्स लाइसेंस के तहत उपयोग किए गए हैं। पोर्ट्रेट फ़ोटो मॉडलों के हैं, फ़र्म के अधिवक्ताओं के नहीं।</span></p>
  <div class="grid grid-3">${credits.map(([f, who, src, url]) => `<article class="card post-card" data-reveal="up">${f.endsWith(".mp4") ? `<div class="post-thumb"><img src="assets/img/gavel.jpg" alt="" loading="lazy"></div>` : `<div class="post-thumb"><img src="assets/img/${f}" alt="" loading="lazy"></div>`}<div class="post-body"><h3 style="font-size:1rem">${f.split("/").pop()}</h3><p class="muted">${who} · ${src}</p><a class="card-link" href="${url}" target="_blank" rel="noopener">${src} ↗</a></div></article>`).join("")}</div>
</div></section>`
});
