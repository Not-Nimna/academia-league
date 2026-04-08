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
      className={`rounded-[32px] border border-[#ddd5c6] bg-white/92 px-8 py-10 text-center shadow-[0_24px_70px_-38px_rgba(15,23,42,0.22)] lg:px-12 lg:py-14 ${className}`}
    >
      <h3 className="text-[2rem] font-semibold tracking-[-0.05em] text-slate-950 lg:text-[2.2rem]">
        {title}
      </h3>
      <p className="mt-6 whitespace-pre-line text-[1.1rem] leading-9 text-slate-500 lg:text-[1.22rem]">
        {body}
      </p>
    </div>
  );
}
