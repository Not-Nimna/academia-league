import { Suspense } from "react";

import { LoginForm } from "./components/LoginForm";
import { LoginHeader } from "./components/LoginHeader";
import { LoginIllustration } from "./components/LoginIllustration";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(20,184,166,0.18),_transparent_28%),linear-gradient(to_bottom,_var(--color-muted),_var(--color-background)_22rem)] text-foreground">
      <section className="px-8 py-8 sm:px-14 lg:h-screen lg:px-20 lg:py-6">
        <div className="grid gap-14 lg:h-full lg:grid-cols-[1fr_0.96fr] lg:items-center">
          <div className="pt-6">
            <LoginHeader />
            <div className="mt-8 flex justify-center lg:justify-start lg:pl-28">
              <Suspense
                fallback={
                  <div className="mt-10 w-full max-w-[33rem] rounded-[1.75rem] border bg-card/95 p-8 text-center text-muted-foreground shadow-[0_18px_48px_rgba(15,23,42,0.08)] backdrop-blur sm:p-10">
                    Loading…
                  </div>
                }
              >
                <LoginForm />
              </Suspense>
            </div>
          </div>

          <div className="lg:h-full lg:py-4">
            <LoginIllustration />
          </div>
        </div>
      </section>
    </main>
  );
}
