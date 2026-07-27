# Gryph Gardens (Backend) — Dev Setup

> **Architecture note:** Gryph Gardens is now a two-part project:
> - **This `web/` folder** — Next.js app used as an **API-only backend** (auth, users, tasks, points, garden state). No user-facing pages here anymore.
> - **`mobile/`** — the actual Expo (React Native) app users install on their phone. This is where the pixel garden UI lives. See `mobile/README.md` for its setup.
>
> Run both at once during development: this backend on `localhost:3000`, and the Expo app pointed at it.

Local development setup for the Gryph Gardens backend.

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

> **Note on shadow database permissions:** `docker-compose.yml` mounts `db-init/init.sql`,
> which grants the `app` MySQL user global privileges so Prisma Migrate can create/drop
> its temporary shadow database. This only runs automatically on a **fresh** database
> volume (first-ever `docker compose up`). If you already have an existing `gryph_gardens_mysql`
> volume from before this change and hit `Error: P3014` / `P1010` on `prisma migrate dev`,
> either:
> - Wipe and reinit: `docker compose down -v && docker compose up -d` (destroys local dev data), or
> - Apply the grant manually once:
>   ```bash
>   docker exec -it gryph_gardens_mysql mysql -uroot -proot -e "GRANT ALL PRIVILEGES ON *.* TO 'app'@'%'; FLUSH PRIVILEGES;"
>   ```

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

