# NALIMAT Technology — website, admin console & client portal

React 18 + TypeScript + Vite + Tailwind CSS, with Supabase for auth, database and realtime.

## Routes

| Path | Who | What |
|---|---|---|
| `/` | Public | Company website |
| `/login` | Everyone | Sign in (Admin / Client), sign up (clients), password reset |
| `/admin/*` | Admins | Overview, clients, projects + milestones, invoices, support requests |
| `/portal/*` | Clients | Their projects, invoices, support requests, account |

Access is enforced in the database with Row Level Security: clients can only read their own rows,
only admins can create or change projects, invoices and updates. New sign-ups are always clients.

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
```

Supabase URL and publishable key default to the project in `src/lib/supabase.ts`;
override with `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` if needed.

## Make someone an admin

After the person signs up, run in the Supabase SQL editor:

```sql
update public.profiles set role = 'admin' where email = 'person@example.com';
```

## Deploy (Cloudflare Workers static assets)

```bash
npm run build
npx wrangler deploy      # uses wrangler.jsonc, serves dist/ with SPA fallback
```

Live: https://nalimat.nalimat-web.workers.dev

Then in Supabase → Authentication → URL Configuration, set **Site URL** to the live domain and add
`https://<your-domain>/**` and `http://localhost:5173/**` to **Redirect URLs** (needed for email
confirmation and password reset links).

`legacy/` holds the earlier static HTML prototype for reference.

