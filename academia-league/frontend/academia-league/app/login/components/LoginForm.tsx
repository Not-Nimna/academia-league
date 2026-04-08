"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";

import { authenticateUser } from "@/lib/features/auth/api";
import {
  AUTH_DEMO_CREDENTIALS,
  AUTH_ROUTES,
} from "@/lib/features/auth/constants";
import { persistLeaguesSession } from "@/lib/features/leagues/api";

function safeInternalPath(next: string | null): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return null;
  }
  return next;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      const next = safeInternalPath(searchParams.get("next"));
      router.push(next ?? authenticatedUser.redirectTo);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Sign in failed. Use one of the seeded accounts below.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoAccount = (mode: "participant" | "admin") => {
    const account = AUTH_DEMO_CREDENTIALS[mode];
    setIdentifier(account.identifier);
    setPassword(account.password);
    setErrorMessage("");
  };

  return (
    <div className="mt-10 w-full max-w-[33rem] rounded-[1.75rem] border bg-card/95 p-8 shadow-[0_18px_48px_rgba(15,23,42,0.08)] backdrop-blur sm:p-10">
      <p className="text-center text-[2.35rem] font-light tracking-[-0.04em] text-muted-foreground sm:text-[2.7rem]">
        Welcome! Login to continue
      </p>

      <form className="mt-12 space-y-6" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="enter username / email"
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

        {errorMessage ? (
          <p className="text-sm text-destructive">{errorMessage}</p>
        ) : null}

        <div className="text-center">
          <Link
            href={AUTH_ROUTES.recoverPassword}
            className="text-sm font-medium text-primary underline underline-offset-4"
          >
            Recover password
          </Link>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mx-auto block h-12 w-full rounded-xl bg-primary px-6 text-base font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>

      <div className="mt-8 rounded-2xl border border-border bg-muted/40 p-4">
        <p className="text-sm font-medium text-foreground">Demo accounts</p>
        <div className="mt-3 grid gap-3">
          <button
            type="button"
            onClick={() => fillDemoAccount("participant")}
            className="rounded-xl border border-border bg-background px-4 py-3 text-left transition hover:bg-accent"
          >
            <p className="text-sm font-medium text-foreground">
              {AUTH_DEMO_CREDENTIALS.participant.label}
            </p>
            <p className="text-xs text-muted-foreground">
              {AUTH_DEMO_CREDENTIALS.participant.identifier} /{" "}
              {AUTH_DEMO_CREDENTIALS.participant.password}
            </p>
          </button>
          <button
            type="button"
            onClick={() => fillDemoAccount("admin")}
            className="rounded-xl border border-border bg-background px-4 py-3 text-left transition hover:bg-accent"
          >
            <p className="text-sm font-medium text-foreground">
              {AUTH_DEMO_CREDENTIALS.admin.label}
            </p>
            <p className="text-xs text-muted-foreground">
              {AUTH_DEMO_CREDENTIALS.admin.identifier} /{" "}
              {AUTH_DEMO_CREDENTIALS.admin.password}
            </p>
          </button>
          <button
            type="button"
            onClick={() => {
              setIdentifier(AUTH_DEMO_CREDENTIALS.adminExisting.identifier);
              setPassword(AUTH_DEMO_CREDENTIALS.adminExisting.password);
              setErrorMessage("");
            }}
            className="rounded-xl border border-border bg-background px-4 py-3 text-left transition hover:bg-accent"
          >
            <p className="text-sm font-medium text-foreground">
              {AUTH_DEMO_CREDENTIALS.adminExisting.label}
            </p>
            <p className="text-xs text-muted-foreground">
              {AUTH_DEMO_CREDENTIALS.adminExisting.identifier} /{" "}
              {AUTH_DEMO_CREDENTIALS.adminExisting.password}
            </p>
          </button>
        </div>
      </div>

      <div className="mt-10 h-px w-full bg-border" />
    </div>
  );
}
