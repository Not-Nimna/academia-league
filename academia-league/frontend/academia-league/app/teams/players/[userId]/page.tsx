import { PlayerDetailPageView } from "./components/player-detail-page-view";

interface PlayerDetailPageProps {
  params: Promise<{
    userId: string;
  }>;
}

export default async function PlayerDetailPage({ params }: PlayerDetailPageProps) {
  const { userId } = await params;

  return <PlayerDetailPageView userId={userId} />;
}
