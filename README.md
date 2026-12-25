# Karuppukurichi Village Dashboard `v2.6.0`

A fast, mobile-first digital community portal for **Karuppukurichi** village (Poovalur Post, Avudaiyarkovil Taluk, Pudukkottai District, Tamil Nadu). Visitors can access daily village information without logging in, while authorized admins manage every word, photo, video, voice note, effect, and setting live through a Supabase-authenticated **Admin Studio**.

- **Version:** `v2.6.0` (December 2026)
- **Live Website:** [kkc-village-dashboard-loard.vercel.app](https://kkc-village-dashboard-loard.vercel.app)
- **Direct Feedback Form:** [kkc-village-dashboard-loard.vercel.app/#feedback](https://kkc-village-dashboard-loard.vercel.app/#feedback)
- **Admin Studio:** [kkc-village-dashboard-loard.vercel.app/admin.html](https://kkc-village-dashboard-loard.vercel.app/admin.html)
- **GitHub Repository:** [Hariharasudhan008-R/kkc-village-dashboard](https://github.com/Hariharasudhan008-R/kkc-village-dashboard)

---

## Key Features

### Public Dashboard (`index.html`)
- **Live Bus Timings:** Daily bus schedules for both **Karuppukurichi Bus Stand** and **Poovalur Bus Stand** with Google Maps links.
- **Water Supply, Location & Post Office:** Water supply timings, village address map link, and Poovalur Post Office hours/location.
- **Emergency SOS Helplines:** One-tap `tel:` links (`112`, `108`, `100`, `101`, editable in Admin Studio).
- **Admin-Only Voice Notes (Listen Only):** Villagers can play official audio announcements right on the Home page and the dedicated **Voice Notes** tab.
- **Full 23-Language Auto-Translation:** Built-in i18n dictionary + live serverless **`/api/translate`** engine with `localStorage` caching (`kk_tr_cache_v2_`), village shorthand expansion (`KKC`, `AVK`, `ATG`, `MMK`, `GOV`, `TNSTC`, `SETC`, `SFT`, `AM/PM`), proper-noun corrections (`Poovalur`, `Pudukkottai`), and translation of dynamic content, placeholders, theme options, festival banner, browser title, and live IST clock.
- **14 Color Themes & Horizontal / Vertical Layouts:**
  - Themes: Aurora Default, **Classic (Normal Clean)**, Dark, Light, Neon, Liquid Glass, Emerald Village, Royal Sunset, Heritage Gold, Deep Ocean, Cosmic Rose, **Solo Leveling (Shadow Monarch)**, **Sukuna (Malevolent Shrine)**, and **Gojo (Unlimited Void)**.
  - Layouts: Switch manually between **Horizontal** (top nav bar) and **Vertical** (sticky left sidebar) — **both** featuring the smooth 60fps **draggable liquid glass pill** (`translate3d` + `scaleX`/`scaleY` + click ripple).
- **🎨 Style Studio & ✨ Animation Studio (17 Styles • 14 Animations • 7 Anime FX):**
  - **17 Card Visual Styles:** Liquid Glass, **Classic (Normal Clean Card)**, **Lumina Glass** (custom color glow + quick swatches), Elevated Solid, Minimal Neon Outline, Soft Pill Depth, Cyber Hologram Grid, Frosted Aurora, Liquid Mirror Chrome, Neo-Brutalist Bold, **Jujutsu Kaisen (Cursed Energy)**, **Naruto (Chakra & Rasengan)**, **Death Note (Shinigami Noir)**, **Classroom of the Elite (Cold Elite Glass)**, **Solo Leveling (Shadow Monarch)**, **Sukuna (Malevolent Shrine)**, and **Gojo (Unlimited Void)**.
  - **14 Animation Presets:** Smooth 60fps, **Classic (Normal Clean)**, Snappy Fast, Elastic Bounce, Cyber Pulse / Glitch, Cinematic Slow Glide, **JJK Domain Expansion**, **Naruto Chakra Surge**, **Death Note Ink Reveal**, **COTE Tactical Slide**, **Solo Leveling "ARISE" Shadow Rise**, **Sukuna Dismantle & Cleave**, **Gojo Unlimited Void**, and Minimal / No Motion.
  - **7 Signature Anime Aura Particle Effects + 1-Click Combos:** Classic (Clean & Normal), Jujutsu Kaisen (Domain rings + cursed energy sparks), Naruto (Rasengan vortex + Nine-Tails embers), Death Note (crimson & dark feathers), Classroom of the Elite (cold silver dust & tactical glint), **Solo Leveling (Shadow Monarch mist & System blue aura)**, **Sukuna (Dismantle & Cleave diagonal crimson slash arcs)**, and **Gojo (Blue + Red orbiting orbs merging into Hollow Purple)**.
- **🎬 Video Style — Live Anime Character Web-Player (23 Live Looping Backgrounds):**
  - Built-in interactive Web-Player modal (`Play/Pause`, `Prev/Next`, `0.5x–2x` speed, background opacity slider, category filter pills) that displays looping live GPU-Canvas backgrounds behind the Liquid Glass dashboard.
  - **Jujutsu Kaisen (5):** Gojo Satoru, Fushiguro (Ten Shadows), Ryomen Sukuna, Suguru Geto, Yuji Itadori (Black Flash).
  - **Naruto (5):** Naruto Uzumaki, Kakashi Hatake, Itachi Uchiha, Madara Uchiha, Obito Uchiha.
  - **Death Note & Solo Leveling (3):** Light Yagami, Kira & Ryuk, Sung Jin-Woo (Shadow Monarch — ARISE).
  - **Top 5 Bonus Anime Characters:** Levi Ackerman (Attack on Titan), Tanjiro Kamado (Demon Slayer), Goku (Ultra Instinct), Luffy (Gear 5), Ichigo Kurosaki (Bleach — Bankai).
  - **5 Original Cinematic Video Loops:** Aurora Borealis Wave, Cyberpunk Neon Rain, Cosmic Nebula Warp, Sakura Moonlight Breeze, Golden Ember Phoenix.
- **25+ All-India Festivals & 3 Selectable Effects per Festival:** Supports Automatic IST Schedule (Winter, Christmas, New Year, Pongal, Mattu Pongal, Uzhavar Thirunal, Republic Day) PLUS Admin-selectable Indian festivals & events (**Diwali, Holi, Thaipusam, Maha Shivaratri, Tamil Puthandu / Ugadi / Vishu, Sri Rama Navami, Eid, Buddha Purnima, Aadi Perukku, Independence Day, Raksha Bandhan, Krishna Janmashtami, Vinayagar / Ganesh Chaturthi, Onam, Navratri / Ayudha Pooja / Dussehra, Karthigai Deepam, Guru Nanak Jayanti, Village Thiruvizha**) — **each with 3 selectable visual effects**: `Effect 1 (Classic Festive Drift)`, `Effect 2 (Grand Celebration Burst Fireworks)`, and `Effect 3 (Royal Temple Lanterns & Prism Glow)`, plus custom festival wish messages!
- **Media Gallery & Lightbox Zoom:** Village images, YouTube/local videos, events, news & alerts, shops & services, and useful village links with pinch/wheel zoom lightbox.
- **Direct Feedback & 1–5 Star Rating:** Sends visitor feedback and app rating straight to the admin email via Web3Forms (no email app redirect).
- **Security & Copy Protection:** HTTP security headers (`vercel.json`), strict CSP, and toggleable public copy/cut/paste/drag/right-click protection.

### Admin Studio (`admin.html`)
- **Balanced Bento Studio UI/UX:** Live KPI strip (counts for buses, photos, videos, voice notes, events, news, services, links, feedback), sticky category filter tabs with **draggable liquid glass pill** (Horizontal & Vertical), **14 admin themes** (including Classic & Anime themes), Style & Animation Studios, and auto-expanding content-aware input boxes (`textarea.auto-grow`).
- **Single-Admin Auth & 15-Minute Auto-Lock:** Supabase Auth + `site_admin_emails` allowlist + RLS + concurrency-safe `update_site_content` RPC + audit log + **wall-clock 15-minute inactivity auto-lock** with live countdown pill (`🔒 Auto-lock: 15:00`).
- **Direct Photo, Video, Logo & Audio Uploads:**
  - Upload/Replace/Reset **Website Logo**, Road Board, Karuppukurichi & Poovalur Bus Stand photos, Village Address, and **Post Office** photo, plus 1-click **Exchange / Swap Any Two Photos**.
  - **Village Images Gallery** & **Village Videos Gallery** cards with direct Upload, Replace, Edit, and Delete.
  - **Admin-Only Voice Notes Manager:** Live microphone recording (`MediaRecorder` with timer & preview — `microphone=(self)` restricted strictly to `/admin.html`) or audio file upload (`MP3/WAV/M4A/OGG/WebM/AAC`), with Replace, Edit, and Delete.
- **Full Edit Support Across All 17 Sections:** Edit + Cancel Edit on Bus Timings, Events, Images, Videos, Voice Notes, Highlights, SOS Helplines, News & Alerts, Shops & Services, Useful Links, and Location/Post Office.
- **Section 15 — Edit Every Dashboard Word (86 Labels):** Searchable editor for every heading, pill (`Main Road Bus Stop`), photo tag, button (`Open Bus Stand in Maps`), Bus Stand card text, table column, placeholder, and Coming Soon note.
- **Section 16 — Effects, Theme, Layout & Feature Controls:** Control seasonal festival mode/title/message, particles, default theme (14 themes incl. Classic), default language, Horizontal/Vertical layout, 17 card styles, 14 animations, 7 anime auras, custom Lumina color, density, corner radius, text size, maintenance banner, footer text, background orbs/grid toggles, copy protection, and Show/Hide toggles for every navigation tab.
- **Live Sync & GitHub Automation:** Real-time cross-tab refresh (`BroadcastChannel`), 30-second public dashboard auto-refresh, JSON backup download, and automated GitHub snapshot sync (`data/published-content.json` & `data/village-data.js`).

---

## Tech Stack

- **Frontend:** HTML5, CSS3 (5-layer Liquid Glass, Responsive Bento Grid, GPU-only 60fps animations), Vanilla JavaScript (ES6+)
- **Backend & Hosting:** Vercel Static Hosting + Vercel Serverless Functions (`api/config.js`, `api/feedback.js`, `api/sync-github.js`, `api/translate.js`)
- **Database, Auth & Storage:** Supabase (PostgreSQL, Auth, RLS, RPC, Storage migration `village-media`)
- **Email Delivery:** Web3Forms API
- **CI/CD & Testing:** GitHub Actions (`validate.yml`, `sync-content.yml`), Node.js (`tests/check-pages.cjs`)

---

## How to Download & Run Locally

### Option 1: Clone with Git
```bash
git clone https://github.com/Hariharasudhan008-R/kkc-village-dashboard.git
cd kkc-village-dashboard
```

### Option 2: Download ZIP
Open [github.com/Hariharasudhan008-R/kkc-village-dashboard](https://github.com/Hariharasudhan008-R/kkc-village-dashboard) → **Code** → **Download ZIP**.

### Run Locally
1. Copy `.env.example` to `.env.local` (never commit `.env.local`) and fill in:
   - `SUPABASE_URL`
   - `SUPABASE_PUBLISHABLE_KEY`
   - `WEB3FORMS_ACCESS_KEY`
   - `GITHUB_TOKEN` *(optional, for instant GitHub commit from `/api/sync-github`)*
2. Start local dev server with serverless functions:
   ```bash
   vercel dev
   ```

### Optional Supabase Storage Migration (for large videos/audio > 3.5 MB)
Run [`supabase/migrations/20261225100000_village_media_bucket.sql`](supabase/migrations/20261225100000_village_media_bucket.sql) once in the Supabase SQL Editor to enable the 50 MB `village-media` bucket (photos, videos, and voice notes). Smaller uploads work automatically out of the box.

---

## How to Check & Test

```powershell
node tests/check-pages.cjs
```

Validates JavaScript syntax, HTML element ID references, `vercel.json` security headers & `/admin.html` mic policy, API handlers (`config`, `sync-github`, `feedback`, `translate`), and the IST seasonal festival schedule.

---

## Project Structure

```text
├── index.html                        # Public village dashboard
├── admin.html                        # Supabase-authenticated Admin Studio
├── vercel.json                       # Security headers, mic policy & build config
├── .env.example                      # Environment variable template
├── api/
│   ├── config.js                     # Public runtime config (Supabase + Web3Forms)
│   ├── feedback.js                   # Server-side feedback email relay
│   ├── sync-github.js                # Admin-authenticated GitHub snapshot sync
│   └── translate.js                  # 23-language auto-translation API
├── css/
│   └── style.css                     # Aurora Liquid Glass, 14 themes, 17 styles, animations
├── data/
│   ├── village-data.js               # Bundled village data fallback
│   └── published-content.json        # Synced Supabase content snapshot
├── js/
│   ├── app.js                        # Public dashboard logic, voice playback, sync
│   ├── admin.js                      # Admin Studio, media uploads, voice recorder, controls
│   ├── auto-translate.js             # Dynamic DOM, placeholder, option & title translator
│   ├── content-api.js                # Supabase Auth, REST, RPC & Storage client
│   ├── festival-effects.js           # Automatic & Admin-controlled seasonal effects
│   ├── i18n.js                       # 23 Indian languages dictionary & switcher
│   ├── media-lightbox.js             # Global image & video zoom lightbox
│   ├── style-studio.js               # Style Studio, Animation Studio & Anime aura engine
│   └── video-style.js                # 23 live anime character & cinematic video loop player
├── scripts/
│   └── sync-published-content.cjs    # Sync script for GitHub Actions
├── supabase/migrations/              # Schema, seed, allowlist, RLS & media bucket SQL
└── tests/
    └── check-pages.cjs               # Automated syntax, DOM, API & security test suite
```

---

## Security Notes

- Only public client keys (`SUPABASE_PUBLISHABLE_KEY`, `WEB3FORMS_ACCESS_KEY`) are served by `/api/config`.
- Never commit Supabase `service_role` keys, database passwords, or `GITHUB_TOKEN`.
- Allowlisted admins are enforced in PostgreSQL via `public.site_admin_emails` and `public.is_site_admin()`.
- `Permissions-Policy` restricts `microphone=(self)` strictly to `/admin.html` while keeping `microphone=()` blocked on the public dashboard.
