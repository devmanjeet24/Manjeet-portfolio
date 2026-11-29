# Pending work: structure, real content, launch

Last updated: 2026-11-29 (real content in; chat and contact form work locally; site audit done, see Part D; projects, resume rewrite and deploy still open).

This file is the memory for everything that is still open. Work through it top to bottom
whenever you come back. Tick a box when it is done.

**Rules for the site's copy:** neutral, plain, human tone. No "hire me" or "available for
freelance". No "building with AI" style taglines. Nothing that reads like generated marketing
copy. Any new dummy content that gets added must be logged in the register in Part B.

---

**Chat backend status (2026-11-29):** Neon project created (Singapore), migration applied (dim 1536), OpenAI keys in `api/.env`, 46 knowledge passages ingested, `RAG_MAX_DISTANCE=0.80` tuned (relevant 0.34-0.64, off-topic 0.89+), 10/10 sample questions retrieved and answered correctly. Browser end-to-end test passed (3 questions, no console errors). Still open: Gemini switch later (LLM only: change `LLM_PROVIDER`; keep embeddings on OpenAI), `requirements.txt` pins `numpy==2.5.5` (needs Python 3.12+; local venv is 3.11), production env vars, Render deploy.

## Deferred setup (do after frontend is complete)

We are finishing **frontend + backend code** first. Do **not** block on these until the UI is done.
Tracked here so nothing is forgotten.

### D1. Web env (`web/.env.local` from `web/.env.example`)
- [x] Locally done (2026-11-29): `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`; test mail received
- [ ] Add the same three on Vercel
- [ ] `NEXT_PUBLIC_API_URL` (production API URL on Vercel; local falls back to `http://localhost:8000`)
- [ ] Optional `NEXT_PUBLIC_CHAT_API_KEY` if the API sets `CHAT_API_KEY`
- [ ] `NEXT_PUBLIC_SITE_URL` (canonical / Open Graph URLs)

### D2. API env (`api/.env` from `api/.env.example`)
- [x] Locally done: Neon `DATABASE_URL`, migration, ingest, OpenAI LLM + embeddings keys
- [ ] On Render: the same variables, with `ALLOWED_ORIGINS=https://devmanjeet.in`
- [ ] Production: `APP_ENV=production`, `TRUST_PROXY_HEADERS=true`, real `IP_HASH_SALT`

### D3. After keys exist
- [x] Real contact-form message sent and received (2026-11-29)
- [x] Chat assistant asked real questions end to end (browser + API)
- [ ] Deploy web (Vercel) + API (Render) with the env vars above

**Current local status (2026-11-27):** `npm run build` succeeds. `npm run dev` works without
`.env.local`. API starts without `.env` (`/health` OK); chat returns unavailable until DB + keys.
Contact form shows “not switched on yet” without Resend — expected.

---

## Part A: Structure that is still to be built

### A1. Floating AI chatbot widget (`web/src/components/chat/`)
**Built** (2026-11-27): floating button + panel, SSE streaming, waking notice, storage, a11y,
`openChat()` wired, mounted in `layout.tsx`. Real answers still need API env (Deferred setup D2).
- [x] Floating button (pulse ring, tooltip, custom chat-orb icon), desktop 400×600 panel, mobile sheet
- [x] Header / welcome chips / bubbles / markdown / typing / copy / sources / follow-ups
- [x] SSE stream, stop, waking notice, silent `/health` ping, session + history persistence
- [x] Theme-aware, Esc + focus trap + aria, no page scroll lock, mobile keyboard via visualViewport
- [x] `openChat()` for AI Projects; `NEXT_PUBLIC_API_URL` in `.env.example`
- [x] A short "messages are stored" line is shown inside the chat panel (2026-11-29)
- [ ] Optional: a fuller privacy note on the site (the API logs question + answer)
- [x] End-to-end test with real keys (2026-11-29)
- [x] Fixed 2026-11-29: scrolling inside a long chat moved the page instead (Lenis captures the wheel);
      the message list now has `data-lenis-prevent`. Any new self-scrolling panel needs it too

### A2. `api/` backend (FastAPI): built, needs real keys and a deploy
Built and tested (see `api/README.md`): FastAPI + pgvector RAG, Alembic migration, provider-agnostic
LLM layer (Anthropic / OpenAI / Groq / Gemini via `.env`), ingestion script, health checks, CORS,
rate limit, structured logging, Dockerfile, 31 tests.
- [ ] Create a Neon database and put its connection string in `api/.env` (`DATABASE_URL`)
- [ ] Choose the chat model and embedding provider and add the keys (`LLM_PROVIDER`, `LLM_API_KEY`,
      `EMBEDDING_PROVIDER`, `EMBEDDING_API_KEY`). Anthropic has no embeddings, so pair it with openai
      or gemini for embeddings. Decide the embedding size before the first migration (`EMBEDDING_DIM`)
- [ ] Run `alembic upgrade head`, then `python -m scripts.ingest`, then try a few real questions.
      **No real provider call has been tried yet** (no keys were available): test each one you plan to use
- [ ] Write the real knowledge base in `api/knowledge/` (all 7 files are placeholders; see Part B)
- [ ] **Tune `RAG_MAX_DISTANCE` with your real embedding provider.** The right cut-off depends on the model.
      Run `python -m scripts.ask --samples --retrieval-only --max-distance 2`, look at the `d=` numbers, and
      set a value above your relevant questions and below the off-topic one. Measured with the local
      model `bge-small` it was about 0.55; OpenAI / Gemini were not measured (default 0.75 is a guess)
- [ ] **Read real answers once.** Add a real LLM key and run `python -m scripts.ask --samples` (and
      `--chat` for follow-ups). Check: no invented salary/dates/clients, off-topic questions are steered back,
      the tone is friendly and short. No real model has answered yet, only the retrieval was verified
- [ ] Optional: set `LLM_CONDENSE_MODEL` to a cheaper model of the same provider for the follow-up rewrite step
- [ ] Optional: `EMBEDDING_PROVIDER=local` runs a real embedding model with no API key (see `api/README.md`);
      too heavy for a small free server, fine for development
- [ ] Deploy on Render: steps are in `api/README.md`. Set `APP_ENV=production`,
      `TRUST_PROXY_HEADERS=true`, a real `IP_HASH_SALT` and `ALLOWED_ORIGINS`
- [ ] The Docker image has not been built (Docker was not installed here). Build it once to be sure
- [ ] Optional: set `CHAT_API_KEY` on Render and the same value as `NEXT_PUBLIC_CHAT_API_KEY` on Vercel (the chat widget must then send `X-API-Key`). Not a secret (it is in the web bundle).
- [ ] The rate limit is in memory per process: fine for one small instance, not a hard cap
- [ ] `langchain-community` was left out on purpose: LangChain has announced it is being sunset.
      File loading uses `pypdf` and plain Python instead. Add it back only if you need its other loaders
- [ ] Decide the model for production. `claude-opus-5-5` is the default but a smaller model is cheaper and
      plenty for short answers (`LLM_MODEL`)

### A3. Site-wide SEO and polish files (done 2026-11-29, one item left)
- [x] Favicon: generated `src/app/icon.tsx` (an "M" on dark); the default `favicon.ico` was removed.
      Swap it for a designed icon later if you want one
- [x] Social share image: `src/app/opengraph-image.tsx` (name, role, location), plus Open Graph and
      Twitter card metadata in `layout.tsx`
- [x] `src/app/robots.ts` and `src/app/sitemap.ts` (sitemap lists `/`, `/projects` and every project slug)
- [x] Site title and description set
- [ ] Set `NEXT_PUBLIC_SITE_URL=https://devmanjeet.in` on Vercel. Without it canonical, sitemap and share
      URLs point to `http://localhost:3000`

### A4. Analytics (optional)
- [ ] `trackEvent("resume_download" | "resume_view")` in `src/lib/analytics.ts` does nothing yet.
      When you pick a tool (Plausible, GA4, PostHog...), connect it there, or call
      `setAnalyticsHandler(...)` once at startup

### A5. Small things that exist in code but are unused
- [ ] `level` (1 to 5) on each skill is not shown anywhere. Show it or delete it
- [ ] `featured` on each project is not used (all projects are shown)
- [ ] The Twitter link shows in the footer. Remove it from `socials` if you do not use it

---

## Part B: Real content (Step 1 done on 2026-11-28; what is left)

Everything lives in `web/src/data/`. Real data came from the resume (`ManjeetUpwork.pdf`) and the
details the owner gave in chat.

### Done
- [x] `profile.ts`: name, role, location (Dwarka, Delhi), email, GitHub / LinkedIn / X links, tagline,
      short and long bio, hero texts, marquee, `currently`, `resumeHighlights`
- [x] `skills.ts` (+ brand icons in `skill-icons.ts`, concept icons in `skill-icon.tsx`): from the resume
- [x] `experience.ts` (Excellence Technosoft, Mar 2026 - present) and `education.ts` (2 BCA entries)
- [x] `public/resume.pdf` = the real resume (`ManjeetUpwork.pdf`)
- [x] Site `title` and `description` in `app/layout.tsx`
- [x] Chat knowledge `api/knowledge/*.md` (7 files) rewritten from the resume; sample questions updated.
      **Run `python -m scripts.ingest` once the API env is set** (nothing is ingested yet)

### Still to do (needs the owner)
- [ ] **Resume rewrite (owner, deferred).** Show at most 3 projects on the resume (the owner has 5 to 6 in
      total). Also edit the "Available for freelance projects" line and the "Univrsity"/"Shubharti" typos.
      Then replace `web/public/resume.pdf` and re-run `web/scripts/prepare-resume-preview.py`; the preview
      image needs a new file name (Next caches images by URL)
- [ ] **Projects: the owner has 5 to 6 real projects**, not 2. The site should show all of them. Needs per
      project the details listed below; then set `stats.projectsShipped` in `profile.ts` to the real count
- [ ] **Projects** (`projects.ts`, 5 entries) are still placeholders (fake titles, `your-username` links,
      "Docs Search"). Owner is still building them. Two real ones exist on the resume:
      *AI Meet-Tracker* and *Travel Agent Platform* (both have source-code links on the resume; ask for them).
      For each: title, `slug`, descriptions, year, `githubUrl`, `liveUrl`, screenshot in
      `public/images/projects/`, `kinds`, `mern` (false for these two), and the detail-page fields
      (`role`, `problem`, `approach`, `features`, `challenges`). Fewer than 5 is fine
- [ ] **AI projects** (`aiProjects.ts`, 3 entries) are placeholders: pipeline `steps`, tech, links and the
      FastAPI code snippet must match the real projects
- [ ] After projects are real, update `api/knowledge/projects.md` and `ai-projects.md` to match
- [ ] **Portrait**: see "Portrait photo" below (status noted there)
- [ ] `stats` in `profile.ts`: `monthsOfExperience` (8 as of Nov 2026) and `projectsShipped` (2) are static
      numbers. Bump them by hand as time passes / projects ship
- [ ] `currently.building` / `learning` in `profile.ts` are best guesses from the resume. Correct them
- [ ] The resume PDF says "Available for freelance projects". The site avoids that wording, so consider
      editing the PDF summary line to a neutral one
- [ ] Resume spells the first university "Shubharti"; the data uses the official "Subharti". Confirm
- [x] FAQ answered (2026-11-29): remote work in IST hours, Hindi + English, immediate joiner. Certifications: none listed
- [ ] Twitter/X link is set. Remove it from `socials` in `profile.ts` if you do not use that account
- [ ] `level` on skills was dropped (unused). `featured` on projects is still unused

### Portrait photo
Photo received: `web/scripts/source/manjeet-original.jpeg` (seated, full body, 1080x1344). The hero needs a
head-and-shoulders crop with the background removed (`web/scripts/prepare-portrait.py`). A closer,
well-lit, face-forward photo (1500px+) would still look sharper.
- [x] Processed with prepare-portrait.py (crop 150,120,830,720; scale 2); aspect 1360/1200, faceX 0.51 set. Hero checked on desktop and phone
      `PORTRAIT_FADE_BOTTOM` in `web/src/lib/portrait-config.ts` if needed

### Contact (`components/sections/contact.tsx`, `app/api/contact/route.ts`)
- [x] Works locally (2026-11-29): Resend key in `web/.env.local`, domain `devmanjeet.in` verified in Resend
      (DKIM, SPF as 2 CNAMEs, DMARC in Namecheap BasicDNS), `CONTACT_FROM_EMAIL` set, test mail received
- [ ] Put `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` on Vercel too
- [ ] Rate limit is in memory per instance (speed bump, not a hard cap)

### Chat assistant knowledge base
- [ ] After every edit to `api/knowledge/*.md` run `python -m scripts.ingest`, then
      `python -m scripts.ask --samples --retrieval-only`
- [ ] Do not put anything private in these files: the assistant can repeat it to visitors

---

## Part C: Before launch

### Remove temporary things
- [x] `/design-test` and `/portrait-test` (and `portrait-test-view.tsx`) deleted on 2026-11-29
- [ ] The dev-only switches `/?debug=1`, `&minfps=500` and `?webgl=off` are already ignored in
      production builds (checked). Remove the code only if you want it gone
- [ ] Remove the original photo in `web/scripts/source/portrait-original.png` if you do not want
      it in a public repo (it is committed)

### Deploy
- [ ] Web on Vercel, API on Render. Set the env vars from `web/.env.example`
      on Vercel, plus `NEXT_PUBLIC_SITE_URL`
- [ ] Connect `devmanjeet.in` to the new Vercel project. First remove the domain from the OLD portfolio
      (Netlify and/or Vercel; the Namecheap `@` and `www` records already point to Vercel). Keep the Namecheap
      `send`, `rsend`, `resend._domainkey` and `_dmarc` records: they are for Resend
- [ ] On Render set `APP_ENV=production`, `TRUST_PROXY_HEADERS=true`, a real `IP_HASH_SALT`,
      `ALLOWED_ORIGINS=https://devmanjeet.in`; fix the `numpy==2.5.5` pin (needs Python 3.12+) or use Python 3.13
- [ ] Chat privacy line added to the chat panel (messages are stored); add a short privacy note on the site if wanted

### Git
- [ ] All work so far is committed on the local `dev` branch. Check what is not on GitHub yet
      (`git status`, `git log origin/dev..dev`) and push when you are ready
- [ ] An early commit was amended to remove a Claude co-author line, so `origin/dev` may hold an
      older version of that first commit. If a plain `git push` is rejected, use
      `git push --force-with-lease` (only on your own branch, working alone)
- [ ] No commit should carry a Claude signature (the commits so far do not)
- [ ] Merge `dev` into `main` when the site is ready to go live

### Checks that were not done (be honest about these)
All testing so far was done in headless Chromium on one Mac, with software rendering.
- [ ] The chat API end to end with a real provider key, a real Neon database and a real browser
      (widget scaffold exists; blocked on Deferred setup D2 keys)
- [ ] Real GPU performance of the particle portrait (target 60 fps). Open `/?debug=1` and
      watch "frame ms" on a real machine, a laptop on battery and a mid-range phone
- [ ] Real phones and tablets (touch, Safari on iPhone, Chrome on Android), not just a narrow window
- [ ] Safari and Firefox (WebGL, `backdrop-filter`, `mask-image`, the PDF viewer modal)
- [ ] A Lighthouse run (performance, accessibility, SEO) on the production build
- [ ] A screen-reader pass (VoiceOver) over the navbar, forms, the project lightbox and the resume modal
- [ ] Manual checklist for the portrait is in `docs/portrait-qa.md`

---

## Notes and known quirks
- If `npx tsc` suddenly fails with "Duplicate identifier" inside `.next/types`, there are stray
  copies named like `routes.d 2.ts`. They are build output: delete the files with " 2" in the
  name, then run `npx next typegen`
- `npm run dev` rewrites `web/AGENTS.md` by itself (a Next.js feature). It is committed; ignore it
- Dummy placeholder values live only in `web/src/data/` and `web/public/`, so replacing content
  never needs a code change, except the few fixed headings and intro lines noted per section
- The site uses Next.js 16 with Cache Components. Dynamic routes need `generateStaticParams`
  (already there for projects), and unknown project URLs get a real 404 from `src/proxy.ts`

---

## Part D: Site review, 2026-11-29 (desktop 1440 and phone 390, dark and light)

Method: headless Chrome, every section screenshotted, console and horizontal-overflow checks.
Result: no console errors, no horizontal overflow, light theme and mobile chat look fine.

### Fixed in this review
- [x] Long chat scrolled the page instead of the chat (see A1)
- [x] About photo caption "Fig. 01 / hover for colour" was unreadable on the photo: now a dark pill

### Content that is still fake or wrong (visible to visitors)
- [ ] Projects section: 5 placeholder projects (fake names, no real links, "Live demo" buttons)
- [ ] AI Projects section: 3 placeholders, a "Live" badge, a code snippet and links that are not real
- [ ] About shows "2+ Projects built": the owner has 5 to 6, set the real number
- [ ] Resume preview shows typos ("Univrsity") and "Available for freelance projects" (see Part B)
- [ ] Experience intro says "Jobs, internships, client work and projects I took on myself": rewrite once
      there is more than one entry

### Design: done 2026-11-29 (points 1 to 5)
- [x] Experience with one entry now uses the one-column layout (line on the left, card capped at 3xl)
- [x] Hero: `photoTint` raised 0.12 to 0.3 (a little more life in the portrait); caption brighter.
      Still open: a bigger, brighter, face-forward photo (1500px+) would help most
- [x] Tap targets: invisible 40px+ hit areas on "learn more", "Start a conversation", mail link, footer links;
      Copy button and mobile Home enlarged. (A size checker still lists these links: it measures the visible text)
- [x] Tiny text: every `text-[10px]` and `text-[11px]` is now `text-xs` (12px). Contrast of the muted grey checked: fine
- [x] Resume added to the navbar and highlights on its own

### Second pass (2026-11-29)
- [x] Navbar overflowed at 768px after Resume was added: hamburger menu now shows up to 1024px
- [x] Mobile menu label no longer hides under the header pill; the menu scrolls on short screens
- [x] Preloader capped at 2.5s (was 4.5s; the portrait waits for WebGL, slow on software rendering). Repeat visits skip it
- [x] Mono labels raised from 12px to 13px (chat, code blocks, badges and the About caption stay at 12px)
- [x] Experience intro reworded: "Where I have worked and studied so far, newest first."
- [ ] Preloader length on a real GPU / phone is unverified: check it on your own devices

### Design: still open
- [ ] Projects cards use gradient mock screenshots: replace with real screenshots when projects are real
- [ ] All sections share one layout; one section with a different rhythm (numbers strip or quote) would add pace
- [ ] Optional: designed favicon instead of the generated "M"
- [ ] Experience intro line ("Jobs, internships, client work...") reads generic: rewrite when more entries exist

### Still not verified
Real phones, Safari and Firefox, Lighthouse, screen reader, real GPU frame rate of the particle portrait.

