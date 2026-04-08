"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";

import { resetPassword } from "@/lib/features/auth/api";
import {
  AUTH_MIN_PASSWORD_LENGTH,
  AUTH_ROUTES,
} from "@/lib/features/auth/constants";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = useMemo(() => searchParams.get("token")?.trim() || "", [searchParams]);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!token) {
      setErrorMessage("Reset token is missing. Request a new password reset link.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    if (password.trim().length < AUTH_MIN_PASSWORD_LENGTH) {
      setErrorMessage(
        `Password must be at least ${AUTH_MIN_PASSWORD_LENGTH} characters long.`,
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await resetPassword(token, password);
      setErrorMessage("");
      setSuccessMessage(response.message);
      setTimeout(() => {
        router.push(AUTH_ROUTES.signIn);
      }, 1200);
    } catch (error) {
      setSuccessMessage("");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not reset your password. Please request a new link.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-[36rem] rounded-[28px] border border-[#ddd5c6] bg-white/92 p-8 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.18)] sm:p-10">
      <p className="text-center text-[2.2rem] font-light tracking-[-0.04em] text-slate-500 sm:text-[2.5rem]">
        Set a new password
      </p>

      <p className="mt-8 text-center text-[1.05rem] leading-8 text-slate-500">
        Choose a new password for your account.
      </p>

      <form className="mt-12 space-y-6" onSubmit={handleSubmit}>
        <input
          type="password"
          placeholder={`New password (${AUTH_MIN_PASSWORD_LENGTH}+ characters)`}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-5 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15"
        />

        <input
          type="password"
          placeholder="Confirm new password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          required
          className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-5 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15"
        />

        {errorMessage ? (
          <p className="text-sm text-destructive">{errorMessage}</p>
        ) : null}

        {successMessage ? (
          <p className="text-sm text-emerald-700">{successMessage}</p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mx-auto block h-12 w-full rounded-full bg-[#458bd1] px-6 text-base font-medium text-white shadow-[0_16px_30px_-18px_rgba(69,139,209,0.9)] transition-colors hover:bg-[#3b7fbe] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? "Updating password..." : "Reset password"}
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
  );
}
