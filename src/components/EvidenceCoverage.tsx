'use client';

export type CoverageTone = 'ok' | 'bad' | 'warn' | 'neutral';

export interface CoverageItem {
  label: string;
  value: number;
  tone: CoverageTone;
}

interface EvidenceCoverageProps {
  title: string;
  items: CoverageItem[];
  emptyLabel: string;
}

const TONE_CLASS: Record<CoverageTone, string> = {
  ok: 'bg-[#EEF4EA] text-[#2C5F14]',
  bad: 'bg-[#FBECEE] text-[#9E1C2E]',
  warn: 'bg-[#FBF5E8] text-[#855A14]',
  neutral: 'bg-[#F4F3EE] text-[#5C6357]',
};

const BAR_CLASS: Record<CoverageTone, string> = {
  ok: 'bg-[#2C5F14]',
  bad: 'bg-[#B83243]',
  warn: 'bg-[#B8862D]',
  neutral: 'bg-[#9AA095]',
};

/**
 * Evidence Coverage Report — the innovation requested in the challenge brief.
 * Every number comes from the live answer/audit/draft; nothing is estimated.
 */
export function EvidenceCoverage({ title, items, emptyLabel }: EvidenceCoverageProps) {
  const total = items.reduce((sum, item) => sum + Math.max(0, item.value), 0);

  return (
    <section className="border border-[#E6E5DF] rounded-[14px] px-4 py-3 flex flex-col gap-[8px]">
      <span className="font-ibm font-semibold text-[10.5px] leading-[14px] tracking-wider uppercase text-[#7A8174]">
        {title}
      </span>

      {total === 0 ? (
        <p className="font-ibm text-[12px] leading-[17px] text-[#7A8174]">{emptyLabel}</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-[6px]">
            {items
              .filter((item) => item.value > 0)
              .map((item, idx) => (
                <span
                  key={`${item.label}-${idx}`}
                  className={`rounded-full px-[9px] py-[3px] font-ibm font-medium text-[11px] leading-[15px] ${TONE_CLASS[item.tone]}`}
                >
                  {item.label} · <strong className="font-semibold">{item.value}</strong>
                </span>
              ))}
          </div>

          <div
            className="h-[5px] w-full rounded-full bg-[#F4F3EE] overflow-hidden flex"
            role="img"
            aria-label={`${title}: ${items.map((i) => `${i.label} ${i.value}`).join(', ')}`}
          >
            {items
              .filter((item) => item.value > 0)
              .map((item, idx) => (
                <span
                  key={`bar-${idx}`}
                  className={BAR_CLASS[item.tone]}
                  style={{ width: `${(item.value / total) * 100}%` }}
                />
              ))}
          </div>
        </>
      )}
    </section>
  );
}
