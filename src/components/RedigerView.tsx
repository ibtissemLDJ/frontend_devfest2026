'use client';

import type { ReactNode } from 'react';
import { CitationPill } from '@/components/CitationPill';
import { EvidenceCoverage, type CoverageItem } from '@/components/EvidenceCoverage';
import type { SanadTranslations } from '@/i18n/translations';
import type {
  AnswerCitationRef,
  DraftParams,
  LiveDraftResponse,
} from '@/types/sanad';

interface RedigerViewProps {
  t: SanadTranslations;
  params: DraftParams;
  roleEdited: boolean;
  cityEdited: boolean;
  salaryEdited: boolean;
  /** Markdown drafted by the backend (null before the first generation). */
  draft: LiveDraftResponse | null;
  pending: boolean;
  error: boolean;
  onChangeParams: (next: Partial<DraftParams>, editedField?: 'role' | 'city' | 'salary') => void;
  onGenerate: () => void;
  onOpenLiveCitation: (cite: AnswerCitationRef) => void;
  onCopy: (text: string, feedback?: string) => void;
}

/** Highlights the backend's unsupported-obligation marker. */
function renderInline(text: string): ReactNode[] {
  return text.split(/(\[À VÉRIFIER\])/g).map((part, i) =>
    part === '[À VÉRIFIER]' ? (
      <mark
        key={i}
        className="bg-[#FBF5E8] text-[#855A14] font-medium px-1 py-0.5 rounded-[3px]"
      >
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

/** Minimal Markdown renderer for the backend draft (headings, bullets, paragraphs). */
function renderMarkdown(md: string): ReactNode[] {
  const out: ReactNode[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (!bullets.length) return;
    out.push(
      <ul
        key={`ul-${out.length}`}
        className="list-disc ps-5 flex flex-col gap-1 font-ibm text-[14.5px] leading-[24px] text-[#2F352E]"
      >
        {bullets.map((b, i) => (
          <li key={i}>{renderInline(b)}</li>
        ))}
      </ul>
    );
    bullets = [];
  };

  md.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flush();
      return;
    }
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      flush();
      const small = heading[1].length > 2;
      out.push(
        <h3
          key={i}
          className={`font-ibm font-semibold text-[#1C211B] ${
            small ? 'text-[14.5px] leading-[21px] pt-1' : 'text-[16px] leading-[24px] pt-2'
          }`}
        >
          {heading[2]}
        </h3>
      );
      return;
    }
    const bullet = /^[-*•]\s+(.*)$/.exec(line);
    if (bullet) {
      bullets.push(bullet[1]);
      return;
    }
    flush();
    out.push(
      <p key={i} className="font-ibm text-[14.5px] leading-[24px] text-[#2F352E]">
        {renderInline(line)}
      </p>
    );
  });
  flush();
  return out;
}

export function RedigerView({
  t,
  params,
  roleEdited,
  cityEdited,
  salaryEdited,
  draft,
  pending,
  error,
  onChangeParams,
  onGenerate,
  onOpenLiveCitation,
  onCopy,
}: RedigerViewProps) {
  const activeRole = roleEdited ? params.role : t.draft.defaultRole;
  const activeCity = cityEdited ? params.city : t.draft.defaultCity;
  const activeSalary = salaryEdited ? params.salary : t.draft.defaultSalary;

  // One pill per article (the backend may quote several excerpts of it).
  const seen = new Set<string>();
  const citations = (draft?.citations ?? []).filter((c) => {
    const key = `${c.passage_id ?? ''}|${c.article}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const hasDraft = Boolean(draft && !draft.refused && draft.markdown);
  // Obligations the writer explicitly refused to ground (challenge brief: flag,
  // never invent), counted from the generated Markdown itself.
  const flaggedCount = (draft?.markdown?.match(/\[À VÉRIFIER\]/g) || []).length;
  const coverageItems: CoverageItem[] = [
    { label: t.coverage.supported, value: citations.length, tone: 'ok' },
    { label: t.coverage.flagged, value: flaggedCount, tone: 'warn' },
    {
      label: t.coverage.passages,
      value: draft?.passages?.length ?? draft?.stats?.passages ?? 0,
      tone: 'neutral',
    },
  ];

  return (
    <div className="flex-1 bg-white min-w-0">
      <div className="max-w-[1081px] mx-auto w-full px-5 sm:px-8 lg:px-10 pt-[40px] pb-[64px] flex flex-col gap-[28px]">
        {/* Brief Parameters */}
        <section className="border-b border-[#E6E5DF] pb-[22px] flex flex-col gap-[14px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-[8px]">
              <img
                src="/assets/icon-sliders.svg"
                alt=""
                width={14}
                height={14}
                className="w-[14px] h-[14px]"
              />
              <span className="font-ibm font-semibold text-[11.5px] leading-[16px] tracking-wider uppercase text-[#7A8174]">
                {t.draft.briefTitle}
              </span>
            </div>
            <span className="font-ibm text-[12px] leading-[16px] text-[#7A8174]">
              {t.draft.docType}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-[12px]">
            {/* Role */}
            <label className="flex flex-col gap-[6px]">
              <span className="font-ibm text-[12px] leading-[16px] text-[#6E7469]">
                {t.draft.roleLabel}
              </span>
              <input
                type="text"
                value={activeRole}
                onChange={(e) => onChangeParams({ role: e.target.value }, 'role')}
                className="bg-white border border-[#DCDAD2] focus:border-[#2C5F14] rounded-[12px] px-[12px] py-[8px] font-ibm text-[14px] leading-[20px] text-[#1C211B] focus:outline-none transition-colors"
              />
            </label>

            {/* City */}
            <label className="flex flex-col gap-[6px]">
              <span className="font-ibm text-[12px] leading-[16px] text-[#6E7469]">
                {t.draft.cityLabel}
              </span>
              <input
                type="text"
                value={activeCity}
                onChange={(e) => onChangeParams({ city: e.target.value }, 'city')}
                className="bg-white border border-[#DCDAD2] focus:border-[#2C5F14] rounded-[12px] px-[12px] py-[8px] font-ibm text-[14px] leading-[20px] text-[#1C211B] focus:outline-none transition-colors"
              />
            </label>

            {/* Trial Months */}
            <label className="flex flex-col gap-[6px]">
              <span className="font-ibm text-[12px] leading-[16px] text-[#6E7469]">
                {t.draft.trialLabel}
              </span>
              <input
                type="number"
                min={0}
                max={24}
                value={params.trialMonths}
                onChange={(e) =>
                  onChangeParams({ trialMonths: Math.max(0, Number(e.target.value) || 0) })
                }
                className="bg-white border border-[#DCDAD2] focus:border-[#2C5F14] rounded-[12px] px-[12px] py-[8px] font-ibm text-[14px] leading-[20px] text-[#1C211B] focus:outline-none transition-colors"
              />
            </label>

            {/* Weekly Hours */}
            <label className="flex flex-col gap-[6px]">
              <span className="font-ibm text-[12px] leading-[16px] text-[#6E7469]">
                {t.draft.hoursLabel}
              </span>
              <input
                type="number"
                min={1}
                max={60}
                value={params.weeklyHours}
                onChange={(e) =>
                  onChangeParams({ weeklyHours: Math.max(1, Number(e.target.value) || 0) })
                }
                className="bg-white border border-[#DCDAD2] focus:border-[#2C5F14] rounded-[12px] px-[12px] py-[8px] font-ibm text-[14px] leading-[20px] text-[#1C211B] focus:outline-none transition-colors"
              />
            </label>

            {/* Salary */}
            <label className="flex flex-col gap-[6px]">
              <span className="font-ibm text-[12px] leading-[16px] text-[#6E7469]">
                {t.draft.salaryLabel}
              </span>
              <input
                type="text"
                value={activeSalary}
                onChange={(e) => onChangeParams({ salary: e.target.value }, 'salary')}
                className="bg-white border border-[#DCDAD2] focus:border-[#2C5F14] rounded-[12px] px-[12px] py-[8px] font-ibm text-[14px] leading-[20px] text-[#1C211B] focus:outline-none transition-colors"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-ibm text-[12px] leading-[16px] text-[#7A8174]">{t.draft.hint}</p>
            <button
              type="button"
              onClick={onGenerate}
              disabled={pending}
              className="bg-[#2C5F14] hover:bg-[#234C10] disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-full px-[16px] py-[8px] font-ibm font-medium text-[12px] leading-[16px] transition-colors cursor-pointer shrink-0"
            >
              {pending ? t.draft.generating : t.draft.generate}
            </button>
          </div>
        </section>

        {/* Draft Document Card */}
        <article className="bg-white border border-[#E6E5DF] rounded-[16px] px-5 sm:px-[40px] py-[32px] flex flex-col gap-[24px]">
          {pending ? (
            <div className="flex items-center gap-[10px] font-ibm text-[13px] leading-[18px] text-[#5C6357] py-10">
              <span className="w-[8px] h-[8px] rounded-full bg-[#4A5D23] animate-pulse shrink-0" />
              <span>{t.draft.generating}</span>
            </div>
          ) : error ? (
            <p className="font-ibm text-[14px] leading-[21px] text-[#9E1C2E] bg-[#FBECEE] rounded-[12px] px-[14px] py-[10px]">
              {t.draft.unavailable}
            </p>
          ) : draft?.refused ? (
            <p className="font-ibm text-[14px] leading-[21px] text-[#855A14] bg-[#FBF5E8] rounded-[12px] px-[14px] py-[10px]">
              {t.draft.noSources}
            </p>
          ) : !hasDraft ? (
            <p className="font-ibm text-[14px] leading-[21px] text-[#6E7469] py-10 text-center max-w-[560px] mx-auto">
              {t.draft.emptyDraft}
            </p>
          ) : (
            <>
              {/* Status Bar */}
              <div className="border-b border-[#EFECE6] pb-[16px] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-[10px]">
                  <span className="bg-[#EEF4EA] text-[#2C5F14] rounded-full px-[10px] py-[4px] flex items-center gap-[6px] font-ibm font-medium text-[12px] leading-[16px]">
                    <img
                      src="/assets/icon-check-circle-verified.svg"
                      alt=""
                      width={14}
                      height={14}
                      className="w-[14px] h-[14px] shrink-0"
                    />
                    <span>{t.draft.allOk}</span>
                  </span>
                  <span className="font-ibm text-[12px] leading-[16px] text-[#7A8174]">
                    · {t.draft.verifiedCount(citations.length)}
                    {draft?.points?.length
                      ? ` · ${t.draft.planCount(draft.points.length)}`
                      : ''}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onCopy(draft?.markdown || '', t.proof.copied)}
                  className="border border-[#DCDAD2] hover:border-[#2C5F14] rounded-full px-[12px] py-[5px] flex items-center gap-[5px] font-ibm font-medium text-[12px] leading-[16px] text-[#1C211B] transition-colors cursor-pointer"
                >
                  <img
                    src="/assets/icon-copy-small.svg"
                    alt=""
                    width={12}
                    height={12}
                    className="w-[12px] h-[12px]"
                  />
                  <span>{t.draft.copyText}</span>
                </button>
              </div>

              {/* Evidence Coverage Report (innovation) */}
              <EvidenceCoverage
                title={t.coverage.title}
                items={coverageItems}
                emptyLabel={t.coverage.empty}
              />

              {/* Centered Title Block */}
              <div className="text-center flex flex-col items-center gap-[4px]">
                <h2 className="font-ibm font-semibold text-[18px] leading-[26px] text-[#1C211B]">
                  {t.draft.docTitle}
                </h2>
                <p className="font-ibm text-[12px] leading-[16px] text-[#7A8174]">
                  {t.draft.docSub}
                </p>
              </div>

              {/* Drafted articles (Markdown) */}
              <div
                dir={/[؀-ۿ]/.test(draft?.markdown || '') ? 'rtl' : 'ltr'}
                className="flex flex-col gap-[10px] max-w-[720px]"
              >
                {renderMarkdown(draft?.markdown || '')}
              </div>

              {/* Sources used by the draft */}
              {citations.length > 0 && (
                <div className="flex flex-col gap-[6px] border-t border-[#EFECE6] pt-[14px]">
                  <span className="font-ibm text-[11px] leading-[15px] tracking-wide text-[#7A8174]">
                    {t.ask.sourcesLabel}
                  </span>
                  <div className="flex flex-wrap gap-[6px] items-center">
                    {citations.map((cite, idx) => (
                      <CitationPill
                        key={idx}
                        label={cite.article || cite.text}
                        title={[cite.article, cite.page ? `p. ${cite.page}` : '', cite.text]
                          .filter(Boolean)
                          .join(' — ')}
                        variant="outline"
                        withBookIcon={Boolean(cite.url)}
                        onClick={() => onOpenLiveCitation(cite)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </article>
      </div>
    </div>
  );
}
