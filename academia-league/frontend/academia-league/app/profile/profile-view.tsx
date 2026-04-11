"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/app/leagues/components/ui/avatar";
import { Button } from "@/app/leagues/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/leagues/components/ui/card";
import { cn } from "@/app/leagues/components/ui/cn";
import { CourseSearchField } from "@/app/leagues/components/ui/course-search-field";
import { Input } from "@/app/leagues/components/ui/input";
import { Label } from "@/app/leagues/components/ui/label";
import { Switch } from "@/app/leagues/components/ui/switch";
import { Textarea } from "@/app/leagues/components/ui/textarea";
import { logoutUser } from "@/lib/features/auth/api";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { getProfileInitials } from "@/lib/features/profile/api";
import {
  PROFILE_TABS,
  PROFILE_UNSAVED_CHANGES_EVENT,
} from "@/lib/features/profile/constants";
import { useProfileSettings } from "@/lib/features/profile/hooks";

function ActionRow({
  onCancel,
  onSave,
}: Readonly<{
  onCancel: () => void;
  onSave: () => void | Promise<void>;
}>) {
  return (
    <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-200/80 pt-6 sm:flex-row sm:justify-end">
      <Button
        className="rounded-full border-[#ddd5c6] bg-white px-5 text-slate-700 hover:bg-slate-50"
        onClick={onCancel}
        type="button"
        variant="outline"
      >
        Cancel
      </Button>
      <Button
        className="rounded-full bg-[#458bd1] px-6 text-white hover:bg-[#3b7fbe]"
        onClick={() => {
          void onSave();
        }}
        type="button"
      >
        Save Changes
      </Button>
    </div>
  );
}

function SettingToggle({
  checked,
  description,
  label,
  onChange,
}: Readonly<{
  checked: boolean;
  description: string;
  label: string;
  onChange: (checked: boolean) => void;
}>) {
  return (
    <label className="flex items-start justify-between gap-5 rounded-[22px] border border-slate-200 bg-slate-50/70 px-5 py-4 shadow-sm">
      <div className="space-y-1">
        <div className="text-base font-semibold text-slate-900">{label}</div>
        <p className="text-sm leading-6 text-slate-500">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}

function TabButton({
  active,
  label,
  onClick,
}: Readonly<{
  active: boolean;
  label: string;
  onClick: () => void;
}>) {
  return (
    <button
      className={cn(
        "flex w-full items-center rounded-[18px] px-4 py-3 text-left transition",
        active
          ? "bg-[#458bd1] text-white shadow-[0_10px_25px_-18px_rgba(69,139,209,0.7)]"
          : "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900",
      )}
      onClick={onClick}
      type="button"
    >
      <span className="text-sm font-semibold">{label}</span>
    </button>
  );
}

function SurfaceCard({
  title,
  description,
  children,
  className,
}: Readonly<{
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <Card
      className={cn(
        "rounded-[28px] border border-[#ddd5c6] bg-white/92 py-0 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.25)]",
        className,
      )}
    >
      <CardHeader className="gap-2 border-b border-slate-200/80 px-7 py-7 sm:px-8">
        <CardTitle className="text-2xl tracking-[-0.03em] text-slate-950">
          {title}
        </CardTitle>
        <CardDescription className="text-base leading-7 text-slate-500">
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-7 py-7 sm:px-8">{children}</CardContent>
    </Card>
  );
}

const fieldClassName =
  "h-12 rounded-2xl border-slate-200 bg-white px-4 text-base shadow-sm";
const readOnlyFieldClassName =
  "h-12 rounded-2xl border-slate-200 bg-slate-50/80 px-4 text-base text-slate-600 shadow-sm";

function hasEnabledNotifications(settings: Record<string, boolean>) {
  return Object.values(settings).some(Boolean);
}

function toggleAllSettings<T extends Record<string, boolean>>(
  settings: T,
  enabled: boolean,
): T {
  const nextSettings = { ...settings };

  Object.keys(nextSettings).forEach((key) => {
    nextSettings[key as keyof T] = enabled as T[keyof T];
  });

  return nextSettings;
}

export function ProfileView() {
  const router = useRouter();
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const pendingNavigationRef = useRef<null | (() => void)>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const {
    currentTab,
    courses,
    coursesErrorMessage,
    formData,
    hasUnsavedChanges,
    isAvatarSubmitting,
    notificationSettings,
    privacySettings,
    setCourses,
    setCoursesErrorMessage,
    setFormData,
    setNotificationSettings,
    setPrivacySettings,
    setTab,
    user,
    handleSaveCourses,
    handleSavePrivacyTab,
    handleSaveProfile,
    handleUploadAvatar,
    handleRemoveAvatar,
    resetCourses,
    resetNotificationSettings,
    resetPrivacySettings,
    resetProfileForm,
  } = useProfileSettings();
  const notificationsEnabled = hasEnabledNotifications(notificationSettings);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent(PROFILE_UNSAVED_CHANGES_EVENT, {
        detail: { hasUnsavedChanges },
      }),
    );
  }, [hasUnsavedChanges]);

  useEffect(() => {
    return () => {
      window.dispatchEvent(
        new CustomEvent(PROFILE_UNSAVED_CHANGES_EVENT, {
          detail: { hasUnsavedChanges: false },
        }),
      );
    };
  }, []);

  useEffect(() => {
    if (!hasUnsavedChanges) {
      return;
    }

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [hasUnsavedChanges]);

  useEffect(() => {
    if (!hasUnsavedChanges) {
      return;
    }

    const handleDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) {
        return;
      }

      if (
        anchor.target &&
        anchor.target !== "_self" &&
        anchor.target !== ""
      ) {
        return;
      }

      if (anchor.hasAttribute("download")) {
        return;
      }

      const destination = new URL(anchor.href, window.location.href);
      const current = new URL(window.location.href);
      if (destination.href === current.href) {
        return;
      }

      if (
        destination.origin === current.origin &&
        destination.pathname.startsWith("/profile")
      ) {
        return;
      }

      event.preventDefault();
      pendingNavigationRef.current = () => {
        if (destination.origin === current.origin) {
          router.push(
            `${destination.pathname}${destination.search}${destination.hash}`,
          );
          return;
        }

        window.location.assign(destination.toString());
      };
      setIsLeaveConfirmOpen(true);
    };

    document.addEventListener("click", handleDocumentClick, true);

    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
    };
  }, [hasUnsavedChanges, router]);

  const onAvatarFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    void handleUploadAvatar(file);
    event.target.value = "";
  };

  const handleResetPrivacyTab = () => {
    resetPrivacySettings();
    resetNotificationSettings();
  };

  const updateCourse = (index: number, value: string) => {
    setCourses(
      courses.map((course, courseIndex) =>
        courseIndex === index ? value : course,
      ),
    );
    setCoursesErrorMessage("");
  };

  const addCourse = () => {
    setCourses([...courses, ""]);
    setCoursesErrorMessage("");
  };

  const removeCourse = (index: number) => {
    if (courses.length === 1) {
      setCourses([""]);
      setCoursesErrorMessage("");
      return;
    }

    setCourses(courses.filter((_, courseIndex) => courseIndex !== index));
    setCoursesErrorMessage("");
  };

  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);

    try {
      await logoutUser();
      router.push("/login");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }

  const handleLeavePage = () => {
    const navigate = pendingNavigationRef.current;
    pendingNavigationRef.current = null;
    setIsLeaveConfirmOpen(false);
    navigate?.();
  };

  const handleLeaveDialogChange = (open: boolean) => {
    if (!open) {
      pendingNavigationRef.current = null;
    }

    setIsLeaveConfirmOpen(open);
  };

  const handleBack = () => {
    const navigateBack = () => {
      if (window.history.length > 1) {
        router.back();
        return;
      }

      router.push("/dashboard");
    };

    if (hasUnsavedChanges) {
      pendingNavigationRef.current = navigateBack;
      setIsLeaveConfirmOpen(true);
      return;
    }

    navigateBack();
  };

  return (
    <>
      <div className="min-h-[calc(100vh-5rem)] bg-[#faf8f4]">
        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-5 flex items-center justify-start">
            <Button
              className="h-11 rounded-full border-[#ddd5c6] bg-white px-5 text-slate-700 hover:bg-slate-50"
              onClick={() => void handleBack()}
              type="button"
              variant="outline"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </div>
          <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
            <aside className="h-fit rounded-[28px] border border-[#ddd5c6] bg-white/88 p-5 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.22)]">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-slate-400">
                Profile Settings
              </p>
              <div className="mt-5 space-y-2">
                {PROFILE_TABS.map((tab) => (
                  <TabButton
                    key={tab.id}
                    active={currentTab === tab.id}
                    label={tab.label}
                    onClick={() => setTab(tab.id)}
                  />
                ))}
              </div>
            </aside>

            <main className="min-w-0">
              {currentTab === "personal" ? (
                <SurfaceCard
                  description="Update your public identity and school details."
                  title="Personal Information"
                >
                  <div className="mb-8 rounded-[26px] border border-slate-200/80 bg-slate-50/70 p-6 sm:p-8">
                    <div className="flex flex-col items-center text-center">
                      <Avatar className="h-28 w-28 border border-white shadow-sm">
                        <AvatarImage
                          alt={formData.displayName}
                          src={user?.avatarUrl || ""}
                        />
                        <AvatarFallback className="bg-sky-100 text-3xl font-semibold text-sky-700">
                          {user ? getProfileInitials(user.displayName) : "U"}
                        </AvatarFallback>
                      </Avatar>
                      <input
                        ref={avatarInputRef}
                        accept="image/*"
                        className="hidden"
                        onChange={onAvatarFileChange}
                        type="file"
                      />
                      <div className="mt-4 flex flex-wrap justify-center gap-3">
                        <Button
                          className="rounded-full px-5"
                          disabled={isAvatarSubmitting}
                          onClick={() => avatarInputRef.current?.click()}
                          type="button"
                          variant="outline"
                        >
                          {isAvatarSubmitting ? "Uploading..." : "Upload photo"}
                        </Button>
                        {user?.avatarUrl ? (
                          <Button
                            className="rounded-full px-5 text-slate-600"
                            disabled={isAvatarSubmitting}
                            onClick={() => {
                              void handleRemoveAvatar();
                            }}
                            type="button"
                            variant="outline"
                          >
                            Remove photo
                          </Button>
                        ) : null}
                      </div>
                      <h3 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-slate-950">
                        {formData.displayName}
                      </h3>
                      <p className="mt-1 text-base text-slate-500">@{formData.username}</p>
                    </div>
                  </div>

                  <div className="grid gap-x-5 gap-y-7 md:grid-cols-2">
                    <label className="space-y-2.5">
                      <Label className="text-sm font-semibold text-slate-800">
                        Display Name
                      </Label>
                      <Input
                        className={fieldClassName}
                        onChange={(event) =>
                          setFormData({ ...formData, displayName: event.target.value })
                        }
                        value={formData.displayName}
                      />
                    </label>

                    <label className="space-y-2.5">
                      <Label className="text-sm font-semibold text-slate-800">
                        Username
                      </Label>
                      <Input
                        className={fieldClassName}
                        onChange={(event) =>
                          setFormData({ ...formData, username: event.target.value })
                        }
                        value={formData.username}
                      />
                    </label>

                    <label className="space-y-2.5">
                      <Label className="text-sm font-semibold text-slate-800">Email</Label>
                      <Input
                        className={fieldClassName}
                        onChange={(event) =>
                          setFormData({ ...formData, email: event.target.value })
                        }
                        type="email"
                        value={formData.email}
                      />
                    </label>

                    <label className="space-y-2.5">
                      <Label className="text-sm font-semibold text-slate-800">Major</Label>
                      <Input
                        className={fieldClassName}
                        onChange={(event) =>
                          setFormData({ ...formData, major: event.target.value })
                        }
                        value={formData.major}
                      />
                    </label>

                    <label className="space-y-2.5 md:col-span-2">
                      <Label className="text-sm font-semibold text-slate-800">Bio</Label>
                      <Textarea
                        className="min-h-36 rounded-[22px] border-slate-200 bg-white px-4 py-3 text-base shadow-sm"
                        onChange={(event) =>
                          setFormData({ ...formData, bio: event.target.value })
                        }
                        value={formData.bio}
                      />
                    </label>
                  </div>

                  <ActionRow onCancel={resetProfileForm} onSave={handleSaveProfile} />
                </SurfaceCard>
              ) : null}

              {currentTab === "account" ? (
                <SurfaceCard
                  className="max-w-4xl"
                  description="Review your current login details."
                  title="Account"
                >
                  <div className="flex flex-col gap-6">
                    <label className="flex flex-col gap-2.5">
                      <Label className="text-sm font-semibold text-slate-800">
                        Username
                      </Label>
                      <Input className={readOnlyFieldClassName} readOnly value={formData.username} />
                    </label>

                    <label className="flex flex-col gap-2.5">
                      <Label className="text-sm font-semibold text-slate-800">Email</Label>
                      <Input className={readOnlyFieldClassName} readOnly value={formData.email} />
                    </label>
                  </div>

                  <div className="mt-8 rounded-[24px] border border-red-200/80 bg-red-50/90 p-5">
                    <h3 className="text-lg font-semibold text-red-700">
                      Log out
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-red-600">
                      End your current session and return to the login page.
                    </p>
                    <Button
                      className="mt-5 rounded-full bg-red-600 px-6 text-white hover:bg-red-700"
                      disabled={isLoggingOut}
                      onClick={() => {
                        setIsLogoutConfirmOpen(true);
                      }}
                      type="button"
                    >
                      {isLoggingOut ? "Logging out..." : "Log out"}
                    </Button>
                  </div>
                </SurfaceCard>
              ) : null}

              {currentTab === "courses" ? (
                <SurfaceCard
                  className="max-w-5xl"
                  description="Add or remove the courses tied to your participant profile. Every course must come from the University of Calgary catalog."
                  title="Course Enrollment"
                >
                  <div className="space-y-5">
                    {courses.map((course, index) => (
                      <div
                        key={index}
                        className="rounded-[28px] border border-slate-200 bg-slate-50/70 p-5 shadow-sm"
                      >
                        <Label className="text-sm font-semibold text-slate-800">
                          Course {index + 1}
                        </Label>
                        <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-center">
                          <CourseSearchField
                            inputClassName="h-14 flex-1 rounded-[22px] border-slate-200 bg-white px-5 text-base shadow-sm"
                            onChange={(value) => updateCourse(index, value)}
                            onSelectCourse={() => {
                              setCoursesErrorMessage("");
                            }}
                            placeholder="Search by code or title"
                            value={course}
                          />
                          {course.trim() || courses.length > 1 ? (
                            <Button
                              className="rounded-full border-slate-200 bg-white px-5 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-slate-900"
                              onClick={() => removeCourse(index)}
                              type="button"
                              variant="outline"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Remove
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>

                  {coursesErrorMessage ? (
                    <p className="mt-5 rounded-[20px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                      {coursesErrorMessage}
                    </p>
                  ) : null}

                  <div className="mt-8 flex flex-col gap-3 border-t border-slate-200/80 pt-6 xl:flex-row xl:items-center xl:justify-between">
                    <Button
                      className="rounded-full border-slate-200 bg-white px-5 text-slate-700 hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700"
                      onClick={addCourse}
                      type="button"
                      variant="outline"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add another course
                    </Button>

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                      <Button
                        className="rounded-full border-[#ddd5c6] bg-white px-5 text-slate-700 hover:bg-slate-50"
                        onClick={resetCourses}
                        type="button"
                        variant="outline"
                      >
                        Cancel
                      </Button>
                      <Button
                        className="rounded-full bg-[#458bd1] px-6 text-white hover:bg-[#3b7fbe]"
                        onClick={() => {
                          void handleSaveCourses();
                        }}
                        type="button"
                      >
                        Save Courses
                      </Button>
                    </div>
                  </div>
                </SurfaceCard>
              ) : null}

              {currentTab === "privacy" ? (
                <SurfaceCard
                  className="max-w-4xl"
                  description="Choose what other players can see and how they can interact with you."
                  title="Privacy"
                >
                  <div className="space-y-4">
                    <SettingToggle
                      checked={notificationsEnabled}
                      description="Turn all league notifications on or off."
                      label="Notifications"
                      onChange={(checked) =>
                        setNotificationSettings(
                          toggleAllSettings(notificationSettings, checked),
                        )
                      }
                    />
                    <SettingToggle
                      checked={privacySettings.showProfilePublicly}
                      description="Allow other players to view your profile."
                      label="Show Profile Publicly"
                      onChange={(checked) =>
                        setPrivacySettings({
                          ...privacySettings,
                          showProfilePublicly: checked,
                        })
                      }
                    />
                    <SettingToggle
                      checked={privacySettings.showGpaOnProfile}
                      description="Display your GPA on your public profile."
                      label="Show GPA on Profile"
                      onChange={(checked) =>
                        setPrivacySettings({
                          ...privacySettings,
                          showGpaOnProfile: checked,
                        })
                      }
                    />
                    <SettingToggle
                      checked={privacySettings.allowLeagueInvitations}
                      description="Let other users invite you to leagues."
                      label="Allow League Invitations"
                      onChange={(checked) =>
                        setPrivacySettings({
                          ...privacySettings,
                          allowLeagueInvitations: checked,
                        })
                      }
                    />
                  </div>

                  <ActionRow
                    onCancel={handleResetPrivacyTab}
                    onSave={handleSavePrivacyTab}
                  />
                </SurfaceCard>
              ) : null}
            </main>
          </div>
        </div>
      </div>
      <ConfirmationDialog
        cancelLabel="Stay on profile"
        confirmLabel="Leave page"
        confirmVariant="destructive"
        description="You have unsaved changes on your profile. Leaving now will discard them."
        onConfirm={handleLeavePage}
        onOpenChange={handleLeaveDialogChange}
        open={isLeaveConfirmOpen}
        title="Discard unsaved changes?"
      />
      <ConfirmationDialog
        cancelLabel="Keep editing"
        confirmLabel={isLoggingOut ? "Logging out..." : "Log out"}
        confirmVariant="destructive"
        description={
          hasUnsavedChanges
            ? "You have unsaved profile changes. Logging out will discard them and end your current session."
            : "End your current session and return to the login page."
        }
        isPending={isLoggingOut}
        onConfirm={handleLogout}
        onOpenChange={setIsLogoutConfirmOpen}
        open={isLogoutConfirmOpen}
        title="Log out now?"
      />
    </>
  );
}
