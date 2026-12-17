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


## Enable Studio Web Push (existing deployment)

1. Select your existing portfolio database in MySQL Workbench or TiDB SQL Editor. Run only `migrations/001_push_subscriptions.sql`. It creates one new table without modifying existing content, inquiries or passwords. **Do not rerun the full schema on an existing database**; it includes an admin-account reset.
2. In the `backend/` directory, run `npm ci`, then generate a persistent VAPID pair locally:
   `node --input-type=module -e 'import { generateVAPIDKeys } from "web-push"; console.log(JSON.stringify(generateVAPIDKeys(), null, 2))'`
3. Set these environment variables on the Render **backend** service:
   - `VAPID_PUBLIC_KEY`: generated publicKey.
   - `VAPID_PRIVATE_KEY`: generated privateKey. Keep this secret; do not commit or expose it in Vercel.
   - `VAPID_SUBJECT`: a real contact address such as `mailto:you@example.com` (replace with your email).
4. Redeploy the backend and admin project from main. Keep the same VAPID keys across deployments. In the HTTPS installed Studio, open Overview or Inbox → Enable notifications → Allow. Sign in on each device you want to subscribe. Test by submitting an inquiry from the public portfolio with Studio closed.

If the table or valid keys are absent, notifications remain disabled; the existing contact form and Studio still function. Device subscriptions are linked to the authenticated admin and credential version, and rejected endpoints are never contacted. Sign-out attempts to revoke the device subscription; changing the password invalidates old subscriptions. The backend sends generic, encrypted Web Push payloads only after saving a genuine inquiry. Failed deliveries never invalidate a saved inquiry. Closed-app delivery is best-effort and subject to OS/browser settings; no offline editing is introduced. Fan-out is bounded to the 50 most recently registered devices.

Run the backend tests after compiling: `npm run build && node --test tests/push.test.mjs`.
