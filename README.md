# Yohannes Amsalu portfolio

Three independent projects:

| Folder                           | Purpose                          | Local address         |
| -------------------------------- | -------------------------------- | --------------------- |
| [portfolio](portfolio/README.md) | Public website                   | http://localhost:3000 |
| [admin](admin/README.md)         | Private content editor and inbox | http://localhost:3001 |
| [backend](backend/README.md)     | REST API and MySQL access        | http://localhost:4000 |

## Local setup

Run [backend/schema.sql](backend/schema.sql) in MySQL Workbench. It creates the database and tables, then creates or resets the admin user. Change the placeholder admin password in the SQL before running it. To carry over the current SQLite content edits and inquiry, also run `backend/data/import-existing-data.sql` in Workbench. Set the MySQL connection fields in `backend/.env` with your Workbench server credentials.

In three terminals, run `npm install` and `npm run dev` inside `backend/`, `portfolio/`, and `admin/`. Sign in at http://localhost:3001/login. The backend inserts the starter portfolio content on first startup if its `main` row is absent. After that, content changes are stored in MySQL.

Each folder has its own `npm run typecheck` and `npm run build` commands. The backend needs a running MySQL server with the schema applied before it can start.
