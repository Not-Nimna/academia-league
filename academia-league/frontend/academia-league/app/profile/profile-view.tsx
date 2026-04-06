"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { PreferenceToggle } from "@/components/profile/preference-toggle";
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  NOTIFICATION_PREFERENCES_STORAGE_KEY,
  type NotificationPreferenceSettings,
} from "@/lib/features/notifications/settings-types";

type TabId = "personal" | "account" | "notifications" | "privacy";

const TABS: { id: TabId; label: string }[] = [
  { id: "personal", label: "Personal Information" },
  { id: "account", label: "Account" },
  { id: "notifications", label: "Notifications" },
  { id: "privacy", label: "Privacy" },
];

function loadPrefsFromStorage(): NotificationPreferenceSettings {
  try {
    const raw = localStorage.getItem(NOTIFICATION_PREFERENCES_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_NOTIFICATION_PREFERENCES };
    const parsed = JSON.parse(raw) as Partial<NotificationPreferenceSettings>;
    return { ...DEFAULT_NOTIFICATION_PREFERENCES, ...parsed };
  } catch {
    return { ...DEFAULT_NOTIFICATION_PREFERENCES };
  }
}

function UserIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function ShieldIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function BellIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

const TAB_ICONS: Record<
  TabId,
  (p: { className?: string }) => ReactElement
> = {
  personal: UserIcon,
  account: ShieldIcon,
  notifications: BellIcon,
  privacy: LockIcon,
};

function ScoreUpdatesRowIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function LeaderboardRowIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}

function DraftRowIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function InviteRowIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function WeeklyRowIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

export function ProfileView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const currentTab: TabId =
    tabParam === "account" ||
    tabParam === "notifications" ||
    tabParam === "privacy"
      ? tabParam
      : "personal";

  const [hydrated, setHydrated] = useState(false);
  const [prefs, setPrefs] = useState<NotificationPreferenceSettings>({
    ...DEFAULT_NOTIFICATION_PREFERENCES,
  });
  const savedRef = useRef<NotificationPreferenceSettings>({
    ...DEFAULT_NOTIFICATION_PREFERENCES,
  });
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadPrefsFromStorage();
    savedRef.current = { ...loaded };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time localStorage hydration after mount
    setPrefs(loaded);
    setHydrated(true);
  }, []);

  const patchPrefs = useCallback(
    (patch: Partial<NotificationPreferenceSettings>) => {
      setSaveStatus(null);
      setPrefs((p) => ({ ...p, ...patch }));
    },
    [],
  );

  const setTab = useCallback(
    (id: TabId) => {
      router.push(id === "personal" ? "/profile" : `/profile?tab=${id}`);
    },
    [router],
  );

  const handleCancel = () => {
    setPrefs({ ...savedRef.current });
    setSaveStatus(null);
  };

  const handleSave = () => {
    const next = { ...prefs };
    savedRef.current = { ...next };
    try {
      localStorage.setItem(
        NOTIFICATION_PREFERENCES_STORAGE_KEY,
        JSON.stringify(next),
      );
      setSaveStatus("Settings saved.");
    } catch {
      setSaveStatus("Could not save settings.");
    }
  };

  const cardShell =
    "rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950";

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] bg-zinc-50 dark:bg-zinc-900">
      <aside className="w-56 shrink-0 border-r border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950 sm:w-64">
        <p className="mb-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Profile
        </p>
        <nav className="space-y-1">
          {TABS.map(({ id, label }) => {
            const Icon = TAB_ICONS[id];
            const active = currentTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                  active
                    ? "bg-sky-600 text-white dark:bg-sky-500"
                    : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="flex-1 p-6 sm:p-8">
        {currentTab === "personal" && (
          <PlaceholderCard
            title="Personal Information"
            body="This section is coming soon."
          />
        )}
        {currentTab === "account" && (
          <PlaceholderCard title="Account" body="This section is coming soon." />
        )}
        {currentTab === "privacy" && (
          <PlaceholderCard title="Privacy" body="This section is coming soon." />
        )}

        {currentTab === "notifications" && (
          <div className="max-w-2xl">
            <div className={`${cardShell} overflow-hidden`}>
              <div className="flex items-center gap-2 border-b border-zinc-100 px-6 py-4 dark:border-zinc-800">
                <BellIcon className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                  Notifications
                </h2>
              </div>
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                <PrefRow
                  icon={<ScoreUpdatesRowIcon className="h-5 w-5 text-zinc-600 dark:text-zinc-400" />}
                  title="Score Updates"
                  description="Get notified when new scores are posted."
                  checked={prefs.scoreUpdates}
                  onChange={(v) => patchPrefs({ scoreUpdates: v })}
                  toggleId="pref-score-updates"
                />
                <PrefRow
                  icon={<LeaderboardRowIcon className="h-5 w-5 text-zinc-600 dark:text-zinc-400" />}
                  title="Leaderboard Changes"
                  description="Alert when your ranking changes."
                  checked={prefs.leaderboardChanges}
                  onChange={(v) => patchPrefs({ leaderboardChanges: v })}
                  toggleId="pref-leaderboard"
                />
                <PrefRow
                  icon={<DraftRowIcon className="h-5 w-5 text-zinc-600 dark:text-zinc-400" />}
                  title="Draft Reminders"
                  description="Reminders before draft deadlines."
                  checked={prefs.draftReminders}
                  onChange={(v) => patchPrefs({ draftReminders: v })}
                  toggleId="pref-draft"
                />
                <PrefRow
                  icon={<InviteRowIcon className="h-5 w-5 text-zinc-600 dark:text-zinc-400" />}
                  title="League Invitations"
                  description="Notifications for new league invites."
                  checked={prefs.leagueInvitations}
                  onChange={(v) => patchPrefs({ leagueInvitations: v })}
                  toggleId="pref-invites"
                />
                <PrefRow
                  icon={<WeeklyRowIcon className="h-5 w-5 text-zinc-600 dark:text-zinc-400" />}
                  title="Weekly Summary"
                  description="Weekly performance summary emails."
                  checked={prefs.weeklySummary}
                  onChange={(v) => patchPrefs({ weeklySummary: v })}
                  toggleId="pref-weekly"
                />
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={handleCancel}
                disabled={!hydrated}
                className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={!hydrated}
                className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-700 disabled:opacity-50 dark:bg-sky-500 dark:hover:bg-sky-600"
              >
                Save Changes
              </button>
            </div>
            {saveStatus ? (
              <p className="mt-3 text-right text-sm text-zinc-600 dark:text-zinc-400" role="status">
                {saveStatus}
              </p>
            ) : null}
          </div>
        )}
      </main>
    </div>
  );
}

function PrefRow({
  icon,
  title,
  description,
  checked,
  onChange,
  toggleId,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  toggleId: string;
}) {
  return (
    <li className="flex items-center gap-4 px-6 py-4">
      <span className="shrink-0">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="font-medium text-zinc-900 dark:text-zinc-50">{title}</p>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{description}</p>
      </div>
      <PreferenceToggle
        id={toggleId}
        label={title}
        checked={checked}
        onChange={onChange}
      />
    </li>
  );
}

function PlaceholderCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="max-w-2xl rounded-xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        {title}
      </h2>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">{body}</p>
    </div>
  );
}
