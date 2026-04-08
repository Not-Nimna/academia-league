import { LeaguesSessionProvider } from "@/lib/features/leagues/hooks";

export default function LeaguesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <LeaguesSessionProvider>
      <div className="min-h-full bg-background">
        <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">{children}</div>
      </div>
    </LeaguesSessionProvider>
  );
}
