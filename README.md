# Karuppukurichi Village Dashboard `v4.2.0`

A fast, mobile-first digital community portal for **Karuppukurichi** village (Poovalur Post, Avudaiyarkovil Taluk, Pudukkottai District, Tamil Nadu). Visitors can access daily village information without logging in, while authorized admins manage every word, photo, video, voice note, effect, and setting live through a Supabase-authenticated **Admin Studio**.

- **Version:** `v4.2.0` (2026-12-27)
- **License:** [GNU General Public License v3.0 (GPL-3.0)](LICENSE)
- **Security Policy:** [`SECURITY.md`](SECURITY.md)
- **Terms & Conditions:** [`TERMS.md`](TERMS.md)
- **Live Website:** [kkc-village-dashboard-loard.vercel.app](https://kkc-village-dashboard-loard.vercel.app)
- **📱 Download Android APK (v4.2.0):** [KKC.Village.apk (5.3 MB)](https://github.com/Hariharasudhan008-R/kkc-village-dashboard/releases/download/v4.2.0/KKC.Village.apk)
- **Direct Feedback Form:** [kkc-village-dashboard-loard.vercel.app/#feedback](https://kkc-village-dashboard-loard.vercel.app/#feedback)
- **Admin Studio:** [kkc-village-dashboard-loard.vercel.app/admin.html](https://kkc-village-dashboard-loard.vercel.app/admin.html)
- **GitHub Repository:** [Hariharasudhan008-R/kkc-village-dashboard](https://github.com/Hariharasudhan008-R/kkc-village-dashboard)

> **Android APK Install Tip:** After downloading [`KKC.Village.apk`](https://github.com/Hariharasudhan008-R/kkc-village-dashboard/releases/download/v4.2.0/KKC.Village.apk), if Chrome shows a warning, tap **Download anyway**, open the file, and allow **Install unknown apps** to install. You can also install directly from Chrome using the **Download / Install App** button on the website!

---

## Key Features

### Public Dashboard (`index.html`)
- **Live Bus Timings & Next Bus Countdown:** Daily bus schedules for both **Karuppukurichi Bus Stand** and **Poovalur Bus Stand** with Google Maps links, plus a live IST **Next Bus Countdown Card** (`in 18 min` / `Departing Now`) and time-of-day village greeting.
- **Live Scrolling Village Ticker Bar:** Smooth pause-on-hover marquee announcement bar with pulsing `● LIVE` badge (editable and toggleable from Admin Studio).
- **Water Supply, Location, Post Office & Taluk Office:** Water supply timings, **Welcome `Open Map` pin (`KARUPPUKKURICHY Central`)**, Poovalur Post Office hours/location, and **Avudaiyarkovil Taluk / VAO Office** photo, exact address (`614618`), and Google Maps pin.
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
- **80+ Separate All-India State Festivals & 3 Selectable Effects per Festival:** Every festival is listed individually by state/region (e.g., Bhogi, Thai Pongal, Mattu Pongal, Kaanum Pongal, Navratri, Ayudha Pooja, Saraswati Pooja, Vijayadashami, Dussehra, Tamil Puthandu, Ugadi, Vishu, Durga Puja, Kali Puja, Bihu, Chhath Puja, Rath Yatra, Hornbill, Onam, Diwali, Holi, Eid al-Fitr, Eid al-Adha, Easter, etc.) — **each with 3 selectable visual effects**: `Effect 1`, `Effect 2`, and `Effect 3`, plus custom festival wish messages!
- **Media Gallery & Lightbox Zoom:** Village images, YouTube/local videos, events, news & alerts, shops & services, and useful village links with pinch/wheel zoom lightbox.
- **Direct Feedback, Native Place, Topic & 1–5 Star Rating:** Sends visitor name, native place/village, topic, phone (optional), feedback message, and app rating straight to the admin email via Web3Forms.
- **Custom Liquid Glass Dropdowns, Drag Popups & Copy Protection:** All `<select>` dropdowns use sculpted **Liquid Glass floating popups** (`js/glass-select.js`) with invisible scrollbars, a 60fps draggable option pill, and movable popup handles. Global **Copy/Cut protection** (`js/copy-protect.js` — **Paste enabled** inside all typing boxes on both Public & Admin pages), top neon **Scroll Progress Bar**, and floating **Back-to-Top button** run across both pages.
- **SEO & Google Search Console Ready:** Verified ownership (`googleb0d7756d0f79da0e.html`), `robots.txt`, `sitemap.xml`, canonical meta tags, and `X-Robots-Tag: index, follow` on public dashboard (`/admin.html` kept `noindex, nofollow`).

### Admin Studio (`admin.html`)
- **Balanced Bento Studio UI/UX:** Live KPI strip (counts for buses, photos, videos, voice notes, events, news, services, links, feedback), sticky category filter tabs with **draggable liquid glass pill** (Horizontal & Vertical), **14 admin themes** (including Classic & Anime themes), Style & Animation Studios, and auto-expanding content-aware input boxes (`textarea.auto-grow`).
- **Single-Admin Auth & 1-Hour Auto-Lock:** Supabase Auth + `site_admin_emails` allowlist + RLS + concurrency-safe `update_site_content` RPC + audit log + **wall-clock 1-hour inactivity auto-lock** with live countdown pill (`🔒 Auto-lock: 60:00`).
- **Direct Photo, Video, Logo & Audio Uploads:**
  - Upload/Replace/Reset **Website Logo**, Road Board, Karuppukurichi & Poovalur Bus Stand photos, Village Address, and **Post Office** photo, plus 1-click **Exchange / Swap Any Two Photos**.
  - **Village Images Gallery** & **Village Videos Gallery** cards with direct Upload, Replace, Edit, and Delete.
  - **Admin-Only Voice Notes Manager:** Live microphone recording (`MediaRecorder` with timer & preview — `microphone=(self)` restricted strictly to `/admin.html`) or audio file upload (`MP3/WAV/M4A/OGG/WebM/AAC`), with Replace, Edit, and Delete.
- **Full Edit Support Across All 22 Sections:** Edit + Cancel Edit on Bus Timings, Events, Images, Videos, Voice Notes, Highlights, SOS Helplines, News & Alerts, Shops & Services, Useful Links, Location/Post/Taluk Office, **Weather & Farming Advisory**, **Village Officials Directory**, **Community Quick Poll**, and **Security Policy & GPL-3.0 License**.
- **Section 15 — Edit Every Dashboard Word (86 Labels):** Searchable editor for every heading, pill (`Main Road Bus Stop`), photo tag, button (`Open Bus Stand in Maps`), Bus Stand card text, table column, placeholder, and Coming Soon note.
- **Section 16 — Effects, Theme, Layout, Shared Style Presets & Feature Controls:** Control seasonal festival mode/title/message, particles, default theme (14 themes incl. Classic), default language, Horizontal/Vertical layout, 17 card styles, 14 animations, **Admin-only Hover/Drag Pop Mode**, **Motion Performance Mode (`balanced` / `vivid` / `eco`)**, 7 anime auras, live ticker text, Next Bus card toggle, custom Lumina color, density, corner radius, text size, maintenance banner, footer text, background orbs/grid toggles, copy protection, tab visibility, plus **Shared Multi-Preset Style Manager** (Save, Preview, Cancel Preview, Apply/Restore, Rename, Delete & legacy `localStorage` import).
- **Section 17 — Live Video Style Manager:** Upload custom looping MP4/WebM/OGG videos, add new styles, or edit/customize any of the 23 built-in anime/cinematic video styles and push them live to the public dashboard.
- **Section 18 — Google Authenticator (Real Supabase TOTP 2FA):** Scan QR code, verify 6-digit rotating code, enforce inline 2FA + offline Canvas CAPTCHA + Caps Lock warning + password Show/Hide + 60s brute-force cooldown + Google Password Manager auto-save on login!
- **Admin Productivity Tools:** Quick section search (`#adminSectionSearch`), live **Unsaved Changes indicator** (`#adminUnsavedBadge`), and `beforeunload` warning preventing accidental loss of unsaved edits.
- **Live Sync & GitHub Automation:** Real-time cross-tab refresh (`BroadcastChannel`), 30-second public dashboard auto-refresh, JSON backup download, and automated GitHub snapshot sync (`data/published-content.json` & `data/village-data.js`).

- **Global Paste Enabled & Copy/Cut Protected:** Typing boxes (`<input>`, `<textarea>`, `contenteditable`) allow Paste (`Ctrl+V` / `Cmd+V`, right-click, mobile long-press) on both Public Dashboard and Admin Studio, while Copy/Cut (`Ctrl+C`, `Ctrl+X`), view-source, save, print, and non-editable right-click stay blocked.

---

## What's New in `v4.2.0` (2026-12-28)

1. **📱 Android APK & PWABuilder PWA Release:** Added full Progressive Web App support (`manifest.json`, offline-capable `sw.js` bypassing Supabase Auth/Storage, crisp `192×192` & `512×512` icons, **`.well-known/assetlinks.json`** TWA verification), **Download / Install App** modal with direct **`KKC.Village.apk`** GitHub Release link, and Android install tip.
2. **⚡ Live Seconds IST Clock, Mobile Auto-Detect & PageSpeed Fixes:** Optimized hero/logo images (`~96%` smaller), auto-detected Mobile vs Desktop/Windows performance mode, added live ticking `hh:mm:ss AM/PM IST` clock + exact seconds bus countdown, Google-spec `48/96/192` favicons + JSON-LD Site Name, live header version pill, and Vercel Mumbai (`bom1`) region with Web Analytics & Speed Insights.
3. **Full Version & Database Sync (`v4.2.0`):** Updated `appVersion` and `securityPolicy` (`4.2.x` / `< 4.2.0`) across `index.html`, `admin.html`, `SECURITY.md`, `TERMS.md`, `package.json`, `data/`, `README.md`, `tests/check-pages.cjs`, live Supabase, GitHub Release `v4.2.0`, and Vercel Production.

---

## What's New in `v4.1.0` (2026-12-26)

1. **🛡️ Security Policy on Both Home Screen & Dedicated Tab:** Added a compact Liquid Glass Security Policy, Supported Versions (`4.1.x` Yes / `< 4.1.0` No), and GPL-3.0 License card right on the **Home Screen** with a **`View Full Policy & Terms →`** button jumping straight to the full **`Security Policy`** tab.
2. **Full Version & Database Sync (`v4.1.0`):** Updated `appVersion` and `securityPolicy` (`4.1.x` / `< 4.1.0`) across `index.html`, `admin.html`, `SECURITY.md`, `TERMS.md`, `data/`, `README.md`, `tests/check-pages.cjs`, live Supabase, GitHub Release `v4.1.0`, and Vercel Production.

---

## What's New in `v4.0.0` (2026-12-26)

1. **⚡ Non-Blocking Admin Save & GitHub Sync Fix:** Moved GitHub auto-sync out of the Supabase `saveQueue` lock into a debounced background queue (`scheduleGitHubSync`, `900ms`), parallelized blob/SHA calls in `api/sync-github.js`, and stopped `js/content-api.js` from clearing sessions on transient network errors — rapid Admin edits now save instantly without stalling or dropping login.
2. **🛡️ Supported Versions Upgraded to `4.0.x`:** Upgraded Security Policy supported versions (`4.0.x` Yes / `< 4.0.0` No) across `SECURITY.md`, `TERMS.md`, Dashboard tab, Admin Section 22, `data/`, Supabase, GitHub Release `v4.0.0`, and Vercel Production.

---

## What's New in `v2.10.0` (2026-12-26)

1. **🛡️ Dedicated `Security Policy` Dashboard Tab (`#security-policy`):** Moved Security Policy into its own clean top-level navigation tab inside the dashboard with **Supported Versions (`2.10.x` Yes / `< 2.10.0` No)**, Reporting Guidelines, and **Response Timeline** (`48 hours` / `5 business days`).
2. **📜 Embedded GPL-3.0 License & Custom Terms (`TERMS.md`):** Added **License — GNU GPL v3.0** details and **Terms & Conditions** tailored specifically for Karuppukurichi Village Dashboard inside the Security Policy tab, plus a new [`TERMS.md`](TERMS.md) file and Admin Studio `Section 22` editing for the Terms summary.
3. **Full Version & Database Sync (`v2.10.0`):** Updated `appVersion` and `securityPolicy` (`2.10.x` / `< 2.10.0`) across `index.html`, `admin.html`, `SECURITY.md`, `TERMS.md`, `data/`, `README.md`, `tests/check-pages.cjs`, live Supabase, GitHub Release `v2.10.0`, and Vercel Production.

---

## What's New in `v2.9.0` (2026-12-26)

1. **🛡️ Security Policy (`SECURITY.md` + Public Dashboard + Admin `Section 22`):** Published official Security Policy for **Karuppukurichi Village Dashboard** (`2.9.x` supported, `< 2.9.0` unsupported), private GitHub Security Advisory reporting, **48-hour acknowledgment** & **5 business-day mitigation plan** SLAs, editable right inside Admin Studio.
2. **📜 GNU General Public License v3.0 (`LICENSE`):** Added the official verbatim GPL-3.0 license recognized automatically by GitHub and linked from both the Public Dashboard and Admin Studio.
3. **⚡ Performance & Bug Fixes:** Added `loading="lazy" decoding="async"` on below-the-fold landmark photos, `fetchpriority="high"` on the hero Road Board image, and replaced stale `formsubmit.co` preconnect tags with active `api.web3forms.com` & `api.open-meteo.com` hints.
4. **Full Version & Database Sync:** Bumped `appVersion` to `"2.9.0"` across `index.html`, `admin.html`, `data/`, `README.md`, `tests/check-pages.cjs`, GitHub Release `v2.9.0`, and live Supabase (`public.site_content`).

---

## What's New in `v2.8.0` (2026-12-25)

1. **🌤️ Live Village Weather & Farming Advisory Card (`Section 19` + `/api/weather`):** Real-time weather auto-updated every 10 minutes via Open-Meteo proxy (`api/weather.js`, zero API key, 5-min CDN cache) for **KARUPPUKKURICHY Central** (`10.0668053, 79.0934544`), paired with a direct **📍 Open Map** button right inside the **Welcome** hero card (`https://maps.app.goo.gl/LXjTgxPcFBAu3ACi9`).
2. **👥 Village Officials & Key Contacts Directory (`Section 20`):** Dedicated Liquid Glass Bento directory for Panchayat, VAO, EB/TNEB, PHC Nurse, Water Operator, and School contacts with one-tap `tel:` call buttons and full Add/Edit/Cancel/Delete in Admin Studio.
3. **📊 Interactive Community Quick Poll (`Section 21`):** Smooth GPU-animated Liquid Glass community poll (`transform: scaleX(...)` vote bar, zero lag) with private per-device `localStorage` persistence and full Admin Studio editing (question, 2–6 options, badge, note, show/hide toggle).
4. **Universal Paste in All Inputs (Copy/Cut Still Blocked):** Fixed duplicate listeners in `js/app.js`, `js/admin.js`, and `js/copy-protect.js` + mobile `-webkit-touch-callout: default` so Paste works in every input box on both Dashboard and Admin Studio while keeping Copy/Cut blocked.
5. **Interactive Glow Smoothing:** Skipped unnecessary `requestAnimationFrame` loops in hidden tabs / `Eco` motion mode and throttled drag hit-testing (`> 8px`) to eliminate animation lag.
6. **Avudaiyarkovil Taluk / VAO Office Card (`Location & Post` + Admin `Section 10`):** Added the uploaded Taluk Office photo (`images/taluk-office.jpg`), exact address (`Trichy – Pudukkottai – Aranthangi – Mimisal Road, Avudaiyarkovil, Pudukkottai District, Tamil Nadu 614618`), **`Open Taluk Office in Maps`** button (`https://maps.app.goo.gl/WggPVjpaXoNHVxWD7`), and full Admin editing + direct photo upload.
7. **Version Sync & Supabase Update:** Updated `appVersion` to `"2.8.0"` across `index.html`, `admin.html`, `data/`, and live Supabase (`public.site_content`) via `supabase/migrations/20261225204500_v280_community_features.sql`.

---

## Version History

| Version | Date | Summary of Changes |
| --- | --- | --- |
| **`v4.2.0`** | **2026-12-28** | Released **Android APK (`KKC.Village.apk`) & PWA** (`manifest.json`, offline `sw.js`, `assetlinks.json`), **~96% smaller images**, **auto-detected mobile performance mode**, **live seconds IST clock & bus countdown**, Google-spec favicons & JSON-LD, live header version pill, and synced `4.2.0` / `4.2.x` across GitHub, Supabase & Vercel (`bom1`). |
| **`v4.1.0`** | **2026-12-26** | Added Security Policy & GPL-3.0 License card to the **Home Screen** alongside the dedicated **`Security Policy`** tab (`4.1.x` Yes / `< 4.1.0` No) and synced across GitHub, Supabase & Vercel. |
| **`v4.0.0`** | **2026-12-26** | Fixed Admin rapid-edit save/sync lag (non-blocking debounced GitHub sync + parallel blob/SHA uploads + resilient session refresh) and upgraded Security Policy supported versions to **`4.0.x`** (`< 4.0.0` unsupported). |
| **`v2.10.0`** | **2026-12-26** | Added dedicated **`Security Policy`** dashboard tab (`2.10.x` Yes / `< 2.10.0` No) containing **GNU GPL v3.0 License** details & custom **Terms & Conditions** (`TERMS.md`), editable in Admin Studio Section 22, and synced across GitHub, Supabase & Vercel. |
| **`v2.9.0`** | **2026-12-26** | Added official **`SECURITY.md` Security Policy** (Dashboard card + Admin Section 22, `2.9.x` supported, private reporting, 48h/5d SLAs), **GNU GPL v3.0 `LICENSE`**, lazy-loading & preconnect speed optimizations, stale `formsubmit.co` cleanup, and full Supabase/GitHub `v2.9.0` release sync. |
| **`v2.8.0`** | **2026-12-25** | Added **Live Weather & Farming Advisory** (`/api/weather` Open-Meteo proxy + Welcome **`Open Map`** pin for `KARUPPUKKURICHY Central`), **Village Officials Directory**, **Community Quick Poll** (Admin Sections 19–21), **Avudaiyarkovil Taluk / VAO Office card** (`Location & Post` + Admin Section 10, exact Maps pin & `614618` address), enabled Paste across all inputs (Copy/Cut blocked), optimized glow drag lag, and synced `appVersion` to Supabase. |
| **`v2.7.0`** | **2026-12-25** | Fixed `1280×800` header dropdown truncation (`English`, `Default Theme`, `Horizontal`), increased Admin auto-lock to **1 hour (`60:00`)**, upgraded shared Multi-Preset Style Manager + `beforeunload` guard, fixed Tamil `Native Place` placeholder clipping, added `scripts/local-server.cjs`, Google Search Console indexing (`sitemap.xml` / `robots.txt`), TOTP 2FA, 80+ separate All-India festivals, and 23 live Video Style loops. |
| **`v2.6.x`** | **2026-12-24** | Launched core Supabase Auth + RLS Admin Studio, 23-language serverless auto-translation (`/api/translate`), direct Web3Forms feedback relay (`/api/feedback`), Voice Notes recorder, Style & Animation Studios, and automated GitHub content sync (`/api/sync-github`). |

---

## What's New in `v2.7.0`

- **Header Dropdown Truncation Fix (`1280×800`):** Full selected text visible for `English`, `Default Theme`, and `Horizontal` across `1024px`, `1280×800`, `1366px`, `1440px`, `1920px`, and mobile (`390×844`) with graceful wrapping.
- **1-Hour Admin Inactivity Auto-Lock:** Increased session auto-lock timer from 15 minutes to `60:00` with live countdown pill and updated Admin Vault badge.
- **Shared Multi-Preset Style Manager:** Save, preview, cancel preview, apply/restore, rename, and delete shared theme/style/animation presets (with legacy `localStorage` preset import).
- **Unsaved-Edit Guard & Tamil Layout Fixes:** Added `beforeunload` warning for unsaved edits, shortened Tamil `Native Place` placeholder, and stacked narrow feedback inputs cleanly at `≤ 920px`.
- **80+ Separate All-India Festivals & 23 Live Video Style Loops:** Every regional festival listed individually with 3 selectable visual effects each, plus live anime/cinematic Web-Player backgrounds.
- **Google Authenticator TOTP 2FA & SEO Readiness:** Inline 2FA + offline Canvas CAPTCHA + cooldown shield, Google Search Console verification, `robots.txt`, `sitemap.xml`, and `X-Robots-Tag: index, follow`.

---

## Tech Stack

- **Frontend:** HTML5, CSS3 (5-layer Liquid Glass, Responsive Bento Grid, GPU-only 60fps animations), Vanilla JavaScript (ES6+)
- **Backend & Hosting:** Vercel Static Hosting + Vercel Serverless Functions (`api/config.js`, `api/feedback.js`, `api/sync-github.js`, `api/translate.js`, `api/weather.js`)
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
   Or start the built-in zero-dependency secure localhost static preview (`127.0.0.1`, free port from `4173`):
   ```bash
   node scripts/local-server.cjs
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
│   ├── translate.js                  # 23-language auto-translation API
│   └── weather.js                    # Live Open-Meteo weather proxy (5-min cache)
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
│   ├── glass-select.js               # Sculpted Liquid Glass dropdown popups & draggable pill
│   ├── interactive-glow.js           # Pointer spotlight glow & subtle hover/long-press lift
│   ├── copy-protect.js               # Global copy-paste protection, scroll bar & back-to-top
│   ├── style-studio.js               # Style Studio, Animation Studio & Anime aura engine
│   └── video-style.js                # 23 live anime character & cinematic video loop player
├── scripts/
│   ├── local-server.cjs              # Secure localhost static preview server (127.0.0.1)
│   └── sync-published-content.cjs    # Sync script for GitHub Actions
├── supabase/migrations/              # Schema, seed, allowlist, RLS & media bucket SQL
└── tests/
    └── check-pages.cjs               # Automated syntax, DOM, API & security test suite
```

---

## Progressive Web App

The public dashboard links to `manifest.json` and registers `sw.js` from the site root. The worker caches only the listed public app-shell files. API requests, Supabase traffic, admin pages and non-GET requests are left to the browser. Bump the cache version in `sw.js` when changing the cached shell.

The header’s **Download / Install App** action opens the browser installation prompt when available and offers an Android APK link. Replace `APK_DOWNLOAD_URL` in `js/pwa.js` with the hosted signed APK URL after packaging. The current example.com URL is a placeholder.

For PWABuilder, deploy the site over HTTPS and submit its public root URL. After choosing the Android package ID and signing certificate, publish the generated Digital Asset Links file at `/.well-known/assetlinks.json` on the same origin. Use the certificate fingerprint for the package actually distributed. No association file is included because those values are not yet known. Vercel has no catch-all rewrites in this project.

The PNGs at `icon-192.png` and `icon-512.png` use the village logo on an opaque background with space for icon masks. The original artwork is preserved in `images/pwa-logo-source.png`. On Windows, run `scripts/generate-pwa-icons.ps1` to regenerate the icons from that source.

Run `npm run check` or `npm test` for the existing project checks and PWA checks.

## Security Notes

- Only public client keys (`SUPABASE_PUBLISHABLE_KEY`, `WEB3FORMS_ACCESS_KEY`) are served by `/api/config`.
- Never commit Supabase `service_role` keys, database passwords, or `GITHUB_TOKEN`.
- Allowlisted admins are enforced in PostgreSQL via `public.site_admin_emails` and `public.is_site_admin()`.
- `Permissions-Policy` restricts `microphone=(self)` strictly to `/admin.html` while keeping `microphone=()` blocked on the public dashboard.
