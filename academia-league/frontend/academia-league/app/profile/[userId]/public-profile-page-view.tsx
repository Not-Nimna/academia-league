"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/app/leagues/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/leagues/components/ui/card";
import { Badge } from "@/app/leagues/components/ui/badge";
import { getProfileInitials, getPublicProfileUser } from "@/lib/features/profile/api";
import { PROFILE_ROUTES } from "@/lib/features/profile/constants";
import type { ProfileUser } from "@/lib/features/profile/types";

export function PublicProfilePageView({
  userId,
  returnTo,
}: Readonly<{
  userId: string;
  returnTo?: string;
}>) {
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void getPublicProfileUser(userId)
      .then((user) => {
        if (cancelled) return;
        setProfile(user);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Could not load profile.");
        setProfile(null);
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-[#faf8f4]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-center px-4 py-24 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 rounded-full border border-[#ddd5c6] bg-white/92 px-5 py-3 shadow-sm">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
            <span className="text-sm font-medium text-slate-600">Loading profile...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-[#faf8f4]">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-[28px] border border-[#ddd5c6] bg-white/92 px-6 py-12 text-center shadow-sm">
            <p className="text-sm text-slate-500">{error ?? "Profile not found."}</p>
            <Link
              href={returnTo || PROFILE_ROUTES.settings}
              className="mt-4 inline-flex rounded-full border border-[#ddd5c6] bg-white px-5 py-2 text-sm font-medium text-slate-700"
            >
              Back
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#faf8f4]">
      <div className="mx-auto max-w-[1100px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div>
          <Link
            href={returnTo || PROFILE_ROUTES.settings}
            className="inline-flex items-center gap-2 rounded-full border border-[#ddd5c6] bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        </div>
        <Card className="rounded-[28px] border border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.25)]">
          <CardHeader className="border-b border-slate-200/80 px-7 py-7 sm:px-8">
            <CardTitle className="text-2xl tracking-[-0.03em] text-slate-950">
              Participant Profile
            </CardTitle>
            <CardDescription className="text-base leading-7 text-slate-500">
              View league participant information and enrolled courses.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-7 py-7 sm:px-8">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
              <div className="flex flex-col items-center text-center lg:min-w-[240px]">
                <Avatar className="h-28 w-28 border border-white shadow-sm">
                  <AvatarImage alt={profile.displayName} src={profile.avatarUrl || ""} />
                  <AvatarFallback className="bg-sky-100 text-3xl font-semibold text-sky-700">
                    {getProfileInitials(profile.displayName)}
                  </AvatarFallback>
                </Avatar>
                <h1 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-slate-950">
                  {profile.displayName}
                </h1>
                <p className="mt-1 text-base text-slate-500">@{profile.username}</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Badge className="bg-sky-100 text-sky-700 hover:bg-sky-100">
                    {profile.major || "Undeclared"}
                  </Badge>
                  <Badge className="bg-slate-100 text-slate-700 hover:bg-slate-100">
                    {profile.year}
                  </Badge>
                </div>
              </div>

              <div className="grid flex-1 gap-6 md:grid-cols-2">
                <div className="space-y-2 rounded-[22px] border border-slate-200 bg-slate-50/70 p-5 shadow-sm md:col-span-2">
                  <h2 className="text-lg font-semibold text-slate-900">About</h2>
                  <p className="text-sm leading-7 text-slate-600">
                    {profile.bio || "This participant has not added a bio yet."}
                  </p>
                </div>

                <div className="space-y-2 rounded-[22px] border border-slate-200 bg-slate-50/70 p-5 shadow-sm">
                  <h2 className="text-lg font-semibold text-slate-900">Academic Info</h2>
                  <p className="text-sm text-slate-600">
                    <span className="font-medium text-slate-900">University:</span>{" "}
                    {profile.university || "University of Calgary"}
                  </p>
                  <p className="text-sm text-slate-600">
                    <span className="font-medium text-slate-900">Major:</span> {profile.major}
                  </p>
                  <p className="text-sm text-slate-600">
                    <span className="font-medium text-slate-900">Year:</span> {profile.year}
                  </p>
                </div>

                <div className="space-y-2 rounded-[22px] border border-slate-200 bg-slate-50/70 p-5 shadow-sm">
                  <h2 className="text-lg font-semibold text-slate-900">Contact</h2>
                  <p className="text-sm text-slate-600">
                    <span className="font-medium text-slate-900">Email:</span> {profile.email}
                  </p>
                  <p className="text-sm text-slate-600">
                    <span className="font-medium text-slate-900">Username:</span> @{profile.username}
                  </p>
                </div>

                <div className="space-y-3 rounded-[22px] border border-slate-200 bg-slate-50/70 p-5 shadow-sm md:col-span-2">
                  <h2 className="text-lg font-semibold text-slate-900">Courses</h2>
                  <div className="flex flex-wrap gap-2">
                    {profile.courses.length > 0 ? (
                      profile.courses.map((course) => (
                        <Badge key={course} className="bg-white text-slate-700 hover:bg-white">
                          {course}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">No courses listed.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
