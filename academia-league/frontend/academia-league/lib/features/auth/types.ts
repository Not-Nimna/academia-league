import type { User } from "@/lib/features/leagues/types";

export type AuthMode = "admin" | "participant";
export type AuthRole = "student" | "league_admin";

export type AuthBackendUser = Record<string, unknown> & {
  id: number;
  username: string;
  email: string;
  role: string;
  display_name?: string | null;
  avatar_url?: string | null;
  major?: string | null;
  university?: string | null;
  year?: string | null;
  bio?: string | null;
  notifications_enabled?: boolean;
  profile_private?: boolean;
  show_gpa_on_profile?: boolean;
  allow_league_invitations?: boolean;
  selected_mode?: AuthMode;
  courses?: string[];
  created_at?: string;
};

export interface AuthTokenResponse {
  token: string;
  refreshToken?: string;
  user: AuthBackendUser;
  needsParticipantOnboarding?: boolean;
}

export interface AuthenticatedSession {
  user: User;
  token: string;
  refreshToken?: string;
  redirectTo: string;
  mode: AuthMode;
  needsParticipantOnboarding: boolean;
}

export interface RegisterUserInput {
  username: string;
  email: string;
  password: string;
  displayName?: string;
  major?: string;
}

export interface ForgotPasswordResponse {
  message: string;
  resetToken?: string;
  expiresAt?: string;
  resetPath?: string;
}

export interface BasicApiMessage {
  message: string;
}

export interface UserModeResponse {
  user: AuthBackendUser;
  selectedMode: AuthMode;
  courses: string[];
  needsParticipantOnboarding: boolean;
}
