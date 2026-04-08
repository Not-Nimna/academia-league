"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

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
import { Input } from "@/app/leagues/components/ui/input";
import { Label } from "@/app/leagues/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/leagues/components/ui/select";
import { Switch } from "@/app/leagues/components/ui/switch";
import { Textarea } from "@/app/leagues/components/ui/textarea";
import { logoutUser } from "@/lib/features/auth/api";
import { getProfileInitials } from "@/lib/features/profile/api";
import {
  PROFILE_TABS,
  UNIVERSITY_OPTIONS,
  YEAR_OPTIONS,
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
  shortLabel,
  onClick,
}: Readonly<{
  active: boolean;
  label: string;
  shortLabel: string;
  onClick: () => void;
}>) {
  return (
    <button
      className={cn(
        "flex w-full items-center justify-between rounded-[18px] px-4 py-3 text-left transition",
        active
          ? "bg-[#458bd1] text-white shadow-[0_10px_25px_-18px_rgba(69,139,209,0.7)]"
          : "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900",
      )}
      onClick={onClick}
      type="button"
    >
      <span className="text-sm font-semibold">{label}</span>
      <span className="text-[11px] uppercase tracking-[0.18em] opacity-70">
        {shortLabel}
      </span>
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

export function ProfileView() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const {
    currentTab,
    formData,
    notificationSettings,
    privacySettings,
    setFormData,
    setNotificationSettings,
    setPrivacySettings,
    setTab,
    user,
    handleSaveNotifications,
    handleSavePrivacy,
    handleSaveProfile,
    resetNotificationSettings,
    resetPrivacySettings,
    resetProfileForm,
  } = useProfileSettings();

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

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#faf8f4]">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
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
                  shortLabel={tab.shortLabel}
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

                  <div className="space-y-2.5">
                    <Label className="text-sm font-semibold text-slate-800">
                      University
                    </Label>
                    <Select
                      onValueChange={(value) =>
                        setFormData({ ...formData, university: value })
                      }
                      value={formData.university}
                    >
                      <SelectTrigger className={fieldClassName}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {UNIVERSITY_OPTIONS.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2.5">
                    <Label className="text-sm font-semibold text-slate-800">Year</Label>
                    <Select
                      onValueChange={(value) =>
                        setFormData({ ...formData, year: value })
                      }
                      value={formData.year}
                    >
                      <SelectTrigger className={fieldClassName}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {YEAR_OPTIONS.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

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
                <div className="space-y-6">
                  <label className="space-y-2.5">
                    <Label className="text-sm font-semibold text-slate-800">
                      Username
                    </Label>
                    <Input className={readOnlyFieldClassName} readOnly value={formData.username} />
                  </label>

                  <label className="space-y-2.5">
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
                      void handleLogout();
                    }}
                    type="button"
                  >
                    {isLoggingOut ? "Logging out..." : "Log out"}
                  </Button>
                </div>
              </SurfaceCard>
            ) : null}

            {currentTab === "notifications" ? (
              <SurfaceCard
                className="max-w-4xl"
                description="Control how the app contacts you about league activity."
                title="Notifications"
              >
                <div className="space-y-4">
                  <SettingToggle
                    checked={notificationSettings.scoreUpdates}
                    description="Get notified when new scores are posted."
                    label="Score Updates"
                    onChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        scoreUpdates: checked,
                      })
                    }
                  />
                  <SettingToggle
                    checked={notificationSettings.leaderboardChanges}
                    description="Alert when your ranking changes."
                    label="Leaderboard Changes"
                    onChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        leaderboardChanges: checked,
                      })
                    }
                  />
                  <SettingToggle
                    checked={notificationSettings.draftReminders}
                    description="Reminders before draft deadlines."
                    label="Draft Reminders"
                    onChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        draftReminders: checked,
                      })
                    }
                  />
                  <SettingToggle
                    checked={notificationSettings.leagueInvitations}
                    description="Notifications for new league invites."
                    label="League Invitations"
                    onChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        leagueInvitations: checked,
                      })
                    }
                  />
                  <SettingToggle
                    checked={notificationSettings.weeklySummary}
                    description="Weekly performance summary emails."
                    label="Weekly Summary"
                    onChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        weeklySummary: checked,
                      })
                    }
                  />
                </div>

                <ActionRow
                  onCancel={resetNotificationSettings}
                  onSave={handleSaveNotifications}
                />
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

                <ActionRow onCancel={resetPrivacySettings} onSave={handleSavePrivacy} />
              </SurfaceCard>
            ) : null}
          </main>
        </div>
      </div>
    </div>
  );
}
