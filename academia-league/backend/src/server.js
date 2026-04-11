require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRouter = require('./routes/auth');
const profileRouter = require('./routes/profile');
const notificationsRouter = require('./routes/notifications');
const leaguesRouter = require('./routes/leagues');
const coursesRouter = require('./routes/courses');
const analyticsRouter = require('./routes/analytics');
const teamsRouter = require('./routes/teams');
const participantsRouter = require('./routes/participants');
const rosterRouter = require('./routes/roster');
const assignmentsRouter = require('./routes/assignments');
const playerdetailsRouter = require('./routes/playerdetails');
const submissionsRouter = require('./routes/submissions');
const draftsRouter = require('./routes/drafts');
const scoringRulesRouter = require('./routes/scoring-rules');
const { leagueActivityRouter, userActivityRouter } = require('./routes/activity');
const leagueControlsRouter = require('./routes/league-controls');

const app = express();

app.use(cors());
app.use(express.json());

// Avoid browser/proxy caching of user-specific JSON (stale empty lists after 304 + empty body).
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.set('Pragma', 'no-cache');
  next();
});

app.get('/', (req, res) => res.json({ status: 'ok' }));

app.use('/api/v1/auth',          authRouter);
app.use('/api/v1/users',         profileRouter);
app.use('/api/v1/profiles',      profileRouter);
app.use('/api/v1/courses',       coursesRouter);
app.use('/api/v1/notifications', notificationsRouter);
app.use('/api/v1/leagues',       leaguesRouter);
app.use('/api/v1/submissions',   submissionsRouter);
app.use('/api/v1/teams',         teamsRouter);
app.use('/api/v1/activity',      userActivityRouter);

// nested under /api/v1/leagues/:leagueId
app.use('/api/v1/leagues/:leagueId/analytics',     analyticsRouter);
app.use('/api/v1/leagues/:leagueId/teams',          teamsRouter);
app.use('/api/v1/leagues/:leagueId/participants',   participantsRouter);
app.use('/api/v1/leagues/:leagueId/assignments',    assignmentsRouter);
app.use('/api/v1/leagues/:leagueId/draft',          draftsRouter);
app.use('/api/v1/leagues/:leagueId/scoring-rules',  scoringRulesRouter);
app.use('/api/v1/leagues/:leagueId/activity',       leagueActivityRouter);
app.use('/api/v1/leagues/:leagueId/submissions',    submissionsRouter);
app.use('/api/v1/leagues/:leagueId',                leagueControlsRouter);

// nested under /api/v1/teams/:teamId
app.use('/api/v1/teams/:teamId/roster',    rosterRouter);
app.use('/api/v1/teams/:teamId/players',   playerdetailsRouter);
app.use('/api/v1/teams/:teamId/submissions', submissionsRouter);

app.listen(5000, () => console.log('Server running on port 5000'));
