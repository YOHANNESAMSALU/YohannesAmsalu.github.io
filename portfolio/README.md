# Public portfolio

Independent Next.js + React + TypeScript portfolio. Contains the public pages, responsive components, images, SEO routes, and contact form. No database driver or CMS code.

From the repository root, enter this project first:

```bash
cd portfolio
npm install
npm run dev
```

Run all remaining commands in this README from `portfolio/`. If your terminal is already in this directory, skip `cd portfolio`. No repository-root install or launcher is required.

Open http://localhost:3000. Start the backend at http://localhost:4000, or set `BACKEND_URL` in `.env.local`. Requires Node.js 20.12+.

Copy `.env.example` to `.env.local` to configure:

- `BACKEND_URL`: API origin; server-only.
- `APP_URL`: this site's public origin.
- `ADMIN_URL`: the separate CMS origin, used by the Studio link and legacy `/admin` redirects. Set before building.
- `TRUST_PROXY`: leave false unless your deployment overwrites incoming forwarding headers.

```bash
npm run typecheck
npm run build
npm start
```

Set the deployment root to this folder. Both development and production default to port 3000. `npm start -- --port 3200` overrides it.

Pages fetch uncached, published content from the backend. `/api/messages` forwards only contact submissions, without admin cookies. It does not expose private CMS endpoints. Local image paths in the CMS point into this project's `public/` directory. The generated `lib/schema.ts` API contract is checked in, so this project can be copied and installed by itself.

Set `BACKEND_URL`, `APP_URL`, and `ADMIN_URL` in the deployment environment before building. The local `.env.local` contains the development addresses.
