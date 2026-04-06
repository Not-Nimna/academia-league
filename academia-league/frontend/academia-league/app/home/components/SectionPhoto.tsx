import Image from "next/image";

type SectionPhotoProps = {
  src: string;
  alt: string;
};

export function SectionPhoto({ src, alt }: SectionPhotoProps) {
  return (
    <div className="relative aspect-[1.2/0.78] overflow-hidden bg-white shadow-[0_24px_50px_rgba(76,68,58,0.13)]">
      <Image src={src} alt={alt} fill className="object-cover object-center" />
    </div>
  );
}
