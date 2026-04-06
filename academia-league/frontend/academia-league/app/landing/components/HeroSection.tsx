import Image from "next/image";
import Link from "next/link";

export function HeroSection() {
  return (
    <section className="relative min-h-[100vh] overflow-hidden bg-[#dad8d5] px-6 pb-20 pt-5 sm:px-10 lg:px-14 lg:pb-28">
      <Image
        src="/background_home.png"
        alt=""
        fill
        priority
        className="object-cover object-center opacity-95"
      />
      <div className="absolute inset-0 bg-[#dad8d5]/64" />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center overflow-hidden">
            <Image
              src="/grad_cap.png"
              alt="Academia League logo"
              width={54}
              height={54}
              className="h-14 w-14 object-contain"
            />
          </div>
          <div>
            <p className="text-[2.2rem] font-light tracking-[-0.04em] text-[#5a5651] sm:text-[2.8rem]">
              Academia League
            </p>
          </div>
        </div>

        <div className="mt-18 max-w-3xl">
          <h1 className="max-w-[56rem] text-[3.1rem] font-normal leading-[1.08] tracking-[-0.055em] text-[#26221d] sm:text-[4rem] lg:text-[4.6rem]">
            Turn Academic Progress Into a Competitive Experience
          </h1>
          <p className="mt-10 max-w-[48rem] text-[1.15rem] leading-9 text-[#746e66] sm:text-[1.28rem]">
            A fantasy league style platform for academic performance, designed
            for students across all courses and built to reward consistency,
            momentum, and social accountability.
          </p>

          <div className="mt-16 flex flex-col gap-10 sm:flex-row sm:items-center sm:gap-12">
            <Link
              href="/register"
              className="inline-flex w-fit rounded-xl border border-[#3d92d2] bg-[#55a9ef] px-8 py-4 text-[1.08rem] font-medium text-white shadow-[0_12px_20px_rgba(85,169,239,0.3)] transition-transform hover:-translate-y-0.5"
            >
              Get started
            </Link>

            <div className="flex flex-col gap-4 text-left sm:flex-row sm:items-center sm:gap-5">
              <div className="max-w-[15rem]">
                <p className="text-[1.18rem] font-medium tracking-[-0.03em] text-[#403b36]">
                  returning user?
                </p>
                <p className="mt-2 text-[0.98rem] text-[#7d766e]">
                  Login to your account
                </p>
              </div>
              <Link
                href="/login"
                className="inline-flex w-fit rounded-xl border border-[#b8b1a7] bg-[#ece8e2] px-8 py-3 text-[1rem] font-medium text-[#5a544d] shadow-[0_8px_16px_rgba(76,68,58,0.06)]"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
