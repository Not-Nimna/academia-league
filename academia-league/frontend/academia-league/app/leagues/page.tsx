import { LeaguesPageView } from "@/app/leagues/components/browse/leagues-page-view";

export default function LeaguesPage() {
  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#faf8f4]">
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <LeaguesPageView />
      </div>
    </div>
  );
}
