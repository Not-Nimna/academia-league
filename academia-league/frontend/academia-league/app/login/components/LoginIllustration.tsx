import Image from "next/image";

export function LoginIllustration() {
  return (
    <div className="relative min-h-[24rem] overflow-hidden rounded-[32px] border border-[#ddd5c6] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(240,248,255,0.94))] shadow-[0_28px_80px_-42px_rgba(15,23,42,0.24)] lg:h-full lg:min-h-0">
      <Image
        src="/stock_login.png"
        alt="Student sitting on books while using a laptop"
        fill
        className="object-contain object-center p-10"
      />
    </div>
  );
}
