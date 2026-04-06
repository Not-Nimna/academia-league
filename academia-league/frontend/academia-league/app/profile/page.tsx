import { Suspense } from "react";
import { ProfileView } from "@/app/profile/profile-view";

function ProfileFallback() {
  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center bg-zinc-50 text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
      Loading profile…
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
