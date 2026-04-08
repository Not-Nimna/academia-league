 "use client";

import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck, Users } from "lucide-react";

import { persistLeaguesMode, readLeaguesAuthSession } from "@/lib/features/leagues/api";

const homeEntryOptions = [
  {
    title: "Administrator",
    description:
      "Review league operations, approve submissions, control scoring rules, and manage the full competition workspace.",
    href: "/admin",
    accentClassName:
      "border-sky-200 bg-[linear-gradient(180deg,rgba(239,248,255,0.98),rgba(255,255,255,0.92))]",
    icon: ShieldCheck,
    eyebrow: "Admin access",
    cta: "Continue as admin",
    detail: "Opens the admin workspace directly.",
  },
  {
    title: "League Participant",
    description:
      "Browse leagues, manage your team, track leaderboard movement, and stay on top of assignments and activity.",
    href: "/dashboard",
    accentClassName:
      "border-emerald-200 bg-[linear-gradient(180deg,rgba(240,253,250,0.98),rgba(255,255,255,0.92))]",
    icon: Users,
    eyebrow: "Student access",
    cta: "Continue as participant",
    detail: "Opens the participant dashboard directly.",
  },
] as const;

export default function HomePage() {
  const router = useRouter();

  const handleContinue = (mode: "participant" | "admin", href: string) => {
    const session = readLeaguesAuthSession();

    if (!session) {
      router.push(`/login?mode=${mode}`);
      return;
    }

    persistLeaguesMode(mode);
    router.push(href);
  };

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-[#faf8f4] text-slate-900">
      <section className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          {homeEntryOptions.map((option) => {
            const Icon = option.icon;

            return (
              <article
                key={option.title}
                className={`flex h-full flex-col rounded-[2rem] border p-7 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.25)] ${option.accentClassName}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                      {option.eyebrow}
                    </p>
                    <div className="space-y-3">
                      <h2 className="text-3xl font-semibold tracking-[-0.04em] text-slate-950">
                        {option.title}
                      </h2>
                      <p className="max-w-xl text-base leading-7 text-slate-600">
                        {option.description}
                      </p>
                    </div>
                  </div>
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/90 text-sky-600 shadow-[0_12px_30px_-18px_rgba(15,23,42,0.25)]">
                    <Icon className="h-6 w-6" />
                  </span>
                </div>

                <div className="mt-8 flex flex-col gap-3 border-t border-slate-200/80 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      handleContinue(
                        option.title === "Administrator" ? "admin" : "participant",
                        option.href,
                      )
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#458bd1] px-6 py-3 text-sm font-medium text-white shadow-[0_16px_30px_-18px_rgba(69,139,209,0.9)] transition hover:bg-[#3b7fbe]"
                  >
                    {option.cta}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
