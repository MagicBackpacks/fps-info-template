// Fair Price Sites: Info site template. Request handling.
// Customers never edit this file. Content lives in content/site.json.
// Bindings (set in wrangler.jsonc): MESSAGES (KV, required for the contact form), EMAIL (send_email, optional alerts).

import site from "../content/site.json";
import { homePage, privacyPage, setupCheckPage, notFoundPage, isPlaceholder } from "./render.js";

const SECURITY = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
};
const html = (body, status = 200, extra = {}) =>
  new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", ...SECURITY, ...extra } });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const validEmail = (v) => typeof v === "string" && EMAIL_RE.test(v) && !isPlaceholder(v);

// Every content path that still holds a [PLACEHOLDER].
export function placeholders(obj, path = "") {
  if (typeof obj === "string") return isPlaceholder(obj) ? [path] : [];
  if (Array.isArray(obj)) return obj.flatMap((v, i) => placeholders(v, `${path}[${i}]`));
  if (obj && typeof obj === "object") return Object.entries(obj).flatMap(([k, v]) => placeholders(v, path ? `${path}.${k}` : k));
  return [];
}

function luminance(hex) {
  const n = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * n[0] + 0.7152 * n[1] + 0.0722 * n[2];
}
export const contrastWithWhite = (hex) => (/^#[0-9a-fA-F]{6}$/.test(hex || "") ? 1.05 / (luminance(hex) + 0.05) : 0);

export async function runChecks(site, env, url) {
  const checks = [];
  const left = placeholders(site);
  checks.push(
    left.length
      ? { name: "Your words and details", status: "fail", detail: `${left.length} spot${left.length > 1 ? "s" : ""} still show [PLACEHOLDER] text in content/site.json, starting with: ${left.slice(0, 3).join(", ")}.` }
      : { name: "Your words and details", status: "pass", detail: "Every placeholder is filled in." }
  );
  const siteUrl = site.site?.url || "";
  let siteHost = "";
  try { siteHost = new URL(siteUrl).host; } catch {}
  checks.push(
    siteHost && siteUrl.startsWith("https://")
      ? { name: "Website address", status: "pass", detail: `Set to ${siteUrl}.` }
      : { name: "Website address", status: "fail", detail: "Set site.url in content/site.json to your address, starting with https://." }
  );
  const onWorkersDev = url.host.endsWith(".workers.dev");
  checks.push(
    !onWorkersDev && (!siteHost || url.host === siteHost)
      ? { name: "Your own domain", status: "pass", detail: `This page is served from ${url.host}.` }
      : onWorkersDev && url.host === siteHost
      ? { name: "Your own domain", status: "info", detail: "The site is on a free workers.dev address. That's fine for testing. Connect your own domain when you're ready (Workers > your site > Domains)." }
      : { name: "Your own domain", status: onWorkersDev ? "fail" : "info", detail: onWorkersDev ? "The site is on a temporary workers.dev address. Connect your domain in Cloudflare (Workers > your site > Domains)." : `This page is on ${url.host}, but site.url says ${siteHost}. Make them match.` }
  );
  checks.push(
    url.protocol === "https:"
      ? { name: "Secure connection", status: "pass", detail: "Visitors get the padlock (HTTPS)." }
      : { name: "Secure connection", status: "fail", detail: "This page loaded without HTTPS. Open it with https:// in front." }
  );
  let kvOk = false;
  if (env.MESSAGES) {
    try { await env.MESSAGES.get("setup-check"); kvOk = true; } catch {}
  }
  checks.push(
    kvOk
      ? { name: "Contact form storage", status: "pass", detail: "Messages from the contact form will be saved." }
      : { name: "Contact form storage", status: "fail", detail: "Connect a KV storage list named MESSAGES to the site (Workers > your site > Settings > Bindings)." }
  );
  const notify = site.business?.notifyEmail;
  checks.push(
    env.EMAIL && validEmail(notify)
      ? { name: "Contact form alerts", status: "pass", detail: `New messages will be emailed to ${notify}. That address must be verified in Cloudflare Email Routing.` }
      : { name: "Contact form alerts", status: "info", detail: !validEmail(notify) ? "Add business.notifyEmail in content/site.json to get an email for each message." : "Add an Email Service binding named EMAIL to get an email for each message. Messages are still saved without it." }
  );
  const ratio = contrastWithWhite(site.theme?.primary);
  checks.push(
    ratio >= 4.5
      ? { name: "Button color is easy to read", status: "pass", detail: `White text on your main color has a contrast of ${ratio.toFixed(1)} to 1.` }
      : { name: "Button color is easy to read", status: "fail", detail: `White text on theme.primary is hard to read (${ratio.toFixed(1)} to 1, needs 4.5). Pick a darker main color.` }
  );
  const reviews = site.reviews?.items || [];
  checks.push(
    reviews.length
      ? { name: "Reviews", status: "pass", detail: `${reviews.length} review${reviews.length > 1 ? "s" : ""} shown. Only use real reviews from real customers.` }
      : { name: "Reviews", status: "info", detail: "The reviews section stays hidden until you add real ones from real customers." }
  );
  return checks;
}

async function handleContact(request, env, ctx, url) {
  let form;
  try { form = await request.formData(); } catch { return html(homePage(site, { error: "That didn't go through. Try again." }), 400); }
  const values = { name: String(form.get("name") || "").trim(), email: String(form.get("email") || "").trim(), message: String(form.get("message") || "").trim() };
  // Bots fill the hidden field or submit instantly. Pretend it worked, save nothing.
  const t = Number(form.get("t") || 0);
  if (form.get("website") || !t || Date.now() - t < 3000) return Response.redirect(new URL("/?sent=1#contact", url).toString(), 303);
  const bad = !values.name ? "Please add your name." : !EMAIL_RE.test(values.email) || values.email.length > 254 ? "Please check your email address." : !values.message ? "Please write a message." : values.name.length > 100 || values.message.length > 4000 ? "That message is too long." : "";
  if (bad) return html(homePage(site, { error: bad, values }), 400);
  if (!env.MESSAGES) return html(homePage(site, { error: "The contact form isn't connected yet. Please call or email instead.", values }), 503);
  const at = new Date().toISOString();
  await env.MESSAGES.put(`msg:${at}:${crypto.randomUUID().slice(0, 8)}`, JSON.stringify({ ...values, at }));
  const notify = site.business?.notifyEmail;
  let fromHost = "";
  try { fromHost = new URL(site.site?.url || "").host.replace(/^www\./, ""); } catch {}
  const from = validEmail(site.business?.alertFrom) ? site.business.alertFrom : fromHost ? `website@${fromHost}` : "";
  if (env.EMAIL && validEmail(notify) && from && ctx) {
    ctx.waitUntil(
      env.EMAIL.send({
        from,
        to: notify,
        subject: `New message from ${values.name}`,
        text: `New message from your website\n\nName: ${values.name}\nEmail: ${values.email}\nTime (UTC): ${at}\n\n${values.message}\n`,
      }).catch((e) => console.error("contact alert failed", e && e.message))
    );
  }
  return Response.redirect(new URL("/?sent=1#contact", url).toString(), 303);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname.startsWith("www.")) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === "/contact") {
      if (request.method !== "POST") return Response.redirect(new URL("/#contact", url).toString(), 303);
      return handleContact(request, env, ctx, url);
    }
    if (url.pathname === "/" || url.pathname === "/index.html") return html(homePage(site, { sent: url.searchParams.has("sent") }), 200, { "cache-control": "public, max-age=300" });
    if (url.pathname === "/privacy") return html(privacyPage(site), 200, { "cache-control": "public, max-age=3600" });
    if (url.pathname === "/setup-check") {
      if (site.site?.showSetupCheck === false) return html(notFoundPage(site), 404);
      return html(setupCheckPage(site, await runChecks(site, env, url)), 200, { "cache-control": "no-store" });
    }
    if (url.pathname === "/robots.txt") {
      const base = (site.site?.url || "").replace(/\/$/, "");
      if (site.site?.hideFromSearch === true) return new Response("User-agent: *\nDisallow: /\n", { headers: { "content-type": "text/plain" } });
      return new Response(`User-agent: *\nAllow: /\nDisallow: /setup-check\n${base.startsWith("https://") ? `Sitemap: ${base}/sitemap.xml\n` : ""}`, { headers: { "content-type": "text/plain" } });
    }
    if (url.pathname === "/sitemap.xml") {
      const base = (site.site?.url || url.origin).replace(/\/$/, "");
      return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${base}/</loc></url><url><loc>${base}/privacy</loc></url></urlset>`, { headers: { "content-type": "application/xml" } });
    }
    return html(notFoundPage(site), 404);
  },
};
