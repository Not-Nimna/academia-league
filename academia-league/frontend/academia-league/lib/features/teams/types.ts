export type TeamTabId = 'roster' | 'submissions' | 'analytics' | 'settings'

export type TeamTabDefinition = {
  id: TeamTabId
  label: string
}
