import { GetStartedSection } from "./components/GetStartedSection";
import { HeroSection } from "./components/HeroSection";
import { HowItWorksSection } from "./components/HowItWorksSection";
import { ProblemSection } from "./components/ProblemSection";
import { SolutionSection } from "./components/SolutionSection";
import { SummarySection } from "./components/SummarySection";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#d8d5d2] text-[#24201d]">
      <div className="w-full pb-20">
        <HeroSection />
        <ProblemSection />
        <SolutionSection />
        <HowItWorksSection />
        <GetStartedSection />
        <SummarySection />
      </div>
    </main>
  );
}
