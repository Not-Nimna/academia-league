DROP TABLE IF EXISTS points              CASCADE;
DROP TABLE IF EXISTS team_picks          CASCADE;
DROP TABLE IF EXISTS assignments         CASCADE;
DROP TABLE IF EXISTS teams               CASCADE;
DROP TABLE IF EXISTS league_memberships  CASCADE;
DROP TABLE IF EXISTS players             CASCADE;
DROP TABLE IF EXISTS leagues             CASCADE;
DROP TABLE IF EXISTS users               CASCADE;

-- 1. USERS
CREATE TABLE users (
  id                    SERIAL        PRIMARY KEY,
  username              VARCHAR(100)  NOT NULL,
  email                 VARCHAR(255)  UNIQUE NOT NULL,
  password_hash         TEXT          NOT NULL,
  role                  VARCHAR(20)   NOT NULL DEFAULT 'student'
                          CHECK (role IN ('student', 'league_admin')),
  display_name          VARCHAR(100),
  avatar_url            TEXT,
  notifications_enabled BOOLEAN       NOT NULL DEFAULT TRUE,
  profile_private       BOOLEAN       NOT NULL DEFAULT FALSE,
  created_at            TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 2. LEAGUES
CREATE TABLE leagues (
  id            SERIAL        PRIMARY KEY,
  name          VARCHAR(100)  NOT NULL,
  admin_id      INTEGER       NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  max_teams     INTEGER       NOT NULL DEFAULT 20,
  budget_limit  NUMERIC(10,2) NOT NULL DEFAULT 1000.00,
  start_date    DATE,
  end_date      DATE,
  courses       TEXT[],                   -- e.g. ARRAY['SENG 513', 'CPSC 441']
  visibility    VARCHAR(20)   NOT NULL DEFAULT 'private'
                  CHECK (visibility IN ('public', 'private')),
  invite_code   VARCHAR(64)   UNIQUE,
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 3. PLAYERS  — a student's draftable profile within a league
--    One record per (league, user) pair; holds live valuation
--    and cached total fantasy points for fast leaderboard reads.
CREATE TABLE players (
  id            SERIAL        PRIMARY KEY,
  league_id     INTEGER       NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  user_id       INTEGER       NOT NULL REFERENCES users(id)   ON DELETE CASCADE,
  display_name  VARCHAR(100),
  course        VARCHAR(100),
  component     VARCHAR(50),              -- e.g. 'assignment', 'quiz', 'exam'
  valuation     NUMERIC(10,2) NOT NULL DEFAULT 100.00,
  total_points  NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  UNIQUE (league_id, user_id)
);

-- 4. LEAGUE MEMBERSHIPS
--    Tracks every user's membership in a league and their role
--    within it (independent of their global users.role).
CREATE TABLE league_memberships (
  id         SERIAL      PRIMARY KEY,
  league_id  INTEGER     NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  user_id    INTEGER     NOT NULL REFERENCES users(id)   ON DELETE CASCADE,
  role       VARCHAR(20) NOT NULL DEFAULT 'member'
               CHECK (role IN ('admin', 'member')),
  player_id  INTEGER     REFERENCES players(id) ON DELETE SET NULL,
  joined_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (league_id, user_id)
);

-- 5. TEAMS
CREATE TABLE teams (
  id               SERIAL        PRIMARY KEY,
  league_id        INTEGER       NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  owner_id         INTEGER       NOT NULL REFERENCES users(id)   ON DELETE CASCADE,
  name             VARCHAR(100)  NOT NULL,
  budget_remaining NUMERIC(10,2) NOT NULL DEFAULT 1000.00,
  created_at       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  UNIQUE (league_id, owner_id)
);

-- 6. TEAM PICKS  — which players each team has drafted
CREATE TABLE team_picks (
  id             SERIAL        PRIMARY KEY,
  team_id        INTEGER       NOT NULL REFERENCES teams(id)   ON DELETE CASCADE,
  player_id      INTEGER       NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  cost_at_draft  NUMERIC(10,2) NOT NULL,
  drafted_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  UNIQUE (team_id, player_id)
);
-- Prevent the same player being drafted by two teams in the same league.
-- Safe because player IDs are already unique per (league, user).
CREATE UNIQUE INDEX uix_player_one_team ON team_picks (player_id);

-- 7. ASSIGNMENTS  — scoring events created by a TA
CREATE TABLE assignments (
  id          SERIAL        PRIMARY KEY,
  league_id   INTEGER       NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  name        VARCHAR(150)  NOT NULL,
  component   VARCHAR(50),              -- 'quiz', 'assignment', 'midterm', 'lab', etc.
  max_score   NUMERIC(10,2) NOT NULL DEFAULT 100.00,
  weight      NUMERIC(5,2)  NOT NULL DEFAULT 1.00,
  due_date    DATE,
  created_by  INTEGER       NOT NULL REFERENCES users(id),
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 8. POINTS  — per-player per-assignment score record
--    raw_score  : actual grade submitted by TA
--    net_worth  : snapshot of the player's valuation at scoring time
--    points_earned : fantasy points awarded to any team holding this player
CREATE TABLE points (
  id             SERIAL        PRIMARY KEY,
  player_id      INTEGER       NOT NULL REFERENCES players(id)      ON DELETE CASCADE,
  assignment_id  INTEGER       NOT NULL REFERENCES assignments(id)  ON DELETE CASCADE,
  raw_score      NUMERIC(10,2),
  net_worth      NUMERIC(10,2),
  scored_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  points_earned  NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  UNIQUE (player_id, assignment_id)
);


---- SEED DATA ----

-- Users  (ids 1–8)
-- All passwords are 'password123' — bcrypt hash (10 rounds)
-- ------------------------------------------------------------
INSERT INTO users (id, username, email, password_hash, role, display_name) VALUES
(1, 'alice_ta',  'alice@example.com',  '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'league_admin', 'Alice (TA)'),
(2, 'bob_ta',    'bob@example.com',    '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'league_admin', 'Bob (TA)'),
(3, 'carol',     'carol@example.com',  '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student',      'Carol Chen'),
(4, 'david',     'david@example.com',  '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student',      'David Diaz'),
(5, 'emma',      'emma@example.com',   '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student',      'Emma Evans'),
(6, 'frank',     'frank@example.com',  '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student',      'Frank Foster'),
(7, 'grace',     'grace@example.com',  '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student',      'Grace Green'),
(8, 'henry',     'henry@example.com',  '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student',      'Henry Hall');

SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));

-- Leagues  (ids 1–2)
INSERT INTO leagues (id, name, admin_id, budget_limit, start_date, end_date, courses, visibility, invite_code) VALUES
(1, 'SENG 513 Fantasy League', 1, 1000.00, '2025-01-15', '2025-04-30', ARRAY['SENG 513'], 'private', 'SENG513-2025'),
(2, 'CPSC 441 Fantasy League', 2,  800.00, '2025-01-15', '2025-04-30', ARRAY['CPSC 441'], 'private', 'CPSC441-2025');
SELECT setval('leagues_id_seq', (SELECT MAX(id) FROM leagues));

-- Players  (ids 1–11)
--   League 1 players: carol(1) david(2) emma(3) frank(4) grace(5) henry(6)
--   League 2 players: emma(7)  frank(8) grace(9) henry(10) carol(11)
--
--   valuation + total_points reflect post-seed scoring state
INSERT INTO players (id, league_id, user_id, display_name, course, component, valuation, total_points) VALUES
-- League 1
( 1, 1, 3, 'Carol Chen',  'SENG 513', 'assignment', 120.00,  85.00),
( 2, 1, 4, 'David Diaz',  'SENG 513', 'assignment',  95.00,  80.00),
( 3, 1, 5, 'Emma Evans',  'SENG 513', 'assignment', 115.00, 175.00),
( 4, 1, 6, 'Frank Foster','SENG 513', 'assignment',  80.00,  75.00),
( 5, 1, 7, 'Grace Green', 'SENG 513', 'assignment', 100.00, 186.00),
( 6, 1, 8, 'Henry Hall',  'SENG 513', 'assignment',  75.00,  70.00),
-- League 2
( 7, 2, 5, 'Emma Evans',  'CPSC 441', 'assignment', 115.00,   0.00),
( 8, 2, 6, 'Frank Foster','CPSC 441', 'assignment',  80.00,   0.00),
( 9, 2, 7, 'Grace Green', 'CPSC 441', 'assignment', 100.00,   0.00),
(10, 2, 8, 'Henry Hall',  'CPSC 441', 'assignment',  75.00,   0.00),
(11, 2, 3, 'Carol Chen',  'CPSC 441', 'assignment', 120.00,   0.00);

SELECT setval('players_id_seq', (SELECT MAX(id) FROM players));

-- League Memberships  (ids 1–13)
--   Admins have no player_id (TAs are not draftable).
INSERT INTO league_memberships (id, league_id, user_id, role, player_id) VALUES
-- League 1 (7 members)
( 1, 1, 1, 'admin',  NULL),   -- alice
( 2, 1, 3, 'member',    1),   -- carol   → player 1
( 3, 1, 4, 'member',    2),   -- david   → player 2
( 4, 1, 5, 'member',    3),   -- emma    → player 3
( 5, 1, 6, 'member',    4),   -- frank   → player 4
( 6, 1, 7, 'member',    5),   -- grace   → player 5
( 7, 1, 8, 'member',    6),   -- henry   → player 6
-- League 2 (6 members)
( 8, 2, 2, 'admin',  NULL),   -- bob
( 9, 2, 5, 'member',    7),   -- emma    → player 7
(10, 2, 6, 'member',    8),   -- frank   → player 8
(11, 2, 7, 'member',    9),   -- grace   → player 9
(12, 2, 8, 'member',   10),   -- henry   → player 10
(13, 2, 3, 'member',   11);   -- carol   → player 11

SELECT setval('league_memberships_id_seq', (SELECT MAX(id) FROM league_memberships));

-- Teams  (ids 1–5)
--   budget_remaining = budget_limit − sum(cost_at_draft)
INSERT INTO teams (id, league_id, owner_id, name, budget_remaining) VALUES
(1, 1, 3, 'The Overachievers', 810.00),  -- carol's team  (drafted emma+henry: 190)
(2, 1, 4, 'Average Heroes',    820.00),  -- david's team  (drafted grace+frank: 180)
(3, 1, 6, 'Stack Overflowers', 785.00),  -- frank's team  (drafted carol+david: 215)
(4, 2, 5, 'Code Crushers',     820.00),  -- emma's team   (drafted frank+grace: 180)
(5, 2, 8, 'The Debuggers',     880.00);  -- henry's team  (drafted carol: 120)

SELECT setval('teams_id_seq', (SELECT MAX(id) FROM teams));

-- Team Picks  (ids 1–9)
INSERT INTO team_picks (id, team_id, player_id, cost_at_draft) VALUES
-- The Overachievers (league 1)
(1, 1,  3, 100.00),  -- emma  (player 3)
(2, 1,  6,  75.00),  -- henry (player 6)
-- Average Heroes (league 1)
(3, 2,  5,  90.00),  -- grace (player 5)
(4, 2,  4,  80.00),  -- frank (player 4)
-- Stack Overflowers (league 1)
(5, 3,  1, 120.00),  -- carol (player 1)
(6, 3,  2,  95.00),  -- david (player 2)
-- Code Crushers (league 2)
(7, 4,  8,  80.00),  -- frank (player 8)
(8, 4,  9, 100.00),  -- grace (player 9)
-- The Debuggers (league 2)
(9, 5, 11, 120.00);  -- carol (player 11)

SELECT setval('team_picks_id_seq', (SELECT MAX(id) FROM team_picks));

-- Assignments  (ids 1–6)
INSERT INTO assignments (id, league_id, name, component, max_score, weight, due_date, created_by) VALUES
-- League 1
(1, 1, 'Quiz 1',       'quiz',       20.00, 1.00, '2025-02-15', 1),
(2, 1, 'Assignment 1', 'assignment', 100.00, 2.00, '2025-02-28', 1),
(3, 1, 'Midterm Exam', 'midterm',   100.00, 3.00, '2025-03-15', 1),
-- League 2
(4, 2, 'Lab 1',        'lab',        30.00, 1.00, '2025-02-20', 2),
(5, 2, 'Quiz 1',       'quiz',       25.00, 1.00, '2025-02-27', 2),
(6, 2, 'Assignment 1', 'assignment', 100.00, 2.00, '2025-03-10', 2);

SELECT setval('assignments_id_seq', (SELECT MAX(id) FROM assignments));

-- Points  (ids 1–8)
--   Scores for Quiz 1 (assignment 1) — all 6 league-1 players
--   Scores for Assignment 1 (assignment 2) — top performers only
--
--   net_worth = player valuation at time of scoring
--   points_earned = fantasy points awarded to the owning team
INSERT INTO points (id, player_id, assignment_id, raw_score, net_worth, points_earned, scored_at) VALUES
-- Quiz 1 (league 1)
(1,  1, 1, 17.00, 120.00,  85.00, '2025-02-16'),  -- carol
(2,  2, 1, 16.00,  95.00,  80.00, '2025-02-16'),  -- david
(3,  3, 1, 18.00, 100.00,  90.00, '2025-02-16'),  -- emma
(4,  4, 1, 15.00,  80.00,  75.00, '2025-02-16'),  -- frank
(5,  5, 1, 19.00,  90.00,  95.00, '2025-02-16'),  -- grace
(6,  6, 1, 14.00,  75.00,  70.00, '2025-02-16'),  -- henry
-- Assignment 1 (league 1) — partial grades submitted so far
(7,  3, 2, 85.00, 115.00,  85.00, '2025-03-01'),  -- emma
(8,  5, 2, 91.00, 100.00,  91.00, '2025-03-01');  -- grace

SELECT setval('points_id_seq', (SELECT MAX(id) FROM points));