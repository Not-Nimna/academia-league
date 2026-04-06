type InfoCardProps = {
  title: string;
  body: string;
  className?: string;
};

export function InfoCard({
  title,
  body,
  className = "",
}: InfoCardProps) {
  return (
    <div
      className={`rounded-none bg-[#edf4ff] px-8 py-10 text-center shadow-[0_28px_50px_rgba(76,68,58,0.14)] lg:px-12 lg:py-14 ${className}`}
    >
      <h3 className="text-[2rem] font-light tracking-[-0.04em] text-[#2a2723] lg:text-[2.2rem]">
        {title}
      </h3>
      <p className="mt-6 whitespace-pre-line text-[1.1rem] leading-9 text-[#666059] lg:text-[1.22rem]">
        {body}
      </p>
    </div>
  );
}
