import { redirect } from "next/navigation";

interface PlayerDetailPageProps {
  params: Promise<{
    userId: string;
  }>;
  searchParams?: Promise<{
    leagueId?: string;
  }>;
}

export default async function PlayerDetailPage({
  params,
  searchParams,
}: PlayerDetailPageProps) {
  const { userId } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const leagueId = resolvedSearchParams?.leagueId;

  redirect(
    leagueId
      ? `/profile/${userId}?leagueId=${encodeURIComponent(leagueId)}`
      : `/profile/${userId}`,
  );
}
