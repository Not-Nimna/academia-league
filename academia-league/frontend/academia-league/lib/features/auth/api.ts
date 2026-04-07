import { AUTH_DEMO_CREDENTIALS } from "@/lib/features/auth/constants";
import { LEAGUES_API } from "@/lib/features/leagues/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:5001";

interface LoginResponse {
  token: string;
  refreshToken?: string;
  user: {
    id: number;
    username: string;
    email: string;
    role: string;
  };
}

export async function authenticateUser(identifier: string, password: string) {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: identifier.trim().toLowerCase(),
      password: password.trim(),
    }),
  });

  const payload = (await response.json()) as LoginResponse & { error?: string };
  if (!response.ok || !payload.token) {
    throw new Error(payload.error || "Unable to sign in");
  }

  const user = await LEAGUES_API.getCurrentBackendUser(payload.token);
  const normalizedIdentifier = identifier.trim().toLowerCase();

  const redirectTo =
    user.role === "admin"
      ? "/admin"
      : AUTH_DEMO_CREDENTIALS.participant.identifier === normalizedIdentifier
        ? AUTH_DEMO_CREDENTIALS.participant.redirectTo
        : "/leagues";

  return {
    user,
    token: payload.token,
    refreshToken: payload.refreshToken,
    redirectTo,
    mode: user.role === "admin" ? ("admin" as const) : ("participant" as const),
  };
}
