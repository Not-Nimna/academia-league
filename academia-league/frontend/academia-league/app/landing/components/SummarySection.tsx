const problemPoints = [
  "University students often lack an engaging way to track academic progress throughout a semester.",
  "Grade releases are usually static and individual, so motivation only spikes around major deadlines.",
  "Without social context, students miss the healthy pressure of seeing progress against peers.",
];

const solutionPoints = [
  "Create or join a private league with classmates.",
  "Draft a team of students under a fixed budget.",
  "Track live performance through standings, roster changes, and upcoming deadlines.",
];

export function SummarySection() {
  return (
    <section className="mt-16 grid gap-8 px-3 text-sm text-[#6f675e] sm:grid-cols-2 sm:px-5 lg:grid-cols-4 lg:px-8">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#8d857b]">
          Problem area
        </p>
        <ul className="mt-3 space-y-2">
          {problemPoints.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#8d857b]">
          Solution themes
        </p>
        <ul className="mt-3 space-y-2">
          {solutionPoints.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#8d857b]">
          League model
        </p>
        <ul className="mt-3 space-y-2">
          <li>Private leagues for classmates and friends.</li>
          <li>Budget-based drafting with changing player value.</li>
          <li>Live standings built around academic outcomes.</li>
        </ul>
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#8d857b]">
          Student value
        </p>
        <ul className="mt-3 space-y-2">
          <li>Better visibility into progress over time.</li>
          <li>Motivation through social comparison and momentum.</li>
          <li>A more active, memorable semester experience.</li>
        </ul>
      </div>
    </section>
  );
}
