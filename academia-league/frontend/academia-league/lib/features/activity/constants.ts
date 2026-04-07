export {
  NOTIFICATION_STATUS_FILTERS as ACTIVITY_STATUS_FILTERS,
  NOTIFICATION_TYPE_FILTERS as ACTIVITY_TYPE_FILTERS,
} from "@/lib/features/notifications/constants";

export const ACTIVITY_FEATURE_KEY = "activity" as const;
export const ACTIVITY_ROUTES = {
  feed: "/activity",
} as const;
