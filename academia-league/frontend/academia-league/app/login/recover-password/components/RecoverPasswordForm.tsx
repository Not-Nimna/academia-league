"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { AUTH_ROUTES } from "@/lib/features/auth/constants";

export function RecoverPasswordForm() {
  const [showSentPopup, setShowSentPopup] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowSentPopup(true);
  }

  return (
    <>
      <div className="mt-10 w-full max-w-[33rem]">
        <p className="text-center text-[2.5rem] font-light tracking-[-0.04em] text-[#6d6962] sm:text-[3rem]">
          Recover your password
        </p>

        <p className="mt-8 text-center text-[1.12rem] leading-8 text-[#7b756e]">
          Enter your account email and we&apos;ll send you a reset link.
        </p>

        <form className="mt-16 space-y-8" onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="enter email"
            className="h-[5.1rem] w-full rounded-[1.45rem] border-2 border-[#5eb6f6] bg-[#edf4ff] px-7 text-[1.25rem] text-[#67625b] shadow-[0_10px_16px_rgba(76,68,58,0.12)] outline-none placeholder:text-[#78736d]"
          />

          <button
            type="submit"
            className="mx-auto block h-[5rem] w-[82%] rounded-[1.3rem] border border-[#58aef0] bg-[#56a9ed] px-10 text-[1.65rem] font-medium text-[#1f2630] shadow-[0_12px_22px_rgba(85,169,239,0.28)] transition-transform hover:-translate-y-0.5"
          >
            Send reset link
          </button>
        </form>

        <div className="mt-12 text-center">
          <Link
            href={AUTH_ROUTES.signIn}
            className="text-[1.12rem] text-[#7a756f] underline underline-offset-4"
          >
            Back to login
          </Link>
        </div>

        <div className="mt-20 h-px w-[118%] bg-[#bbb2a8]" />
      </div>

      {showSentPopup ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#25211d]/20 px-6">
          <div className="w-full max-w-xs rounded-[1.5rem] border border-[#58aef0] bg-[#edf4ff] px-8 py-7 text-center shadow-[0_18px_38px_rgba(37,33,29,0.18)]">
            <p className="text-[2rem] font-medium tracking-[-0.04em] text-[#25211d]">
              Sent
            </p>
            <button
              type="button"
              onClick={() => setShowSentPopup(false)}
              className="mt-6 inline-flex rounded-xl border border-[#58aef0] bg-[#56a9ed] px-8 py-3 text-[1rem] font-medium text-[#1f2630]"
            >
              OK
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
