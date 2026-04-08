import { DashboardPreview } from "./DashboardPreview";
import { InfoCard } from "./InfoCard";

export function SolutionSection() {
  return (
    <section className="mt-20 px-3 sm:px-5 lg:px-8">
      <p className="text-[2.2rem] font-semibold tracking-[-0.05em] text-slate-950 sm:text-[2.8rem]">
        Our Solution
      </p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
        <InfoCard
          title="A league system for academic progress"
          body="Users create private leagues, draft teams of students under a fixed budget, and follow changing values, points, and rankings as real academic performance evolves."
        />
        <DashboardPreview />
      </div>
    </section>
  );
}
