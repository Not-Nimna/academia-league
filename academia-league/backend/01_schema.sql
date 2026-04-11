DROP INDEX  IF EXISTS uix_team_pick_active_team_player;
DROP INDEX  IF EXISTS uix_player_one_team_active;
DROP INDEX  IF EXISTS idx_team_picks_active_team;
DROP INDEX  IF EXISTS idx_points_team_scored_at;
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
DROP TABLE  IF EXISTS user_courses          CASCADE;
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
  show_gpa_on_profile   BOOLEAN       NOT NULL DEFAULT TRUE,
  allow_league_invitations BOOLEAN    NOT NULL DEFAULT TRUE,
  selected_mode         VARCHAR(20)   NOT NULL DEFAULT 'participant'
                          CHECK (selected_mode IN ('participant', 'admin')),
  created_at            TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE user_courses (
  id          SERIAL       PRIMARY KEY,
  user_id     INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_name VARCHAR(150) NOT NULL,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, course_name)
);

CREATE TABLE leagues (
  id             SERIAL        PRIMARY KEY,
  name           VARCHAR(100)  NOT NULL,
  admin_id       INTEGER       NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  description    TEXT,
  max_teams      INTEGER       NOT NULL DEFAULT 20,
  max_roster_size INTEGER       NOT NULL DEFAULT 5,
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

ALTER TABLE league_memberships
  ADD COLUMN team_id INTEGER REFERENCES teams(id) ON DELETE SET NULL,
  ADD COLUMN team_role VARCHAR(20) CHECK (team_role IN ('captain', 'member'));

CREATE TABLE team_picks (
  id             SERIAL        PRIMARY KEY,
  team_id        INTEGER       NOT NULL REFERENCES teams(id)   ON DELETE CASCADE,
  player_id      INTEGER       NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  cost_at_draft  NUMERIC(10,2) NOT NULL,
  drafted_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  released_at    TIMESTAMPTZ
);
CREATE UNIQUE INDEX uix_team_pick_active_team_player
  ON team_picks (team_id, player_id)
  WHERE released_at IS NULL;
CREATE UNIQUE INDEX uix_player_one_team_active
  ON team_picks (player_id)
  WHERE released_at IS NULL;
CREATE INDEX idx_team_picks_active_team
  ON team_picks (team_id)
  WHERE released_at IS NULL;

CREATE TABLE assignments (
  id          SERIAL        PRIMARY KEY,
  league_id   INTEGER       NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  name        VARCHAR(150)  NOT NULL,
  course_tag  VARCHAR(100),
  component   VARCHAR(50),
  max_score   NUMERIC(10,2) NOT NULL DEFAULT 100.00,
  weight      NUMERIC(5,2)  NOT NULL DEFAULT 1.00,
  due_date    DATE,
  created_by  INTEGER       NOT NULL REFERENCES users(id),
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE points (
  id             SERIAL        PRIMARY KEY,
  team_id        INTEGER       REFERENCES teams(id)       ON DELETE SET NULL,
  player_id      INTEGER       NOT NULL REFERENCES players(id)     ON DELETE CASCADE,
  assignment_id  INTEGER       NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  raw_score      NUMERIC(10,2),
  net_worth      NUMERIC(10,2),
  scored_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  points_earned  NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  UNIQUE (player_id, assignment_id)
);
CREATE INDEX idx_points_team_scored_at ON points (team_id, scored_at);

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
  weight     NUMERIC(7,2)  NOT NULL DEFAULT 0.00,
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
  id             SERIAL       PRIMARY KEY,
  user_id        INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  league_id      INTEGER      REFERENCES leagues(id) ON DELETE CASCADE,
  type           VARCHAR(50)  NOT NULL,
  recipient_role VARCHAR(20)  NOT NULL DEFAULT 'participant'
                   CHECK (recipient_role IN ('participant', 'admin')),
  title          VARCHAR(200) NOT NULL,
  body           TEXT,
  action_url     TEXT,
  metadata       JSONB        NOT NULL DEFAULT '{}',
  is_read        BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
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
  profile_private     BOOLEAN      NOT NULL DEFAULT FALSE,
  show_gpa_on_profile BOOLEAN      NOT NULL DEFAULT TRUE,
  allow_league_invitations BOOLEAN NOT NULL DEFAULT TRUE,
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
  league_id     INTEGER      NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  requester_id  INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status        VARCHAR(20)  NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  note          TEXT,
  reviewed_by   INTEGER      REFERENCES users(id),
  reviewed_at   TIMESTAMPTZ,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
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
