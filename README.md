# Fair Price Sites: Info site template

A fast, phone-friendly business website that runs free on your own Cloudflare account. It has your services, about, reviews, FAQ, hours, a contact form that saves every message and can email you, a privacy page, Google-friendly details, and a setup check page.

## What you edit

| File | What it holds |
| --- | --- |
| `content/site.json` | All your words, contact details, hours, colors and photo choices |
| `public/images/` | Your photos |
| `wrangler.jsonc` | Only `name` (your site's name) and the storage `id`, once, during setup |

Everything in `src/` is the template's code. Don't change it: that's what keeps your site working and lets you take template updates later without losing your words.

## How to set it up

Open `SETUP-PROMPT.md`, paste it into Claude in Chrome, and follow along. It takes one step at a time, and you only click where it says "Your turn".

## What it costs you

| Item | Cost |
| --- | --- |
| Cloudflare hosting, storage, email forwarding | $0 on the free plan for a typical small business site |
| Domain | Usually about $10–15 a year at Cloudflare Registrar (shown before you buy) |
| GitHub | $0 |

## Making changes later

Ask your Claude to change `content/site.json` in GitHub, for example "Change Saturday hours to 9am to noon." Every saved change goes live automatically within a minute or two.

## Notice bar and hiding from Google

- `site.notice`: a short line shown in a bar at the top of every page, like "Closed Dec 24 to 26." Leave it empty to hide the bar.
- `site.hideFromSearch`: set to `true` to keep Google and other search engines away while you're still working on the site. Set it back to `false` when you're ready.

## Colors and fonts

In `content/site.json` → `theme`:

- `primary`: buttons and links. Must be dark enough for white text; the setup check tells you if it isn't.
- `accent`: prices and success messages.
- `background`, `text`: page and text colors.
- `font`: `friendly`, `classic` or `modern`. These use fonts already on every device, so nothing is loaded from other companies.

## Reviews

Only add real reviews from real customers, with their permission. The section stays hidden while the list is empty.

## Reading your messages

Every contact form message is saved in Cloudflare → Storage & databases → Workers KV → `site-messages`. If alerts are on, each one is also emailed to you. Alerts come from website@yourdomain. If your site is on a subdomain (like shop.example.com), set `business.alertFrom` to an address on your main domain, like website@example.com.

## Pages

| Address | What it is |
| --- | --- |
| `/` | Home page |
| `/privacy` | Privacy policy, written from your details |
| `/setup-check` | Setup status with ✅ and ❌ (hidden after setup) |
| `/sitemap.xml`, `/robots.txt` | Help Google find your pages |
