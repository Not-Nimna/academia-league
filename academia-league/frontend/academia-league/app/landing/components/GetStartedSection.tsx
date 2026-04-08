'use client'

import { useRouter } from "next/navigation";

import { getDemoLeagueUser, persistLeaguesSession } from "@/lib/features/leagues/api";

export function GetStartedSection() {
  const router = useRouter();

  const continueAsDemo = (mode: "participant" | "admin") => {
    persistLeaguesSession({
      user: getDemoLeagueUser(mode),
    });
    router.push(mode === "admin" ? "/admin" : "/leagues");
  };

  return (
    <section
      id="get-started"
      className="mx-3 mt-20 rounded-[2.2rem] border border-[#ddd5c6] bg-white/92 px-6 py-14 text-center shadow-[0_24px_70px_-38px_rgba(15,23,42,0.22)] sm:mx-5 sm:px-10 lg:mx-8"
    >
      <h2 className="text-4xl font-semibold tracking-[-0.05em] text-slate-950 sm:text-5xl">
        Ready To Excel In Your Next Semester?
      </h2>
      <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-500">
        Get started by logging in with your UCalgary email and joining a league
        built around accountability, progress, and friendly competition.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <a
          href="/login"
          className="rounded-full bg-[#458bd1] px-10 py-3 text-sm font-medium text-white shadow-[0_16px_26px_-18px_rgba(69,139,209,0.75)] transition-transform hover:-translate-y-0.5 hover:bg-[#3b7fbe]"
        >
          Login
        </a>
        <a
          href="/register"
          className="rounded-full border border-[#ddd5c6] bg-white px-10 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          Create account
        </a>
        <button
          type="button"
          onClick={() => continueAsDemo("participant")}
          className="rounded-xl border border-[#8ab7dc] bg-[#f3f8fc] px-10 py-3 text-sm font-medium text-[#2f5f88] transition-colors hover:bg-[#e9f2f9]"
        >
          Continue as participant
        </button>
        <button
          type="button"
          onClick={() => continueAsDemo("admin")}
          className="rounded-xl border border-[#b8b1a7] bg-[#f4f0ea] px-10 py-3 text-sm font-medium text-[#48423a] transition-colors hover:bg-[#ece5dc]"
        >
          Continue as admin
        </button>
      </div>
    </section>
  );
}
