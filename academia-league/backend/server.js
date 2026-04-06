require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRouter         = require('./auth');
const profileRouter      = require('./profile');
const notificationsRouter = require('./notifications');
const leaguesRouter      = require('./leagues');
const analyticsRouter    = require('./analytics');
const teamsRouter        = require('./teams');
const participantsRouter = require('./participants');
const rosterRouter       = require('./roster');
const playerdetailsRouter = require('./playerdetails');
const submissionsRouter  = require('./submissions');
const filesRouter        = require('./files');
const draftsRouter       = require('./drafts');
const scoringRulesRouter = require('./scoring-rules');
const activityRouter     = require('./activity');
const leagueControlsRouter = require('./league-controls');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ status: 'ok' }));

app.use('/api/v1/auth',          authRouter);
app.use('/api/v1/users',         profileRouter);
app.use('/api/v1/profiles',      profileRouter);
app.use('/api/v1/notifications', notificationsRouter);
app.use('/api/v1/leagues',       leaguesRouter);
app.use('/api/v1/files',         filesRouter);
app.use('/api/v1/submissions',   submissionsRouter);
app.use('/api/v1/teams',         teamsRouter);

// nested under /api/v1/leagues/:leagueId
app.use('/api/v1/leagues/:leagueId/analytics',     analyticsRouter);
app.use('/api/v1/leagues/:leagueId/teams',          teamsRouter);
app.use('/api/v1/leagues/:leagueId/participants',   participantsRouter);
app.use('/api/v1/leagues/:leagueId/draft',          draftsRouter);
app.use('/api/v1/leagues/:leagueId/scoring-rules',  scoringRulesRouter);
app.use('/api/v1/leagues/:leagueId/activity',       activityRouter);
app.use('/api/v1/leagues/:leagueId/submissions',    submissionsRouter);
app.use('/api/v1/leagues/:leagueId',                leagueControlsRouter);

// nested under /api/v1/teams/:teamId
app.use('/api/v1/teams/:teamId/roster',    rosterRouter);
app.use('/api/v1/teams/:teamId/players',   playerdetailsRouter);
app.use('/api/v1/teams/:teamId/submissions', submissionsRouter);

app.listen(5000, () => console.log('Server running on port 5000'));
