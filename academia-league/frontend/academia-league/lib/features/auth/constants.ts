export const AUTH_FEATURE_KEY = "auth" as const;
export const AUTH_ROUTES = {
  signIn: "/login",
  signUp: "/register",
  recoverPassword: "/login/recover-password",
} as const;

export const AUTH_DEMO_CREDENTIALS = {
  participant: {
    label: "Student demo",
    identifier: "student@university.edu",
    password: "demo123",
    redirectTo: "/leagues",
  },
  admin: {
    label: "Admin demo",
    identifier: "admin@university.edu",
    password: "admin123",
    redirectTo: "/leagues/admin",
  },
} as const;
