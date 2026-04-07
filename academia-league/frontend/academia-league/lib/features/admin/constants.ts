export const ADMIN_TABS = [
  { href: '/admin/league-config', label: 'League Config' },
  { href: '/admin/participants', label: 'Participants' },
  { href: '/admin/draft-controls', label: 'Draft Controls' },
  { href: '/admin/grade-verification', label: 'Grade Verification' },
  { href: '/admin/scoring-rules', label: 'Scoring Rules' },
  { href: '/admin/activity-log', label: 'Activity Log' },
  { href: '/admin/league-controls', label: 'League Controls' },
] as const

export const DEFAULT_ADMIN_ROUTE = '/admin/league-config'
