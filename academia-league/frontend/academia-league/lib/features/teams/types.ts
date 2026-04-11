export type TeamTabId = 'roster' | 'submissions' | 'analytics' | 'settings'

export type TeamTabDefinition = {
  id: TeamTabId
  label: string
}

export type TeamAnalyticsTrendPoint = {
  week: string
  value: number
}

export type TeamAnalyticsPerformer = {
  name: string
  points: number
}

export type TeamAnalyticsCourseBreakdown = {
  course: string
  points: number
  color: string
}

export type TeamAnalyticsDeadline = {
  id: string
  name: string
  code: string
  dueDate: string
  status: string
}

export type TeamAnalyticsSnapshot = {
  worthTrend: TeamAnalyticsTrendPoint[]
  topPerformers: {
    top: TeamAnalyticsPerformer | null
    bottom: TeamAnalyticsPerformer | null
  }
  pointsByCourse: TeamAnalyticsCourseBreakdown[]
  upcomingDeadlines: TeamAnalyticsDeadline[]
}
