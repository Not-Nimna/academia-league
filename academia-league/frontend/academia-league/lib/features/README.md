# Feature Modules

This folder is for frontend domains that own feature logic, data fetching, and
feature-specific types.

Suggested module shape inside each feature:

- `api.ts`: server requests and mutations
- `hooks.ts`: client hooks for UI state and data wiring
- `types.ts`: feature-specific types and DTOs
- `constants.ts`: route segments, cache keys, and shared config
- `index.ts`: public exports for the feature

Current scaffold:

- `auth`: sign-in, sign-up, session, and route guard logic
- `profile`: account settings and user-facing profile data
- `leagues`: league browsing, details, and league-specific UI
- `teams`: team views, membership, and team-level actions
- `roster`: lineup and participant assignment flows
- `submissions`: submitting picks, entries, or uploads
- `notifications`: inbox, alerts, and read-state handling
- `activity`: user-visible feed or audit-style history
- `analytics`: charts, standings summaries, and dashboard metrics

Keep cross-cutting utilities outside feature folders:

- shared API clients in `lib`
- global state in `lib/stores`
- route-specific UI and screen composition in `app`
- generic reusable UI in `components` or `lib/components`

Add more folders only when the frontend has a real screen, workflow, or state
slice for that domain.
