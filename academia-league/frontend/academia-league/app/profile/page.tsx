import { Suspense } from "react";
import { ProfilePage } from "@/lib/features/profile";

export default function ProfileRoute() {
  return (
    <Suspense fallback={<div className="p-8">Loading profile...</div>}>
      <ProfilePage />
    </Suspense>
  );
}
