import { ActivityAuthGate } from "@/components/activity/activity-auth-gate";

export default function ActivityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ActivityAuthGate>{children}</ActivityAuthGate>;
}
