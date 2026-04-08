--
-- PostgreSQL database dump
--

\restrict CcwMbzKAOd9dUYD5IhymyRnITJekrYnHFhFTdHPLBsy6WioiBdy5z4aklr5UdQF

-- Dumped from database version 16.13 (Debian 16.13-1.pgdg13+1)
-- Dumped by pg_dump version 16.13 (Debian 16.13-1.pgdg13+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.users (id, username, email, password_hash, role, display_name, avatar_url, major, university, year, bio, notifications_enabled, profile_private, created_at) VALUES (1, 'alice_ta', 'alice@example.com', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'league_admin', 'Alice (TA)', NULL, 'Computer Science', 'University of Calgary', 'graduate', NULL, true, false, '2026-04-08 22:26:08.634423+00');
INSERT INTO public.users (id, username, email, password_hash, role, display_name, avatar_url, major, university, year, bio, notifications_enabled, profile_private, created_at) VALUES (2, 'bob_ta', 'bob@example.com', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'league_admin', 'Bob (TA)', NULL, 'Software Engineering', 'University of Calgary', 'graduate', NULL, true, false, '2026-04-08 22:26:08.634423+00');
INSERT INTO public.users (id, username, email, password_hash, role, display_name, avatar_url, major, university, year, bio, notifications_enabled, profile_private, created_at) VALUES (3, 'carol', 'carol@example.com', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student', 'Carol Chen', NULL, 'Software Engineering', 'University of Calgary', 'junior', NULL, true, false, '2026-04-08 22:26:08.634423+00');
INSERT INTO public.users (id, username, email, password_hash, role, display_name, avatar_url, major, university, year, bio, notifications_enabled, profile_private, created_at) VALUES (4, 'david', 'david@example.com', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student', 'David Diaz', NULL, 'Computer Science', 'University of Calgary', 'junior', NULL, true, false, '2026-04-08 22:26:08.634423+00');
INSERT INTO public.users (id, username, email, password_hash, role, display_name, avatar_url, major, university, year, bio, notifications_enabled, profile_private, created_at) VALUES (5, 'emma', 'emma@example.com', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student', 'Emma Evans', NULL, 'Computer Science', 'University of Calgary', 'sophomore', NULL, true, false, '2026-04-08 22:26:08.634423+00');
INSERT INTO public.users (id, username, email, password_hash, role, display_name, avatar_url, major, university, year, bio, notifications_enabled, profile_private, created_at) VALUES (6, 'frank', 'frank@example.com', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student', 'Frank Foster', NULL, 'Software Engineering', 'University of Calgary', 'senior', NULL, true, false, '2026-04-08 22:26:08.634423+00');
INSERT INTO public.users (id, username, email, password_hash, role, display_name, avatar_url, major, university, year, bio, notifications_enabled, profile_private, created_at) VALUES (7, 'grace', 'grace@example.com', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student', 'Grace Green', NULL, 'Computer Science', 'University of Calgary', 'junior', NULL, true, false, '2026-04-08 22:26:08.634423+00');
INSERT INTO public.users (id, username, email, password_hash, role, display_name, avatar_url, major, university, year, bio, notifications_enabled, profile_private, created_at) VALUES (8, 'henry', 'henry@example.com', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student', 'Henry Hall', NULL, 'Software Engineering', 'University of Calgary', 'sophomore', NULL, true, false, '2026-04-08 22:26:08.634423+00');
INSERT INTO public.users (id, username, email, password_hash, role, display_name, avatar_url, major, university, year, bio, notifications_enabled, profile_private, created_at) VALUES (9, 'admin_demo', 'admin@university.edu', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'league_admin', 'Dr. Sarah Thompson', NULL, 'Computer Science', 'State University', 'faculty', NULL, true, false, '2026-04-08 22:26:08.634423+00');
INSERT INTO public.users (id, username, email, password_hash, role, display_name, avatar_url, major, university, year, bio, notifications_enabled, profile_private, created_at) VALUES (10, 'admin_existing_demo', 'admin.existing@university.edu', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'league_admin', 'Prof. Maya Patel', NULL, 'Software Engineering', 'State University', 'faculty', NULL, true, false, '2026-04-08 22:26:08.634423+00');
INSERT INTO public.users (id, username, email, password_hash, role, display_name, avatar_url, major, university, year, bio, notifications_enabled, profile_private, created_at) VALUES (11, 'student_demo', 'student@university.edu', '$2b$10$BV5l5alXdfowcnnoxXWJXeSgINj/jco.fC.YfM085UEjmgkC/87Tq', 'student', 'Alex Chen', NULL, 'Computer Science', 'State University', 'junior', NULL, true, false, '2026-04-08 22:26:08.634423+00');
INSERT INTO public.users (id, username, email, password_hash, role, display_name, avatar_url, major, university, year, bio, notifications_enabled, profile_private, created_at) VALUES (12, 'minhazhamim10@gmail.com', 'minhazhamim10@gmail.com', '$2b$10$ovqk/ris1HBowhNOynD/8ufnKEthP0iB37FRcTFVcBydX6LfqJxSa', 'student', 'Minhaz', NULL, NULL, NULL, NULL, NULL, true, false, '2026-04-08 22:26:39.755141+00');
INSERT INTO public.users (id, username, email, password_hash, role, display_name, avatar_url, major, university, year, bio, notifications_enabled, profile_private, created_at) VALUES (13, 'jordan_lee', 'jordan@example.com', 'x', 'student', 'Jordan Lee', NULL, NULL, NULL, NULL, NULL, true, false, '2026-04-08 22:36:21.201445+00');
INSERT INTO public.users (id, username, email, password_hash, role, display_name, avatar_url, major, university, year, bio, notifications_enabled, profile_private, created_at) VALUES (14, 'taylor_kim', 'taylor@example.com', 'x', 'student', 'Taylor Kim', NULL, NULL, NULL, NULL, NULL, true, false, '2026-04-08 22:36:21.201445+00');
INSERT INTO public.users (id, username, email, password_hash, role, display_name, avatar_url, major, university, year, bio, notifications_enabled, profile_private, created_at) VALUES (15, 'sam_wright', 'sam@example.com', 'x', 'student', 'Sam Wright', NULL, NULL, NULL, NULL, NULL, true, false, '2026-04-08 22:36:21.201445+00');


--
-- Data for Name: leagues; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.leagues (id, name, admin_id, description, max_teams, budget_limit, start_date, end_date, courses, visibility, invite_code, scoring_model, status, created_at) VALUES (1, 'SENG 513 Fantasy League', 1, 'Fantasy league for SENG 513 Winter 2025', 20, 1000.00, '2025-01-15', '2025-04-30', '{"SENG 513"}', 'private', 'SENG513-2025', 'weighted_average', 'active', '2026-04-08 22:26:08.640357+00');
INSERT INTO public.leagues (id, name, admin_id, description, max_teams, budget_limit, start_date, end_date, courses, visibility, invite_code, scoring_model, status, created_at) VALUES (2, 'CPSC 441 Fantasy League', 2, 'Fantasy league for CPSC 441 Winter 2025', 20, 800.00, '2025-01-15', '2025-04-30', '{"CPSC 441"}', 'private', 'CPSC441-2025', 'weighted_average', 'active', '2026-04-08 22:26:08.640357+00');


--
-- Data for Name: activity_feed; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.activity_feed (id, league_id, actor_id, action, entity_type, entity_id, metadata, created_at) VALUES (1, 1, 3, 'draft_pick', 'player', 3, '{"team_name": "The Overachievers", "player_name": "Emma Evans"}', '2026-04-08 22:26:08.669894+00');
INSERT INTO public.activity_feed (id, league_id, actor_id, action, entity_type, entity_id, metadata, created_at) VALUES (2, 1, 1, 'submission_approved', 'submission', 1, '{"assignment": "Quiz 1", "player_name": "Carol Chen"}', '2026-04-08 22:26:08.669894+00');
INSERT INTO public.activity_feed (id, league_id, actor_id, action, entity_type, entity_id, metadata, created_at) VALUES (3, 2, 5, 'draft_pick', 'player', 8, '{"team_name": "Code Crushers", "player_name": "Frank Foster"}', '2026-04-08 22:26:08.669894+00');


--
-- Data for Name: assignments; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.assignments (id, league_id, name, component, max_score, weight, due_date, created_by, created_at) VALUES (1, 1, 'Quiz 1', 'quiz', 20.00, 1.00, '2025-02-15', 1, '2026-04-08 22:26:08.649579+00');
INSERT INTO public.assignments (id, league_id, name, component, max_score, weight, due_date, created_by, created_at) VALUES (2, 1, 'Assignment 1', 'assignment', 100.00, 2.00, '2025-02-28', 1, '2026-04-08 22:26:08.649579+00');
INSERT INTO public.assignments (id, league_id, name, component, max_score, weight, due_date, created_by, created_at) VALUES (3, 1, 'Midterm Exam', 'midterm', 100.00, 3.00, '2025-03-15', 1, '2026-04-08 22:26:08.649579+00');
INSERT INTO public.assignments (id, league_id, name, component, max_score, weight, due_date, created_by, created_at) VALUES (4, 2, 'Lab 1', 'lab', 30.00, 1.00, '2025-02-20', 2, '2026-04-08 22:26:08.649579+00');
INSERT INTO public.assignments (id, league_id, name, component, max_score, weight, due_date, created_by, created_at) VALUES (5, 2, 'Quiz 1', 'quiz', 25.00, 1.00, '2025-02-27', 2, '2026-04-08 22:26:08.649579+00');
INSERT INTO public.assignments (id, league_id, name, component, max_score, weight, due_date, created_by, created_at) VALUES (6, 2, 'Assignment 1', 'assignment', 100.00, 2.00, '2025-03-10', 2, '2026-04-08 22:26:08.649579+00');
INSERT INTO public.assignments (id, league_id, name, component, max_score, weight, due_date, created_by, created_at) VALUES (7, 1, 'Final Project', 'project', 100.00, 4.00, '2026-04-20', 1, '2026-04-08 22:36:43.552271+00');
INSERT INTO public.assignments (id, league_id, name, component, max_score, weight, due_date, created_by, created_at) VALUES (8, 1, 'Quiz 2', 'quiz', 20.00, 1.00, '2026-04-14', 1, '2026-04-08 22:36:43.552271+00');
INSERT INTO public.assignments (id, league_id, name, component, max_score, weight, due_date, created_by, created_at) VALUES (9, 1, 'Lab Report', 'lab', 50.00, 2.00, '2026-04-25', 1, '2026-04-08 22:36:43.552271+00');
INSERT INTO public.assignments (id, league_id, name, component, max_score, weight, due_date, created_by, created_at) VALUES (10, 1, 'Peer Review', 'assignment', 30.00, 1.00, '2026-04-11', 1, '2026-04-08 22:36:43.552271+00');


--
-- Data for Name: bonus_rules; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.bonus_rules (id, league_id, name, rule_type, config, active, created_at) VALUES (1, 1, 'Perfect Score', 'perfect_score', '{"multiplier": 1.5}', true, '2026-04-08 22:26:08.655738+00');
INSERT INTO public.bonus_rules (id, league_id, name, rule_type, config, active, created_at) VALUES (2, 1, 'Consistency Streak', 'consistency_streak', '{"streak": 3, "bonus_points": 10}', true, '2026-04-08 22:26:08.655738+00');
INSERT INTO public.bonus_rules (id, league_id, name, rule_type, config, active, created_at) VALUES (3, 2, 'Perfect Score', 'perfect_score', '{"multiplier": 1.5}', true, '2026-04-08 22:26:08.655738+00');


--
-- Data for Name: draft_sessions; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.draft_sessions (id, league_id, status, current_round, current_pick, time_per_pick, rounds, snake_draft, auto_pick, started_at, completed_at, created_at) VALUES (1, 1, 'completed', 2, 6, 60, 2, true, false, '2025-01-20 18:00:00+00', '2025-01-20 19:30:00+00', '2026-04-08 22:26:08.656697+00');
INSERT INTO public.draft_sessions (id, league_id, status, current_round, current_pick, time_per_pick, rounds, snake_draft, auto_pick, started_at, completed_at, created_at) VALUES (2, 2, 'completed', 1, 3, 60, 1, true, false, '2025-01-21 18:00:00+00', '2025-01-21 18:45:00+00', '2026-04-08 22:26:08.656697+00');


--
-- Data for Name: players; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.players (id, league_id, user_id, display_name, course, component, valuation, total_points, created_at) VALUES (1, 1, 3, 'Carol Chen', 'SENG 513', 'assignment', 120.00, 85.00, '2026-04-08 22:26:08.643693+00');
INSERT INTO public.players (id, league_id, user_id, display_name, course, component, valuation, total_points, created_at) VALUES (2, 1, 4, 'David Diaz', 'SENG 513', 'assignment', 95.00, 80.00, '2026-04-08 22:26:08.643693+00');
INSERT INTO public.players (id, league_id, user_id, display_name, course, component, valuation, total_points, created_at) VALUES (3, 1, 5, 'Emma Evans', 'SENG 513', 'assignment', 115.00, 175.00, '2026-04-08 22:26:08.643693+00');
INSERT INTO public.players (id, league_id, user_id, display_name, course, component, valuation, total_points, created_at) VALUES (4, 1, 6, 'Frank Foster', 'SENG 513', 'assignment', 80.00, 75.00, '2026-04-08 22:26:08.643693+00');
INSERT INTO public.players (id, league_id, user_id, display_name, course, component, valuation, total_points, created_at) VALUES (5, 1, 7, 'Grace Green', 'SENG 513', 'assignment', 100.00, 186.00, '2026-04-08 22:26:08.643693+00');
INSERT INTO public.players (id, league_id, user_id, display_name, course, component, valuation, total_points, created_at) VALUES (6, 1, 8, 'Henry Hall', 'SENG 513', 'assignment', 75.00, 70.00, '2026-04-08 22:26:08.643693+00');
INSERT INTO public.players (id, league_id, user_id, display_name, course, component, valuation, total_points, created_at) VALUES (7, 2, 5, 'Emma Evans', 'CPSC 441', 'assignment', 115.00, 0.00, '2026-04-08 22:26:08.643693+00');
INSERT INTO public.players (id, league_id, user_id, display_name, course, component, valuation, total_points, created_at) VALUES (8, 2, 6, 'Frank Foster', 'CPSC 441', 'assignment', 80.00, 0.00, '2026-04-08 22:26:08.643693+00');
INSERT INTO public.players (id, league_id, user_id, display_name, course, component, valuation, total_points, created_at) VALUES (9, 2, 7, 'Grace Green', 'CPSC 441', 'assignment', 100.00, 0.00, '2026-04-08 22:26:08.643693+00');
INSERT INTO public.players (id, league_id, user_id, display_name, course, component, valuation, total_points, created_at) VALUES (10, 2, 8, 'Henry Hall', 'CPSC 441', 'assignment', 75.00, 0.00, '2026-04-08 22:26:08.643693+00');
INSERT INTO public.players (id, league_id, user_id, display_name, course, component, valuation, total_points, created_at) VALUES (11, 2, 3, 'Carol Chen', 'CPSC 441', 'assignment', 120.00, 0.00, '2026-04-08 22:26:08.643693+00');
INSERT INTO public.players (id, league_id, user_id, display_name, course, component, valuation, total_points, created_at) VALUES (13, 1, 13, 'Jordan Lee', 'SENG 513', 'assignment', 110.00, 277.00, '2026-04-08 22:36:25.305484+00');
INSERT INTO public.players (id, league_id, user_id, display_name, course, component, valuation, total_points, created_at) VALUES (14, 1, 14, 'Taylor Kim', 'SENG 513', 'assignment', 95.00, 249.00, '2026-04-08 22:36:25.305484+00');
INSERT INTO public.players (id, league_id, user_id, display_name, course, component, valuation, total_points, created_at) VALUES (15, 1, 15, 'Sam Wright', 'SENG 513', 'assignment', 105.00, 263.00, '2026-04-08 22:36:25.305484+00');


--
-- Data for Name: teams; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.teams (id, league_id, owner_id, name, budget_remaining, settings, created_at) VALUES (1, 1, 3, 'The Overachievers', 810.00, '{}', '2026-04-08 22:26:08.647003+00');
INSERT INTO public.teams (id, league_id, owner_id, name, budget_remaining, settings, created_at) VALUES (2, 1, 4, 'Average Heroes', 820.00, '{}', '2026-04-08 22:26:08.647003+00');
INSERT INTO public.teams (id, league_id, owner_id, name, budget_remaining, settings, created_at) VALUES (3, 1, 6, 'Stack Overflowers', 785.00, '{}', '2026-04-08 22:26:08.647003+00');
INSERT INTO public.teams (id, league_id, owner_id, name, budget_remaining, settings, created_at) VALUES (4, 2, 5, 'Code Crushers', 820.00, '{}', '2026-04-08 22:26:08.647003+00');
INSERT INTO public.teams (id, league_id, owner_id, name, budget_remaining, settings, created_at) VALUES (5, 2, 8, 'The Debuggers', 880.00, '{}', '2026-04-08 22:26:08.647003+00');
INSERT INTO public.teams (id, league_id, owner_id, name, budget_remaining, settings, created_at) VALUES (6, 1, 12, 'Minhaz FC', 690.00, '{}', '2026-04-08 22:36:29.316089+00');


--
-- Data for Name: draft_order; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.draft_order (id, draft_session_id, team_id, pick_number, round_number, picked_player_id, picked_at) VALUES (1, 1, 1, 1, 1, 3, '2025-01-20 18:05:00+00');
INSERT INTO public.draft_order (id, draft_session_id, team_id, pick_number, round_number, picked_player_id, picked_at) VALUES (2, 1, 2, 2, 1, 5, '2025-01-20 18:10:00+00');
INSERT INTO public.draft_order (id, draft_session_id, team_id, pick_number, round_number, picked_player_id, picked_at) VALUES (3, 1, 3, 3, 1, 1, '2025-01-20 18:15:00+00');
INSERT INTO public.draft_order (id, draft_session_id, team_id, pick_number, round_number, picked_player_id, picked_at) VALUES (4, 1, 3, 4, 2, 2, '2025-01-20 18:20:00+00');
INSERT INTO public.draft_order (id, draft_session_id, team_id, pick_number, round_number, picked_player_id, picked_at) VALUES (5, 1, 2, 5, 2, 4, '2025-01-20 18:25:00+00');
INSERT INTO public.draft_order (id, draft_session_id, team_id, pick_number, round_number, picked_player_id, picked_at) VALUES (6, 1, 1, 6, 2, 6, '2025-01-20 18:30:00+00');
INSERT INTO public.draft_order (id, draft_session_id, team_id, pick_number, round_number, picked_player_id, picked_at) VALUES (7, 2, 4, 1, 1, 8, '2025-01-21 18:05:00+00');
INSERT INTO public.draft_order (id, draft_session_id, team_id, pick_number, round_number, picked_player_id, picked_at) VALUES (8, 2, 5, 2, 1, 11, '2025-01-21 18:10:00+00');
INSERT INTO public.draft_order (id, draft_session_id, team_id, pick_number, round_number, picked_player_id, picked_at) VALUES (9, 2, 4, 3, 2, 9, '2025-01-21 18:15:00+00');


--
-- Data for Name: invitations; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.invitations (id, league_id, invited_by, invited_user_id, email, invite_code, status, created_at, expires_at) VALUES (1, 1, 1, NULL, 'newstudent@example.com', NULL, 'pending', '2026-04-08 22:26:08.663311+00', NULL);
INSERT INTO public.invitations (id, league_id, invited_by, invited_user_id, email, invite_code, status, created_at, expires_at) VALUES (2, 2, 2, NULL, 'another@example.com', NULL, 'accepted', '2026-04-08 22:26:08.663311+00', NULL);
INSERT INTO public.invitations (id, league_id, invited_by, invited_user_id, email, invite_code, status, created_at, expires_at) VALUES (3, 1, 10, 11, 'student@university.edu', NULL, 'pending', '2026-04-08 22:26:08.663311+00', NULL);


--
-- Data for Name: league_join_requests; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.league_join_requests (id, league_id, requester_id, status, note, reviewed_by, reviewed_at, created_at) VALUES (1, 1, 11, 'pending', 'I would like to join the SENG 513 league this semester.', NULL, NULL, '2025-01-22 15:30:00+00');


--
-- Data for Name: league_memberships; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.league_memberships (id, league_id, user_id, role, status, player_id, joined_at) VALUES (1, 1, 1, 'admin', 'active', NULL, '2026-04-08 22:26:08.645412+00');
INSERT INTO public.league_memberships (id, league_id, user_id, role, status, player_id, joined_at) VALUES (14, 1, 10, 'admin', 'active', NULL, '2026-04-08 22:26:08.645412+00');
INSERT INTO public.league_memberships (id, league_id, user_id, role, status, player_id, joined_at) VALUES (2, 1, 3, 'member', 'active', 1, '2026-04-08 22:26:08.645412+00');
INSERT INTO public.league_memberships (id, league_id, user_id, role, status, player_id, joined_at) VALUES (3, 1, 4, 'member', 'active', 2, '2026-04-08 22:26:08.645412+00');
INSERT INTO public.league_memberships (id, league_id, user_id, role, status, player_id, joined_at) VALUES (4, 1, 5, 'member', 'active', 3, '2026-04-08 22:26:08.645412+00');
INSERT INTO public.league_memberships (id, league_id, user_id, role, status, player_id, joined_at) VALUES (5, 1, 6, 'member', 'active', 4, '2026-04-08 22:26:08.645412+00');
INSERT INTO public.league_memberships (id, league_id, user_id, role, status, player_id, joined_at) VALUES (6, 1, 7, 'member', 'active', 5, '2026-04-08 22:26:08.645412+00');
INSERT INTO public.league_memberships (id, league_id, user_id, role, status, player_id, joined_at) VALUES (7, 1, 8, 'member', 'active', 6, '2026-04-08 22:26:08.645412+00');
INSERT INTO public.league_memberships (id, league_id, user_id, role, status, player_id, joined_at) VALUES (8, 2, 2, 'admin', 'active', NULL, '2026-04-08 22:26:08.645412+00');
INSERT INTO public.league_memberships (id, league_id, user_id, role, status, player_id, joined_at) VALUES (15, 2, 10, 'admin', 'active', NULL, '2026-04-08 22:26:08.645412+00');
INSERT INTO public.league_memberships (id, league_id, user_id, role, status, player_id, joined_at) VALUES (9, 2, 5, 'member', 'active', 7, '2026-04-08 22:26:08.645412+00');
INSERT INTO public.league_memberships (id, league_id, user_id, role, status, player_id, joined_at) VALUES (10, 2, 6, 'member', 'active', 8, '2026-04-08 22:26:08.645412+00');
INSERT INTO public.league_memberships (id, league_id, user_id, role, status, player_id, joined_at) VALUES (11, 2, 7, 'member', 'active', 9, '2026-04-08 22:26:08.645412+00');
INSERT INTO public.league_memberships (id, league_id, user_id, role, status, player_id, joined_at) VALUES (12, 2, 8, 'member', 'active', 10, '2026-04-08 22:26:08.645412+00');
INSERT INTO public.league_memberships (id, league_id, user_id, role, status, player_id, joined_at) VALUES (13, 2, 3, 'member', 'active', 11, '2026-04-08 22:26:08.645412+00');
INSERT INTO public.league_memberships (id, league_id, user_id, role, status, player_id, joined_at) VALUES (16, 1, 12, 'member', 'active', NULL, '2026-04-08 22:36:29.221382+00');


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.notifications (id, user_id, league_id, type, recipient_role, title, body, action_url, metadata, is_read, created_at) VALUES (1, 3, 1, 'grade_approved', 'participant', 'Submission Approved', 'Your Quiz 1 submission was approved.', '/notifications', '{}', true, '2026-04-08 22:26:08.667494+00');
INSERT INTO public.notifications (id, user_id, league_id, type, recipient_role, title, body, action_url, metadata, is_read, created_at) VALUES (2, 5, 1, 'draft_status', 'participant', 'Draft Started', 'The SENG 513 Fantasy League draft is now live.', '/notifications', '{"status": "active"}', true, '2026-04-08 22:26:08.667494+00');
INSERT INTO public.notifications (id, user_id, league_id, type, recipient_role, title, body, action_url, metadata, is_read, created_at) VALUES (3, 4, 2, 'league_invite', 'participant', 'League Invitation', 'You have been invited to join CPSC 441 Fantasy League.', '/notifications', '{}', false, '2026-04-08 22:26:08.667494+00');
INSERT INTO public.notifications (id, user_id, league_id, type, recipient_role, title, body, action_url, metadata, is_read, created_at) VALUES (4, 1, 1, 'league_join_request', 'admin', 'Join Request Pending', 'Alex Chen requested to join SENG 513 Fantasy League.', '/admin', '{"request_id": 1, "requester_id": 11}', false, '2026-04-08 22:26:08.667494+00');


--
-- Data for Name: password_reset_tokens; Type: TABLE DATA; Schema: public; Owner: academia_user
--



--
-- Data for Name: points; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (1, 1, 1, 17.00, 120.00, '2025-02-16 00:00:00+00', 85.00);
INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (2, 2, 1, 16.00, 95.00, '2025-02-16 00:00:00+00', 80.00);
INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (3, 3, 1, 18.00, 100.00, '2025-02-16 00:00:00+00', 90.00);
INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (4, 4, 1, 15.00, 80.00, '2025-02-16 00:00:00+00', 75.00);
INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (5, 5, 1, 19.00, 90.00, '2025-02-16 00:00:00+00', 95.00);
INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (6, 6, 1, 14.00, 75.00, '2025-02-16 00:00:00+00', 70.00);
INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (7, 3, 2, 85.00, 115.00, '2025-03-01 00:00:00+00', 85.00);
INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (8, 5, 2, 91.00, 100.00, '2025-03-01 00:00:00+00', 91.00);
INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (9, 13, 1, 19.00, 118.00, '2025-01-27 00:00:00+00', 95.00);
INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (10, 13, 2, 89.00, 120.00, '2025-02-10 00:00:00+00', 89.00);
INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (11, 13, 3, 93.00, 122.00, '2025-02-24 00:00:00+00', 93.00);
INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (12, 14, 1, 16.00, 97.00, '2025-01-27 00:00:00+00', 80.00);
INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (13, 14, 2, 83.00, 99.00, '2025-02-10 00:00:00+00', 83.00);
INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (14, 14, 3, 86.00, 101.00, '2025-02-24 00:00:00+00', 86.00);
INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (15, 15, 1, 17.00, 107.00, '2025-01-27 00:00:00+00', 85.00);
INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (16, 15, 2, 90.00, 109.00, '2025-02-10 00:00:00+00', 90.00);
INSERT INTO public.points (id, player_id, assignment_id, raw_score, net_worth, scored_at, points_earned) VALUES (17, 15, 3, 88.00, 107.00, '2025-02-24 00:00:00+00', 88.00);


--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.refresh_tokens (id, user_id, token, expires_at, revoked, created_at) VALUES (1, 12, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTIsInR5cGUiOiJyZWZyZXNoIiwiaWF0IjoxNzc1Njg3MTk5LCJleHAiOjE3NzYyOTE5OTl9.XJsEr_teBm_5UppOeI-Y7cdVlMfsCS1mXuP80vjdkh8', '2026-04-15 22:26:39.755141+00', false, '2026-04-08 22:26:39.755141+00');
INSERT INTO public.refresh_tokens (id, user_id, token, expires_at, revoked, created_at) VALUES (2, 12, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTIsInR5cGUiOiJyZWZyZXNoIiwiaWF0IjoxNzc1Njg4MTYzLCJleHAiOjE3NzYyOTI5NjN9.PVvgFiHwPQww40eFz90s-IkRVZ7tySIsjNMkYJCTC-4', '2026-04-15 22:42:43.508223+00', false, '2026-04-08 22:42:43.508223+00');
INSERT INTO public.refresh_tokens (id, user_id, token, expires_at, revoked, created_at) VALUES (3, 12, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTIsInR5cGUiOiJyZWZyZXNoIiwiaWF0IjoxNzc1Njg5OTM5LCJleHAiOjE3NzYyOTQ3Mzl9.1HUPnAMZ8g_00DbxlAGdjgjXnp-rOAJJf8pqoYQTcfs', '2026-04-15 23:12:19.675942+00', false, '2026-04-08 23:12:19.675942+00');


--
-- Data for Name: scoring_categories; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.scoring_categories (id, league_id, name, component, weight, created_at) VALUES (1, 1, 'Assignments', 'assignment', 0.4000, '2026-04-08 22:26:08.654293+00');
INSERT INTO public.scoring_categories (id, league_id, name, component, weight, created_at) VALUES (2, 1, 'Quizzes', 'quiz', 0.2000, '2026-04-08 22:26:08.654293+00');
INSERT INTO public.scoring_categories (id, league_id, name, component, weight, created_at) VALUES (3, 1, 'Midterms', 'midterm', 0.3000, '2026-04-08 22:26:08.654293+00');
INSERT INTO public.scoring_categories (id, league_id, name, component, weight, created_at) VALUES (4, 1, 'Labs', 'lab', 0.1000, '2026-04-08 22:26:08.654293+00');
INSERT INTO public.scoring_categories (id, league_id, name, component, weight, created_at) VALUES (5, 2, 'Assignments', 'assignment', 0.4000, '2026-04-08 22:26:08.654293+00');
INSERT INTO public.scoring_categories (id, league_id, name, component, weight, created_at) VALUES (6, 2, 'Quizzes', 'quiz', 0.2000, '2026-04-08 22:26:08.654293+00');
INSERT INTO public.scoring_categories (id, league_id, name, component, weight, created_at) VALUES (7, 2, 'Midterms', 'midterm', 0.3000, '2026-04-08 22:26:08.654293+00');
INSERT INTO public.scoring_categories (id, league_id, name, component, weight, created_at) VALUES (8, 2, 'Labs', 'lab', 0.1000, '2026-04-08 22:26:08.654293+00');


--
-- Data for Name: scoring_rules; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.scoring_rules (id, league_id, points_per_grade, created_at, updated_at) VALUES (1, 1, '{"A": 90, "B": 70, "C": 50, "D": 40, "F": 0, "A+": 100, "B+": 80, "C+": 60}', '2026-04-08 22:26:08.653652+00', '2026-04-08 22:26:08.653652+00');
INSERT INTO public.scoring_rules (id, league_id, points_per_grade, created_at, updated_at) VALUES (2, 2, '{"A": 90, "B": 70, "C": 50, "D": 40, "F": 0, "A+": 100, "B+": 80, "C+": 60}', '2026-04-08 22:26:08.653652+00', '2026-04-08 22:26:08.653652+00');


--
-- Data for Name: submissions; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.submissions (id, assignment_id, player_id, submitted_by, evidence_url, raw_score, status, reviewed_by, review_note, submitted_at, reviewed_at) VALUES (1, 1, 1, 3, 'https://onedrive.example.com/carol/quiz-1-proof', 17.00, 'approved', 1, NULL, '2025-02-15 10:00:00+00', '2025-02-15 14:00:00+00');
INSERT INTO public.submissions (id, assignment_id, player_id, submitted_by, evidence_url, raw_score, status, reviewed_by, review_note, submitted_at, reviewed_at) VALUES (2, 3, 3, 5, 'https://onedrive.example.com/emma/midterm-proof', 88.00, 'pending', NULL, NULL, '2025-03-16 09:00:00+00', NULL);


--
-- Data for Name: team_picks; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.team_picks (id, team_id, player_id, cost_at_draft, drafted_at) VALUES (1, 1, 3, 100.00, '2026-04-08 22:26:08.648331+00');
INSERT INTO public.team_picks (id, team_id, player_id, cost_at_draft, drafted_at) VALUES (2, 1, 6, 75.00, '2026-04-08 22:26:08.648331+00');
INSERT INTO public.team_picks (id, team_id, player_id, cost_at_draft, drafted_at) VALUES (3, 2, 5, 90.00, '2026-04-08 22:26:08.648331+00');
INSERT INTO public.team_picks (id, team_id, player_id, cost_at_draft, drafted_at) VALUES (4, 2, 4, 80.00, '2026-04-08 22:26:08.648331+00');
INSERT INTO public.team_picks (id, team_id, player_id, cost_at_draft, drafted_at) VALUES (5, 3, 1, 120.00, '2026-04-08 22:26:08.648331+00');
INSERT INTO public.team_picks (id, team_id, player_id, cost_at_draft, drafted_at) VALUES (6, 3, 2, 95.00, '2026-04-08 22:26:08.648331+00');
INSERT INTO public.team_picks (id, team_id, player_id, cost_at_draft, drafted_at) VALUES (7, 4, 8, 80.00, '2026-04-08 22:26:08.648331+00');
INSERT INTO public.team_picks (id, team_id, player_id, cost_at_draft, drafted_at) VALUES (8, 4, 9, 100.00, '2026-04-08 22:26:08.648331+00');
INSERT INTO public.team_picks (id, team_id, player_id, cost_at_draft, drafted_at) VALUES (9, 5, 11, 120.00, '2026-04-08 22:26:08.648331+00');
INSERT INTO public.team_picks (id, team_id, player_id, cost_at_draft, drafted_at) VALUES (10, 6, 13, 110.00, '2026-04-08 22:36:32.452571+00');
INSERT INTO public.team_picks (id, team_id, player_id, cost_at_draft, drafted_at) VALUES (11, 6, 14, 95.00, '2026-04-08 22:36:32.452571+00');
INSERT INTO public.team_picks (id, team_id, player_id, cost_at_draft, drafted_at) VALUES (12, 6, 15, 105.00, '2026-04-08 22:36:32.452571+00');


--
-- Data for Name: user_preferences; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.user_preferences (id, user_id, email_notifications, push_notifications, theme, created_at, updated_at) VALUES (1, 1, true, true, 'light', '2026-04-08 22:26:08.670773+00', '2026-04-08 22:26:08.670773+00');
INSERT INTO public.user_preferences (id, user_id, email_notifications, push_notifications, theme, created_at, updated_at) VALUES (2, 2, true, true, 'light', '2026-04-08 22:26:08.670773+00', '2026-04-08 22:26:08.670773+00');
INSERT INTO public.user_preferences (id, user_id, email_notifications, push_notifications, theme, created_at, updated_at) VALUES (3, 3, true, true, 'light', '2026-04-08 22:26:08.670773+00', '2026-04-08 22:26:08.670773+00');
INSERT INTO public.user_preferences (id, user_id, email_notifications, push_notifications, theme, created_at, updated_at) VALUES (4, 4, true, true, 'light', '2026-04-08 22:26:08.670773+00', '2026-04-08 22:26:08.670773+00');
INSERT INTO public.user_preferences (id, user_id, email_notifications, push_notifications, theme, created_at, updated_at) VALUES (5, 5, true, true, 'light', '2026-04-08 22:26:08.670773+00', '2026-04-08 22:26:08.670773+00');
INSERT INTO public.user_preferences (id, user_id, email_notifications, push_notifications, theme, created_at, updated_at) VALUES (6, 6, true, true, 'light', '2026-04-08 22:26:08.670773+00', '2026-04-08 22:26:08.670773+00');
INSERT INTO public.user_preferences (id, user_id, email_notifications, push_notifications, theme, created_at, updated_at) VALUES (7, 7, true, true, 'light', '2026-04-08 22:26:08.670773+00', '2026-04-08 22:26:08.670773+00');
INSERT INTO public.user_preferences (id, user_id, email_notifications, push_notifications, theme, created_at, updated_at) VALUES (8, 8, true, true, 'light', '2026-04-08 22:26:08.670773+00', '2026-04-08 22:26:08.670773+00');


--
-- Data for Name: watchlist; Type: TABLE DATA; Schema: public; Owner: academia_user
--

INSERT INTO public.watchlist (id, team_id, player_id, added_at) VALUES (1, 1, 1, '2026-04-08 22:26:08.659224+00');
INSERT INTO public.watchlist (id, team_id, player_id, added_at) VALUES (2, 2, 3, '2026-04-08 22:26:08.659224+00');
INSERT INTO public.watchlist (id, team_id, player_id, added_at) VALUES (3, 4, 10, '2026-04-08 22:26:08.659224+00');


--
-- Name: activity_feed_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.activity_feed_id_seq', 3, true);


--
-- Name: assignments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.assignments_id_seq', 10, true);


--
-- Name: bonus_rules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.bonus_rules_id_seq', 3, true);


--
-- Name: draft_order_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.draft_order_id_seq', 9, true);


--
-- Name: draft_sessions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.draft_sessions_id_seq', 2, true);


--
-- Name: invitations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.invitations_id_seq', 3, true);


--
-- Name: league_join_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.league_join_requests_id_seq', 1, true);


--
-- Name: league_memberships_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.league_memberships_id_seq', 16, true);


--
-- Name: leagues_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.leagues_id_seq', 2, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.notifications_id_seq', 4, true);


--
-- Name: password_reset_tokens_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.password_reset_tokens_id_seq', 1, false);


--
-- Name: players_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.players_id_seq', 15, true);


--
-- Name: points_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.points_id_seq', 17, true);


--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.refresh_tokens_id_seq', 3, true);


--
-- Name: scoring_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.scoring_categories_id_seq', 8, true);


--
-- Name: scoring_rules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.scoring_rules_id_seq', 2, true);


--
-- Name: submissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.submissions_id_seq', 2, true);


--
-- Name: team_picks_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.team_picks_id_seq', 12, true);


--
-- Name: teams_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.teams_id_seq', 6, true);


--
-- Name: user_preferences_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.user_preferences_id_seq', 8, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.users_id_seq', 15, true);


--
-- Name: watchlist_id_seq; Type: SEQUENCE SET; Schema: public; Owner: academia_user
--

SELECT pg_catalog.setval('public.watchlist_id_seq', 3, true);


--
-- PostgreSQL database dump complete
--

\unrestrict CcwMbzKAOd9dUYD5IhymyRnITJekrYnHFhFTdHPLBsy6WioiBdy5z4aklr5UdQF

