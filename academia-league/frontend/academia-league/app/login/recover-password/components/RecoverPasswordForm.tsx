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
      <div className="w-full max-w-[36rem] rounded-[28px] border border-[#ddd5c6] bg-white/92 p-8 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.18)] sm:p-10">
        <p className="text-center text-[2.2rem] font-light tracking-[-0.04em] text-slate-500 sm:text-[2.5rem]">
          Recover your password
        </p>

        <p className="mt-8 text-center text-[1.05rem] leading-8 text-slate-500">
          Enter your account email and we&apos;ll send you a reset link.
        </p>

        <form className="mt-12 space-y-6" onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="enter email"
            className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-5 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15"
          />

          <button
            type="submit"
            className="mx-auto block h-12 w-full rounded-full bg-[#458bd1] px-6 text-base font-medium text-white shadow-[0_16px_30px_-18px_rgba(69,139,209,0.9)] transition-colors hover:bg-[#3b7fbe]"
          >
            Send reset link
          </button>
        </form>

        <div className="mt-12 text-center">
          <Link
            href={AUTH_ROUTES.signIn}
            className="text-base text-sky-600 underline underline-offset-4"
          >
            Back to login
          </Link>
        </div>
      </div>

      {showSentPopup ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 px-6 backdrop-blur-sm">
          <div className="w-full max-w-xs rounded-[24px] border border-[#ddd5c6] bg-white px-8 py-7 text-center shadow-[0_18px_38px_rgba(37,33,29,0.18)]">
            <p className="text-[2rem] font-medium tracking-[-0.04em] text-slate-900">
              Sent
            </p>
            <button
              type="button"
              onClick={() => setShowSentPopup(false)}
              className="mt-6 inline-flex rounded-full bg-[#458bd1] px-8 py-3 text-[1rem] font-medium text-white"
            >
              OK
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
