import { SectionPhoto } from "./SectionPhoto";

const howItWorks = [
  {
    title: "Join a private league",
    body: "Students create invite-only spaces with friends or classmates to follow progress together.",
  },
  {
    title: "Earn points for performance",
    body: "Academic outcomes, consistency, and improvement translate into fantasy-style points.",
  },
  {
    title: "Track real-time rankings",
    body: "Members can compare progress, watch leaderboards move, and respond during the semester.",
  },
  {
    title: "Stay motivated",
    body: "Friendly competition turns academic momentum into something visible and rewarding.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="mt-20 px-3 sm:px-5 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1.02fr_1.02fr] lg:items-center">
        <div>
          <SectionPhoto
            src="/stock_man_2.png"
            alt="Student working at a desk"
          />
        </div>

        <div className="bg-[#eef5ff] px-7 py-8 shadow-[0_24px_50px_rgba(76,68,58,0.14)]">
          <h2 className="text-4xl font-light tracking-[-0.05em] text-[#2b2723]">
            How it works
          </h2>
          <div className="mt-6 space-y-5">
            {howItWorks.map((item) => (
              <div key={item.title} className="flex gap-4">
                <div className="mt-1 h-2.5 w-2.5 rounded-full bg-[#5baef3]" />
                <div>
                  <p className="text-lg font-medium text-[#2b2723]">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[1.02rem] leading-7 text-[#666059]">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
