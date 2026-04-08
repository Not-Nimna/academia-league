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
      className="mx-3 mt-20 rounded-[2.2rem] border border-black/6 bg-[#d7d4d0] px-6 py-14 text-center shadow-[0_24px_60px_rgba(76,68,58,0.12)] sm:mx-5 sm:px-10 lg:mx-8"
    >
      <h2 className="text-4xl font-light tracking-[-0.05em] text-[#2b2723] sm:text-5xl">
        Ready To Excel In Your Next Semester?
      </h2>
      <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[#686158]">
        Get started by logging in with your UCalgary email and joining a league
        built around accountability, progress, and friendly competition.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <a
          href="/login"
          className="rounded-xl bg-[#55a9ef] px-10 py-3 text-sm font-medium text-white shadow-[0_14px_24px_rgba(85,169,239,0.28)] transition-transform hover:-translate-y-0.5"
        >
          Login
        </a>
        <a
          href="/signup"
          className="rounded-xl border border-[#ada59b] bg-[#ece8e3] px-10 py-3 text-sm font-medium text-[#48423a] transition-colors hover:bg-[#f5f1eb]"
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
