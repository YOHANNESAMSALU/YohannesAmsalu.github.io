# Admin studio

Next.js frontend for editing portfolio content and managing contact messages. Authentication and data storage are handled by the separate MySQL backend.

Run the SQL in `backend/schema.sql` in MySQL Workbench, set the MySQL connection in `backend/.env`, and start the backend. Then, from this folder, run `npm install` and `npm run dev`. Sign in at http://localhost:3001/login with the username and password you set in Workbench.

Copy `.env.example` to `.env.local` only when the backend or frontend origins differ from the local defaults. Keep MySQL credentials only in `backend/.env`.

To add a project image, choose a JPEG, PNG, WebP, or GIF file in the project editor. The upload goes through the backend to Cloudinary, and the returned URL is saved with the project. The backend needs the Cloudinary credentials in its own `.env`.

`npm run typecheck` checks TypeScript; `npm run build` and `npm start` run the production build.


## Install Portfolio Studio (PWA)

Deploy the admin app over HTTPS. Open its URL and use the install action in the Chrome/Edge browser menu or address bar. On iOS, use Safari → Share → Add to Home Screen. Supported macOS Safari versions offer File → Add to Dock.

The installed app opens the existing authenticated Studio. It uses the same backend, session cookie and permissions as the browser version. The service worker does not cache private pages, API responses, inquiries, tokens or mutations. Offline navigation displays a generic reconnect screen; editing and login require a connection. No new environment variables or database changes are needed.

Test using a production build (`npm run build && npm start`), not the development server. Localhost is suitable for testing the service worker, but deployed installations require HTTPS.

### Inquiry notifications (Web Push)

After configuring the backend as documented in `backend/README.md`, sign in to Studio and select **Enable notifications** in Overview or Inbox. Grant the browser permission. Each opted-in device can receive generic alerts even when the app is closed, subject to operating system and browser delivery policies. No inquiry details or tokens are included in the push payload. Clicking opens the inbox; sign-out attempts to unsubscribe this device. Use **Turn off notifications** to unsubscribe explicitly.
