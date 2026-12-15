# My 2026 Year in Review (React + Java + SQL)

An interactive year-in-review story with a **shared memory wall** and **live emoji reactions**.

| Layer | Tech | Free host |
|---|---|---|
| Frontend | React 18 + Vite | GitHub Pages |
| Backend | Java 21, Spring Boot 3.5 (REST, Spring Data JPA, JDBC, validation) | Render (free Docker web service) |
| Database | PostgreSQL (plain SQL schema) | Neon (free Postgres) |

```
Browser (React) ──HTTPS──▶ Spring Boot API (Render) ──JDBC──▶ PostgreSQL (Neon)
```

If the API is not configured or is unreachable, the page still works and saves reactions and memories in the visitor's own browser.

## Features
- Scroll story with count-up numbers, tap-to-flip card, progress bar, light and dark themes, reduced-motion support
- Emoji reactions per moment (atomic SQL upsert, counts never go below zero)
- Memory wall: validated input (max 160 characters), shared across all visitors
- Per-IP rate limiting on the API, CORS allow-list, optional token-protected moderation endpoint
- CI (build and test) and automatic frontend deploy with GitHub Actions

## Project layout
```
backend/    Spring Boot API (src/main/java/dev/yearinreview, schema.sql, Dockerfile, tests)
frontend/   React app (src/moments.js holds your story)
database/   queries.sql (admin and analytics SQL)
render.yaml Render blueprint     docker-compose.yml  local Postgres
.github/workflows/  ci.yml and deploy-frontend.yml
```

## Make it yours
Edit `frontend/src/moments.js`: your name (`OWNER`) and the `MOMENTS` list (month, title, one line, number, emoji, colour hue, optional flip card). Use only details you are comfortable sharing publicly.

## Run locally
Requirements: JDK 21, Maven, Node 20+, Docker (for Postgres).
```bash
docker compose up -d db                      # PostgreSQL on :5432
cd backend && mvn spring-boot:run            # API on :8080 (creates tables from schema.sql)
cd frontend && cp .env.example .env && npm install && npm run dev   # site on :5173
```
Check the API: <http://localhost:8080/api/health> returns `{"status":"ok"}`.

## Deploy for free (about 20 minutes)

**1. Database (Neon).** Create a free project at neon.com. In **Connect**, turn **off** "Connection pooling" and copy the details. Build these three values:
- `DB_URL` = `jdbc:postgresql://<host>/<dbname>?sslmode=require`
- `DB_USER` and `DB_PASSWORD` = the role and password Neon shows

The API creates the tables on first start. No manual SQL is needed.

**2. GitHub.** Push this folder to a new public repo.

**3. API (Render).** New → **Blueprint** → pick your repo (it reads `render.yaml`). Fill in the environment variables:

| Variable | Value |
|---|---|
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | from step 1 |
| `CORS_ORIGINS` | your site's origin, e.g. `https://<username>.github.io` (no path, no trailing slash) |
| `ADMIN_TOKEN` | optional long random string (enables moderation deletes) |

When it is live, open `https://<service>.onrender.com/api/health`.

**4. Frontend (GitHub Pages).** In the repo: **Settings → Pages → Source: GitHub Actions**. Then **Settings → Secrets and variables → Actions → Variables → New repository variable**: `VITE_API_URL` = your Render URL (no trailing slash). Run **Actions → Deploy frontend to GitHub Pages → Run workflow**. Your public URL is `https://<username>.github.io/<repo>/`.

**5. Test.** Open the site in two different browsers. Pin a memory in one and it should appear in the other within about 30 seconds.

## Free-tier behaviour you should know
- Render's free web service **sleeps after 15 minutes idle** and takes about a minute to wake. The page shows "Waking up the shared wall…" and works normally once it is awake. Visit your link before sharing it, or use a free uptime pinger on `/api/health`.
- Render's free Postgres expires after 30 days, which is why the database is on Neon. Neon's free compute also pauses when idle and wakes automatically.
- Free-tier terms change. Check render.com/docs/free and neon.com/docs/introduction/plans.

## API
| Method | Path | Notes |
|---|---|---|
| GET | `/api/health` | liveness check |
| GET | `/api/memories` | latest 40 |
| POST | `/api/memories` | `{name?, body}` (body 1–160 chars), 5 per minute per IP |
| DELETE | `/api/memories/{id}` | needs `X-Admin-Token` header equal to `ADMIN_TOKEN` |
| GET | `/api/reactions` | `[{moment, emoji, n}]` |
| POST | `/api/reactions` | `{moment, emoji, delta}` with delta of 1 or -1, 60 per minute per IP |

## Moderation
Anyone can post, so check the wall now and then. Delete from the Neon SQL Editor (see `database/queries.sql`) or with the API:
```bash
curl -X DELETE -H "X-Admin-Token: <your token>" https://<service>.onrender.com/api/memories/123
```

## Security notes
- No emails or phone numbers are collected. Visitor text is rendered as plain text by React (no raw HTML).
- Rate limiting is in memory per instance, which is fine for a free single instance. It slows casual abuse but won't stop a determined one.
- Reaction toggles are remembered per browser, so a determined person could still inflate a count.
- Never commit real passwords. Put them in Render's environment settings.

## Talking points for interviews
Full-stack ownership (React, REST API, SQL schema), atomic upsert for concurrent counters, validation and rate limiting, CORS, graceful degradation when the backend sleeps, CI/CD with GitHub Actions, Docker multi-stage build, and honest handling of free-tier trade-offs.
