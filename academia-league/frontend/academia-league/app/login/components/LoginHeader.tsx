import Image from "next/image";

export function LoginHeader() {
  return (
    <div className="flex items-center gap-5">
      <Image
        src="/grad_cap.png"
        alt="Academia League logo"
        width={118}
        height={118}
        className="h-16 w-16 object-contain sm:h-20 sm:w-20"
      />
      <h1 className="text-[2.6rem] font-light tracking-[-0.05em] text-slate-800 sm:text-[3.4rem]">
        Academia League
      </h1>
    </div>
  );
}
