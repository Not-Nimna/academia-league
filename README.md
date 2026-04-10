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

## Prerequisites

- Node.js 20+
- npm
- Docker Desktop or another Docker runtime with `docker compose`

## how to run the app

### Startup Modes

This project supports two database startup modes to accommodate different development and deployment workflows.

In both modes, we provide access to Metabase and Adminer, which allow users to easily view, explore, and manage the underlying SQL data

Metabase (recommended for visualization and analytics):

```bash
http://localhost:3001
```

Adminer (recommended for direct database management):

```bash
http://localhost:8080
```

Use Metabase for a more user-friendly interface and data visualization, or Adminer if you prefer direct access for querying and managing the database

### Mode 1: Blank App

Starts PostgreSQL with only the schema from `01_schema.sql`.

Use this when you want a clean database with no demo data.

```bash
cd /seng513-202601-pg-6/academia-league
docker compose down -v
docker compose up -d --build
```

### Mode 2: Seeded Demo App

Starts PostgreSQL with the schema from 01_schema.sql, then loads demo data from 02_seed.sql.

Use this when you want the app populated with demo users and sample records

```bash
cd /seng513-202601-pg-6/academia-league
docker compose down -v
docker compose up -d db
docker compose --profile seeded up -d seed
docker compose up -d --build backend frontend metabase adminer
```

The backend listens on:

```text
http://localhost:5000
```

The frontend listens on:

```text
http://localhost:3000
```

## Exposing the App with ngrok

We use ngrok to expose our application on an external network so it can be accessed outside of the local development environment.

First, install ngrok on your machine. After installation, configure it with your authentication token using:

```bash
ngrok config add-authtoken YOUR_TOKEN
```

Once the token has been configured, you can expose the frontend by running:

```bash
ngrok http 3000
```

This creates a public URL that forwards traffic to your local application running on port 3000.

## Shutting Down the App

```bash
docker compose down -v
```

This is required because Postgres only runs init scripts on a fresh volume.
