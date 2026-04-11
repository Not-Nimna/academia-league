import { PublicProfilePageView } from "./public-profile-page-view";

interface PublicProfilePageProps {
  params: Promise<{
    userId: string;
  }>;
  searchParams?: Promise<{
    returnTo?: string;
  }>;
}

export default async function PublicProfilePage({
  params,
  searchParams,
}: PublicProfilePageProps) {
  const { userId } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;

  return <PublicProfilePageView userId={userId} returnTo={resolvedSearchParams?.returnTo ?? ""} />;
}
