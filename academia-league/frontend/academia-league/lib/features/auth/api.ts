import { AUTH_DEMO_CREDENTIALS } from "@/lib/features/auth/constants";
import { getDemoLeagueUser } from "@/lib/features/leagues/api";

export function authenticateDemoUser(identifier: string, password: string) {
  const normalizedIdentifier = identifier.trim().toLowerCase();
  const normalizedPassword = password.trim();

  if (
    normalizedIdentifier === AUTH_DEMO_CREDENTIALS.participant.identifier &&
    normalizedPassword === AUTH_DEMO_CREDENTIALS.participant.password
  ) {
    return {
      user: getDemoLeagueUser("participant"),
      redirectTo: AUTH_DEMO_CREDENTIALS.participant.redirectTo,
      mode: "participant" as const,
    };
  }

  if (
    normalizedIdentifier === AUTH_DEMO_CREDENTIALS.admin.identifier &&
    normalizedPassword === AUTH_DEMO_CREDENTIALS.admin.password
  ) {
    return {
      user: getDemoLeagueUser("admin"),
      redirectTo: AUTH_DEMO_CREDENTIALS.admin.redirectTo,
      mode: "admin" as const,
    };
  }

  return null;
}
