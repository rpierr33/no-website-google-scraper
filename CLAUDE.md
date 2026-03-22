# NoSiteScraper — Find Businesses Without Websites

## Purpose
Scrape Google to find every local business that does NOT have a website. Built-in CRM tracker to manage outreach status (New, Contacted, Working, Completed, Not Interested).

## Live
- **URL:** TBD (new Vercel deployment)
- **Repo:** TBD (new GitHub repo)
- **DB:** TBD (new Neon PostgreSQL)

## Stack
- Next.js 16 (App Router), TypeScript, Tailwind CSS, ShadCN UI
- Prisma 6 (NOT 7 — breaking changes)
- Serper.dev for Google search + Google Places data

## Architecture
- **Google-only scraping** — uses Serper.dev Places API to find businesses on Google Maps, filters to those WITHOUT a website
- **Fallback strategy** — also searches Google organic results for directory listings (Yelp, YellowPages) to find more businesses
- **Status tracker** — each company has a CRM status with full history tracking
- **No AI needed** — data comes directly from Google structured data, no extraction required

## Key Models
- `SearchJob` — tracks each search query + results
- `Company` — business name, phone, address, category, Google Maps link, rating, status
- `StatusChange` — audit log of all status transitions

## API Routes
- `POST /api/search` — search Google for businesses without websites
- `GET /api/companies` — list companies (filter by status, search, jobId)
- `PATCH /api/companies/[id]` — update status/notes
- `DELETE /api/companies/[id]` — remove a company
- `GET /api/jobs` — list recent search jobs
- `DELETE /api/jobs/[id]` — delete a job and its companies
- `GET /api/export` — CSV export (filterable by job/status)
- `GET /api/stats` — dashboard stats

## Env Vars
- `DATABASE_URL` — Neon PostgreSQL connection string
- `SERPER_API_KEY` — google.serper.dev API key

## Deploy Flow
```bash
npm run build && git add -A && git commit -m "msg" && git push origin master:main && vercel --prod
```

## Rules
- Don't guess at problems. Check Vercel logs, test locally first.
- Prisma 6 only — don't upgrade to 7.
- Wait for full instructions before executing.
- Don't say "I can't" — lay out the steps to make it happen.
