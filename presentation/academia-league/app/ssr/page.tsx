export const dynamic = "force-dynamic";

function getServerRenderData() {
  return {
    renderedAt: new Date().toISOString(),
    randomValue: Math.floor(Math.random() * 10000),
  };
}

export default function SSRDemoPage() {
  const data = getServerRenderData();

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-3xl font-bold">SSR Demo</h1>
      <p className="mt-2">
        This page is rendered on each request. Refresh repeatedly and these values always change.
      </p>

      <div className="mt-5 rounded border border-black bg-white p-4">
        <p>
          <span className="font-semibold">Rendered at:</span> {data.renderedAt}
        </p>
        <p className="mt-2">
          <span className="font-semibold">Random value:</span> {data.randomValue}
        </p>
      </div>
    </main>
  );
}