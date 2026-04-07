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
    label: "New admin demo",
    identifier: "admin@university.edu",
    password: "admin123",
    redirectTo: "/admin",
  },
  adminExisting: {
    label: "Existing admin demo",
    identifier: "admin.existing@university.edu",
    password: "admin123",
    redirectTo: "/admin",
  },
} as const;
