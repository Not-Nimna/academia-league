"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";

import { authenticateUser } from "@/lib/features/auth/api";
import { AUTH_DEMO_CREDENTIALS, AUTH_ROUTES } from "@/lib/features/auth/constants";
import { persistLeaguesSession } from "@/lib/features/leagues/api";

interface LoginFormProps {
  presetRole?: "admin" | "participant" | null;
}

export function LoginForm({ presetRole = null }: LoginFormProps) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const presetAccount = useMemo(() => {
    if (presetRole === "admin") {
      return AUTH_DEMO_CREDENTIALS.adminExisting;
    }

    if (presetRole === "participant") {
      return AUTH_DEMO_CREDENTIALS.participant;
    }

    return null;
  }, [presetRole]);

  useEffect(() => {
    if (!presetAccount) {
      return;
    }

    setIdentifier(presetAccount.identifier);
    setPassword(presetAccount.password);
    setErrorMessage("");
  }, [presetAccount]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const authenticatedUser = await authenticateUser(identifier, password);
      setErrorMessage("");
      persistLeaguesSession({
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

      {presetAccount ? (
        <div className="mt-6 rounded-2xl border border-sky-200 bg-sky-50/90 px-4 py-3 text-sm text-sky-800">
          <p className="font-medium">
            {presetRole === "admin"
              ? "Administrator login selected"
              : "League participant login selected"}
          </p>
          <p className="mt-1 text-sky-700/90">
            The form has been prefilled with the matching demo account. Sign in
            to continue to the correct workspace.
          </p>
        </div>
      ) : null}

      <form className="mt-12 space-y-6" onSubmit={handleSubmit}>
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

        <div className="text-center">
          <Link
            href={AUTH_ROUTES.recoverPassword}
            className="text-sm font-medium text-sky-600 underline underline-offset-4"
          >
            Recover password
          </Link>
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
