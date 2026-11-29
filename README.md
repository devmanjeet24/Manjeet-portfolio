# Portfolio

Portfolio site for Manjeet Singh (AI full-stack developer). Monorepo: `web/` (Next.js) and `api/`
(FastAPI chat assistant). Project rules are in `CLAUDE.md`. What is left to do is in `CONTENT-TODO.md`.

## What is where

| Folder | What | Docs |
|---|---|---|
| `web/` | Next.js 16 site: hero with particle portrait, About, Skills, Projects, AI Projects, Experience, Resume, Contact, chat widget | `web/README.md` |
| `api/` | FastAPI + Postgres (pgvector) RAG backend for the chat assistant | `api/README.md` |
| `docs/` | Manual QA checklists | `docs/portrait-qa.md` |

## Run locally

```bash
# 1. Frontend  -> http://localhost:3000
cd web && npm install && npm run dev

# 2. Chat API  -> http://localhost:8000/health/ready
cd api
python -m venv .venv && .venv\Scripts\activate     # macOS/Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000
```

The site runs without any secrets. To switch on the two features that need them:

- **Contact form:** copy `web/.env.example` to `web/.env.local` and set `RESEND_API_KEY`,
  `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` (needs a domain verified in Resend).
- **Chat assistant:** copy `api/.env.example` to `api/.env` and set the database URL (Neon) and the
  LLM / embedding keys. Then run `python -m scripts.ingest` once and after every edit to `api/knowledge/*.md`.

Keys go in those git-ignored files only, never in the repo or in chat.

## Status (2026-11-29)

- Real content is in for profile, skills, experience, education, resume and portrait.
- Chat assistant works end to end locally (OpenAI + Neon). Contact form works (Resend, domain `devmanjeet.in` verified).
- Not done yet: real Projects and AI Projects content, resume rewrite, deploy (Render + Vercel).
  See `CONTENT-TODO.md`.

## Branches

Work happens on `dev`; `main` gets the merge when the site goes live.
