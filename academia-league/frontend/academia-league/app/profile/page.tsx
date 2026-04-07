import { Suspense } from "react";
import { ProfileView } from "./profile-view";

function ProfileFallback() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-muted text-muted-foreground">
      Loading profile...
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileFallback />}>
      <ProfileView />
    </Suspense>
  );
}
