import {
  ActivityLogTab,
  DraftControlsTab,
  GradeVerificationTab,
  LeagueConfigTab,
  LeagueControlsTab,
  ParticipantsTab,
  ScoringRulesTab,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/app/leagues/components";

const adminTabs = [
  { value: "config", label: "Config" },
  { value: "participants", label: "Participants" },
  { value: "draft", label: "Draft" },
  { value: "verification", label: "Verification" },
  { value: "scoring", label: "Scoring" },
  { value: "activity", label: "Activity" },
  { value: "controls", label: "Controls" },
] as const;

export default function LeagueAdminPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="border-b bg-muted/30 px-6 py-4">
        <p className="text-sm font-medium text-foreground">League Admin</p>
        <h1 className="mt-1 text-2xl font-semibold text-foreground">
          Leagues Admin Workspace
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure leagues, manage participants, and review activity with the
          admin demo account.
        </p>
      </div>

      <div className="px-6 py-6">
        <Tabs defaultValue="config" className="gap-6">
          <TabsList className="h-auto w-full flex-wrap justify-start gap-2 rounded-xl bg-muted p-2">
            {adminTabs.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="h-9 flex-none px-4"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="config">
            <LeagueConfigTab />
          </TabsContent>
          <TabsContent value="participants">
            <ParticipantsTab />
          </TabsContent>
          <TabsContent value="draft">
            <DraftControlsTab />
          </TabsContent>
          <TabsContent value="verification">
            <GradeVerificationTab />
          </TabsContent>
          <TabsContent value="scoring">
            <ScoringRulesTab />
          </TabsContent>
          <TabsContent value="activity">
            <ActivityLogTab />
          </TabsContent>
          <TabsContent value="controls">
            <LeagueControlsTab />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
