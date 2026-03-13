# SENG 513 Deployment Instructions (PG-6)

## Team / Project

- Team: PG-6
- Project: Academia League
- Repository: seng513-202601-pg-6

## Purpose

This document explains how to set up and run the project using Docker Compose, and describes the password and secret management strategy.

## Included Docker Files

- academia-league/docker-compose.yml
- academia-league/backend/Dockerfile
- academia-league/frontend/Dockerfile
- academia-league/init.sql
- academia-league/.env.example

## Prerequisites

1. Docker Desktop installed and running.
2. Docker Compose available (Docker Desktop includes it).
3. Git installed.

## Initial Setup Steps

1. Clone the repository.
2. Move into the project directory.
3. Create a local secret file from the template:
   - Copy academia-league/.env.example to academia-league/.env
4. Update all placeholder values in academia-league/.env with your own secure values.
5. Start the stack from the academia-league directory:
   - docker compose up --build
6. Confirm services are running:
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000
   - Postgres: localhost:5432

## Stopping and Restarting

- Stop containers:
  - docker compose down
- Stop and remove volumes (resets database data):
  - docker compose down -v
- Restart after changes:
  - docker compose up --build

## Database Initialization

- The file academia-league/init.sql is mounted into the Postgres container at startup.
- It runs when the database volume is initialized for the first time.
- If schema changes are needed and the first-time script must rerun, remove the volume and recreate containers:
  - docker compose down -v
  - docker compose up --build

## Password and Secret Strategy

1. No secrets are hardcoded in source code or Dockerfiles.
2. Runtime secrets are stored in a local .env file that is not committed.
3. The compose file reads variables through env_file and environment interpolation.
4. A safe template file (.env.example) is committed with placeholder values only.
5. The .gitignore file excludes .env to prevent accidental secret commits.
6. Secrets are shared with teammates through approved private channels only.
7. For deployment or CI, environment variables should be stored in platform secret managers (for example GitLab CI/CD Variables), not committed to the repository.

## Variables Used

- POSTGRES_DB
- POSTGRES_USER
- POSTGRES_PASSWORD
- JWT_SECRET

## Team Handoff Notes

1. New team members can set up quickly by copying .env.example to .env and running docker compose up --build.
2. The compose setup starts three services:
   - db (Postgres)
   - backend (Node service)
   - frontend (Node service)
3. Service ports are defined in docker-compose.yml and should not be changed unless there is a local conflict.

## Milestone Submission Checklist

- Docker compose and supporting Dockerfiles committed to GitLab.
- Repo tag created at milestone commit: docker-milestone.
- This deployment document exported to PDF as seng513-deployment-pg-6.pdf.
- D2L Dropbox upload includes:
  - docker-compose.yml
  - supporting Dockerfiles and setup files
  - required non-repo password file or equivalent secret setup material, if requested by instructor.

## Commands Used for Milestone Tag

1. git add academia-league/docker-compose.yml academia-league/backend/Dockerfile academia-league/frontend/Dockerfile academia-league/.env.example academia-league/.gitignore
2. git commit -m "Add Docker compose setup and supporting Dockerfiles"
3. git tag docker-milestone
4. git push origin <branch-name>
5. git push origin docker-milestone
