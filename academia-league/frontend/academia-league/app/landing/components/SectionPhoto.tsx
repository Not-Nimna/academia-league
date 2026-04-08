import Image from "next/image";

type SectionPhotoProps = {
  src: string;
  alt: string;
};

export function SectionPhoto({ src, alt }: SectionPhotoProps) {
  return (
    <div className="relative aspect-[1.2/0.78] overflow-hidden rounded-[32px] border border-[#ddd5c6] bg-white shadow-[0_24px_70px_-38px_rgba(15,23,42,0.22)]">
      <Image src={src} alt={alt} fill className="object-cover object-center" />
    </div>
  );
}
