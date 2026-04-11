import { GetStartedSection } from "./components/GetStartedSection";
import { HeroSection } from "./components/HeroSection";
import { HowItWorksSection } from "./components/HowItWorksSection";
import { MobileLandingRedirect } from "./components/MobileLandingRedirect";
import { ProblemSection } from "./components/ProblemSection";
import { SolutionSection } from "./components/SolutionSection";
import { SummarySection } from "./components/SummarySection";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#faf8f4] text-slate-900">
      <MobileLandingRedirect />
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
