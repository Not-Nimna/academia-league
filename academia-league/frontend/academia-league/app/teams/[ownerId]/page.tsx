import { TeamProfilePage } from "./components/team-profile-page";

export default async function TeamProfileRoute({
  params,
  searchParams,
}: {
  params: Promise<{ ownerId: string }>;
  searchParams?: Promise<{
    leagueId?: string;
    points?: string;
    rank?: string;
    teamId?: string;
    teamName?: string;
  }>;
}) {
  const { ownerId } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;

  return (
    <TeamProfilePage
      ownerId={ownerId}
      leagueId={resolvedSearchParams?.leagueId ?? "league"}
      points={Number(resolvedSearchParams?.points ?? 0)}
      rank={Number(resolvedSearchParams?.rank ?? 0)}
      teamId={resolvedSearchParams?.teamId ?? `team-${ownerId}`}
      teamName={resolvedSearchParams?.teamName ?? "Team Profile"}
    />
  );
}
