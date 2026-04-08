"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { requestPasswordReset } from "@/lib/features/auth/api";
import { AUTH_ROUTES } from "@/lib/features/auth/constants";

export function RecoverPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSentPopup, setShowSentPopup] = useState(false);
  const [resetPath, setResetPath] = useState<string | null>(null);
  const [responseMessage, setResponseMessage] = useState(
    "If an account exists for that email, a reset link has been generated.",
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await requestPasswordReset(email);
      setErrorMessage("");
      setResponseMessage(response.message);
      setResetPath(response.resetPath ?? null);
      setShowSentPopup(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not request a password reset right now.",
      );
    } finally {
      setIsSubmitting(false);
    }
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
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-5 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15"
          />

          {errorMessage ? (
            <p className="text-sm text-destructive">{errorMessage}</p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mx-auto block h-12 w-full rounded-full bg-[#458bd1] px-6 text-base font-medium text-white shadow-[0_16px_30px_-18px_rgba(69,139,209,0.9)] transition-colors hover:bg-[#3b7fbe] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? "Sending..." : "Send reset link"}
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
            <p className="mt-4 text-sm leading-6 text-slate-600">
              {responseMessage}
            </p>
            {resetPath ? (
              <button
                type="button"
                onClick={() => router.push(resetPath)}
                className="mt-6 inline-flex rounded-full border border-[#458bd1] px-6 py-3 text-[1rem] font-medium text-[#458bd1]"
              >
                Continue to reset password
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setShowSentPopup(false)}
              className="mt-4 inline-flex rounded-full bg-[#458bd1] px-8 py-3 text-[1rem] font-medium text-white"
            >
              OK
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
