// Fair Price Sites: Info site template. Page rendering.
// Customers never edit this file. All words, colors and photos come from content/site.json.

export const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const isPlaceholder = (v) => typeof v === "string" && /\[[A-Z][^\]]*\]/.test(v);
const has = (v) => typeof v === "string" && v.trim() !== "" && !isPlaceholder(v);
const safeColor = (v, fallback) => (/^#[0-9a-fA-F]{6}$/.test(v || "") ? v : fallback);
const safeUrl = (v) => (/^(https?:\/\/|\/)[^\s"'<>]*$/.test(v || "") ? v : "");

const FONTS = {
  friendly: { body: 'ui-rounded, "SF Pro Rounded", "Segoe UI", system-ui, sans-serif', head: 'ui-rounded, "SF Pro Rounded", "Segoe UI", system-ui, sans-serif' },
  classic: { body: '"Segoe UI", system-ui, -apple-system, sans-serif', head: 'Georgia, "Times New Roman", serif' },
  modern: { body: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', head: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' },
};

function styles(theme) {
  const t = theme || {};
  const f = FONTS[t.font] || FONTS.friendly;
  const primary = safeColor(t.primary, "#2a62d0");
  const accent = safeColor(t.accent, "#1d7656");
  const bg = safeColor(t.background, "#f7f9fc");
  const ink = safeColor(t.text, "#13233a");
  return `:root{--primary:${primary};--accent:${accent};--bg:${bg};--ink:${ink};--muted:color-mix(in srgb,var(--ink) 72%,var(--bg));--line:color-mix(in srgb,var(--ink) 14%,var(--bg));--card:#fff}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font-family:${f.body};font-size:18px;line-height:1.6}
h1,h2,h3{font-family:${f.head};line-height:1.15;margin:0 0 .5em}
h1{font-size:clamp(34px,6vw,54px)}h2{font-size:clamp(26px,4vw,34px)}h3{font-size:21px}
a{color:var(--primary)}img{max-width:100%;height:auto;display:block}
.wrap{max-width:1080px;margin:0 auto;padding:0 20px}
header.top{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:18px 0}
.logo{font-family:${f.head};font-weight:800;font-size:21px;color:var(--ink);text-decoration:none}
.top nav{display:flex;gap:18px;flex-wrap:wrap}.top nav a{color:var(--ink);text-decoration:none;font-weight:600}
.btn{display:inline-block;background:var(--primary);color:#fff;font-weight:700;text-decoration:none;padding:14px 26px;border-radius:999px;border:0;font-size:18px;cursor:pointer}
.btn:hover{filter:brightness(.92)}
.hero{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:32px;align-items:center;padding:32px 0 56px}
.hero p{font-size:20px;color:var(--muted);margin:0 0 24px}.hero img{border-radius:28px}
section{padding:48px 0;border-top:1px solid var(--line)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:22px}
.card p{margin:0;color:var(--muted)}.price{display:inline-block;margin-top:12px;font-weight:700;color:var(--accent)}
blockquote{margin:0}blockquote p{color:var(--ink)!important}blockquote footer{margin-top:10px;font-weight:700;color:var(--muted)}
details{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 20px;margin-bottom:12px}
summary{font-weight:700;cursor:pointer}details p{margin:10px 0 0;color:var(--muted)}
.contact{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:32px}
form label{display:block;font-weight:700;margin:14px 0 6px}
input,textarea{width:100%;font:inherit;padding:12px 14px;border:1px solid color-mix(in srgb,var(--ink) 45%,var(--bg));border-radius:10px;background:#fff;color:var(--ink)}
input:focus,textarea:focus,.btn:focus-visible{outline:3px solid color-mix(in srgb,var(--primary) 45%,#fff);outline-offset:2px}
.hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.note{padding:14px 18px;border-radius:12px;font-weight:700;margin-bottom:16px}
.ok{background:color-mix(in srgb,var(--accent) 14%,#fff);color:var(--accent)}.bad{background:#fdecea;color:#a3261f}
.hours{list-style:none;padding:0;margin:0}.hours li{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)}
footer.bottom{padding:32px 0;color:var(--muted);font-size:15px;border-top:1px solid var(--line)}
@media (max-width:520px){.btn{width:100%;text-align:center}}
.notice{background:var(--ink);color:var(--bg);text-align:center;padding:10px 20px;font-size:.95rem}`;
}

export function layout(site, { title, description, path = "/", body, noindex = false }) {
  const b = site.business || {};
  const base = has(site.site?.url) ? site.site.url.replace(/\/$/, "") : "";
  const ld = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: has(b.name) ? b.name : undefined,
    description: has(b.description) ? b.description : undefined,
    telephone: has(b.phone) ? b.phone : undefined,
    email: has(b.email) ? b.email : undefined,
    url: base || undefined,
    areaServed: has(b.serviceArea) ? b.serviceArea : undefined,
    address: has(b.address?.city)
      ? { "@type": "PostalAddress", streetAddress: b.address.street || undefined, addressLocality: b.address.city, addressRegion: has(b.address.region) ? b.address.region : undefined, postalCode: b.address.postalCode || undefined }
      : undefined,
  };
  const ldJson = JSON.stringify(ld).replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex || site.site?.hideFromSearch === true ? '<meta name="robots" content="noindex">' : ""}
${base ? `<link rel="canonical" href="${esc(base + path)}">` : ""}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<style>${styles(site.theme)}</style>
<script type="application/ld+json">${ldJson}</script>
</head>
<body>
${body}
</body>
</html>`;
}

function header(site) {
  const b = site.business || {};
  const notice = has(site.site?.notice) ? `<div class="notice" role="status">${esc(site.site.notice)}</div>` : "";
  return `${notice}<div class="wrap"><header class="top">
<a class="logo" href="/">${esc(has(b.name) ? b.name : "Your business")}</a>
<nav aria-label="Main"><a href="/#services">Services</a><a href="/#faq">FAQ</a><a href="/#contact">Contact</a></nav>
</header></div>`;
}

function footer(site) {
  const b = site.business || {};
  const social = (site.social || []).filter((s) => has(s.label) && safeUrl(s.url));
  return `<div class="wrap"><footer class="bottom">
<p>&copy; ${new Date().getUTCFullYear()} ${esc(has(b.name) ? b.name : "")}${has(b.phone) ? ` &middot; <a href="tel:${esc(b.phone.replace(/[^0-9+]/g, ""))}">${esc(b.phone)}</a>` : ""}${has(b.email) ? ` &middot; <a href="mailto:${esc(b.email)}">${esc(b.email)}</a>` : ""}</p>
${social.length ? `<p>${social.map((s) => `<a href="${esc(s.url)}" rel="noopener">${esc(s.label)}</a>`).join(" &middot; ")}</p>` : ""}
<p><a href="/privacy">Privacy</a></p>
</footer></div>`;
}

export function homePage(site, { sent = false, error = "", values = {}, now = Date.now() } = {}) {
  const b = site.business || {};
  const h = site.hero || {};
  const svc = (site.services?.items || []).filter((i) => has(i.name));
  const reviews = (site.reviews?.items || []).filter((r) => has(r.quote) && has(r.name));
  const faq = (site.faq?.items || []).filter((i) => has(i.q) && has(i.a));
  const hours = (b.hours || []).filter((x) => has(x.days) && has(x.time));
  const heroImg = safeUrl(h.image);
  const aboutImg = safeUrl(site.about?.image);
  const title = has(b.name) ? `${b.name}${has(b.tagline) ? ` | ${b.tagline}` : ""}` : "Your new website";
  const body = `${header(site)}
<main>
<div class="wrap">
<div class="hero">
<div>
<h1>${esc(has(h.headline) ? h.headline : "Your headline goes here")}</h1>
${has(h.subheadline) ? `<p>${esc(h.subheadline)}</p>` : ""}
<a class="btn" href="#contact">${esc(has(h.buttonText) ? h.buttonText : "Get in touch")}</a>
</div>
${heroImg ? `<img src="${esc(heroImg)}" alt="${esc(has(h.imageAlt) ? h.imageAlt : "")}" width="640" height="480">` : ""}
</div>
</div>
${svc.length ? `<section id="services"><div class="wrap"><h2>${esc(site.services.title || "What we do")}</h2><div class="grid">
${svc.map((s) => `<div class="card"><h3>${esc(s.name)}</h3>${has(s.description) ? `<p>${esc(s.description)}</p>` : ""}${has(s.price) ? `<span class="price">${esc(s.price)}</span>` : ""}</div>`).join("\n")}
</div></div></section>` : ""}
${has(site.about?.text) ? `<section id="about"><div class="wrap"><div class="hero" style="padding:0">
<div><h2>${esc(site.about.title || "About us")}</h2><p style="font-size:18px">${esc(site.about.text)}</p></div>
${aboutImg ? `<img src="${esc(aboutImg)}" alt="${esc(site.about.imageAlt || "")}" width="640" height="480">` : ""}
</div></div></section>` : ""}
${reviews.length ? `<section id="reviews"><div class="wrap"><h2>${esc(site.reviews.title || "What customers say")}</h2><div class="grid">
${reviews.map((r) => `<blockquote class="card"><p>&ldquo;${esc(r.quote)}&rdquo;</p><footer>${esc(r.name)}</footer></blockquote>`).join("\n")}
</div></div></section>` : ""}
${faq.length ? `<section id="faq"><div class="wrap"><h2>${esc(site.faq.title || "Questions people ask")}</h2>
${faq.map((i) => `<details><summary>${esc(i.q)}</summary><p>${esc(i.a)}</p></details>`).join("\n")}
</div></section>` : ""}
<section id="contact"><div class="wrap contact">
<div>
<h2>${esc(site.contact?.title || "Get in touch")}</h2>
<p>${esc(site.contact?.intro || "")}</p>
${has(b.phone) ? `<p><strong>Phone:</strong> <a href="tel:${esc(b.phone.replace(/[^0-9+]/g, ""))}">${esc(b.phone)}</a></p>` : ""}
${has(b.email) ? `<p><strong>Email:</strong> <a href="mailto:${esc(b.email)}">${esc(b.email)}</a></p>` : ""}
${has(b.serviceArea) ? `<p><strong>Serving:</strong> ${esc(b.serviceArea)}</p>` : ""}
${hours.length ? `<h3>Hours</h3><ul class="hours">${hours.map((x) => `<li><span>${esc(x.days)}</span><span>${esc(x.time)}</span></li>`).join("")}</ul>` : ""}
</div>
<form method="post" action="/contact#contact">
${sent ? `<p class="note ok" role="status">${esc(site.contact?.successMessage || "Thanks! Your message is on its way.")}</p>` : ""}
${error ? `<p class="note bad" role="alert">${esc(error)}</p>` : ""}
<label for="name">Your name</label><input id="name" name="name" autocomplete="name" required maxlength="100" value="${esc(values.name)}">
<label for="email">Your email</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="254" value="${esc(values.email)}">
<label for="message">Message</label><textarea id="message" name="message" rows="5" required maxlength="4000">${esc(values.message)}</textarea>
<div class="hp" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
<input type="hidden" name="t" value="${now}">
<p style="font-size:15px;color:var(--muted)">We only use this to reply to you. <a href="/privacy">Privacy</a></p>
<button class="btn" type="submit">Send message</button>
</form>
</div></section>
</main>
${footer(site)}`;
  return layout(site, { title, description: has(b.description) ? b.description : "", path: "/", body });
}

export function privacyPage(site) {
  const b = site.business || {};
  const name = has(b.name) ? b.name : "This business";
  const contact = has(b.email) ? `<a href="mailto:${esc(b.email)}">${esc(b.email)}</a>` : "the contact details on our home page";
  const body = `${header(site)}<main class="wrap" style="max-width:760px;padding-bottom:48px">
<h1>Privacy</h1>
<h2>What we collect</h2><p>If you use our contact form, we receive your name, email address and message. We don't use tracking cookies or ads on this site.</p>
<h2>Why</h2><p>Only to reply to you and help with what you asked about.</p>
<h2>Who sees it</h2><p>${esc(name)} only. We never sell or rent your information. Messages are stored with our hosting provider, Cloudflare, so the form can work.</p>
<h2>Removing your information</h2><p>Contact ${contact} and ask us to delete your messages. We'll do it.</p>
<h2>Changes</h2><p>If this policy changes, we'll update this page.</p>
</main>${footer(site)}`;
  return layout(site, { title: `Privacy | ${name}`, description: `How ${name} handles your information.`, path: "/privacy", body });
}

export function setupCheckPage(site, checks) {
  const icon = { pass: "✅", fail: "❌", info: "ℹ️" };
  const fails = checks.filter((c) => c.status === "fail").length;
  const body = `<main class="wrap" style="max-width:760px;padding:40px 20px">
<h1>Setup check</h1>
<p class="note ${fails ? "bad" : "ok"}" role="status">${fails ? `${fails} thing${fails > 1 ? "s" : ""} still need${fails > 1 ? "" : "s"} attention.` : "Everything checks out. Your site is ready."}</p>
${checks.map((c) => `<div class="card" style="margin-bottom:12px"><h3 style="margin:0 0 6px">${icon[c.status]} ${esc(c.name)}</h3><p>${esc(c.detail)}</p></div>`).join("\n")}
<p style="color:var(--muted);font-size:15px">This page never shows passwords or keys. Hide it after launch by setting <code>showSetupCheck</code> to <code>false</code> in <code>content/site.json</code>.</p>
</main>`;
  return layout(site, { title: "Setup check", description: "Site setup status", path: "/setup-check", body, noindex: true });
}

export function notFoundPage(site) {
  return layout(site, { title: "Page not found", description: "", body: `${header(site)}<main class="wrap" style="padding:48px 20px"><h1>Page not found</h1><p><a href="/">Go to the home page</a></p></main>${footer(site)}`, noindex: true });
}
