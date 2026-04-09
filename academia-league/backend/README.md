# Backend Setup

This backend is a Node.js + Express API that connects to PostgreSQL.

## Prerequisites

- Node.js 20+
- npm
- Docker Desktop or another Docker runtime with `docker compose`

## Backend Location

All commands below assume these paths:

- repo root: `/seng513-202601-pg-6`
- app root: `/seng513-202601-pg-6/academia-league`
- backend root: `/seng513-202601-pg-6/academia-league/backend`

## Environment Variables

Create a project `.env` file in `academia-league/`:

```bash
cd /seng513-202601-pg-6/academia-league
cp .env.example .env
```

Current expected values from `.env.example`:

```env
POSTGRES_DB=academialeague
POSTGRES_USER=academia_user
POSTGRES_PASSWORD=placeholder_password
JWT_SECRET=placeholder_jwt_secret
```

If you run the backend locally on your machine, also add:

```env
DB_HOST=localhost
```

This matters because the backend defaults to `DB_HOST=db`, which only works when the backend runs inside Docker on the same Compose network as PostgreSQL.

## Start PostgreSQL

From the `academia-league/` directory:

```bash
docker compose up -d db
```

Verify that PostgreSQL is running:

```bash
docker compose ps
docker compose logs -f db
```

Check that the expected database exists:

```bash
docker compose exec -T db psql -U academia_user -d academialeague -c '\l'
docker compose exec -T db psql -U academia_user -d academialeague -c '\dt'
```

## Install Backend Dependencies

From the `backend/` directory:

```bash
cd /seng513-202601-pg-6/academia-league/backend
npm install
```

## Run the Backend Locally

The backend only has a `start` script:

```bash
npm start
```

The API starts on port `5000`.

Health check:

```bash
curl http://localhost:5000/
```

Expected response:

```json
{ "status": "ok" }
```

## Run the Full Stack with Docker

From the `academia-league/` directory:

```bash
docker compose up -d
```

Published ports:

- PostgreSQL: `5432`
- Backend: `5001`
- Frontend: `3000`
- Metabase: `3001`
- Adminer: `8080`

In full Docker mode, the backend runs in the container and uses `DB_HOST=db` automatically.

## Database Initialization

PostgreSQL is initialized from these files:

- `backend/01_schema.sql`
- `backend/02_seed.sql`

These scripts are mounted through `docker-compose.yml` into `/docker-entrypoint-initdb.d/`.

## Important Reset Note

If you changed the database name, split the SQL files, or modified initialization scripts after the database volume was already created, PostgreSQL will not rerun those init scripts automatically.

To fully recreate the database:

```bash
cd /seng513-202601-pg-6/academia-league
docker compose down -v
docker compose up -d db
```

Then re-run the verification commands:

```bash
docker compose exec -T db psql -U academia_user -d academialeague -c '\l'
docker compose exec -T db psql -U academia_user -d academialeague -c '\dt'
```

## Troubleshooting

- `password authentication failed`
  Check that `.env` matches the database user and password used by the running container.

- `database does not exist`
  Recreate the DB with `docker compose down -v` and `docker compose up -d db`.

- `getaddrinfo ENOTFOUND db`
  You are likely running the backend locally without `DB_HOST=localhost`.

- Port `5432` or `5000` already in use
  Stop the conflicting process or container, then restart.

## quick summary

this initilaizes the db with only tables

```bash
docker compose exec -T db psql -U academia_user -d academialeague -f /docker-entrypoint-initdb.d/01_schema.sql

```

this seeds it with data

```bash
docker compose exec -T db psql -U academia_user -d academialeague -f /docker-entrypoint-initdb.d/02_seed.sql
```

Then open `http://localhost:3001` and go through first-time setup for Metabase.

When it asks to connect Postgres, use:

Host: db
Port: 5432
Database: academialeague
Username: academia_user
Password: your POSTGRES_PASSWORD from .env, or placeholder_password if you are using defaults

## Adminer

If you want a simple GUI for directly editing table rows, start Adminer:

```bash
cd /seng513-202601-pg-6/academia-league
docker compose up -d adminer
```

Then open `http://localhost:8080` and sign in with:

```text
System: PostgreSQL
Server: db
Username: academia_user
Password: your POSTGRES_PASSWORD from .env, or placeholder_password if you are using defaults
Database: academialeague
```

Unlike Metabase, Adminer is intended for direct database management, so you can edit values in tables like `users` and `user_courses` from the GUI.
