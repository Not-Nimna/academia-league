"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { registerUser } from "@/lib/features/auth/api";
import {
  AUTH_MIN_PASSWORD_LENGTH,
  AUTH_ROUTES,
} from "@/lib/features/auth/constants";
import { MAJOR_OPTIONS } from "@/lib/features/auth/major-options";
import { persistLeaguesSession } from "@/lib/features/leagues/api";
import { getParticipantEntryPath, isMobileViewport } from "@/lib/mobile-routing";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/leagues/components/ui/select";

export function RegisterForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [major, setMajor] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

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
      const shouldUseMobileFlow = isMobileViewport();
      const authenticatedUser = await registerUser({
        username,
        displayName,
        major,
        email,
        password,
      });

      persistLeaguesSession({
        mode: shouldUseMobileFlow ? "participant" : authenticatedUser.mode,
        user: authenticatedUser.user,
        token: authenticatedUser.token,
        refreshToken: authenticatedUser.refreshToken,
      });
      setErrorMessage("");
      router.push(
        shouldUseMobileFlow
          ? getParticipantEntryPath(authenticatedUser.needsParticipantOnboarding)
          : authenticatedUser.redirectTo,
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Registration failed. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-[40rem] rounded-[28px] border border-[#ddd5c6] bg-white/92 p-6 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.18)] sm:p-8">
      <p className="text-center text-[1.95rem] font-light tracking-[-0.04em] text-slate-500 sm:text-[2.2rem]">
        Create your account to continue
      </p>

      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
            className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15"
          />

          <input
            type="text"
            placeholder="Display name (optional)"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15"
          />
        </div>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15"
        />

        <Select value={major} onValueChange={setMajor} required>
          <SelectTrigger className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15">
            <SelectValue placeholder="Major" />
          </SelectTrigger>
          <SelectContent>
            {MAJOR_OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="password"
            placeholder={`Password (${AUTH_MIN_PASSWORD_LENGTH}+ characters)`}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15"
          />

          <input
            type="password"
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
            className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15"
          />
        </div>

        {errorMessage ? (
          <p className="text-sm text-destructive">{errorMessage}</p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mx-auto block h-11 w-full rounded-full bg-[#458bd1] px-6 text-base font-medium text-white shadow-[0_16px_30px_-18px_rgba(69,139,209,0.9)] transition-colors hover:bg-[#3b7fbe] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? "Creating account..." : "Register"}
        </button>
      </form>

      <div className="mt-7 text-center">
        <Link
          href={AUTH_ROUTES.signIn}
          className="text-base text-sky-600 underline underline-offset-4"
        >
          Already have an account? Sign in
        </Link>
      </div>
    </div>
  );
}
