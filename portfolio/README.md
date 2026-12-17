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


## Public UI enhancement

The site layout streams a backend-independent welcome screen while published content is fetched. When the existing request times out, the welcome screen stays visible and retries the current route automatically, without overlapping refreshes. Once the content fetch succeeds, the dynamic portfolio replaces it. Existing API endpoints and content fields remain unchanged.

The technology strip uses local monochrome brand paths from [Simple Icons](https://github.com/simple-icons/simple-icons) (CC0; individual trademarks remain their owners' property). Unmapped skills use a generic icon. The two lanes move in opposite directions, can be paused, and become a static list with reduced motion enabled.

### Preview checks

- Run `npm run typecheck` and `npm run build` with the normal public deployment environment.
- Test the home page and a project URL with the backend stopped, then start it: the branded screen should automatically become the published page.
- Test all routes at 320, 390, 768 and 1440px, both themes, keyboard navigation, and reduced-motion preferences.
- Verify that project filtering, published/unpublished visibility, contact form submission and admin content updates still work.
