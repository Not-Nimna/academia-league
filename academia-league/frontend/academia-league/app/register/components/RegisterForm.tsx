export function RegisterForm() {
  return (
    <div className="mt-10 w-full max-w-[33rem]">
      <p className="text-center text-[2.5rem] font-light tracking-[-0.04em] text-[#6d6962] sm:text-[3rem]">Create your account to continue</p>

      <form className="mt-18 space-y-8">
        <input
          type="text"
          placeholder="Username"
          className="h-[5.1rem] w-full rounded-[1.45rem] border-2 border-[#5eb6f6] bg-[#edf4ff] px-7 text-[1.25rem] text-[#67625b] shadow-[0_10px_16px_rgba(76,68,58,0.12)] outline-none placeholder:text-[#78736d]"
        />

        <input
          type="email"
          placeholder="Email"
          className="h-[5.1rem] w-full rounded-[1.45rem] border-2 border-[#5eb6f6] bg-[#edf4ff] px-7 text-[1.25rem] text-[#67625b] shadow-[0_10px_16px_rgba(76,68,58,0.12)] outline-none placeholder:text-[#78736d]"
        />

        <input
          type="password"
          placeholder="Password"
          className="h-[5.1rem] w-full rounded-[1.45rem] border-2 border-[#5eb6f6] bg-[#edf4ff] px-7 text-[1.25rem] text-[#67625b] shadow-[0_10px_16px_rgba(76,68,58,0.12)] outline-none placeholder:text-[#78736d]"
        />

        <button
          type="submit"
          className="mx-auto block h-[5rem] w-[82%] rounded-[1.3rem] border border-[#58aef0] bg-[#56a9ed] px-10 text-[1.9rem] font-medium text-[#1f2630] shadow-[0_12px_22px_rgba(85,169,239,0.28)] transition-transform hover:-translate-y-0.5">
          Register
        </button>
      </form>
    </div>
  );
}
