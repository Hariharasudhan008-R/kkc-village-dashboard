# Karuppukurichi Village Dashboard

A fast, mobile-first digital community portal for **Karuppukurichi** village (Poovalur Post, Avudaiyarkovil Taluk, Pudukkottai District, Tamil Nadu). Visitors can access daily village information without logging in, while authorized admins can manage all content live through a Supabase-authenticated Admin Panel.

- **Live Website:** [kkc-village-dashboard-loard.vercel.app](https://kkc-village-dashboard-loard.vercel.app)
- **Direct Feedback Form:** [kkc-village-dashboard-loard.vercel.app/#feedback](https://kkc-village-dashboard-loard.vercel.app/#feedback)
- **Admin Panel:** [kkc-village-dashboard-loard.vercel.app/admin.html](https://kkc-village-dashboard-loard.vercel.app/admin.html)
- **GitHub Repository:** [Hariharasudhan008-R/kkc-village-dashboard](https://github.com/Hariharasudhan008-R/kkc-village-dashboard)

---

## Key Features

### Public Dashboard (`index.html`)
- **Live Bus Timings:** Daily bus schedules for both **Karuppukurichi Bus Stand** and **Poovalur Bus Stand** with direct Google Maps links.
- **Water Supply, Location & Post Office:** Water supply slots, village address map link, and Poovalur Post Office hours/location.
- **Emergency SOS Helplines:** One-tap `tel:` links for emergency numbers (`112`, `108`, `100`, `101`).
- **23 Indian Languages:** Instant client-side language switcher supporting English, Tamil, Hindi, Telugu, Malayalam, Kannada, and 17 more Indian languages.
- **10 User-Selectable Color Themes:** Initialized to **Default Theme** for every visitor, with optional customization for Dark, Light, Neon, Liquid Glass, Emerald Village, Royal Sunset, Heritage Gold, Deep Ocean, and Cosmic Rose.
- **Automatic Seasonal & Festival Effects (IST):**
  - **Dec 1 – Dec 24:** Winter Snowfall & Frost Aura
  - **Dec 25 – Dec 27:** Happy Christmas (Santa Sleigh & Reindeer night sky + Snowfall + Lights)
  - **Dec 28 – Jan 3:** Happy New Year (Firework rockets + Confetti)
  - **Jan 4 – Jan 15:** Happy Pongal (Golden marigold petals + Thoranam)
  - **Jan 16:** Happy Mattu Pongal (Floral petals + Sparkles)
  - **Jan 17:** Happy Uzhavar Dina Nalvazhthukkal (Green-gold harvest glow)
  - **Jan 19 – Jan 27:** Happy Republic Day (Tricolor ribbons + Lights)
- **Media Gallery & Lightbox Zoom:** Village images, YouTube/local videos, events, news & alerts, shops & services, and useful village links with pinch/wheel zoom lightbox viewing.
- **Home Quick Features:** Quick Village Access shortcuts, Top Quick Notice banner, Village Contact Phone button, Live IST Clock, and WhatsApp / native Share button.
- **Direct Feedback & 1–5 Star Rating:** Visitors can send doubts/feedback and an optional 1–5 star app rating directly to the admin email without opening an email app.
- **Content Copy Protection:** Disables copy, cut, paste, drag, right-click, and text selection on the public dashboard.

### Admin Panel (`admin.html`)
- **Single-Admin Authentication:** Powered by Supabase Auth + `site_admin_emails` allowlist + Row-Level Security (RLS) + concurrency-safe `update_site_content` RPC + `site_content_audit` history.
- **14 Editable Sections:** General details & photo paths, top quick notice & contact phone, Karuppukurichi & Poovalur bus timings, water supply, feedback email & external feedback links, events, images, videos, highlights, location & post office, SOS helplines, news & alerts, shops & services, and useful village links.
- **Live Sync & Backups:** Real-time cross-tab refresh (`BroadcastChannel`), 30-second public dashboard auto-refresh, JSON backup download, and automated GitHub snapshot sync (`data/published-content.json` and `data/village-data.js`).

---

## Tech Stack

- **Frontend:** HTML5, CSS3 (5-layer Glassmorphism, Responsive Desktop & Mobile UI), Vanilla JavaScript (ES6+)
- **Backend & Hosting:** Vercel Static Hosting + Vercel Serverless Functions (`api/config.js`, `api/feedback.js`, `api/sync-github.js`)
- **Database & Auth:** Supabase (PostgreSQL, Auth, RLS, RPC)
- **Email Delivery:** Web3Forms API
- **CI/CD & Automation:** GitHub Actions (`validate.yml`, `sync-content.yml`), Node.js (`tests/check-pages.cjs`)

---

## How to Download & Run Locally

### Option 1: Download ZIP
1. Open [github.com/Hariharasudhan008-R/kkc-village-dashboard](https://github.com/Hariharasudhan008-R/kkc-village-dashboard).
2. Click **Code** → **Download ZIP** and extract the folder.

### Option 2: Clone with Git
```bash
git clone https://github.com/Hariharasudhan008-R/kkc-village-dashboard.git
cd kkc-village-dashboard
```

### Run Locally
1. Copy `.env.example` to `.env.local` (do not commit `.env.local`) and fill in your environment variables:
   - `SUPABASE_URL`
   - `SUPABASE_PUBLISHABLE_KEY`
   - `WEB3FORMS_ACCESS_KEY` (for direct feedback email delivery)
   - `GITHUB_TOKEN` (optional, for instant GitHub commit from `/api/sync-github`)
2. Start the local dev server with Vercel Functions enabled:
   ```bash
   vercel dev
   ```
   *(A plain static server like `python -m http.server` renders the UI with `data/published-content.json` fallback, but `/api/*` serverless routes require `vercel dev`.)*

---

## How to Check & Test

Run the automated syntax, DOM ID integrity, API handler, and festival schedule tests:

```powershell
node tests/check-pages.cjs
```

GitHub Actions automatically runs this check on every push to `main` and pull request via `.github/workflows/validate.yml`.

---

## Project Structure

```text
├── index.html                        # Public village dashboard
├── admin.html                        # Supabase-authenticated Admin Panel
├── vercel.json                       # Vercel build & output settings
├── .env.example                      # Environment variable template
├── api/
│   ├── config.js                     # Public runtime config (Supabase + Web3Forms key)
│   ├── feedback.js                   # Server-side feedback email relay
│   └── sync-github.js                # Admin-authenticated GitHub snapshot sync
├── css/
│   └── style.css                     # Responsive glassmorphism, 10 themes, festival styles
├── data/
│   ├── village-data.js               # Bundled village data fallback
│   └── published-content.json        # Synced Supabase content snapshot
├── js/
│   ├── app.js                        # Public dashboard logic, themes, feedback, live sync
│   ├── admin.js                      # Admin panel forms, Supabase save & GitHub sync
│   ├── content-api.js                # Supabase Auth, REST & RPC client wrapper
│   ├── festival-effects.js           # Automatic IST seasonal & festival canvas effects
│   ├── i18n.js                       # 23 Indian languages dictionary & switcher
│   └── media-lightbox.js             # Global image & video zoom lightbox
├── scripts/
│   └── sync-published-content.cjs    # Sync script for GitHub Actions
├── supabase/migrations/              # Database schema, seed, allowlist & RLS policies
└── tests/
    └── check-pages.cjs               # Automated page, API, and schedule tests
```

---

## Security & Environment Notes

- Only `SUPABASE_PUBLISHABLE_KEY` and `WEB3FORMS_ACCESS_KEY` (public client keys) are returned by `/api/config`.
- **Never** commit a Supabase `service_role` key, database password, or `GITHUB_TOKEN` to client-side code or Git.
- Allowlisted admin emails (`sudhanhari4500@gmail.com`, `karuppukurichyivillage@gmail.com`) are enforced in PostgreSQL via `public.site_admin_emails` and `public.is_site_admin()`.
