"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/lib/components/avatar";
import { Button } from "@/lib/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/lib/components/card";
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
    <div className="mt-6 flex gap-3">
      <Button className="rounded-full" onClick={onCancel} type="button" variant="outline">
        Cancel
      </Button>
      <Button
        className="rounded-full"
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
    <label className="flex items-start justify-between gap-4 rounded-xl border border-black/10 p-4">
      <div>
        <div className="font-medium text-black">{label}</div>
        <p className="mt-1 text-sm text-black/60">{description}</p>
      </div>
      <input
        checked={checked}
        className="mt-1 h-4 w-4 accent-black"
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
    </label>
  );
}

export function ProfileView() {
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

  return (
    <div className="flex min-h-screen bg-stone-50">
      <aside className="w-72 border-r border-black/10 bg-white p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-black/45">
          Profile Settings
        </p>
        <div className="mt-8 space-y-2">
          {PROFILE_TABS.map((tab) => {
            const isActive = currentTab === tab.id;

            return (
              <button
                key={tab.id}
                className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm transition ${
                  isActive
                    ? "bg-black text-white"
                    : "text-black/65 hover:bg-black/5 hover:text-black"
                }`}
                onClick={() => setTab(tab.id)}
                type="button"
              >
                <span>{tab.label}</span>
                <span className="text-xs uppercase tracking-wide opacity-70">
                  {tab.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      <main className="flex-1 p-8">
        {currentTab === "personal" ? (
          <Card className="max-w-4xl rounded-2xl border-black/10 bg-white py-0 shadow-sm">
            <CardHeader className="gap-1 border-b border-black/10 py-6">
              <CardTitle className="text-lg text-black">
                Personal Information
              </CardTitle>
              <CardDescription className="text-black/60">
                Update your public identity and school details.
              </CardDescription>
            </CardHeader>
            <CardContent className="py-6">
              <div className="mb-8 flex flex-col items-center rounded-2xl bg-stone-50 p-6 text-center">
                <Avatar className="h-24 w-24 bg-black">
                  <AvatarImage
                    alt={formData.displayName}
                    src={user?.avatarUrl || ""}
                  />
                  <AvatarFallback className="bg-black text-2xl font-semibold text-white">
                    {user ? getProfileInitials(user.displayName) : "U"}
                  </AvatarFallback>
                </Avatar>
                <h3 className="mt-4 text-xl font-semibold text-black">
                  {formData.displayName}
                </h3>
                <p className="text-sm text-black/60">@{formData.username}</p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-sm font-medium text-black">Display Name</span>
                  <input
                    className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-black"
                    onChange={(event) =>
                      setFormData({ ...formData, displayName: event.target.value })
                    }
                    value={formData.displayName}
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-black">Username</span>
                  <input
                    className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-black"
                    onChange={(event) =>
                      setFormData({ ...formData, username: event.target.value })
                    }
                    value={formData.username}
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-black">Email</span>
                  <input
                    className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-black"
                    onChange={(event) =>
                      setFormData({ ...formData, email: event.target.value })
                    }
                    type="email"
                    value={formData.email}
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-black">Major</span>
                  <input
                    className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-black"
                    onChange={(event) =>
                      setFormData({ ...formData, major: event.target.value })
                    }
                    value={formData.major}
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-black">University</span>
                  <select
                    className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-black"
                    onChange={(event) =>
                      setFormData({ ...formData, university: event.target.value })
                    }
                    value={formData.university}
                  >
                    {UNIVERSITY_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-black">Year</span>
                  <select
                    className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-black"
                    onChange={(event) =>
                      setFormData({ ...formData, year: event.target.value })
                    }
                    value={formData.year}
                  >
                    {YEAR_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-2 md:col-span-2">
                  <span className="text-sm font-medium text-black">Bio</span>
                  <textarea
                    className="min-h-28 w-full rounded-xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-black"
                    onChange={(event) =>
                      setFormData({ ...formData, bio: event.target.value })
                    }
                    value={formData.bio}
                  />
                </label>
              </div>

              <ActionRow
                onCancel={resetProfileForm}
                onSave={handleSaveProfile}
              />
            </CardContent>
          </Card>
        ) : null}

        {currentTab === "account" ? (
          <div className="max-w-3xl">
            <Card className="rounded-2xl border-black/10 bg-white py-0 shadow-sm">
              <CardHeader className="gap-1 border-b border-black/10 py-6">
                <CardTitle className="text-lg text-black">Account</CardTitle>
                <CardDescription className="text-black/60">
                  Review your current login details.
                </CardDescription>
              </CardHeader>
              <CardContent className="py-6">
                <div className="space-y-4">
                  <label className="space-y-2">
                    <span className="text-sm font-medium text-black">Username</span>
                    <input
                      className="w-full rounded-xl border border-black/10 bg-stone-50 px-4 py-3 text-black/70"
                      readOnly
                      value={formData.username}
                    />
                  </label>

                  <label className="space-y-2">
                    <span className="text-sm font-medium text-black">Email</span>
                    <input
                      className="w-full rounded-xl border border-black/10 bg-stone-50 px-4 py-3 text-black/70"
                      readOnly
                      value={formData.email}
                    />
                  </label>
                </div>

                <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5">
                  <h3 className="font-semibold text-red-700">Deactivate Account</h3>
                  <p className="mt-2 text-sm text-red-600">
                    This is a placeholder action until the backend flow exists.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : null}

        {currentTab === "notifications" ? (
          <div className="max-w-3xl">
            <Card className="rounded-2xl border-black/10 bg-white py-0 shadow-sm">
              <CardHeader className="gap-1 border-b border-black/10 py-6">
                <CardTitle className="text-lg text-black">
                  Notifications
                </CardTitle>
                <CardDescription className="text-black/60">
                  Control how the app contacts you about league activity.
                </CardDescription>
              </CardHeader>
              <CardContent className="py-6">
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
              </CardContent>
            </Card>
          </div>
        ) : null}

        {currentTab === "privacy" ? (
          <div className="max-w-3xl">
            <Card className="rounded-2xl border-black/10 bg-white py-0 shadow-sm">
              <CardHeader className="gap-1 border-b border-black/10 py-6">
                <CardTitle className="text-lg text-black">Privacy</CardTitle>
                <CardDescription className="text-black/60">
                  Choose what other players can see and how they can interact
                  with you.
                </CardDescription>
              </CardHeader>
              <CardContent className="py-6">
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

                <ActionRow
                  onCancel={resetPrivacySettings}
                  onSave={handleSavePrivacy}
                />
              </CardContent>
            </Card>
          </div>
        ) : null}
      </main>
    </div>
  );
}
