export const ROSTER_FEATURE_KEY = "roster" as const;
export const ROSTER_ROUTES = {
  base: "/roster",
} as const;

export const ROSTER_STATUS_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: "active", label: "Active" },
  { value: "bench", label: "Under Review" },
  { value: "inactive", label: "Inactive" },
] as const;

export const ROSTER_SORT_OPTIONS = [
  { value: "worth-high", label: "Worth (High to Low)" },
  { value: "worth-low", label: "Worth (Low to High)" },
  { value: "points-high", label: "Points (High to Low)" },
  { value: "points-low", label: "Points (Low to High)" },
] as const;

export const FIND_PLAYER_MAJOR_OPTIONS = [
  { value: "all", label: "All Majors" },
  { value: "cs", label: "Computer Science" },
  { value: "data science", label: "Data Science" },
] as const;
