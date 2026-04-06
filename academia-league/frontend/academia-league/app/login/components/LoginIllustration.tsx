import Image from "next/image";

export function LoginIllustration() {
  return (
    <div className="relative min-h-[42rem] overflow-hidden rounded-[2.2rem] border bg-[linear-gradient(180deg,rgba(236,254,255,0.95),rgba(219,234,254,0.95))] lg:h-full lg:min-h-0">
      <Image
        src="/stock_login.png"
        alt="Student sitting on books while using a laptop"
        fill
        className="object-contain object-center p-12"
      />
    </div>
  );
}
