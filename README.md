# seng513-202601-pg-6

Academia League is a full-stack project with :

- a PostgreSQL database
- an Express backend API
- a Next.js frontend

The runnable application lives under:

- `/seng513-202601-pg-6/academia-league`

## Project Structure

- `academia-league/`
  Main app folder
- `academia-league/backend/`
  Express API, SQL init files, and backend README
- `academia-league/frontend/`
  Frontend Docker files and frontend README
- `academia-league/frontend/academia-league/`
  Actual Next.js app source
- `academia-league/docker-compose.yml`
  Full stack Docker Compose file
- `academia-league/docker-compose.dev.yml`
  Frontend development container override

## Prerequisites

- Node.js 20+
- npm
- Docker Desktop or another Docker runtime with `docker compose`

## First-Time Setup

From the app root:

```bash
cd /seng513-202601-pg-6/academia-league
cp .env.example .env
```

The current default database settings are:

```env
POSTGRES_DB=academialeague
POSTGRES_USER=academia_user
POSTGRES_PASSWORD=placeholder_password
JWT_SECRET=placeholder_jwt_secret
```

## Quick Start

### Run the full stack with Docker

From `academia-league/`:

```bash
docker compose up -d --build
```

This starts:

- PostgreSQL on `5432`
- backend on `5001`
- frontend on `3000`

Open the app at:

```text
http://localhost:3000
```

## Local Development

### 1. Start PostgreSQL

From `academia-league/`:

```bash
docker compose up -d db
```

### 2. Run the backend locally

From `academia-league/`, make sure `.env` exists and add:

```env
DB_HOST=localhost
```

Then start the backend:

```bash
cd /seng513-202601-pg-6/academia-league/backend
npm install
npm start
```

The backend listens on:

```text
http://localhost:5000
```

### 3. Run the frontend locally

From the Next.js app directory:

```bash
cd /seng513-202601-pg-6/academia-league/frontend/academia-league
npm install
npm run dev
```

The frontend listens on:

```text
http://localhost:3000
```

If the backend is running locally on port `5000`, set:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
```

If the backend is running through Docker Compose on port `5001`, set:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5001
```

Add that in:

- `academia-league/frontend/academia-league/.env.local`

## Frontend-Only Docker Dev Mode

For a Dockerized frontend development server:

```bash
cd /seng513-202601-pg-6/academia-league
docker compose -f docker-compose.dev.yml up --build
```

This runs the frontend development server with the app source mounted into the container.

## Database Checks

To verify the database is up:

```bash
cd /seng513-202601-pg-6/academia-league
docker compose ps
docker compose logs -f db
docker compose exec -T db psql -U academia_user -d academialeague -c '\l'
docker compose exec -T db psql -U academia_user -d academialeague -c '\dt'
```

To inspect a table:

```bash
docker compose exec -T db psql -U academia_user -d academialeague -c 'SELECT * FROM table_name LIMIT 20;'
```

## Resetting the Database

If you change the database name or update the init SQL files, PostgreSQL will not rerun the initialization scripts on an existing volume.

To rebuild the DB cleanly:

```bash
cd /seng513-202601-pg-6/academia-league
docker compose down -v
docker compose up -d db
```

## Useful Commands

Full stack logs:

```bash
cd /seng513-202601-pg-6/academia-league
docker compose logs -f
```

Frontend lint:

```bash
cd /seng513-202601-pg-6/academia-league/frontend/academia-league
npm run lint
```

Frontend production build:

```bash
cd /seng513-202601-pg-6/academia-league/frontend/academia-league
npm run build
```

## More Detailed Setup

For service-specific instructions, see:

- [Backend README](/seng513-202601-pg-6/academia-league/backend/readme.md)
- [Frontend README](/seng513-202601-pg-6/academia-league/frontend/README.md)
