import { InfoCard } from "./InfoCard";
import { SectionPhoto } from "./SectionPhoto";

export function ProblemSection() {
  return (
    <section className="mt-10 px-3 sm:px-5 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-[0.98fr_1.12fr] lg:items-start">
        <div>
          <p className="ml-4 text-[3rem] font-semibold tracking-[-0.06em] text-slate-950 sm:text-[4rem]">
            The Problem?
          </p>
          <div className="mt-10">
            <SectionPhoto
              src="/stock_man_1.png"
              alt="Student looking tired while checking grades"
            />
          </div>
        </div>

        <InfoCard
          title="University students often lack an engaging way to track academic progress throughout a semester."
          body={`They frequently struggle to maintain motivation until the end of the term, which can leave their true potential untapped.

While grades are released periodically through D2L, these are largely static, individual-focused, and disengaging. As a result, students tend to care about their grades only at key moments like midterms or finals.`}
          className="lg:mt-28 lg:min-h-[37rem] lg:px-14 lg:py-16"
        />
      </div>
    </section>
  );
}
