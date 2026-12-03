# web

Next.js 16 (App Router, React 19, TypeScript strict, Tailwind 4) front end of the portfolio. Motion uses
framer-motion, GSAP + ScrollTrigger and Lenis; the hero portrait is a three.js particle effect.

## Commands

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npx tsc --noEmit   # types
npx eslint src     # lint
npx prettier --end-of-line auto --check src
```

## Layout (`src/`)

| Folder                                      | What                                                                                                                              |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `app/`                                      | routes: `/`, `/projects`, `/projects/[slug]`, `api/contact`, plus `robots.ts`, `sitemap.ts`, `icon.tsx`, `opengraph-image.tsx`    |
| `components/{ui,layout,sections,hero,chat}` | UI pieces; the chat widget is in `chat/`                                                                                          |
| `data/`                                     | all editable content: `profile.ts`, `skills.ts`, `experience.ts`, `education.ts`, `projects.ts`, `aiProjects.ts`, `navigation.ts` |
| `lib/`                                      | helpers (`site.ts` for the site URL, `portrait-config.ts`, chat helpers)                                                          |
| `hooks/`, `styles/`                         | hooks and global styles                                                                                                           |

Static files: `public/` (`resume.pdf`, `images/`). Image prep scripts: `scripts/` (`prepare-portrait.py`,
`prepare-resume-preview.py`; originals in `scripts/source/`).

## Environment (`.env.local`, git-ignored; template in `.env.example`)

| Name                                                       | Used for                                                                    |
| ---------------------------------------------------------- | --------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`                                      | base URL of the chat API (falls back to `http://localhost:8000` in dev)     |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | contact form (`app/api/contact/route.ts`)                                   |
| `NEXT_PUBLIC_SITE_URL`                                     | canonical, sitemap and share URLs; set to `https://devmanjeet.in` on Vercel |

## Things to know

- **Lenis smooth scroll** captures the mouse wheel on the whole page. Any new element that scrolls on its
  own (a modal, a panel) needs the attribute `data-lenis-prevent`, like the chat message list has.
- **Process section** (`components/sections/process/`): on screens 1024px and wider, with motion allowed, the section pins and one GSAP timeline scrubs four chapters (content in `src/data/process.ts`). Below 1024px, or with reduced motion, the chapters are stacked and the pin is off. Add `?debug=1` to the URL to show ScrollTrigger markers.
- Next's image optimizer caches by URL: when you replace an image, give the new file a new name.
- Dev-only switches for the portrait (`/?debug=1`, `?webgl=off`) are described in `../docs/portrait-qa.md`.
- Repo files use CRLF; run Prettier with `--end-of-line auto`.
- Deploy target is Vercel; set the env vars above there.
