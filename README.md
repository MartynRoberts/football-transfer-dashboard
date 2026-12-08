# Football Transfer Dashboard

A responsive football analytics web app for exploring transfers, clubs,
leagues, squads, and player values across Europe's top five leagues.

**Live app:** [football-transfer-dashboard.vercel.app](https://football-transfer-dashboard.vercel.app/)

## Features

### Transfer analysis

- Latest transfer activity across the Premier League, Bundesliga, La Liga,
  Serie A, and Ligue 1
- Current-season club spending and three-season spending efficiency
- Best-value, worst-value, and most-expensive transfer rankings
- Buyer and seller value ratings based on transfer fees and player valuations
- Responsive transfer tables that become labelled cards on small screens

### Clubs and squads

- Incoming and outgoing transfers, net spend, and squad lists
- Squad composition summaries and age and contract-expiry pyramids
- Estimated squad availability based on reported games missed
- Injury history, recurrence warnings, and league benchmarks
- Discipline totals and cards-per-match comparisons

### Player analytics

- Player profiles, positions, club details, and transfer history
- Seasonal appearances, goals, assists, and minutes played
- Injury and market-value histories
- Market-value, height, and playing-time percentile comparisons
- Search and alphabetical player browsing

## Architecture

This project uses a lightweight [Bulletproof React](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md)
layout adapted to the Next.js App Router.

```text
src/
├── app/           Routes, layouts, metadata, route handlers, and navigation shell
├── components/    Shared navigation controls and UI primitives
├── config/        Season rules and supported competitions
├── features/
│   ├── clubs/      Club profiles, transfers, squads, and availability
│   ├── dashboard/  Homepage composition and dashboard queries
│   ├── leagues/    League profiles, rankings, and benchmarks
│   ├── players/    Player browsing, profiles, statistics, injuries, and values
│   ├── search/     Result cards, suggestions, and search queries
│   └── transfers/  Spending, rankings, and transfer value ratings
├── lib/           Prisma, sync, images, SEO, theme, and styling integrations
├── testing/       Shared test setup, fixtures, and cross-feature tests
└── utils/         Shared formatting and small utilities
```

Keep route parameters, metadata, caching, and Suspense in `src/app/`. A feature
owns its components and data queries in `components/` and `api/`. Use `lib/` for
business calculations, `types/` for contracts, and `utils/` for small helpers
when the feature needs them. Feature queries use the Prisma singleton in
`src/lib/prisma.ts` and declare `server-only` so Next.js can enforce their
boundary. The schema, migrations, seed, public assets, Storybook configuration,
and operational scripts live at the repository root.

Dependencies flow from routes to features to shared code. Shared UI primitives
live in `src/components/ui/`, and the application navigation shell composes the
search feature from `src/app/_components/`. Features import each other directly
to reuse football-specific components or calculations. The dashboard uses
transfer analytics and player transfer history. Leagues use club identity and
transfer views. Clubs display league identities and player images, and player
profiles display club identities. Search uses the club logo component and shared
league metadata. ESLint enforces the main layer boundaries and keeps ingestion
dependencies out of feature presentation.

For a new feature, start with the files the feature needs under
`src/features/<name>/` and compose its route from `src/app/`. Use relative
imports for nearby files and `@/` for imports across features or layers.
Colocate tests and stories with the files they cover. Put route tests next to
their routes and reusable test setup in `src/testing/`.

The Transfermarkt clients and ingestion pipeline live in `src/lib/transfermarkt.ts`
and `src/lib/sync/`. Operational entry points live in `scripts/sync/`. They
resolve the same `@/` alias under `tsx` and use the Prisma singleton directly.
The two Transfermarkt clients retain their endpoint and error-handling
conventions.

## Season handling

Playing statistics and transfer activity use separate season values in
`src/config/seasons.ts`:

- `CURRENT_SEASON` controls squads, player statistics, metrics, injuries, and
  availability/discipline analysis. It switches from `25/26` to `26/27`
  at midnight UK time on 21 August 2026.
- `TRANSFER_SEASON` is `26/27`, allowing new-season transfers to appear while
  the summer transfer window is open.

## Tech stack

- Next.js 16 with the App Router and React 19
- TypeScript
- PostgreSQL and Prisma ORM
- Tailwind CSS 4 and shadcn/ui
- Recharts
- Jest, React Testing Library, and jest-axe
- Vercel

## Local development

### Prerequisites

- Node.js 20.19+ or 22.12+
- A PostgreSQL database
- Access to the configured Transfermarkt API

Install dependencies:

```powershell
npm ci
```

Copy `.env.example` to `.env` and configure:

```dotenv
DATABASE_URL="postgresql://..."
TRANSFERMARKT_API_URL="https://..."
```

Generate the Prisma client and start the development server:

```powershell
npx prisma generate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available commands

```powershell
npm run dev      # Start the development server
npm run build    # Generate Prisma Client and create a production build
npm run start    # Run the production server
npm run lint     # Run ESLint
npm test         # Run the Jest test suite
npm run test:watch     # Run tests interactively while developing
npm run test:coverage  # Run tests and enforce coverage thresholds
```

## Storybook

Run `npm run storybook` and open [http://localhost:6006](http://localhost:6006)
to preview dashboard components using fixture data. Storybook runs independently
of the Next.js dev server, database, and Transfermarkt API. It requires Node.js
20.19+ on Node 20, or Node.js 22.12+.

Stories live beside their components in `*.stories.tsx` files. Use the Theme
toolbar to switch between system, light, and dark settings, and the Accessibility
panel to check the current story. Run `npm run build-storybook` to generate the
static site in `storybook-static/`.

## Testing

The automated test suite covers business rules, responsive component markup,
user interactions, accessibility, page composition, and mocked Prisma queries.
It uses Jest with JSDOM, React Testing Library, `user-event`, and `jest-axe`.

Tests are colocated with the production files they cover. Shared browser and
Next.js mocks live in `src/testing/setup.tsx`, while coverage rules are configured in
`jest.config.ts`.

For the complete testing strategy, mocking conventions, coverage policy, and
instructions for adding tests, see [docs/TESTING.md](docs/TESTING.md).

## Importing data

Data is imported through the
[felipeall/transfermarkt-api](https://github.com/felipeall/transfermarkt-api).
For bulk imports, it is best to run the API in a local Docker container and
point `TRANSFERMARKT_API_URL` at that instance. This keeps requests under your
control and helps reduce the risk of being blocked by the upstream source.

Import stages depend on records created by earlier stages. For a fresh
database, run them in this order:

```powershell
npm run sync:leagues
npm run sync:clubs
npm run sync:club-profiles
npm run sync:squads
npm run sync:player-profiles
npm run sync:player-transfers
npm run sync:player-market-values
npm run sync:player-injuries
npm run sync:player-stats -- --season="25/26"
npm run sync:player-metrics
```

Replace `25/26` when importing another playing season. Player metrics must run
last because they are calculated from statistics, injuries, and market-value
history. Imports are scoped to the main squads of clubs in Europe's top five
leagues.

For stage dependencies, supported arguments, rerun guidance, and sync details,
see [scripts/sync/README.md](scripts/sync/README.md).
