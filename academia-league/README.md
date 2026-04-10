# Academia League Demo Guide

This repo now includes seeded demo flows for the main app use cases so you can test the core product without setting everything up manually.

All seeded demo users use the same password:

```text
password123
```

## Quick Start

From the `academia-league/` folder:

### Mode 1: blank app, schema only

```powershell
docker compose down -v
docker compose up -d --build
```

### Mode 2: schema + seed data

```powershell
docker compose down -v
docker compose up -d db
docker compose --profile seeded up -d seed
docker compose up -d --build backend frontend metabase adminer
```

Then open:

- app: `http://localhost:3000`
- backend: `http://localhost:5001`
- metabase: `http://localhost:3001`

Use mode 1 when you want a clean, empty database with only the schema loaded.
Use mode 2 when you want the schema plus the demo seed data from `02_seed.sql`.
The `down -v` step matters because Postgres only runs the init script on a fresh volume.

## Demo Accounts

### Admin accounts

- `admin@university.edu`
  - display name: `Dr. Sarah Thompson`
  - best for: ENSF 300 admin flows

- `alice@example.com`
  - display name: `Alice (TA)`
  - best for: SENG 513 admin flows

### Participant accounts

- `student@university.edu`
  - display name: `Alex Chen`
  - already active in:
    - `SENG 513 Fantasy League`
    - `ENSF 300 Product League`
  - already owns the ENSF 300 demo team `Sprint Scholars`
  - best for: participant dashboard, roster, analytics, team management

- `rachel@example.com`
  - display name: `Rachel Roy`
  - has a pending join request for `ENSF 300 Product League`
  - best for: admin join-request approval flow

- `samir@example.com`
  - display name: `Samir Singh`
  - has a pending invite to `ENSF 300 Product League`
  - best for: participant invite acceptance flow

- `tara@example.com`
  - display name: `Tara Tran`
  - ENSF 300 profile seeded, but not yet assigned to a league team
  - best for: roster add-player demo

## Demo Flows

### 1. Admin manages an existing league

Use:

- login: `admin@university.edu`
- mode: `admin`

What to do:

1. From `/home`, continue as admin.
2. Open `My Leagues`.
3. Select `ENSF 300 Product League`.
4. Use the admin tabs:
   - `League Config`
   - `Participants`
   - `Grade Verification`
   - `Scoring Rules`
   - `Activity Log`

What is seeded:

- pending join request from `Rachel Roy`
- pending invite for `Samir Singh`
- pending ENSF 300 submission from `Alex Chen`
- ENSF 300 activity and notifications already present

### 2. Admin approves a join request

Use:

- login: `admin@university.edu`
- mode: `admin`

What to do:

1. Open `ENSF 300 Product League`.
2. Go to `Participants`.
3. Approve `Rachel Roy`.

Expected result:

- Rachel becomes an active league member.
- Rachel sees the league in participant mode.
- Rachel is prompted to create a team when she enters `Manage your team`.
- notifications and activity log update for that league.

### 3. Participant accepts an invite

Use:

- login: `samir@example.com`
- mode: `participant`

What to do:

1. Open notifications or the leagues page.
2. Accept the `ENSF 300 Product League` invite.
3. Open `Manage your team`.
4. Create a team name.

Expected result:

- Samir becomes an active member of ENSF 300.
- Samir can create a team and enter the team workspace.

### 4. Participant creates and manages a team

Use:

- login: `student@university.edu`
- mode: `participant`

What to do:

1. Open `Manage your team`.
2. Choose `ENSF 300 Product League`.
3. Review the existing team `Sprint Scholars`.
4. Open the roster tab.
5. Add `Tara Tran` from the ENSF 300 candidate pool.

Expected result:

- roster loads without auth errors
- add/remove player works from backend data
- top players / analytics remain available

### 5. Participant sees joined-league analytics

Use:

- login: `student@university.edu`
- mode: `participant`

What to do:

1. Open `Leagues`.
2. Open a joined league.
3. Enter `Dashboard`.

Expected result:

- only joined participant leagues appear
- league leaderboard is populated
- profile leaderboard is populated
- clicking leaderboard items routes to team/player views

### 6. Admin reviews academic evidence

Use:

- login: `admin@university.edu`
- mode: `admin`

What to do:

1. Open `ENSF 300 Product League`.
2. Go to `Grade Verification`.
3. Review the pending `Prototype Review` submission for `Alex Chen`.
4. Approve or reject it.

Expected result:

- submission status changes
- participant gets a notification
- league activity log updates
- player points/value update based on:
  - grade mapping
  - assessment category weight

## Current ENSF 300 Demo State

Seeded league:

- `ENSF 300 Product League`

Seeded active teams:

- `Sprint Scholars`
- `Studio Six`

Seeded usable profiles in ENSF 300:

- `Alex Chen`
- `Nina Noor`
- `Omar Osei`
- `Priya Patel`
- `Quentin Quaye`
- `Rachel Roy`
- `Samir Singh`
- `Tara Tran`

Not all of these start on a team. That is intentional so the roster and join flows have real candidates to work with.

## Notes

- Admin mode and participant mode are session modes, not separate account systems.
- League owner/admin users do not get participant teams inside the same league they manage.
- Participant users can own a fantasy team and still exist as a draftable academic profile in the system.
- If something looks stale after a code change, rerun:

```powershell
docker compose down -v
docker compose up --build
```
