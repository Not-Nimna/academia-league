import { LeaguesSessionProvider } from "@/app/leagues/components";

export default function LeaguesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <LeaguesSessionProvider>{children}</LeaguesSessionProvider>;
}
