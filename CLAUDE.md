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
│   ├── matheus/[locale]/  # The Owner's Site (pt-BR, en), at /matheus/{locale}
│   ├── backstage/         # The Owner's analytics: own root layout, English only, noindex
│   ├── api/analytics/     # Page View and Click recording endpoints
│   ├── api/auth/          # Auth.js endpoints (Backstage sign-in)
│   └── global-not-found.tsx # 404 page for unknown routes and locales
├── components/
│   ├── backstage/         # Backstage dashboard: headline, Breakdown (chart, tables), Visits by day
│   ├── layout/            # Header, Footer, Logo, LocaleSwitcher, MobileNav, ContactDropdown, NotFound
│   ├── sections/          # Hero, About (includes Education), Experience, Projects, Skills, Volunteer
│   │   └── [section]/     # Sub-components (AboutBio, EducationItem, …)
│   └── ui/                # Card, ThemeToggle
├── data/                  # Static resume data (typed)
├── hooks/                 # useScrollReveal
├── i18n/
│   ├── en/                # English translations (JSON per section)
│   ├── pt-BR/             # Portuguese translations (JSON per section)
│   ├── config.ts          # Locale module: locales, default, resolveLocale
│   ├── canonicalLocalePath.ts # Wrong-case locale path → canonical path
│   ├── localeRedirect.ts  # Which locale redirect a path needs (/ and wrong case)
│   ├── getDictionary.ts   # Dictionary loader
│   └── LocaleProvider.tsx # Locale context
├── lib/                   # db.ts (Prisma client), site.ts + ownerSite.ts (URLs), analytics/ (recording), backstage/ (Owner rule, readers)
├── test/                  # Global test setup + accessibility tests
├── types/                 # Shared global types only
├── auth.ts                # Auth.js: GitHub only, JWT sessions, only the Owner signs in
└── proxy.ts               # Locale redirects: / → default locale, /pt-br → /pt-BR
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

- Translations live in JSON files: `src/i18n/en/*.json` and `src/i18n/pt-BR/*.json`
- One JSON file per section (common.json, hero.json, about.json, etc.)
- All user-facing text MUST use the translation system, never hardcode strings
- Type-safe: translation keys are typed
- Exception: Backstage (`app/backstage/`) is the Owner's English-only area, so its text is written in place

## Styling Rules

- Use Tailwind CSS utility classes only
- Start with CSS transitions/animations
- Add Framer Motion only when CSS is not sufficient
- Support dark mode using Tailwind `dark:` variant
- Mobile-first responsive design (default = mobile, `md:` = tablet, `lg:` = desktop)

## Security

- Locale validation: `resolveLocale` (src/i18n/config.ts) is the only way to read a locale from the URL; never cast the route param to `Locale`
- Unknown locales 404 via `dynamicParams = false` on `matheus/[locale]` + `app/global-not-found.tsx`
- `src/proxy.ts` (Next 16 request proxy) applies `localeRedirect`: `/` and `/matheus` → `/matheus/pt-BR` (307); old root URLs (`/en`, `/pt-BR/...`) and wrong case (`/pt-br`, `/Matheus/EN`) → canonical `/matheus/{locale}` in one hop (308, keep forever)
- The Owner's Site path lives only in `src/lib/ownerSite.ts` (`ownerSitePath`, `ownerLocalePath`); build links and URLs from it, never `/${locale}`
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
