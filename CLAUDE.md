## Project

Personal portfolio/resume website with bilingual support (en, pt-BR), dark mode, analytics, and a PostgreSQL backend.

## Stack

- Framework: Next.js 16 (App Router)
- Language: TypeScript (strict mode, no `any`)
- Styling: Tailwind CSS 4 (no CSS modules, no styled-components)
- Auth: NextAuth.js (GitHub OAuth only, for the Owner's Backstage)
- Database: PostgreSQL + Prisma ORM
- Testing: Vitest + Testing Library (co-located)
- Package manager: pnpm

## Commands

- Dev server: `pnpm dev`
- Build: `pnpm build`
- Lint: `pnpm lint`
- Test: `pnpm test`
- Test watch: `pnpm test:watch`
- Test coverage: `pnpm test:coverage`
- Integration tests: `pnpm test:integration` (`*.integration.test.ts`, against the docker Postgres on port 5433; needs `docker compose up -d`)
- Prisma generate: `pnpm prisma generate`
- Prisma migrate: `pnpm prisma migrate dev`

## Project Structure

```
src/
├── app/
│   ├── (matheus)/matheus/[locale]/ # The Owner's Site (en, pt-BR): own root layout
│   ├── (melissa)/melissa/[locale]/ # Melissa's Site (pt-BR, en, es): own root layout, fonts, 404 stub; noindex placeholder for now
│   ├── backstage/         # The Owner's analytics: own root layout, English only, noindex
│   ├── api/analytics/     # Page View and Click recording endpoints
│   ├── api/auth/          # Auth.js endpoints (Backstage sign-in)
│   ├── melissa.css        # Melissa's Site tokens: --mel-* (light/dark) → bg-mel-*, text-mel-*, font-mel-*
│   └── global-not-found.tsx # Neutral 404 for unknown routes and locales, links to both Sites
├── components/
│   ├── backstage/         # Backstage dashboard: Site switch, headline, Breakdown (chart, tables), Visits by day
│   ├── layout/            # Header, Footer, Logo, LocaleSwitcher, MobileNav, ContactDropdown, NotFound
│   ├── melissa/           # Melissa's Site (Card Catalog): SectionBand, SectionHeader, ButtonLink, …
│   ├── sections/          # Hero, About (includes Education), Experience, Projects, Skills, Volunteer
│   │   └── [section]/     # Sub-components (AboutBio, EducationItem, …)
│   └── ui/                # Card, Section, ThemeToggle, ThemeScript (pre-paint theme)
├── data/                  # Static resume data (typed)
├── hooks/                 # useScrollReveal
├── i18n/
│   ├── matheus/<locale>/  # The Owner's Site translations (JSON per section)
│   ├── melissa/<locale>/  # Melissa's Site translations (JSON per section)
│   ├── sites.ts           # Site module: base path, name, locales, default locale per Site; sitePath
│   ├── config.ts          # resolveLocale(site, segment), the Owner's language switch facts
│   ├── canonicalLocalePath.ts # Old, alias or wrong-case path → canonical path
│   ├── localeRedirect.ts  # Which redirect a path needs (Site roots, old paths, /mel, wrong case)
│   ├── getDictionary.ts   # getDictionary(site, locale), typed per Site
│   └── LocaleProvider.tsx # Locale context
├── lib/                   # db.ts (Prisma client), site.ts (URLs, JSON-LD), theme.ts (saved theme), analytics/ (recording), backstage/ (Owner rule, readers)
├── test/                  # Global test setup + accessibility tests
├── types/                 # Shared global types only
├── auth.ts                # Auth.js: GitHub only, JWT sessions, only the Owner signs in
└── proxy.ts               # Locale redirects (see Security)
prisma/
└── schema.prisma          # Database schema
```

## Code Rules

- Functional components only, no class components
- Use `import type` for type-only imports
- Imports use alias `@/` pointing to `src/`
- Component names in PascalCase, utilities in camelCase
- Files in PascalCase for components (Hero.tsx), camelCase for utilities (formatDate.ts)

## Component Pattern

Each component follows this pattern:

- `Hero.tsx` — Component file (`"use client"` if it needs state/effects/hooks, server component otherwise)
- `Hero.types.ts` — Props and component-specific types (only if needed)
- `Hero.test.tsx` — Tests (co-located, always test behavior not implementation)

Only use `"use client"` when the component actually needs interactivity (state, effects, browser APIs).
If a component is purely presentational with no state/effects, keep it as a server component.

## TDD Rules

- ALWAYS write the test BEFORE the implementation
- Every component MUST have a co-located .test.tsx file
- If suggesting a function without a test, STOP and write the test first
- Run `pnpm test` after every implementation to verify
- Test user-visible behavior, not implementation details
- Never import real data (e.g. `projects` from `resume.ts`) as test oracles — use `vi.hoisted` + `vi.mock` to define controlled mock data that covers all edge cases explicitly

## i18n Rules

- Translations live in JSON files per Site: `src/i18n/<site>/<locale>/*.json` (the Owner's: en, pt-BR; Melissa's: pt-BR, en, es)
- Per Site, one JSON file per section (common.json, hero.json, about.json, etc.); each Site has its own key shape
- All user-facing text MUST use the translation system, never hardcode strings
- Type-safe: translation keys are typed
- Exception: Backstage (`app/backstage/`) is the Owner's English-only area, so its text is written in place

## Styling Rules

- Use Tailwind CSS utility classes only
- Start with CSS transitions/animations
- Add Framer Motion only when CSS is not sufficient
- Support dark mode using Tailwind `dark:` variant
- Melissa's Site uses only her `mel-` tokens (src/app/melissa.css), never raw hex or the Owner's palette; `melissa.test.ts` checks every text/background pair is at least 4.5:1 in both themes
- Mobile-first responsive design (default = mobile, `md:` = tablet, `lg:` = desktop)

## Security

- Locale validation: `resolveLocale` (src/i18n/config.ts) is the only way to read a locale from the URL; takes the Site, so a locale another Site has (`/matheus/es`) is not found; never cast the route param to a locale type
- Unknown locales 404 via `dynamicParams = false` on each Site's `[locale]` + `app/global-not-found.tsx`
- `src/proxy.ts` (Next 16 request proxy) applies `localeRedirect`: `/` and `/matheus` → `/matheus/pt-BR`, `/melissa` and `/mel` → `/melissa/pt-BR` (307); old root URLs (`/en`, `/pt-BR/...`), the `/mel/...` alias and wrong case (`/pt-br`, `/Melissa/EN`) → the canonical path in one hop (308, keep forever)
- Site paths live only in `src/i18n/sites.ts` (`getSite(site).basePath`, `sitePath(site, locale)`); build links and URLs from it, never `/${locale}`
- Never expose API keys or secrets in client components
- Use environment variables for all sensitive config
- Backstage access: `backstageAccess` (src/lib/backstage/) is the only place the Owner rule lives; it fails closed when `OWNER_GITHUB_ID` is unset. Env vars: `AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `OWNER_GITHUB_ID` (see `.env.example`)
- Prisma client only in server-side code (lib/, api/, server components)

## Git

- Commit messages in English, semantic format: feat:, fix:, perf:, test:, docs:
- One commit per logical change, keep them small
- Always run lint and tests before committing

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues for matheeeusl/portfolio-site, using the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the five default triage labels (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
