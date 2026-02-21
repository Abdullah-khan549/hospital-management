# PharmaChain - Pharmaceutical Supply Chain Management

## Overview

PharmaChain is a full-stack pharmaceutical supply chain management platform. It tracks medicines, raw materials, orders, and supply chain events across multiple stakeholder roles (admin, manufacturer, distributor, supplier, wholesaler, customer). The application features a public landing page for unauthenticated users and a role-based dashboard for authenticated users, with capabilities for inventory management, order processing, and supply chain event tracking.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State/Data Fetching**: TanStack React Query for server state management
- **UI Components**: Shadcn/ui (new-york style) built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming (medical blue/teal palette)
- **Forms**: React Hook Form with Zod resolvers for validation
- **Animations**: Framer Motion for page transitions
- **Charts**: Recharts for dashboard analytics
- **Icons**: Lucide React
- **Build Tool**: Vite with HMR support

The frontend lives in `client/src/`. Path aliases are configured: `@/` maps to `client/src/`, `@shared/` maps to `shared/`, and `@assets/` maps to `attached_assets/`.

### Backend
- **Runtime**: Node.js with Express
- **Language**: TypeScript, executed via `tsx`
- **API Pattern**: RESTful JSON API under `/api/*` prefix
- **Route Definitions**: Centralized in `shared/routes.ts` with Zod schemas for input validation and response typing — shared between client and server
- **Build**: esbuild for server bundling, Vite for client bundling (see `script/build.ts`)

In development, Vite dev server runs as middleware inside Express (`server/vite.ts`). In production, Express serves the pre-built static files from `dist/public/` (`server/static.ts`).

### Database
- **Database**: PostgreSQL (required, connection via `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-zod` for schema-to-Zod integration
- **Schema Location**: `shared/schema.ts` (main tables) and `shared/models/auth.ts` (auth-related tables)
- **Migrations**: Drizzle Kit with `drizzle-kit push` command (`npm run db:push`)
- **Session Store**: `connect-pg-simple` storing sessions in the `sessions` PostgreSQL table

**Key Tables**:
- `users` — user accounts with role field (admin, manufacturer, distributor, supplier, wholesaler, customer)
- `sessions` — server-side session storage (mandatory for Replit Auth)
- `raw_materials` — inventory of raw materials linked to suppliers
- `medicines` — manufactured medicines with batch tracking, pricing, and status
- `orders` — purchase orders between buyers and sellers with status workflow
- `supply_chain_events` — tracking events for orders (location, description, timestamps)
- `notifications` — user notifications with read/unread state

### Authentication
- **Method**: Replit Auth via OpenID Connect (OIDC)
- **Implementation**: Located in `server/replit_integrations/auth/`
- **Session Management**: Express sessions backed by PostgreSQL
- **User Sync**: Users are upserted on login via OIDC claims
- **Protection**: `isAuthenticated` middleware guards API routes
- **Auth Endpoints**: `/api/login`, `/api/logout`, `/api/auth/user`, `/api/callback`

### Shared Code
The `shared/` directory contains code used by both frontend and backend:
- `schema.ts` — Drizzle table definitions and Zod insert schemas
- `models/auth.ts` — User and session table definitions
- `routes.ts` — API route definitions with paths, methods, input schemas, and response schemas

### Storage Layer
`server/storage.ts` implements the `IStorage` interface with `DatabaseStorage` class, providing CRUD operations for all entities. This abstraction makes it possible to swap storage implementations.

## External Dependencies

- **PostgreSQL** — Primary database (provisioned via Replit, connected via `DATABASE_URL`)
- **Replit Auth (OIDC)** — Authentication provider (uses `ISSUER_URL`, `REPL_ID` environment variables)
- **Session Secret** — `SESSION_SECRET` environment variable required for session encryption
- **Google Fonts** — Inter, Outfit, DM Sans, Fira Code, Geist Mono, Architects Daughter loaded via CDN
- **Replit Vite Plugins** — `@replit/vite-plugin-runtime-error-modal`, `@replit/vite-plugin-cartographer`, `@replit/vite-plugin-dev-banner` for development experience

### Required Environment Variables
- `DATABASE_URL` — PostgreSQL connection string
- `SESSION_SECRET` — Secret for signing session cookies
- `REPL_ID` — Replit environment identifier (auto-set by Replit)
- `ISSUER_URL` — OIDC issuer URL (defaults to `https://replit.com/oidc`)