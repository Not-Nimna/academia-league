import { TeamProfilePage } from "./components/team-profile-page";

export default async function TeamProfileRoute({
  params,
  searchParams,
}: {
  params: Promise<{ ownerId: string }>;
  searchParams?: Promise<{
    leagueId?: string;
    teamId?: string;
    teamName?: string;
  }>;
}) {
  const { ownerId } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;

  return (
    <TeamProfilePage
      ownerId={ownerId}
      leagueId={resolvedSearchParams?.leagueId ?? ""}
      teamId={resolvedSearchParams?.teamId ?? ""}
      teamName={resolvedSearchParams?.teamName ?? "Team Profile"}
    />
  );
}
