import type { ReactNode } from "react";

import { LoginHeader } from "./LoginHeader";
import { LoginIllustration } from "./LoginIllustration";

export function AuthPageShell({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <main className="min-h-screen bg-[#faf8f4] text-slate-900">
      <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.92fr)] lg:items-stretch">
          <div className="rounded-[32px] border border-[#ddd5c6] bg-white/90 px-8 py-8 shadow-[0_28px_80px_-42px_rgba(15,23,42,0.24)] sm:px-10 sm:py-10">
            <LoginHeader />
            <div className="mt-8">{children}</div>
          </div>

          <div className="lg:min-h-[44rem]">
            <LoginIllustration />
          </div>
        </div>
      </section>
    </main>
  );
}
