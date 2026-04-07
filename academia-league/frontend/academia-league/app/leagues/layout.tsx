import { LeaguesShell } from "@/app/leagues/components/shared/leagues-shell";

export default function LeaguesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <LeaguesShell>{children}</LeaguesShell>;
}
