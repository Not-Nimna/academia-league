import Link from "next/link";

const demoLinks = [
  { href: "/ssr", label: "Server-Side Rendering Demo" },
  { href: "/ssg", label: "Static Site Generation Demo" },
  { href: "/leagues", label: "File-Based Routing Demo" },
  { href: "/api-health", label: "Built-in API Routes Demo" },
  { href: "/architecture", label: "System Architecture Demo" },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="text-3xl font-bold">Academia League + Next.js</h1>
      <p className="mt-2">
        Simple demo 
      </p>

      <section className="mt-6 grid gap-3 sm:grid-cols-2">
        {demoLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded border border-black bg-white p-3 font-medium"
          >
            {item.label}
          </Link>
        ))}
      </section>
    </main>
  );
}
