# Frontend Setup

This frontend is a Next.js app. The actual app source lives in:

- `/seng513-202601-pg-6/academia-league/frontend/academia-league`

The top-level `frontend/` folder mainly contains Docker files and this README.

## Prerequisites

- Node.js 20+
- npm
- Docker Desktop or another Docker runtime with `docker compose`

## Frontend Location

Useful paths:

- app root: `/seng513-202601-pg-6/academia-league`
- frontend wrapper: `/seng513-202601-pg-6/academia-league/frontend`
- Next.js app: `/seng513-202601-pg-6/academia-league/frontend/academia-league`

## Install Dependencies

From the Next.js app directory:

```bash
cd /seng513-202601-pg-6/academia-league/frontend/academia-league
npm install
```

## Environment Variables

The frontend can call the backend through `NEXT_PUBLIC_API_BASE_URL`.

Several frontend API files default to:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5001
```

If you want an explicit local env file, create `frontend/academia-league/.env.local`:

```bash
cd /seng513-202601-pg-6/academia-league/frontend/academia-league
touch .env.local
```

Suggested contents:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5001
NEXT_PUBLIC_ACTIVITY_USER_ID=3
```

Use port `5001` when the backend is running through Docker Compose and exposed on the host.

If you run the backend locally outside Docker on port `5000`, set:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
```

## Run the Frontend Locally

From the Next.js app directory:

```bash
cd /seng513-202601-pg-6/academia-league/frontend/academia-league
npm run dev
```

Open:

```text
http://localhost:3000
```

The app uses the standard Next.js development server with hot reload.

## Run the Frontend in Production Mode Locally

From the Next.js app directory:

```bash
npm run build
npm run start
```

## Run the Frontend with Docker

### Full app stack

From the `academia-league/` directory:

```bash
docker compose up -d
```

This starts:

- PostgreSQL on `5432`
- backend on `5001`
- frontend on `3000`

### Frontend-only dev container

For a Dockerized frontend development server with the source mounted into the container:

```bash
cd /seng513-202601-pg-6/academia-league
docker compose -f docker-compose.dev.yml up --build
```

This uses:

- `frontend/Dockerfile.dev`
- a bind mount from `./frontend/academia-league` to `/app`
- `WATCHPACK_POLLING=true` for file watching

## Backend Dependency

Most frontend screens expect the backend API to be available.

If you only need the frontend shell, `npm run dev` is enough.

If you need real data, make sure the backend is running too:

```bash
cd /seng513-202601-pg-6/academia-league
docker compose up -d db backend
```

Or run the backend locally from `backend/` if you prefer.

## Useful Commands

Run lint:

```bash
cd /seng513-202601-pg-6/academia-league/frontend/academia-league
npm run lint
```

Build check:

```bash
cd /seng513-202601-pg-6/academia-league/frontend/academia-league
npm run build
```

## Troubleshooting

- `Failed to fetch` or API requests return network errors
  Check that `NEXT_PUBLIC_API_BASE_URL` points at the backend you actually started.

- The frontend loads but data is missing
  Make sure the backend and PostgreSQL are running and seeded.

- Port `3000` is already in use
  Stop the conflicting process or run the frontend after freeing that port.

- Dockerized frontend cannot see live file changes
  Use `docker-compose.dev.yml`, which already enables polling-based file watching.
