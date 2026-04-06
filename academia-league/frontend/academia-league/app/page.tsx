import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center bg-zinc-50 px-6 py-16 dark:bg-zinc-900">
      <section className="w-full max-w-5xl rounded-3xl border border-zinc-200 bg-white p-8 shadow-[0_24px_80px_rgba(0,0,0,0.08)] dark:border-zinc-800 dark:bg-zinc-950 sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-400">
          Academia League
        </p>
        <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Stay on top of your campus leagues, notifications, and profile settings.
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
          Your branch now includes the latest updates from main, including the
          activity and notifications flows. Jump back into the parts of the app
          you are working on from here.
        </p>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <Link
            href="/activity"
            className="rounded-2xl border border-zinc-200 p-5 transition hover:border-sky-300 hover:bg-sky-50 dark:border-zinc-800 dark:hover:border-sky-700 dark:hover:bg-zinc-900"
          >
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Activity
            </h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              View recent league activity and score updates.
            </p>
          </Link>
          <Link
            href="/notifications"
            className="rounded-2xl border border-zinc-200 p-5 transition hover:border-sky-300 hover:bg-sky-50 dark:border-zinc-800 dark:hover:border-sky-700 dark:hover:bg-zinc-900"
          >
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Notifications
            </h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              Check announcements, invites, and unread alerts.
            </p>
          </Link>
          <Link
            href="/profile"
            className="rounded-2xl border border-zinc-200 p-5 transition hover:border-sky-300 hover:bg-sky-50 dark:border-zinc-800 dark:hover:border-sky-700 dark:hover:bg-zinc-900"
          >
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Profile
            </h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              Manage account details and notification preferences.
            </p>
          </Link>
        </div>
      </section>
    </main>
  );
}
