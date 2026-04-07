DROP INDEX  IF EXISTS uix_player_one_team;
DROP TABLE  IF EXISTS password_reset_tokens CASCADE;
DROP TABLE  IF EXISTS refresh_tokens        CASCADE;
DROP TABLE  IF EXISTS scoring_categories    CASCADE;
DROP TABLE  IF EXISTS bonus_rules           CASCADE;
DROP TABLE  IF EXISTS draft_order           CASCADE;
DROP TABLE  IF EXISTS draft_sessions        CASCADE;
DROP TABLE  IF EXISTS watchlist             CASCADE;
DROP TABLE  IF EXISTS league_join_requests  CASCADE;
DROP TABLE  IF EXISTS notifications         CASCADE;
DROP TABLE  IF EXISTS activity_feed         CASCADE;
DROP TABLE  IF EXISTS user_preferences      CASCADE;
DROP TABLE  IF EXISTS invitations           CASCADE;
DROP TABLE  IF EXISTS submissions           CASCADE;
DROP TABLE  IF EXISTS scoring_rules         CASCADE;
DROP TABLE  IF EXISTS points                CASCADE;
DROP TABLE  IF EXISTS team_picks            CASCADE;
DROP TABLE  IF EXISTS assignments           CASCADE;
DROP TABLE  IF EXISTS teams                 CASCADE;
DROP TABLE  IF EXISTS league_memberships    CASCADE;
DROP TABLE  IF EXISTS players               CASCADE;
DROP TABLE  IF EXISTS leagues               CASCADE;
DROP TABLE  IF EXISTS users                 CASCADE;

CREATE TABLE users (
  id                    SERIAL        PRIMARY KEY,
  username              VARCHAR(100)  NOT NULL,
  email                 VARCHAR(255)  UNIQUE NOT NULL,
  password_hash         TEXT          NOT NULL,
  role                  VARCHAR(20)   NOT NULL DEFAULT 'student'
                          CHECK (role IN ('student', 'league_admin')),
  display_name          VARCHAR(100),
  avatar_url            TEXT,
  major                 VARCHAR(100),
  university            VARCHAR(150),
  year                  VARCHAR(20)   CHECK (year IN ('freshman','sophomore','junior','senior','graduate','faculty')),
  bio                   TEXT,
  notifications_enabled BOOLEAN       NOT NULL DEFAULT TRUE,
  profile_private       BOOLEAN       NOT NULL DEFAULT FALSE,
  created_at            TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE leagues (
  id             SERIAL        PRIMARY KEY,
  name           VARCHAR(100)  NOT NULL,
  admin_id       INTEGER       NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  description    TEXT,
  max_teams      INTEGER       NOT NULL DEFAULT 20,
  budget_limit   NUMERIC(10,2) NOT NULL DEFAULT 1000.00,
  start_date     DATE,
  end_date       DATE,
  courses        TEXT[],
  visibility     VARCHAR(20)   NOT NULL DEFAULT 'private'
                   CHECK (visibility IN ('public', 'private', 'department')),
  invite_code    VARCHAR(64)   UNIQUE,
  scoring_model  VARCHAR(50)   NOT NULL DEFAULT 'weighted_average',
  status         VARCHAR(20)   NOT NULL DEFAULT 'active'
                   CHECK (status IN ('active', 'locked', 'archived')),
  created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE players (
  id            SERIAL        PRIMARY KEY,
  league_id     INTEGER       NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  user_id       INTEGER       NOT NULL REFERENCES users(id)   ON DELETE CASCADE,
  display_name  VARCHAR(100),
  course        VARCHAR(100),
  component     VARCHAR(50),
  valuation     NUMERIC(10,2) NOT NULL DEFAULT 100.00,
  total_points  NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  UNIQUE (league_id, user_id)
);

CREATE TABLE league_memberships (
  id         SERIAL      PRIMARY KEY,
  league_id  INTEGER     NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  user_id    INTEGER     NOT NULL REFERENCES users(id)   ON DELETE CASCADE,
  role       VARCHAR(20) NOT NULL DEFAULT 'member'
               CHECK (role IN ('admin', 'member')),
  status     VARCHAR(20) NOT NULL DEFAULT 'pending'
               CHECK (status IN ('active', 'pending', 'inactive')),
  player_id  INTEGER     REFERENCES players(id) ON DELETE SET NULL,
  joined_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (league_id, user_id)
);

CREATE TABLE teams (
  id               SERIAL        PRIMARY KEY,
  league_id        INTEGER       NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  owner_id         INTEGER       NOT NULL REFERENCES users(id)   ON DELETE CASCADE,
  name             VARCHAR(100)  NOT NULL,
  budget_remaining NUMERIC(10,2) NOT NULL DEFAULT 1000.00,
  settings         JSONB         NOT NULL DEFAULT '{}',
  created_at       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  UNIQUE (league_id, owner_id)
);

CREATE TABLE team_picks (
  id             SERIAL        PRIMARY KEY,
  team_id        INTEGER       NOT NULL REFERENCES teams(id)   ON DELETE CASCADE,
  player_id      INTEGER       NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  cost_at_draft  NUMERIC(10,2) NOT NULL,
  drafted_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  UNIQUE (team_id, player_id)
);
CREATE UNIQUE INDEX uix_player_one_team ON team_picks (player_id);

CREATE TABLE assignments (
  id          SERIAL        PRIMARY KEY,
  league_id   INTEGER       NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  name        VARCHAR(150)  NOT NULL,
  component   VARCHAR(50),
  max_score   NUMERIC(10,2) NOT NULL DEFAULT 100.00,
  weight      NUMERIC(5,2)  NOT NULL DEFAULT 1.00,
  due_date    DATE,
  created_by  INTEGER       NOT NULL REFERENCES users(id),
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE points (
  id             SERIAL        PRIMARY KEY,
  player_id      INTEGER       NOT NULL REFERENCES players(id)     ON DELETE CASCADE,
  assignment_id  INTEGER       NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  raw_score      NUMERIC(10,2),
  net_worth      NUMERIC(10,2),
  scored_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  points_earned  NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  UNIQUE (player_id, assignment_id)
);

CREATE TABLE submissions (
  id             SERIAL        PRIMARY KEY,
  assignment_id  INTEGER       NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  player_id      INTEGER       NOT NULL REFERENCES players(id)     ON DELETE CASCADE,
  submitted_by   INTEGER       NOT NULL REFERENCES users(id),
  evidence_url   TEXT          NOT NULL,
  raw_score      NUMERIC(10,2),
  status         VARCHAR(20)   NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by    INTEGER       REFERENCES users(id),
  review_note    TEXT,
  submitted_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  reviewed_at    TIMESTAMPTZ,
  UNIQUE (assignment_id, player_id)
);

CREATE TABLE scoring_rules (
  id               SERIAL       PRIMARY KEY,
  league_id        INTEGER      NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  points_per_grade JSONB        NOT NULL DEFAULT '{}',
  created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  UNIQUE (league_id)
);

CREATE TABLE scoring_categories (
  id         SERIAL        PRIMARY KEY,
  league_id  INTEGER       NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  name       VARCHAR(100)  NOT NULL,
  component  VARCHAR(50)   NOT NULL,
  weight     NUMERIC(5,4)  NOT NULL DEFAULT 0.0000,
  created_at TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  UNIQUE (league_id, component)
);

CREATE TABLE bonus_rules (
  id         SERIAL       PRIMARY KEY,
  league_id  INTEGER      NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  name       VARCHAR(100) NOT NULL,
  rule_type  VARCHAR(50)  NOT NULL,
  config     JSONB        NOT NULL DEFAULT '{}',
  active     BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE draft_sessions (
  id            SERIAL       PRIMARY KEY,
  league_id     INTEGER      NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  status        VARCHAR(20)  NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'active', 'paused', 'completed')),
  current_round INTEGER      NOT NULL DEFAULT 1,
  current_pick  INTEGER      NOT NULL DEFAULT 1,
  time_per_pick INTEGER      NOT NULL DEFAULT 60,
  rounds        INTEGER      NOT NULL DEFAULT 2,
  snake_draft   BOOLEAN      NOT NULL DEFAULT TRUE,
  auto_pick     BOOLEAN      NOT NULL DEFAULT FALSE,
  started_at    TIMESTAMPTZ,
  completed_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  UNIQUE (league_id)
);

CREATE TABLE draft_order (
  id                SERIAL       PRIMARY KEY,
  draft_session_id  INTEGER      NOT NULL REFERENCES draft_sessions(id) ON DELETE CASCADE,
  team_id           INTEGER      NOT NULL REFERENCES teams(id)          ON DELETE CASCADE,
  pick_number       INTEGER      NOT NULL,
  round_number      INTEGER      NOT NULL DEFAULT 1,
  picked_player_id  INTEGER      REFERENCES players(id) ON DELETE SET NULL,
  picked_at         TIMESTAMPTZ,
  UNIQUE (draft_session_id, pick_number, round_number)
);

CREATE TABLE watchlist (
  id        SERIAL      PRIMARY KEY,
  team_id   INTEGER     NOT NULL REFERENCES teams(id)   ON DELETE CASCADE,
  player_id INTEGER     NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  added_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (team_id, player_id)
);

CREATE TABLE notifications (
  id         SERIAL       PRIMARY KEY,
  user_id    INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  league_id   INTEGER      REFERENCES leagues(id) ON DELETE CASCADE,
  type       VARCHAR(50)  NOT NULL,
  recipient_role VARCHAR(20) NOT NULL DEFAULT 'participant'
                   CHECK (recipient_role IN ('participant', 'admin')),
  title      VARCHAR(200) NOT NULL,
  body       TEXT,
  action_url TEXT,
  metadata   JSONB        NOT NULL DEFAULT '{}',
  read       BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE activity_feed (
  id           SERIAL       PRIMARY KEY,
  league_id    INTEGER      NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  actor_id     INTEGER      REFERENCES users(id) ON DELETE SET NULL,
  action       VARCHAR(100) NOT NULL,
  entity_type  VARCHAR(50),
  entity_id    INTEGER,
  metadata     JSONB        NOT NULL DEFAULT '{}',
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE user_preferences (
  id                  SERIAL       PRIMARY KEY,
  user_id             INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email_notifications BOOLEAN      NOT NULL DEFAULT TRUE,
  push_notifications  BOOLEAN      NOT NULL DEFAULT TRUE,
  theme               VARCHAR(20)  NOT NULL DEFAULT 'light'
                        CHECK (theme IN ('light', 'dark', 'system')),
  created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  UNIQUE (user_id)
);

CREATE TABLE invitations (
  id               SERIAL       PRIMARY KEY,
  league_id        INTEGER      NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  invited_by       INTEGER      NOT NULL REFERENCES users(id),
  invited_user_id  INTEGER      REFERENCES users(id) ON DELETE SET NULL,
  email            VARCHAR(255) NOT NULL,
  invite_code      VARCHAR(64)  UNIQUE,
  status           VARCHAR(20)  NOT NULL DEFAULT 'pending'
                     CHECK (status IN ('pending', 'accepted', 'rejected', 'expired')),
  created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  expires_at       TIMESTAMPTZ
);

CREATE TABLE league_join_requests (
  id            SERIAL       PRIMARY KEY,
  league_id      INTEGER      NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  requester_id   INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status         VARCHAR(20)  NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  note           TEXT,
  reviewed_by    INTEGER      REFERENCES users(id),
  reviewed_at    TIMESTAMPTZ,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  UNIQUE (league_id, requester_id)
);

CREATE TABLE refresh_tokens (
  id         SERIAL       PRIMARY KEY,
  user_id    INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token      VARCHAR(512) UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ  NOT NULL,
  revoked    BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE password_reset_tokens (
  id         SERIAL       PRIMARY KEY,
  user_id    INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token      VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ  NOT NULL,
  used       BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);


---- SEED DATA ----

INSERT INTO users (id, username, email, password_hash, role, display_name, major, university, year) VALUES
(1, 'alice_ta',  'alice@example.com',  '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'league_admin', 'Alice (TA)',    'Computer Science',     'University of Calgary', 'graduate'),
(2, 'bob_ta',    'bob@example.com',    '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'league_admin', 'Bob (TA)',      'Software Engineering', 'University of Calgary', 'graduate'),
(3, 'carol',     'carol@example.com',  '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student',      'Carol Chen',   'Software Engineering', 'University of Calgary', 'junior'),
(4, 'david',     'david@example.com',  '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student',      'David Diaz',   'Computer Science',     'University of Calgary', 'junior'),
(5, 'emma',      'emma@example.com',   '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student',      'Emma Evans',   'Computer Science',     'University of Calgary', 'sophomore'),
(6, 'frank',     'frank@example.com',  '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student',      'Frank Foster', 'Software Engineering', 'University of Calgary', 'senior'),
(7, 'grace',     'grace@example.com',  '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student',      'Grace Green',  'Computer Science',     'University of Calgary', 'junior'),
(8, 'henry',     'henry@example.com',  '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student',      'Henry Hall',   'Software Engineering', 'University of Calgary', 'sophomore'),
(9, 'admin_demo', 'admin@university.edu', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'league_admin', 'Dr. Sarah Thompson', 'Computer Science', 'State University', 'faculty'),
(10, 'admin_existing_demo', 'admin.existing@university.edu', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'league_admin', 'Prof. Maya Patel', 'Software Engineering', 'State University', 'faculty'),
(11, 'student_demo', 'student@university.edu', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student', 'Alex Chen', 'Computer Science', 'State University', 'junior');

SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));

INSERT INTO leagues (id, name, admin_id, description, budget_limit, start_date, end_date, courses, visibility, invite_code, status) VALUES
(1, 'SENG 513 Fantasy League', 1, 'Fantasy league for SENG 513 Winter 2025', 1000.00, '2025-01-15', '2025-04-30', ARRAY['SENG 513'], 'private', 'SENG513-2025', 'active'),
(2, 'CPSC 441 Fantasy League', 2, 'Fantasy league for CPSC 441 Winter 2025',  800.00, '2025-01-15', '2025-04-30', ARRAY['CPSC 441'], 'private', 'CPSC441-2025', 'active');

SELECT setval('leagues_id_seq', (SELECT MAX(id) FROM leagues));

INSERT INTO players (id, league_id, user_id, display_name, course, component, valuation, total_points) VALUES
( 1, 1, 3, 'Carol Chen',   'SENG 513', 'assignment', 120.00,  85.00),
( 2, 1, 4, 'David Diaz',   'SENG 513', 'assignment',  95.00,  80.00),
( 3, 1, 5, 'Emma Evans',   'SENG 513', 'assignment', 115.00, 175.00),
( 4, 1, 6, 'Frank Foster', 'SENG 513', 'assignment',  80.00,  75.00),
( 5, 1, 7, 'Grace Green',  'SENG 513', 'assignment', 100.00, 186.00),
( 6, 1, 8, 'Henry Hall',   'SENG 513', 'assignment',  75.00,  70.00),
( 7, 2, 5, 'Emma Evans',   'CPSC 441', 'assignment', 115.00,   0.00),
( 8, 2, 6, 'Frank Foster', 'CPSC 441', 'assignment',  80.00,   0.00),
( 9, 2, 7, 'Grace Green',  'CPSC 441', 'assignment', 100.00,   0.00),
(10, 2, 8, 'Henry Hall',   'CPSC 441', 'assignment',  75.00,   0.00),
(11, 2, 3, 'Carol Chen',   'CPSC 441', 'assignment', 120.00,   0.00);

SELECT setval('players_id_seq', (SELECT MAX(id) FROM players));

INSERT INTO league_memberships (id, league_id, user_id, role, status, player_id) VALUES
( 1, 1, 1, 'admin',  'active', NULL),
(14, 1, 10, 'admin',  'active', NULL),
( 2, 1, 3, 'member', 'active',    1),
( 3, 1, 4, 'member', 'active',    2),
( 4, 1, 5, 'member', 'active',    3),
( 5, 1, 6, 'member', 'active',    4),
( 6, 1, 7, 'member', 'active',    5),
( 7, 1, 8, 'member', 'active',    6),
( 8, 2, 2, 'admin',  'active', NULL),
(15, 2, 10, 'admin',  'active', NULL),
( 9, 2, 5, 'member', 'active',    7),
(10, 2, 6, 'member', 'active',    8),
(11, 2, 7, 'member', 'active',    9),
(12, 2, 8, 'member', 'active',   10),
(13, 2, 3, 'member', 'active',   11);

SELECT setval('league_memberships_id_seq', (SELECT MAX(id) FROM league_memberships));

INSERT INTO teams (id, league_id, owner_id, name, budget_remaining) VALUES
(1, 1, 3, 'The Overachievers', 810.00),
(2, 1, 4, 'Average Heroes',    820.00),
(3, 1, 6, 'Stack Overflowers', 785.00),
(4, 2, 5, 'Code Crushers',     820.00),
(5, 2, 8, 'The Debuggers',     880.00);

SELECT setval('teams_id_seq', (SELECT MAX(id) FROM teams));

INSERT INTO team_picks (id, team_id, player_id, cost_at_draft) VALUES
(1, 1,  3, 100.00),
(2, 1,  6,  75.00),
(3, 2,  5,  90.00),
(4, 2,  4,  80.00),
(5, 3,  1, 120.00),
(6, 3,  2,  95.00),
(7, 4,  8,  80.00),
(8, 4,  9, 100.00),
(9, 5, 11, 120.00);

SELECT setval('team_picks_id_seq', (SELECT MAX(id) FROM team_picks));

INSERT INTO assignments (id, league_id, name, component, max_score, weight, due_date, created_by) VALUES
(1, 1, 'Quiz 1',       'quiz',       20.00, 1.00, '2025-02-15', 1),
(2, 1, 'Assignment 1', 'assignment', 100.00, 2.00, '2025-02-28', 1),
(3, 1, 'Midterm Exam', 'midterm',   100.00, 3.00, '2025-03-15', 1),
(4, 2, 'Lab 1',        'lab',        30.00, 1.00, '2025-02-20', 2),
(5, 2, 'Quiz 1',       'quiz',       25.00, 1.00, '2025-02-27', 2),
(6, 2, 'Assignment 1', 'assignment', 100.00, 2.00, '2025-03-10', 2);

SELECT setval('assignments_id_seq', (SELECT MAX(id) FROM assignments));

INSERT INTO points (id, player_id, assignment_id, raw_score, net_worth, points_earned, scored_at) VALUES
(1,  1, 1, 17.00, 120.00,  85.00, '2025-02-16'),
(2,  2, 1, 16.00,  95.00,  80.00, '2025-02-16'),
(3,  3, 1, 18.00, 100.00,  90.00, '2025-02-16'),
(4,  4, 1, 15.00,  80.00,  75.00, '2025-02-16'),
(5,  5, 1, 19.00,  90.00,  95.00, '2025-02-16'),
(6,  6, 1, 14.00,  75.00,  70.00, '2025-02-16'),
(7,  3, 2, 85.00, 115.00,  85.00, '2025-03-01'),
(8,  5, 2, 91.00, 100.00,  91.00, '2025-03-01');

SELECT setval('points_id_seq', (SELECT MAX(id) FROM points));

INSERT INTO submissions (id, assignment_id, player_id, submitted_by, evidence_url, raw_score, status, reviewed_by, submitted_at, reviewed_at) VALUES
(1, 1, 1, 3, 'https://onedrive.example.com/carol/quiz-1-proof', 17.00, 'approved', 1, '2025-02-15 10:00:00+00', '2025-02-15 14:00:00+00'),
(2, 3, 3, 5, 'https://onedrive.example.com/emma/midterm-proof', 88.00, 'pending',  NULL, '2025-03-16 09:00:00+00', NULL);

SELECT setval('submissions_id_seq', (SELECT MAX(id) FROM submissions));

INSERT INTO scoring_rules (id, league_id, points_per_grade) VALUES
(1, 1, '{"A+": 100, "A": 90, "B+": 80, "B": 70, "C+": 60, "C": 50, "D": 40, "F": 0}'),
(2, 2, '{"A+": 100, "A": 90, "B+": 80, "B": 70, "C+": 60, "C": 50, "D": 40, "F": 0}');

SELECT setval('scoring_rules_id_seq', (SELECT MAX(id) FROM scoring_rules));

INSERT INTO scoring_categories (id, league_id, name, component, weight) VALUES
(1, 1, 'Assignments', 'assignment', 0.4000),
(2, 1, 'Quizzes',     'quiz',       0.2000),
(3, 1, 'Midterms',    'midterm',    0.3000),
(4, 1, 'Labs',        'lab',        0.1000),
(5, 2, 'Assignments', 'assignment', 0.4000),
(6, 2, 'Quizzes',     'quiz',       0.2000),
(7, 2, 'Midterms',    'midterm',    0.3000),
(8, 2, 'Labs',        'lab',        0.1000);

SELECT setval('scoring_categories_id_seq', (SELECT MAX(id) FROM scoring_categories));

INSERT INTO bonus_rules (id, league_id, name, rule_type, config) VALUES
(1, 1, 'Perfect Score',      'perfect_score',      '{"multiplier": 1.5}'),
(2, 1, 'Consistency Streak', 'consistency_streak', '{"streak": 3, "bonus_points": 10}'),
(3, 2, 'Perfect Score',      'perfect_score',      '{"multiplier": 1.5}');

SELECT setval('bonus_rules_id_seq', (SELECT MAX(id) FROM bonus_rules));

INSERT INTO draft_sessions (id, league_id, status, current_round, current_pick, time_per_pick, rounds, snake_draft, started_at, completed_at) VALUES
(1, 1, 'completed', 2, 6, 60, 2, TRUE, '2025-01-20 18:00:00+00', '2025-01-20 19:30:00+00'),
(2, 2, 'completed', 1, 3, 60, 1, TRUE, '2025-01-21 18:00:00+00', '2025-01-21 18:45:00+00');

SELECT setval('draft_sessions_id_seq', (SELECT MAX(id) FROM draft_sessions));

INSERT INTO draft_order (id, draft_session_id, team_id, pick_number, round_number, picked_player_id, picked_at) VALUES
(1, 1, 1, 1, 1,  3, '2025-01-20 18:05:00+00'),
(2, 1, 2, 2, 1,  5, '2025-01-20 18:10:00+00'),
(3, 1, 3, 3, 1,  1, '2025-01-20 18:15:00+00'),
(4, 1, 3, 4, 2,  2, '2025-01-20 18:20:00+00'),
(5, 1, 2, 5, 2,  4, '2025-01-20 18:25:00+00'),
(6, 1, 1, 6, 2,  6, '2025-01-20 18:30:00+00'),
(7, 2, 4, 1, 1,  8, '2025-01-21 18:05:00+00'),
(8, 2, 5, 2, 1, 11, '2025-01-21 18:10:00+00'),
(9, 2, 4, 3, 2,  9, '2025-01-21 18:15:00+00');

SELECT setval('draft_order_id_seq', (SELECT MAX(id) FROM draft_order));

INSERT INTO watchlist (id, team_id, player_id) VALUES
(1, 1,  1),
(2, 2,  3),
(3, 4, 10);

SELECT setval('watchlist_id_seq', (SELECT MAX(id) FROM watchlist));

INSERT INTO invitations (id, league_id, invited_by, invited_user_id, email, status) VALUES
(1, 1, 1, NULL, 'newstudent@example.com', 'pending'),
(2, 2, 2, NULL, 'another@example.com',   'accepted'),
(3, 1, 10, 11, 'student@university.edu', 'pending');

SELECT setval('invitations_id_seq', (SELECT MAX(id) FROM invitations));

INSERT INTO league_join_requests (id, league_id, requester_id, status, note, created_at) VALUES
(1, 1, 11, 'pending', 'I would like to join the SENG 513 league this semester.', '2025-01-22 15:30:00+00');

SELECT setval('league_join_requests_id_seq', (SELECT MAX(id) FROM league_join_requests));

INSERT INTO notifications (id, user_id, league_id, type, recipient_role, title, body, action_url, metadata, read) VALUES
(1, 3, 1, 'grade_approved',      'participant', 'Submission Approved',  'Your Quiz 1 submission was approved.', '/notifications', '{}', TRUE),
(2, 5, 1, 'draft_status',        'participant', 'Draft Started',        'The SENG 513 Fantasy League draft is now live.', '/notifications', '{"status": "active"}', TRUE),
(3, 4, 2, 'league_invite',       'participant', 'League Invitation',    'You have been invited to join CPSC 441 Fantasy League.', '/notifications', '{}', FALSE),
(4, 1, 10, 'league_join_request', 'admin',       'Join Request Pending', 'Alex Chen requested to join SENG 513 Fantasy League.', '/admin', '{"request_id": 1, "requester_id": 11}', FALSE);

SELECT setval('notifications_id_seq', (SELECT MAX(id) FROM notifications));

INSERT INTO activity_feed (id, league_id, actor_id, action, entity_type, entity_id, metadata) VALUES
(1, 1, 3, 'draft_pick',          'player',     3, '{"player_name": "Emma Evans",  "team_name": "The Overachievers"}'),
(2, 1, 1, 'submission_approved', 'submission', 1, '{"player_name": "Carol Chen",  "assignment": "Quiz 1"}'),
(3, 2, 5, 'draft_pick',          'player',     8, '{"player_name": "Frank Foster","team_name": "Code Crushers"}');

SELECT setval('activity_feed_id_seq', (SELECT MAX(id) FROM activity_feed));

INSERT INTO user_preferences (id, user_id) VALUES
(1, 1), (2, 2), (3, 3), (4, 4), (5, 5), (6, 6), (7, 7), (8, 8);

SELECT setval('user_preferences_id_seq', (SELECT MAX(id) FROM user_preferences));
