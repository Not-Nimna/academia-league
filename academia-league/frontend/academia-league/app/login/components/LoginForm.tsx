"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";

export function LoginForm() {
  const router = useRouter();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    router.push("/home");
  };

  return (
    <div className="mt-10 w-full max-w-[33rem]">
      <p className="text-center text-[2.5rem] font-light tracking-[-0.04em] text-[#6d6962] sm:text-[3rem]">
        Welcome! Login to continue
      </p>

      <form className="mt-22 space-y-10" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="enter username / email"
          className="h-[5.4rem] w-full rounded-[1.45rem] border-2 border-[#5eb6f6] bg-[#edf4ff] px-7 text-[1.25rem] text-[#67625b] shadow-[0_10px_16px_rgba(76,68,58,0.12)] outline-none placeholder:text-[#78736d]"
        />

        <input
          type="password"
          placeholder="password"
          className="h-[5.4rem] w-full rounded-[1.45rem] border-2 border-[#5eb6f6] bg-[#edf4ff] px-7 text-[1.25rem] text-[#67625b] shadow-[0_10px_16px_rgba(76,68,58,0.12)] outline-none placeholder:text-[#78736d]"
        />

        <div className="text-center">
          <Link
            href="/login/recover-password"
            className="text-[1.25rem] text-[#7a756f] underline underline-offset-4"
          >
            Recover password
          </Link>
        </div>

        <button
          type="submit"
          className="mx-auto block h-[5rem] w-[82%] rounded-[1.3rem] border border-[#58aef0] bg-[#56a9ed] px-10 text-[1.9rem] font-medium text-[#1f2630] shadow-[0_12px_22px_rgba(85,169,239,0.28)] transition-transform hover:-translate-y-0.5"
        >
          Login
        </button>
      </form>

      <div className="mt-20 h-px w-[118%] bg-[#bbb2a8]" />
    </div>
  );
}
