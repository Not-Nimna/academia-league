import { PublicProfilePageView } from "./public-profile-page-view";

interface PublicProfilePageProps {
  params: Promise<{
    userId: string;
  }>;
}

export default async function PublicProfilePage({
  params,
}: PublicProfilePageProps) {
  const { userId } = await params;

  return <PublicProfilePageView userId={userId} />;
}
