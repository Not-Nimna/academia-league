type LeaguePageProps = {
  params: Promise<{ leagueId: string }>;
};

export default async function LeagueDetailsPage({ params }: LeaguePageProps) {
  const { leagueId } = await params;

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-3xl font-bold">Dynamic Route Demo</h1>
      <p className="mt-2">
        The current route segment is read from the URL and becomes a league identifier.
      </p>

      <div className="mt-5 rounded border border-black bg-white p-4">
        <p>
          <span className="font-semibold">leagueId:</span> {leagueId}
        </p>
      </div>
    </main>
  );
}