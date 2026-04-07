import Image from "next/image";

export function LoginHeader() {
  return (
    <div className="flex items-center gap-8">
      <Image
        src="/grad_cap.png"
        alt="Academia League logo"
        width={118}
        height={118}
        className="h-20 w-20 object-contain sm:h-24 sm:w-24 lg:h-[6.5rem] lg:w-[6.5rem]"
      />
      <h1 className="text-[3.2rem] font-light tracking-[-0.055em] text-foreground sm:text-[4.6rem] lg:text-[5rem]">
        Academia League
      </h1>
    </div>
  );
}
