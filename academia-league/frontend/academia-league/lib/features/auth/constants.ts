export const AUTH_FEATURE_KEY = "auth" as const;
export const AUTH_ROUTES = {
  signIn: "/login",
  signUp: "/register",
  recoverPassword: "/login/recover-password",
  resetPassword: "/login/reset-password",
} as const;

export const AUTH_MIN_PASSWORD_LENGTH = 8;
