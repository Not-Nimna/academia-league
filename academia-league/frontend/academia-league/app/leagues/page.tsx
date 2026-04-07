import { LeaguesPageView } from "@/app/leagues/components/browse/leagues-page-view";

export default function LeaguesPage() {
  return (
    <div className="bg-background">
      <div className="border-b bg-muted/30 px-6 py-4">
        <p className="text-sm font-medium text-foreground">Leagues</p>
        <p className="text-sm text-muted-foreground">
          Browse and join available leagues using the demo workspace.
        </p>
      </div>

      <LeaguesPageView />
    </div>
  );
}
