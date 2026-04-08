"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { authenticateUser } from "@/lib/features/auth/api";
import { AUTH_ROUTES } from "@/lib/features/auth/constants";
import { persistLeaguesSession } from "@/lib/features/leagues/api";

export function LoginForm({
  selectedMode,
}: Readonly<{
  selectedMode: "admin" | "participant";
}>) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const authenticatedUser = await authenticateUser(
        identifier,
        password,
        selectedMode,
      );
      setErrorMessage("");
      persistLeaguesSession({
        mode: authenticatedUser.mode,
        user: authenticatedUser.user,
        token: authenticatedUser.token,
        refreshToken: authenticatedUser.refreshToken,
      });
      router.push(authenticatedUser.redirectTo);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Sign in failed. Please check your credentials and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-[36rem] rounded-[28px] border border-[#ddd5c6] bg-white/92 p-8 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.18)] sm:p-10">
      <p className="text-center text-[2.2rem] font-light tracking-[-0.04em] text-slate-500 sm:text-[2.5rem]">
        Welcome! Login to continue
      </p>
      <p className="mt-3 text-center text-sm text-slate-500">
        {selectedMode === "admin" ? "Administrator mode" : "Participant mode"}
      </p>

      <form className="mt-10 space-y-6" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="enter username / email"
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-5 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15"
        />

        <input
          type="password"
          placeholder="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-5 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15"
        />

        {errorMessage ? (
          <p className="text-sm text-destructive">{errorMessage}</p>
        ) : null}

        <div className="space-y-3 pt-2 text-center">
          <p className="text-sm text-slate-500">
            Forgot password?{" "}
            <Link
              href={AUTH_ROUTES.recoverPassword}
              className="font-medium text-sky-600 underline underline-offset-4"
            >
              Recover password
            </Link>
          </p>
          <p className="text-sm text-slate-500">
            Don&apos;t have an account?{" "}
            <Link
              href={AUTH_ROUTES.signUp}
              className="font-medium text-sky-600 underline underline-offset-4"
            >
              Register here
            </Link>
          </p>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mx-auto block h-12 w-full rounded-full bg-[#458bd1] px-6 text-base font-medium text-white shadow-[0_16px_30px_-18px_rgba(69,139,209,0.9)] transition-colors hover:bg-[#3b7fbe]"
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}
