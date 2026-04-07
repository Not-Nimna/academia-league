import { LoginHeader } from "../login/components/LoginHeader";
import { LoginIllustration } from "../login/components/LoginIllustration";
import { RegisterForm } from "./components/RegisterForm";

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(20,184,166,0.18),_transparent_28%),linear-gradient(to_bottom,_var(--color-muted),_var(--color-background)_22rem)] text-foreground">
      <section className="px-8 py-8 sm:px-14 lg:h-screen lg:px-20 lg:py-6">
        <div className="grid gap-14 lg:h-full lg:grid-cols-[1fr_0.96fr] lg:items-center">
          <div className="pt-6">
            <LoginHeader />
            <div className="mt-8 flex justify-center lg:justify-start lg:pl-28">
              <RegisterForm />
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
