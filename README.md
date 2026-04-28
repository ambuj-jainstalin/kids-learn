# Kidz Learn Production App

Production-ready, offline-first rewrite of the Kidz Learn prototype.

## Apps

- `apps/web`: kid-facing Vite React app
- `apps/admin`: dashboard for configuring courses
- `apps/api`: Express + Prisma API
- `packages/shared`: course schemas and starter catalog
- `packages/ui`: reusable kid-friendly UI components

## Local Setup

```bash
npm install
cp .env.example .env
npm run db:push
npm run seed
npm run dev
```

The web app reads from a bundled starter catalog first, then caches published catalog snapshots and assets locally for offline use.
