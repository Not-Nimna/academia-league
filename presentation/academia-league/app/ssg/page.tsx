export const dynamic = "force-static";

const generatedAt = new Date().toISOString();

const trendSummary = [
  "Assignments carry steady point gain",
  "Midterms create major value swings",
  "Consistency beats one-off spikes",
];

export default function SSGDemoPage() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-3xl font-bold">SSG Demo</h1>
      <p className="mt-2">
        This route is pre-rendered at build time. In production mode, the generated timestamp stays stable until the next build.
      </p>

      <div className="mt-5 rounded border border-black bg-white p-4">
        <p>
          <span className="font-semibold">Generated at build:</span> {generatedAt}
        </p>
        <ul className="mt-3 list-disc pl-6">
          {trendSummary.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </main>
  );
}