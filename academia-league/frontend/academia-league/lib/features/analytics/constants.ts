export const ANALYTICS_FEATURE_KEY = "analytics" as const;
export const ANALYTICS_ROUTES = {
  dashboard: "/dashboard",
} as const;

export const DASHBOARD_WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"] as const;

export const DASHBOARD_CALENDAR_MONTH = "April 2024" as const;

export const DASHBOARD_CALENDAR_DAYS = [
  { day: 1 },
  { day: 2 },
  { day: 3 },
  { day: 4 },
  { day: 5 },
  { day: 6 },
  { day: 7 },
  { day: 8, muted: true },
  { day: 9, muted: true },
  { day: 10, highlighted: true },
  { day: 11, muted: true },
  { day: 12, muted: true },
  { day: 13, muted: true },
  { day: 14, muted: true },
  { day: 15, muted: true },
  { day: 16, muted: true },
  { day: 17, highlighted: true },
  { day: 18, muted: true },
  { day: 19, muted: true },
  { day: 20, muted: true },
  { day: 21, muted: true },
  { day: 22, muted: true },
  { day: 23, muted: true },
  { day: 24, highlighted: true },
  { day: 25, muted: true },
  { day: 26, muted: true },
  { day: 27, muted: true },
  { day: 28, muted: true },
] as const;
