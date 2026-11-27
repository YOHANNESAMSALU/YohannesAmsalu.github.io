# Admin studio

Next.js frontend for editing portfolio content and managing contact messages. Authentication and data storage are handled by the separate MySQL backend.

Run the SQL in `backend/schema.sql` in MySQL Workbench, set the MySQL connection in `backend/.env`, and start the backend. Then, from this folder, run `npm install` and `npm run dev`. Sign in at http://localhost:3001/login with the username and password you set in Workbench.

Copy `.env.example` to `.env.local` only when the backend or frontend origins differ from the local defaults. Keep MySQL credentials only in `backend/.env`.

To add a project image, choose a JPEG, PNG, WebP, or GIF file in the project editor. The upload goes through the backend to Cloudinary, and the returned URL is saved with the project. The backend needs the Cloudinary credentials in its own `.env`.

`npm run typecheck` checks TypeScript; `npm run build` and `npm start` run the production build.
