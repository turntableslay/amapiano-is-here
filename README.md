# Amapiano Is Here — 2027 sign-up page

A single page with one job: collect emails and mobile numbers for 2027 events.
Plain HTML, CSS and JavaScript, hosted as a Cloudflare Worker deployed from GitHub. Deploy steps are further down.

## What's on the page

1. **Hero:** full-bleed crowd photo, the logo, "Five years. 2027." and the Cymbal sign-up form, all in the first screen.
2. **Photo wall:** counter-scrolling rows of event photos and a clip. Tap to open any photo.
3. **Year five:** the 5-year anniversary in 2027 and what's coming next year, with a button back to the form.
4. **Who's played the room:** scrolling name rows (social proof).
5. **Playlist:** Spotify embed and follow button.
6. **Closing call:** one more button back to the form.

On phones, a "Get on the 2027 list" bar sticks to the bottom once the form is off screen.

## Edit the content

- **`public/js/config.js`**: links, Spotify playlist, form endpoint and the list tag.
- **`public/index.html`**: the artist names (the `artistList` list), the photo wall tiles and the FAQ answers.
  These live in the HTML on purpose: AI search tools (ChatGPT, Claude, Perplexity) don't run JavaScript,
  so anything added by script is invisible to them.
- If you change an FAQ answer, update the same answer in the `FAQPage` block of the
  `<script type="application/ld+json">` at the top of `index.html` so the two match.
Every sign-up is sent with `list: "aih-2027-interest"` so you can segment it in your CRM.

## Sign-ups: Cymbal

Sign-ups are collected by **Cymbal** (page 130661, form 1700), embedded in the hero card.
- The IDs live in `public/js/config.js` under `cymbal`. Change them there if you swap forms.
- Cymbal draws its form inside a frame from `app.cymbal.co`, so the site's CSS can't style the fields.
  Set these in Cymbal's form editor so it matches the card: background `#F6EEDF` (or transparent),
  text `#110D0B`, button `#FFB81C` with `#110D0B` text, rounded/pill button.
- Set the SMS consent wording, the thank-you message and the email/SMS automations in Cymbal.
  The consent should link to `https://www.amapianoishere.com/terms` and `/privacy`.
- `public/_headers` allows Cymbal's scripts (`cymb.co`, `betterstack.net`) and frame (`app.cymbal.co`).
  If Cymbal ever loads from a new domain, add it there or the form won't show.
- The Worker's `/api/subscribe` endpoint is no longer used by the page; it's kept in case you switch back.

## SEO and AEO (search and AI answers)

- **Structured data** (JSON-LD in `index.html`): Organization (Global Bounce Presents), WebSite, WebPage,
  EventSeries (Amapiano Is Here: Seattle and Portland, performers, 21+) and FAQPage.
- **When 2027 dates are announced**, add one `Event` per night (name, `startDate`, venue address, ticket `offers`)
  to the JSON-LD. That makes each date eligible for Google's event listings.
- **`robots.txt`** welcomes search and AI crawlers and points to **`sitemap.xml`**. Update the sitemap's `lastmod` dates when pages change.
- **Privacy Policy (`/privacy`) and SMS Terms (`/terms`)** are linked under the form, as carriers require for SMS registration.
  They are templates: have them reviewed before you register your texting campaign.

## Project layout

```
amapiano-is-here/
├── public/                 ← the website (everything visitors see)
│   ├── index.html
│   ├── 404.html
│   ├── css/style.css
│   ├── js/config.js        ← links and form settings
│   ├── js/main.js
│   ├── privacy.html, terms.html ← required for SMS sign-ups
│   ├── sitemap.xml, site.webmanifest
│   ├── assets/             ← logo, fonts, photos (WebP + JPEG), clips, icons, share image
│   ├── _headers            ← security + caching rules
│   └── robots.txt
├── src/worker.js           ← handles the sign-up form (POST /api/subscribe)
└── wrangler.jsonc          ← Cloudflare settings
```

## Put it on GitHub

Upload **everything inside the `amapiano-is-here` folder** to the top of the repo: `public/`, `src/`, `wrangler.jsonc`,
`README.md` and `.gitignore`. On the repo's front page you should see `wrangler.jsonc` and the `public` folder.

If the repo already has the old version, delete the old top-level `index.html`, `404.html`, `css`, `js`, `assets`,
`functions`, `_headers` and `robots.txt` first, so they don't sit next to the new `public/` folder.

## Deploy on Cloudflare (Workers)

This is set up as a **Worker**, which matches the project you created (deploy command `npx wrangler deploy`).

1. Make sure the `"name"` in `wrangler.jsonc` matches your Worker's name in the Cloudflare dashboard
   (it's set to `amapiano-is-here`). If yours is different, change that one line.
2. Build settings: build command empty, deploy command `npx wrangler deploy`. Push to GitHub and it deploys.

## Make the sign-up form save people

1. Create a webhook that receives JSON, e.g. **Zapier → Webhooks by Zapier → Catch Hook**, then send it to Google Sheets, Airtable, Cymbal or HubSpot.
2. In Cloudflare: **Workers & Pages → your Worker → Settings → Variables and Secrets → Add**:
   - `WEBHOOK_URL` = the webhook URL (choose **Secret**)
   - `WEBHOOK_TOKEN` = optional, sent as `Authorization: Bearer …`
3. Redeploy (or push any change).

Each sign-up sends: `name, email, phone (+1…), city, list ("aih-2027-interest"), sms_consent, source, submitted_at, country`.
Without `WEBHOOK_URL`, the form still shows success but sign-ups only appear in the Worker's **Logs** tab.

## Custom domain

Your Worker → **Settings → Domains & Routes → Add → Custom domain** → `amapianoishere.com` (the domain must be on your Cloudflare account).

## Test locally (optional)

```bash
npx wrangler dev
```
Then open http://localhost:8787.

## Adding photos

Photos live in `public/assets/photos/` in two sizes and two formats each: `<name>-800.webp`, `<name>-1600.webp`, plus `.jpg` fallbacks.
Clips live in `public/assets/clips/` (MP4, muted, with a `.jpg` poster frame).
To add a photo, copy an existing photo tile inside `galleryGrid` in `public/index.html`, change the file names, the `aspect-ratio` and `width`/`height` (the 800px file's size), and write a short `alt` description.
