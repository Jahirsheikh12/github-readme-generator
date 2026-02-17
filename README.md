# GitHub Profile README Generator (Premium)

A Next.js + Convex web app that authenticates with GitHub, extracts profile data, generates a block-based GitHub profile README, enables live editing and preview, and publishes directly to `username/username`.

## Implemented Features

- GitHub OAuth login/logout (NextAuth)
- Encrypted GitHub token storage in Convex
- Convex schema with required tables and indexes
- Rich GitHub facts extraction
  - `/user` profile metadata
  - GraphQL pinned repositories + top repositories
  - Aggregate stars/forks, contribution streaks, and recent activity
- Section-based README builder
  - Header, About, Tech Stack, Featured Projects, Stats, Links, Custom
  - Add/remove/reorder independent sections
  - Locking, regeneration, and inline edit per section
- Premium personalization
  - Persona mode (`developer` / `recruiter`)
  - Theme packs (`engineer`, `aiBuilder`, `frontend`, `devrel`, `founder`)
  - Brand kit (accent color, font family, logo URL, tagline)
- Quality system
  - Multi-dimensional README quality score
  - Readability/scannability/CTA/recruiter-fit diagnostics
  - Link verification for external markdown links
- Advanced publishing/sync
  - One-click sync to any `owner/repo` + custom path (including `.github/README.md`)
  - Direct commit mode
  - Pull-request mode (`codex/readme-sync-*` branch)
  - Sync logs with repository, mode, and commit URL
- Scheduled auto-refresh
  - Weekly/monthly schedule settings
  - Optional auto-publish on refresh
  - Authenticated cron runner endpoint
- Premium output tools
  - Project card snippet generator
  - Export pack (`README`, social bio, portfolio about, recruiter summary)
  - Live preview in GitHub-like light/dark + desktop/mobile frames
  - Onboarding wizard + template marketplace
  - Theme designer (spacing, heading, badge, divider, card styles)
  - Multi-variant management + rollback snapshots
  - Visual layout builder (`single`, `split`, `hero`)
  - Asset library for reusable markdown snippets
  - Smart recommendations feed and diff preview
  - Social sync pack generator (LinkedIn/X/portfolio copy)
  - Public share links for draft reviews
  - Power-user mode (command palette, shortcuts, JSON import/export)
- Security and reliability
  - Request rate limiting on mutation APIs
  - Same-origin checks for state-changing endpoints
  - Token encryption at rest
  - GitHub response caching in server memory
  - Loading skeletons and async status UX

## Tech Stack

- Next.js (App Router)
- Tailwind CSS
- Convex
- NextAuth (GitHub provider)
- react-markdown + remark-gfm

## Convex Data Model

Defined in `/convex/schema.ts`:

- `users`
  - Indexes: `by_githubId`, `by_username`
- `profiles`
  - Indexes: `by_userId`
- `generations`
  - Indexes: `by_userId_createdAt`
- `publishLogs`
  - Indexes: `by_userId`

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment:

```bash
cp .env.example .env.local
```

3. Configure Convex deployment:

```bash
npx convex dev
```

4. Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Important Notes

- GitHub OAuth app must include callback URL:
  - `http://localhost:3000/api/auth/callback/github`
- GitHub scope includes `repo` to support one-click publish.
- `TOKEN_ENCRYPTION_KEY` must be a 32-byte key (64-char hex supported).
- Set `NEXT_PUBLIC_APP_URL` to your production domain so generated project-card image URLs are absolute and GitHub-renderable.

## API Endpoints

- `POST /api/generate` - fetch facts and generate premium default blocks
- `PATCH /api/blocks` - save edited sections and settings
- `GET /api/history` - fetch generations and sync logs
- `POST /api/publish` - sync README (direct or PR mode)
- `GET /api/repos` - list user-owned repos for sync target selection
- `POST /api/export-pack` - generate README export pack artifacts
- `POST /api/quality/links` - validate markdown external links
- `GET /api/project-card` - generate SVG project cards
- `POST /api/refresh/run` - run scheduled refresh jobs (requires `REFRESH_CRON_SECRET`)
- `POST /api/social-sync` - generate platform-specific social/profile copy
- `POST /api/share` - create/list public share links for README drafts
- `GET /api/share/[token]` - fetch a shared README payload by token
- `GET /share/[token]` - public rendered share page

## Deployment

- Frontend: Vercel
- Backend DB/functions: Convex
- Set all environment variables in your deployment platforms.

## Scheduled Refresh Setup (Vercel)

1. Set either `CRON_SECRET` (recommended on Vercel) or `REFRESH_CRON_SECRET` in project env vars.
2. Keep `vercel.json` in repo with cron pointing to `/api/refresh/run` (hourly by default).
3. The cron route validates `Authorization: Bearer <secret>` and runs due profile refresh jobs.
