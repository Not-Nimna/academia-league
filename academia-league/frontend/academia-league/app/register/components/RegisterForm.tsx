export function RegisterForm() {
  return (
    <div className="mt-10 w-full max-w-[33rem] rounded-[1.75rem] border bg-card/95 p-8 shadow-[0_18px_48px_rgba(15,23,42,0.08)] backdrop-blur sm:p-10">
      <p className="text-center text-[2.35rem] font-light tracking-[-0.04em] text-muted-foreground sm:text-[2.7rem]">
        Create your account to continue
      </p>

      <form className="mt-12 space-y-6">
        <input
          type="text"
          placeholder="Username"
          className="h-14 w-full rounded-xl border border-input bg-input px-5 text-base text-foreground shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
        />

        <input
          type="email"
          placeholder="Email"
          className="h-14 w-full rounded-xl border border-input bg-input px-5 text-base text-foreground shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
        />

        <input
          type="password"
          placeholder="Password"
          className="h-14 w-full rounded-xl border border-input bg-input px-5 text-base text-foreground shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
        />

        <button
          type="submit"
          className="mx-auto block h-12 w-full rounded-xl bg-primary px-6 text-base font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          Register
        </button>
      </form>
    </div>
  );
}
