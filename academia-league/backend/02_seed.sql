-- Fixed primary keys: running this on an already-seeded DB causes duplicate-key errors.
-- Fresh data: `docker compose down -v` then `docker compose up -d` (init runs 01_schema + 02_seed once).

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
(11, 'student_demo', 'student@university.edu', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student', 'Alex Chen', 'Computer Science', 'State University', 'junior'),
(12, 'nina', 'nina@example.com', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student', 'Nina Noor', 'Software Engineering', 'University of Calgary', 'junior'),
(13, 'omar', 'omar@example.com', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student', 'Omar Osei', 'Software Engineering', 'University of Calgary', 'junior'),
(14, 'priya', 'priya@example.com', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student', 'Priya Patel', 'Software Engineering', 'University of Calgary', 'sophomore'),
(15, 'quentin', 'quentin@example.com', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student', 'Quentin Quaye', 'Computer Engineering', 'University of Calgary', 'junior'),
(16, 'rachel', 'rachel@example.com', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student', 'Rachel Roy', 'Software Engineering', 'University of Calgary', 'senior'),
(17, 'samir', 'samir@example.com', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student', 'Samir Singh', 'Software Engineering', 'University of Calgary', 'junior'),
(18, 'tara', 'tara@example.com', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student', 'Tara Tran', 'Software Engineering', 'University of Calgary', 'junior');

SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));

INSERT INTO leagues (id, name, admin_id, description, budget_limit, start_date, end_date, courses, visibility, invite_code, status) VALUES
(1, 'SENG 513 Fantasy League', 1, 'Fantasy league for SENG 513 Winter 2025', 1000.00, '2025-01-15', '2025-04-30', '{"SENG 513"}', 'private', 'SENG513-2025', 'active'),
(2, 'CPSC 441 Fantasy League', 2, 'Fantasy league for CPSC 441 Winter 2025',  800.00, '2025-01-15', '2025-04-30', '{"CPSC 441"}', 'private', 'CPSC441-2025', 'active'),
(3, 'ENSF 300 Product League', 9, 'Demo league for ENSF 300 team and roster flows', 1200.00, '2026-01-12', '2026-04-20', '{"ENSF 300"}', 'private', 'ENSF300-2026', 'active');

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
(11, 2, 3, 'Carol Chen',   'CPSC 441', 'assignment', 120.00,   0.00),
(12, 1, 11, 'Alex Chen',   'SENG 513', 'assignment', 100.00,   0.00),
(13, 3, 11, 'Alex Chen',   'ENSF 300', 'assignment', 130.00,  92.00),
(14, 3, 12, 'Nina Noor',   'ENSF 300', 'assignment', 125.00, 104.00),
(15, 3, 13, 'Omar Osei',   'ENSF 300', 'assignment', 118.00,  88.00),
(16, 3, 14, 'Priya Patel', 'ENSF 300', 'assignment', 122.00,  95.00),
(17, 3, 15, 'Quentin Quaye', 'ENSF 300', 'assignment', 110.00,  81.00);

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
(13, 2, 3, 'member', 'active',   11),
(16, 1, 11, 'member', 'active',   12),
(17, 3, 9,  'admin',  'active', NULL),
(18, 3, 11, 'member', 'active',   13),
(19, 3, 12, 'member', 'active',   14),
(20, 3, 13, 'member', 'active',   15),
(21, 3, 14, 'member', 'active',   16),
(22, 3, 15, 'member', 'active',   17);

SELECT setval('league_memberships_id_seq', (SELECT MAX(id) FROM league_memberships));

INSERT INTO teams (id, league_id, owner_id, name, budget_remaining) VALUES
(1, 1, 3, 'The Overachievers', 810.00),
(2, 1, 4, 'Average Heroes',    820.00),
(3, 1, 6, 'Stack Overflowers', 785.00),
(4, 2, 5, 'Code Crushers',     820.00),
(5, 2, 8, 'The Debuggers',     880.00),
(6, 3, 11, 'Sprint Scholars',  910.00),
(7, 3, 12, 'Studio Six',       905.00);

SELECT setval('teams_id_seq', (SELECT MAX(id) FROM teams));

UPDATE league_memberships SET team_id = 1, team_role = 'captain' WHERE league_id = 1 AND user_id = 3;
UPDATE league_memberships SET team_id = 2, team_role = 'captain' WHERE league_id = 1 AND user_id = 4;
UPDATE league_memberships SET team_id = 3, team_role = 'captain' WHERE league_id = 1 AND user_id = 6;
UPDATE league_memberships SET team_id = 4, team_role = 'captain' WHERE league_id = 2 AND user_id = 5;
UPDATE league_memberships SET team_id = 5, team_role = 'captain' WHERE league_id = 2 AND user_id = 8;
UPDATE league_memberships SET team_id = 1, team_role = 'member' WHERE league_id = 1 AND user_id = 5;
UPDATE league_memberships SET team_id = 1, team_role = 'member' WHERE league_id = 1 AND user_id = 7;
UPDATE league_memberships SET team_id = 2, team_role = 'member' WHERE league_id = 1 AND user_id = 8;
UPDATE league_memberships SET team_id = 3, team_role = 'member' WHERE league_id = 1 AND user_id = 11;
UPDATE league_memberships SET team_id = 4, team_role = 'member' WHERE league_id = 2 AND user_id = 6;
UPDATE league_memberships SET team_id = 4, team_role = 'member' WHERE league_id = 2 AND user_id = 7;
UPDATE league_memberships SET team_id = 5, team_role = 'member' WHERE league_id = 2 AND user_id = 3;
UPDATE league_memberships SET team_id = 6, team_role = 'captain' WHERE league_id = 3 AND user_id = 11;
UPDATE league_memberships SET team_id = 7, team_role = 'captain' WHERE league_id = 3 AND user_id = 12;
UPDATE league_memberships SET team_id = 6, team_role = 'member' WHERE league_id = 3 AND user_id = 13;
UPDATE league_memberships SET team_id = 6, team_role = 'member' WHERE league_id = 3 AND user_id = 14;
UPDATE league_memberships SET team_id = 7, team_role = 'member' WHERE league_id = 3 AND user_id = 15;

INSERT INTO team_picks (id, team_id, player_id, cost_at_draft, drafted_at) VALUES
(1, 1,  3, 100.00, '2025-01-20 18:05:00+00'),
(2, 1,  6,  75.00, '2025-01-20 18:30:00+00'),
(3, 2,  5,  90.00, '2025-01-20 18:10:00+00'),
(4, 2,  4,  80.00, '2025-01-20 18:25:00+00'),
(5, 3,  1, 120.00, '2025-01-20 18:15:00+00'),
(6, 3,  2,  95.00, '2025-01-20 18:20:00+00'),
(7, 4,  8,  80.00, '2025-01-21 18:05:00+00'),
(8, 4,  9, 100.00, '2025-01-21 18:15:00+00'),
(9, 5, 11, 120.00, '2025-01-21 18:10:00+00'),
(10, 6, 13, 120.00, '2026-01-20 18:05:00+00'),
(11, 6, 15, 115.00, '2026-01-20 18:15:00+00'),
(12, 6, 16, 118.00, '2026-01-20 18:20:00+00'),
(13, 7, 14, 125.00, '2026-01-20 18:10:00+00'),
(14, 7, 17, 110.00, '2026-01-20 18:25:00+00');

SELECT setval('team_picks_id_seq', (SELECT MAX(id) FROM team_picks));

INSERT INTO assignments (id, league_id, name, course_tag, component, max_score, weight, due_date, created_by) VALUES
(1, 1, 'Quiz 1',       'CS 301', 'quiz',       20.00, 1.00, '2025-02-15', 1),
(2, 1, 'Assignment 1', 'CS 301', 'assignment', 100.00, 2.00, '2025-02-28', 1),
(3, 1, 'Midterm Exam', 'MATH 240', 'midterm',   100.00, 3.00, '2025-03-15', 1),
(4, 2, 'Lab 1',        'CS 290', 'lab',        30.00, 1.00, '2025-02-20', 2),
(5, 2, 'Quiz 1',       'CS 301', 'quiz',       25.00, 1.00, '2025-02-27', 2),
(6, 2, 'Assignment 1', 'MATH 240', 'assignment', 100.00, 2.00, '2025-03-10', 2),
(7, 3, 'Concept Pitch', 'PHYS 201', 'project', 100.00, 2.00, '2026-02-15', 9),
(8, 3, 'Prototype Review', 'MATH 241', 'project', 100.00, 2.50, '2026-03-12', 9),
(9, 3, 'Team Demo', 'CHEM 201', 'presentation', 100.00, 3.00, '2026-04-08', 9);

SELECT setval('assignments_id_seq', (SELECT MAX(id) FROM assignments));

INSERT INTO points (id, team_id, player_id, assignment_id, raw_score, net_worth, points_earned, scored_at) VALUES
(1,  3,  1, 1, 17.00, 120.00,  85.00, '2025-02-16'),
(2,  3,  2, 1, 16.00,  95.00,  80.00, '2025-02-16'),
(3,  1,  3, 1, 18.00, 100.00,  90.00, '2025-02-16'),
(4,  2,  4, 1, 15.00,  80.00,  75.00, '2025-02-16'),
(5,  2,  5, 1, 19.00,  90.00,  95.00, '2025-02-16'),
(6,  1,  6, 1, 14.00,  75.00,  70.00, '2025-02-16'),
(7,  1,  3, 2, 85.00, 115.00,  85.00, '2025-03-01'),
(8,  2,  5, 2, 91.00, 100.00,  91.00, '2025-03-01'),
(9,  6, 13, 7, 88.00, 130.00,  92.00, '2026-02-16'),
(10, 7, 14, 7, 93.00, 125.00, 104.00, '2026-02-16'),
(11, 6, 15, 7, 84.00, 118.00,  88.00, '2026-02-16'),
(12, 6, 16, 8, 86.00, 122.00,  95.00, '2026-03-13'),
(13, 7, 17, 8, 80.00, 110.00,  81.00, '2026-03-13');

SELECT setval('points_id_seq', (SELECT MAX(id) FROM points));

INSERT INTO submissions (id, assignment_id, player_id, submitted_by, evidence_url, raw_score, status, reviewed_by, submitted_at, reviewed_at) VALUES
(1, 1, 1, 3, 'https://onedrive.example.com/carol/quiz-1-proof', 17.00, 'approved', 1, '2025-02-15 10:00:00+00', '2025-02-15 14:00:00+00'),
(2, 3, 3, 5, 'https://onedrive.example.com/emma/midterm-proof', 88.00, 'pending',  NULL, '2025-03-16 09:00:00+00', NULL),
(3, 2, 12, 11, 'https://example.com/student-demo/assignment-1-proof', 92.00, 'approved', 1, '2025-03-02 10:00:00+00', '2025-03-02 15:00:00+00'),
(4, 8, 13, 11, 'https://example.com/ensf300/alex-prototype-review.pdf', 94.00, 'pending', NULL, '2026-03-12 17:00:00+00', NULL);

SELECT setval('submissions_id_seq', (SELECT MAX(id) FROM submissions));

INSERT INTO scoring_rules (id, league_id, points_per_grade) VALUES
(1, 1, '{"A+": 10, "A": 10, "A-": 5, "B+": 5, "B": 0, "B-": -5, "C+": -5, "C": -10, "C-": -10, "D": -15, "F": -20}'),
(2, 2, '{"A+": 10, "A": 10, "A-": 5, "B+": 5, "B": 0, "B-": -5, "C+": -5, "C": -10, "C-": -10, "D": -15, "F": -20}'),
(3, 3, '{"A+": 10, "A": 10, "A-": 5, "B+": 5, "B": 0, "B-": -5, "C+": -5, "C": -10, "C-": -10, "D": -15, "F": -20}');

SELECT setval('scoring_rules_id_seq', (SELECT MAX(id) FROM scoring_rules));

INSERT INTO scoring_categories (id, league_id, name, component, weight) VALUES
(1, 1, 'League Grade Multiplier', 'league_multiplier', 1.0000),
(2, 2, 'League Grade Multiplier', 'league_multiplier', 1.0000),
(3, 3, 'League Grade Multiplier', 'league_multiplier', 1.0000);

SELECT setval('scoring_categories_id_seq', (SELECT MAX(id) FROM scoring_categories));

SELECT setval('bonus_rules_id_seq', 1, false);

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
(3, 1, 10, 11, 'student@university.edu', 'pending'),
(4, 3, 9, 17, 'samir@example.com', 'pending');

SELECT setval('invitations_id_seq', (SELECT MAX(id) FROM invitations));

INSERT INTO league_join_requests (id, league_id, requester_id, status, note, created_at) VALUES
(1, 1, 11, 'pending', 'I would like to join the SENG 513 league this semester.', '2025-01-22 15:30:00+00'),
(2, 3, 16, 'pending', 'I am in ENSF 300 this term and would like to join the product league.', '2026-02-10 12:00:00+00');

SELECT setval('league_join_requests_id_seq', (SELECT MAX(id) FROM league_join_requests));

INSERT INTO notifications (id, user_id, league_id, type, recipient_role, title, body, action_url, metadata, is_read) VALUES
(1, 3, 1, 'grade_approved',      'participant', 'Submission Approved',  'Your Quiz 1 submission was approved.', '/notifications', '{}', TRUE),
(2, 5, 1, 'draft_status',        'participant', 'Draft Started',        'The SENG 513 Fantasy League draft is now live.', '/notifications', '{"status": "active"}', TRUE),
(3, 4, 2, 'league_invite',       'participant', 'League Invitation',    'You have been invited to join CPSC 441 Fantasy League.', '/notifications', '{}', FALSE),
(4, 1, 1, 'league_join_request', 'admin',       'Join Request Pending', 'Alex Chen requested to join SENG 513 Fantasy League.', '/admin', '{"request_id": 1, "requester_id": 11}', FALSE),
(5, 11, 1, 'grade_approved',     'participant', 'Submission approved',  'Your Assignment 1 evidence was approved in SENG 513 Fantasy League.', '/activity', '{}', FALSE),
(6, 9, 3, 'league_join_request', 'admin',       'Join Request Pending', 'Rachel Roy requested to join ENSF 300 Product League.', '/admin', '{"request_id": 2, "requester_id": 16}', FALSE),
(7, 17, 3, 'league_invite',      'participant', 'League Invitation',    'You have been invited to join ENSF 300 Product League.', '/notifications', '{"league_id": 3}', FALSE),
(8, 11, 3, 'draft_status',       'participant', 'Draft Controls Updated', 'Draft controls were updated for ENSF 300 Product League.', '/notifications', '{"status": "scheduled"}', FALSE);

SELECT setval('notifications_id_seq', (SELECT MAX(id) FROM notifications));

INSERT INTO activity_feed (id, league_id, actor_id, action, entity_type, entity_id, metadata) VALUES
(1, 1, 3, 'draft_pick',          'player',     3, '{"player_name": "Emma Evans",  "team_name": "The Overachievers"}'),
(2, 1, 1, 'submission_approved', 'submission', 1, '{"player_name": "Carol Chen",  "assignment": "Quiz 1"}'),
(3, 2, 5, 'draft_pick',          'player',     8, '{"player_name": "Frank Foster","team_name": "Code Crushers"}'),
(4, 3, 16, 'join_request_submitted', 'league_join_request', 2, '{"requester_name": "Rachel Roy"}'),
(5, 3, 9, 'invitation_sent', 'invitation', 4, '{"invitee_email": "samir@example.com"}'),
(6, 3, 11, 'submission_pending', 'submission', 4, '{"player_name": "Alex Chen", "assignment": "Prototype Review"}');

SELECT setval('activity_feed_id_seq', (SELECT MAX(id) FROM activity_feed));

INSERT INTO user_preferences (id, user_id) VALUES
(1, 1), (2, 2), (3, 3), (4, 4), (5, 5), (6, 6), (7, 7), (8, 8), (9, 11), (10, 12), (11, 13), (12, 14), (13, 15), (14, 16), (15, 17), (16, 18);

SELECT setval('user_preferences_id_seq', (SELECT MAX(id) FROM user_preferences));

INSERT INTO user_courses (user_id, course_name) VALUES
(3, 'SENG 513'),
(4, 'SENG 513'),
(5, 'SENG 513'),
(6, 'SENG 513'),
(7, 'SENG 513'),
(8, 'SENG 513'),
(11, 'SENG 513'),
(5, 'CPSC 441'),
(6, 'CPSC 441'),
(7, 'CPSC 441'),
(8, 'CPSC 441'),
(3, 'CPSC 441'),
(11, 'ENSF 300'),
(12, 'ENSF 300'),
(13, 'ENSF 300'),
(14, 'ENSF 300'),
(15, 'ENSF 300'),
(16, 'ENSF 300'),
(17, 'ENSF 300'),
(18, 'ENSF 300');

SELECT setval('user_courses_id_seq', (SELECT MAX(id) FROM user_courses));
