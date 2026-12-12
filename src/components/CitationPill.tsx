'use client';

interface CitationPillProps {
  label: string;
  active?: boolean;
  variant?: 'chat' | 'outline';
  withBookIcon?: boolean;
  /** Full legal reference / excerpt, shown on hover. */
  title?: string;
  onClick: () => void;
}

export function CitationPill({
  label,
  active = false,
  variant = 'chat',
  withBookIcon = false,
  title,
  onClick,
}: CitationPillProps) {
  const styles = active
    ? 'bg-[#CDFFB8] border-[#2C5F14]/40 text-[#0A1D02] shadow-[0_0_0_2px_rgba(44,95,20,0.12)]'
    : variant === 'outline'
    ? 'bg-white border-[#2C5F14] text-[#2C5F14] hover:bg-[#CDFFB8]/45'
    : 'bg-white border-[#2C5F14]/50 text-[#0A1D02] hover:bg-[#CDFFB8]/50 hover:border-[#2C5F14]';

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`inline-flex items-center gap-[6px] px-[10px] py-[3px] rounded-full border font-ibm font-semibold text-[12px] leading-[16px] transition-all duration-150 cursor-pointer whitespace-nowrap max-w-[280px] ${styles}`}
    >
      {withBookIcon && (
        <img
          src="/assets/icon-book-open.svg"
          alt=""
          width={12}
          height={12}
          className="w-[12px] h-[12px] shrink-0"
        />
      )}
      <span className="truncate">{label}</span>
    </button>
  );
}
