import { NotificationFeed } from "@/app/notifications/components/notification-feed";

export function ActivityFeed() {
  return (
    <NotificationFeed
      title="Activity"
      loadingMessage="Loading activity..."
      emptyMessage='No activity matches your search or filters. Try clearing filters or changing the status to "All".'
    />
  );
}
