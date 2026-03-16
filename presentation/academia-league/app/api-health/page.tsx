"use client";

import { useEffect, useState } from "react";

type HealthResponse = {
  status: string;
  service: string;
  timestamp: string;
};

export default function ApiHealthDemoPage() {
  const [data, setData] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    fetch("/api/health")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Request failed");
        }

        return res.json() as Promise<HealthResponse>;
      })
      .then((json) => setData(json))
      .catch(() => setError("Could not load API response."));
  }, []);

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-3xl font-bold">Built-in API Routes Demo</h1>
      <p className="mt-2">This page calls /api/health from the same Next.js app.</p>

      <div className="mt-5 rounded border border-black bg-white p-4">
        {error && <p className="text-red-600">{error}</p>}
        {!error && !data && <p>Loading...</p>}
        {data && (
          <ul className="space-y-2">
            <li>
              <span className="font-semibold">status:</span> {data.status}
            </li>
            <li>
              <span className="font-semibold">service:</span> {data.service}
            </li>
            <li>
              <span className="font-semibold">timestamp:</span> {data.timestamp}
            </li>
          </ul>
        )}
      </div>
    </main>
  );
}