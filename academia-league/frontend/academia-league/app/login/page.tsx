import { Suspense } from "react";

import { AuthPageShell } from "./components/auth-page-shell";
import { LoginForm } from "./components/LoginForm";

export default function LoginPage() {
  return (
    <AuthPageShell>
      <Suspense
        fallback={
          <div className="mt-10 w-full max-w-[33rem] rounded-[1.75rem] border bg-card/95 p-8 text-center text-muted-foreground shadow-[0_18px_48px_rgba(15,23,42,0.08)] backdrop-blur sm:p-10">
            Loading…
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthPageShell>
  );
}
