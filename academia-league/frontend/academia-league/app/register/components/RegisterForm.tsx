export function RegisterForm() {
  return (
    <div className="w-full max-w-[36rem] rounded-[28px] border border-[#ddd5c6] bg-white/92 p-8 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.18)] sm:p-10">
      <p className="text-center text-[2.2rem] font-light tracking-[-0.04em] text-slate-500 sm:text-[2.5rem]">
        Create your account to continue
      </p>

      <form className="mt-12 space-y-6">
        <input
          type="text"
          placeholder="Username"
          className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-5 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15"
        />

        <input
          type="email"
          placeholder="Email"
          className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-5 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15"
        />

        <input
          type="password"
          placeholder="Password"
          className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-5 text-base text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-[#458bd1] focus:ring-2 focus:ring-[#458bd1]/15"
        />

        <button
          type="submit"
          className="mx-auto block h-12 w-full rounded-full bg-[#458bd1] px-6 text-base font-medium text-white shadow-[0_16px_30px_-18px_rgba(69,139,209,0.9)] transition-colors hover:bg-[#3b7fbe]"
        >
          Register
        </button>
      </form>
    </div>
  );
}
