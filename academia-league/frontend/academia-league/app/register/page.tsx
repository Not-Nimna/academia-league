import { LoginHeader } from "../login/components/LoginHeader";
import { LoginIllustration } from "../login/components/LoginIllustration";
import { RegisterForm } from "./components/RegisterForm";

export default function RegisterPage() {
  return (
    <main className="bg-[#f5f2ed] text-[#25211d] lg:h-screen lg:overflow-hidden">
      <section className="bg-[#f5f2ed] px-8 py-8 sm:px-14 lg:h-full lg:px-20 lg:py-6">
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
