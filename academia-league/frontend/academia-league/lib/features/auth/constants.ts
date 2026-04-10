export const AUTH_FEATURE_KEY = "auth" as const;
export const AUTH_ROUTES = {
  signIn: "/login",
  signUp: "/register",
  recoverPassword: "/login/recover-password",
  resetPassword: "/login/reset-password",
} as const;

export const AUTH_MIN_PASSWORD_LENGTH = 8;

/** Seeded accounts in `backend/02_seed.sql` (bcrypt hash matches password `password123`). */
export const AUTH_DEMO_CREDENTIALS = {
  participant: {
    label: "Student demo (Alex Chen)",
    identifier: "student@university.edu",
    password: "password123",
  },
  admin: {
    label: "Admin demo (Dr. Sarah Thompson)",
    identifier: "admin@university.edu",
    password: "password123",
  },
  adminExisting: {
    label: "Admin demo (Prof. Maya Patel — existing leagues)",
    identifier: "admin.existing@university.edu",
    password: "password123",
  },
} as const;
