import Image from "next/image";
import Link from "next/link";

export function HeroSection() {
  return (
    <section className="relative min-h-[100vh] overflow-hidden bg-[#faf8f4] px-6 pb-20 pt-5 sm:px-10 lg:px-14 lg:pb-28">
      <Image src="/background_home.png" alt="" fill priority className="object-cover object-center opacity-100he " />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(250,248,244,0.74)_0%,rgba(250,248,244,0.58)_52%,rgba(250,248,244,0.8)_100%)]" />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center overflow-hidden rounded-[24px] border border-[#ddd5c6] bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.2)]">
            <Image src="/grad_cap.png" alt="Academia League logo" width={54} height={54} className="h-14 w-14 object-contain" />
          </div>
          <div>
            <p className="text-[2.2rem] font-light tracking-[-0.04em] text-slate-700 sm:text-[2.8rem]">Academia League</p>
          </div>
        </div>

        <div className="mt-18 grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)] lg:items-end">
          <div className="max-w-4xl">
            <h1 className="max-w-[56rem] text-[3.1rem] font-semibold leading-[1.02] tracking-[-0.06em] text-slate-950 sm:text-[4rem] lg:text-[4.9rem]">Turn Academic Progress Into a Competitive Experience</h1>
            <p className="mt-8 max-w-[48rem] text-[1.15rem] leading-9 text-slate-500 sm:text-[1.28rem]">
              A fantasy league style platform for academic performance, designed for students across all courses and built to reward consistency, momentum, and social accountability.
            </p>

            <div className="mt-14 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                href="/register"
                className="inline-flex w-fit rounded-full bg-[#458bd1] px-8 py-4 text-[1.02rem] font-medium text-white shadow-[0_16px_30px_-18px_rgba(69,139,209,0.75)] transition-transform hover:-translate-y-0.5 hover:bg-[#3b7fbe]">
                Get started
              </Link>
              <Link href="/login" className="inline-flex w-fit rounded-full border border-[#ddd5c6] bg-white px-8 py-4 text-[1rem] font-medium text-slate-700 shadow-[0_16px_30px_-24px_rgba(15,23,42,0.2)] transition-colors hover:bg-slate-50">
                Login
              </Link>
            </div>
          </div>

          <div className="rounded-[32px] border border-[#ddd5c6] bg-white/92 p-7 shadow-[0_28px_80px_-44px_rgba(15,23,42,0.24)]">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#458bd1]">Why It Works</p>
            <div className="mt-5 space-y-4">
              {["Private leagues keep accountability local to classmates and friends.", "Live value changes reward consistency instead of one-off spikes.", "Standings, deadlines, and roster decisions make progress visible every week."].map(
                (point) => (
                  <div key={point} className="rounded-[22px] border border-slate-200 bg-[#faf8f4] px-5 py-4 text-base leading-7 text-slate-600">
                    {point}
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
