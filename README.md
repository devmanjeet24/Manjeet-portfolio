# Portfolio

Monorepo: `web/` (Next.js) and `api/` (FastAPI). See `CLAUDE.md`.

Pending content and deferred env (Resend, LLM keys, Neon) live in `CONTENT-TODO.md`.

## Run locally (no secrets required)

```bash
# Frontend
cd web && npm install && npm run dev
# → http://localhost:3000

# Optional: API process only (chat answers need .env later — see CONTENT-TODO.md)
cd api
source .venv/bin/activate   # or: python3.13 -m venv .venv && pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000
# → http://localhost:8000/health
```

Copy `web/.env.example` → `web/.env.local` and `api/.env.example` → `api/.env` when you are ready
to wire contact email and the assistant (not needed to browse the site).
