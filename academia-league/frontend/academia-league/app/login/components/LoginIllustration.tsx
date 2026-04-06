import Image from "next/image";

export function LoginIllustration() {
  return (
    <div className="relative min-h-[42rem] overflow-hidden rounded-[2.2rem] bg-[#edf4ff] lg:h-full lg:min-h-0">
      <Image
        src="/stock_login.png"
        alt="Student sitting on books while using a laptop"
        fill
        className="object-contain object-center p-12"
      />
    </div>
  );
}
