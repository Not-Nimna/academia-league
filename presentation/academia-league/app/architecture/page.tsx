"use client";

import { useEffect, useState } from "react";

type LeaderboardEntry = {
  rank: number;
  teamName: string;
  points: number;
};

type LeaderboardResponse = {
  generatedAt: string;
  leaderboard: LeaderboardEntry[];
};

export default function ArchitectureDemoPage() {
  const [payload, setPayload] = useState<LeaderboardResponse | null>(null);

  useEffect(() => {
    fetch("/api/demo-leaderboard")
      .then((res) => res.json() as Promise<LeaderboardResponse>)
      .then((json) => setPayload(json))
      .catch(() => setPayload(null));
  }, []);

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="text-3xl font-bold">System Architecture Demo</h1>
      <p className="mt-2">
        Request flow: UI page - Next API route - business logic/data source - JSON response - rendered leaderboard.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded border border-black bg-white p-3">1. React UI in App Router</div>
        <div className="rounded border border-black bg-white p-3">2. Next.js Route Handler API</div>
        <div className="rounded border border-black bg-white p-3">3. Data and scoring service</div>
      </div>

      <div className="mt-5 rounded border border-black bg-white p-4">
        {!payload && <p>Loading leaderboard payload...</p>}
        {payload && (
          <>
            <p className="text-sm">Data generated: {payload.generatedAt}</p>
            <ul className="mt-3 space-y-2">
              {payload.leaderboard.map((team) => (
                <li key={team.teamName} className="rounded border border-black bg-white p-3">
                  #{team.rank} {team.teamName} - {team.points} pts
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  );
}