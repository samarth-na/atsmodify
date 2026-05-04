# Agent Guide

## Next.js Version Warning

This repo uses **Next.js 16.2.4** and **React 19.2.4**. APIs, conventions, and file structure may differ from training data. When in doubt, consult the local docs at `node_modules/next/dist/docs/` before writing code.

## Stack & Boundaries

- **Package manager**: `bun` (lockfile is `bun.lock`), but `npm`/`pnpm`/`yarn` also work.
- **App Router**: `src/app/`. No Pages Router.
- **Auth**: Better Auth (Drizzle adapter, SQLite). API handler lives at `src/app/api/auth/[...all]/route.ts`.
- **Database**: Drizzle ORM + Turso (libsql/SQLite). Local dev uses `file:./data.db` via `.env`.
- **ORM config**: `drizzle.config.ts` points to `./src/db/schema.ts` and outputs to `./drizzle`.
- **Styling**: Tailwind CSS v4 (CSS-based config in `src/app/globals.css`; **no `tailwind.config.js`**).
- **UI components**: shadcn/ui "new-york" style, built on `@base-ui/react`. Aliases: `@/components/ui`, `@/lib/utils`, `@/hooks`.
- **Lint/Format**: Biome 2.2.0 — **not ESLint or Prettier**.
- **Compiler**: React Compiler is enabled in `next.config.ts`.

## Commands

| Task | Command |
|------|---------|
| Dev server | `bun dev` (or `npm run dev`) |
| Build | `bun run build` |
| Lint | `bun run lint` → `biome check` |
| Format | `bun run format` → `biome format --write` |
| DB generate migrations | `bunx drizzle-kit generate` |
| DB push (dev) | `bunx drizzle-kit push` |

## Auth & DB

- Auth server config: `src/lib/auth.ts`
- Auth client: `src/lib/auth-client.ts`
- DB client + schema: `src/db/index.ts`, `src/db/schema.ts`
- `.env` is committed with local dev secrets (including `BETTER_AUTH_SECRET` and `TURSO_DATABASE_URL=file:./data.db`). Do not add production credentials.

## Gotchas

- **Path alias**: `@/*` maps to `./src/*`.
- **No test runner** is currently configured.
- **Tailwind v4** uses `@import "tailwindcss"` and `@theme inline` in CSS. Avoid looking for a JS config file.
- Biome respects `.gitignore` and ignores `.next`, `dist`, `build`, and `node_modules` automatically.
- `components.json` registers a custom registry `@coss` at `https://coss.com/ui/r/{name}.json`.

## opencode.json

- Configures a remote MCP server for `better-auth` at `https://mcp.better-auth.com/mcp`.
