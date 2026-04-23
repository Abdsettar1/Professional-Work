# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/starnet run typecheck` — typecheck StarNet client

## Artifacts

- **starnet** (`artifacts/starnet`) — StarNet decentralized internet client. React 19 + Vite + Tailwind v4 + Radix + Framer Motion + sonner. Arabic RTL UI. Modules: Liquid Identity, Flow Economy, SGN Protocol, Smart Search, Value Engine, Cyber Police, App Engine, Web2 Bridge, FlowVPN onion circuit, Distributed DAG storage. Mounted at `/`. Routing: `Home.tsx` owns a single `currentUrl` string; `BrowserChrome` is controlled via the `currentUrl` prop and reports navigation via `onNavigate`; `BrowserContent` resolves the URL to one of `home`/`search`/`messages`/`creator`/`vpn`/`browser`/`web` and renders the matching screen. `sgn://apps` opens the AppStore modal. **FlowVPN** (`lib/starnet/vpn/flow-vpn.ts`) builds a real 3-hop onion circuit using WebCrypto: each request is wrapped in 3 layers of AES-256-GCM, each layer's key sealed by the corresponding hop's RSA-OAEP-2048 public key. `Web2Bridge.visit()` automatically routes through the circuit when active; the kill switch blocks all Web2 traffic when the circuit is down.

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
