import { NotificationFeed } from "@/components/notifications/notification-feed";
import { useActivitySubmissionFeed } from "@/lib/features/activity/hooks";

export function ActivityFeed() {
  return (
    <NotificationFeed
      feedVariant="activity"
      title="Activity"
      description="League events, notifications, and approved grade submissions from your leagues."
      loadingMessage="Loading activity..."
      emptyMessage='No activity matches your search or filters. Try clearing filters or changing the type to "All".'
      useInbox={useActivitySubmissionFeed}
    />
  );
}
