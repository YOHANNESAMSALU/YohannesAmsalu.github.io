# Portfolio backend

Node.js REST API for portfolio content, contact messages, and admin authentication. MySQL is the only database provider.

## Setup

1. Run [`schema.sql`](schema.sql) in MySQL Workbench. Change the placeholder admin password before running its final statements.
2. To preserve the existing local SQLite edits and inquiry, open `data/import-existing-data.sql` in Workbench and run it after the schema. This file is local and excluded from Git.
3. Edit `backend/.env`. Set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` for your server. A `DATABASE_URL` connection string also works.
4. Run `npm install` and `npm run dev` from this folder.

The backend checks that all five tables exist at startup. It does not create tables. If `portfolio_content` has no `main` row, the backend inserts the starter portfolio content. Later edits are stored only in MySQL.

Use the `admin_users` table in Workbench to change the username. To reset the password, run the last block of `schema.sql` again with the existing username and a new password. This stores a salted hash and invalidates old sessions. Do not store the plain password in `.env`.

`npm run typecheck` checks TypeScript. `npm run build` compiles the service, and `npm start` runs `dist/server.js` in production mode. The API listens on port 4000 unless `PORT` is set.

For TiDB, set `DATABASE_SSL="true"`. Set `DATABASE_SSL_CA` to a CA certificate path when the cluster requires one, or set `DATABASE_SSL_CA_PEM` to the certificate text with escaped newlines. TLS certificate verification remains enabled. Set `ADMIN_ORIGIN` and `PORTFOLIO_ORIGIN` to the exact deployed frontend origins.

Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` on the backend. Authenticated project image uploads are limited to 5 MB and sent to Cloudinary from the backend. The admin saves the returned secure URL in `portfolio_content`.

The Flutter Android/Linux admin app connects directly to this API. Native requests send `X-Portfolio-Client: native` without a browser `Origin`; login returns a bearer session token for those requests. The token uses the same 12-hour session table and password invalidation as web sessions. The Next.js Admin uses the configured `ADMIN_ORIGIN` and cookie flow. Serve the backend over HTTPS outside local development.

Flutter web development requests from localhost receive CORS headers and use the bearer session flow. For a deployed Flutter web build, set `WEB_STUDIO_ORIGIN` to its exact origin. The existing Next.js Admin continues to use its cookie flow.
