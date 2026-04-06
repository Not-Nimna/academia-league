import Link from "next/link";
import { Button } from "@/lib/components/button";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 px-6 py-16">
      <section className="w-full max-w-3xl rounded-[2rem] border border-black/10 bg-white p-10 shadow-[0_24px_80px_rgba(0,0,0,0.08)]">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-black/45">
          Academia League
        </p>

    

        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <Button asChild className="rounded-full px-6" size="lg">
            <Link href="/profile">Profile Page</Link>
          </Button>
      
        </div>
      </section>
    </main>
  );
}
