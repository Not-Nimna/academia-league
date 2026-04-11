"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { authenticateUser } from "@/lib/features/auth/api";
import { AUTH_ROUTES } from "@/lib/features/auth/constants";
import { persistLeaguesSession } from "@/lib/features/leagues/api";
import { getParticipantEntryPath, isMobileViewport } from "@/lib/mobile-routing";

export function LoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const shouldUseMobileFlow = isMobileViewport();
      const authenticatedUser = await authenticateUser(
        identifier,
        password,
        shouldUseMobileFlow ? "participant" : undefined,
      );
      setErrorMessage("");
      persistLeaguesSession({
        mode: shouldUseMobileFlow ? "participant" : authenticatedUser.mode,
        user: authenticatedUser.user,
        token: authenticatedUser.token,
        refreshToken: authenticatedUser.refreshToken,
      });
      router.push(
        shouldUseMobileFlow
          ? getParticipantEntryPath(authenticatedUser.needsParticipantOnboarding)
          : authenticatedUser.redirectTo,
      );
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Sign in failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-10 w-full max-w-[33rem] rounded-[1.75rem] border bg-card/95 p-8 shadow-[0_18px_48px_rgba(15,23,42,0.08)] backdrop-blur sm:p-10">
      <p className="text-center text-[2.35rem] font-light tracking-[-0.04em] text-muted-foreground sm:text-[2.7rem]">Welcome! Login to continue</p>

      <form className="mt-12 space-y-6" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="enter email"
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          className="h-14 w-full rounded-xl border border-input bg-input px-5 text-base text-foreground shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
        />

        <input
          type="password"
          placeholder="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-14 w-full rounded-xl border border-input bg-input px-5 text-base text-foreground shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
        />

        {errorMessage ? <p className="text-sm text-destructive">{errorMessage}</p> : null}

        <div className="space-y-3 pt-2 text-center">
          <p className="text-sm text-slate-500">
            Forgot password?{" "}
            <Link href={AUTH_ROUTES.recoverPassword} className="font-medium text-sky-600 underline underline-offset-4">
              Recover password
            </Link>
          </p>
          <p className="text-sm text-slate-500">
            Don&apos;t have an account?{" "}
            <Link href={AUTH_ROUTES.signUp} className="font-medium text-sky-600 underline underline-offset-4">
              Register here
            </Link>
          </p>
        </div>

        <button type="submit" disabled={isSubmitting} className="mx-auto block h-12 w-full rounded-xl bg-primary px-6 text-base font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90">
          {isSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>

      <div className="mt-10 h-px w-full bg-border" />
    </div>
  );
}
