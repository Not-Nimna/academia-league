import Link from "next/link";

const sampleLeagues = [
  { id: "seng513-winter2026", label: "SENG 513 Winter 2026" },
  { id: "cpsc331-midterm", label: "CPSC 331 Midterm Sprint" },
  { id: "engg-peer-challenge", label: "Engineering Peer Challenge" },
];

export default function LeaguesIndexPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-3xl font-bold">File-Based Routing Demo</h1>
      <p className="mt-2">
        This page exists at app/leagues/page.tsx. Each link below maps to app/leagues/[leagueId]/page.tsx.
      </p>

      <ul className="mt-5 space-y-2">
        {sampleLeagues.map((league) => (
          <li key={league.id}>
            <Link
              href={`/leagues/${league.id}`}
              className="block rounded border border-black bg-white p-3"
            >
              {league.label}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}