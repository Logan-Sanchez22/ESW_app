# Gryph Gardens (Web) — Dev Setup

Local development setup for the Gryph Gardens web app.

## Tech Stack

- Next.js (App Router) + TypeScript
- TailwindCSS
- MySQL 8 (Docker)
- Prisma ORM v7 (with `prisma.config.ts`)
- Prisma Studio (DB visualizer)

---

## Prerequisites

Install:

- Node.js (18+ recommended, 20+ OK)
- Docker Desktop

Verify:

```bash
node -v
docker --version
docker compose version
```

## Project Structure (important)

This repo contains the Next.js app inside web/.

Key paths:

- `src/app` — pages + API routes

- `src/lib/prisma.ts` — Prisma client singleton (adapter config)

- `prisma/schema.prisma` — schema (no url in Prisma v7)

- `prisma.config.ts` — Prisma v7 config (datasource URL lives here)

- `docker-compose.yml` — MySQL service

## 1) Install dependencies

From the `web/` directory:

```bash
npm install
```

## 2) Start the database (MySQL via Docker)

From the `web/` directory:

```bash
docker compose up -d
```

Check it’s running:

```bash
docker ps
```

## 3) Configure environment variables

Create or update `web/.env`:


```bash
DATABASE_URL="mysql://app:app@localhost:3306/gryph_gardens"
```

## 4) Prisma setup (Migrate + Generate)
### Run migrations
```bash
npx prisma migrate dev
```

### Generate Prisma Client

Usually migrate dev generates automatically, but you can run:
```bash
npx prisma generate
```

## 5) Seed default roles (Admin + Player)

If you have a seed file (recommended: `prisma/seed.ts`), run:
```bash
npx prisma db seed
```

Expected seeded Role rows:
- Admin
- Player

## 6) Run the dev server

```bash
npm run dev
```

Open:
- http://localhost:3000

## Prisma Studio (DB visualizer)
```bash
npx prisma studio
```

