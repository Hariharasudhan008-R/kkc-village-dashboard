# Karuppukkurchi Village Dashboard

The public dashboard is `index.html`; `admin.html` is the Supabase-authenticated content panel. Published content is stored in Supabase and read by all visitors. A scheduled GitHub workflow copies the published content into `data/published-content.json` every 30 minutes when it changes.

## Architecture

- **GitHub:** `Hariharasudhan008-R/kkc-village-dashboard`; code changes and published data snapshots (`data/published-content.json`, `data/village-data.js`) are versioned here.
- **Vercel:** serves the static site, `/api/config`, and `/api/sync-github` at [kkc-village-dashboard-loard.vercel.app](https://kkc-village-dashboard-loard.vercel.app).
- **Supabase:** `site_content` stores the editable dashboard JSON. Public users have read-only access. Only the email allowlisted in `site_admin_emails` can update content through the `update_site_content` RPC. Updates use an expected-version check to avoid replacing newer edits and write to `site_content_audit`.
- **Live refresh & Auto-sync:** public pages fetch Supabase content on load, on tab focus, and every 30 seconds while visible (with `data/published-content.json` fallback). Every admin save updates Supabase and automatically calls `/api/sync-github` (when `GITHUB_TOKEN` is configured in Vercel) to commit both `data/published-content.json` and `data/village-data.js` to `main`. A scheduled GitHub workflow also syncs every 15 minutes as a backup.
- **Backups:** the Admin Panel can download the current content as JSON. Keep a copy outside the repository.

The Supabase publishable key is intentionally used only as a public client key; database access is constrained by row-level security. Never put a Supabase service-role key, database password, or GitHub token in browser code or Git.

## One-time setup

1. In Supabase, confirm the project is on the Free plan. The migrations in `supabase/migrations/` create the content, seed the existing dashboard data, set up the admin allowlist, row-level policies, concurrency-safe update function, and audit table. They have already been applied to the configured project.
2. The allowlisted admin emails are `sudhanhari4500@gmail.com` and `karuppukurichyivillage@gmail.com`. Ensure the Supabase Auth user exists and is confirmed in **Authentication → Users**. The site has no public sign-up endpoint. Then sign in at `/admin.html`. Other authenticated accounts cannot edit content.
3. In Supabase **Authentication → URL Configuration**, set the Site URL to `https://kkc-village-dashboard-loard.vercel.app` and allow `https://kkc-village-dashboard-loard.vercel.app/admin.html` as a redirect URL. Keep email confirmation enabled.
4. Vercel project environment variables `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` are configured for Production, Preview, and Development. They are read server-side by `/api/config`; only the publishable key and project URL are returned to the browser. Do not add a service-role key.
5. In Vercel **Project Settings → Git**, confirm the connected repository is `Hariharasudhan008-R/kkc-village-dashboard`, the production branch is `main`, and automatic deployments are enabled.
6. To run locally with the Vercel function available, use Vercel CLI (`vercel dev`) and set the two variables from `.env.example` in an ignored `.env.local` file or your shell. Do not commit `.env.local`. A plain `python -m http.server` serves the UI but not `/api/config`, so database features will not work there.

## Development and checks

```powershell
node tests/check-pages.cjs
```

GitHub Actions runs this check on pushes to `main` and pull requests. The content sync workflow also supports manual runs from the Actions tab. It needs permission to push its snapshot to `main`; repository rules may prevent automated pushes. Vercel is linked to the GitHub repository for production deployments.
