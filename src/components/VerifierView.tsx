'use client';

import { useState } from 'react';
import { EvidenceCoverage, type CoverageItem } from '@/components/EvidenceCoverage';
import type { SanadTranslations } from '@/i18n/translations';
import type {
  AuditFindingItem,
  CheckStats,
  FindingStatus,
  Language,
} from '@/types/sanad';

interface VerifierViewProps {
  t: SanadTranslations;
  lang: Language;
  /** Name of the uploaded document, empty until the user uploads one. */
  fileName: string;
  stepsDone: number;
  findingStatus: FindingStatus[];
  findings: AuditFindingItem[];
  conformClauses: string[];
  /** Live counters computed by the backend from the audit output. */
  stats?: CheckStats;
  checkPending: boolean;
  /** The backend call failed: show the error instead of an empty audit. */
  checkError: boolean;
  /** A document was uploaded, so the audit can be relaunched. */
  canRerun: boolean;
  onSetFindingStatus: (index: number, status: FindingStatus) => void;
  onUploadDocument: (file: File) => void;
  onRerun: () => void;
  onCopy: (text: string, feedback?: string) => void;
}

export function VerifierView({
  t,
  lang,
  fileName,
  stepsDone,
  findingStatus,
  findings,
  conformClauses,
  stats,
  checkPending,
  checkError,
  canRerun,
  onSetFindingStatus,
  onUploadDocument,
  onRerun,
  onCopy,
}: VerifierViewProps) {
  const [conformExpanded, setConformExpanded] = useState(false);

  const illegalPending = findings.filter(
    (f, i) => f.kind === 'illegal' && findingStatus[i] === 'pending'
  ).length;
  const missingPending = findings.filter(
    (f, i) => f.kind === 'missing' && findingStatus[i] === 'pending'
  ).length;
  const acceptedCount = findingStatus.filter((st) => st === 'accepted').length;
  const conformTotal = conformClauses.length + acceptedCount;

  const hasDocument = Boolean(fileName);
  const showEmptyState = !checkPending && findings.length === 0;

  const coverageItems: CoverageItem[] = [
    {
      label: t.coverage.noConflict,
      value: stats?.conform ?? conformClauses.length,
      tone: 'ok',
    },
    {
      label: t.coverage.contradicted,
      value: stats?.illegal ?? findings.filter((f) => f.kind === 'illegal').length,
      tone: 'bad',
    },
    {
      label: t.coverage.missing,
      value: stats?.missing ?? findings.filter((f) => f.kind === 'missing').length,
      tone: 'warn',
    },
  ];

  const stepDetail = (idx: number): string | null => {
    if (!stats) return null;
    if (idx === 0) return t.check.stepDetails.read(stats.analyzed_chars ?? stats.chars);
    if (idx === 1) return t.check.stepDetails.clauses(stats.analyzed_clauses ?? stats.clauses);
    if (idx === 2) return t.check.stepDetails.articles(stats.articles);
    if (idx === 3) return t.check.stepDetails.findings(stats.findings);
    if (idx === 4) return t.check.stepDetails.fixes(stats.fixes);
    return null;
  };

  const handleCopyCorrected = () => {
    const accepted = findings.filter((_, i) => findingStatus[i] === 'accepted');
    const sourceList = accepted.length > 0 ? accepted : findings;
    const text = [
      `${t.check.title} — ${fileName}`,
      '',
      ...sourceList.map((f) => `${f.h[lang]}: ${f.fix[lang]}`),
    ].join('\n');
    onCopy(text, accepted.length > 0 ? t.check.copiedFixed : t.check.noAcceptedYet);
  };

  const uploadLabel = (
    <label className="bg-white border border-[#DCDAD2] hover:border-[#2C5F14] rounded-full px-[14px] py-[7px] font-ibm font-medium text-[12px] leading-[16px] text-[#1C211B] transition-colors cursor-pointer shrink-0">
      {t.check.uploadBtn}
      <input
        type="file"
        accept=".pdf,.docx,.txt"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            onUploadDocument(file);
            e.target.value = '';
          }
        }}
      />
    </label>
  );

  const meta = checkPending
    ? t.check.analyzing
    : checkError
    ? ''
    : hasDocument
    ? t.check.resultsMeta(findings.length)
    : '';

  return (
    <div className="flex-1 bg-white min-w-0">
      <div className="max-w-[1044px] mx-auto w-full px-5 sm:px-8 lg:px-10 pt-[40px] pb-[64px] flex flex-col gap-[28px]">
        {/* Document Header */}
        <div className="border-b border-[#E6E5DF] pb-[22px] flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-[4px] min-w-0">
            <h1 className="font-ibm font-semibold text-[18px] leading-[26px] text-[#1C211B]">
              {t.check.title}
            </h1>
            <div className="flex flex-wrap items-center gap-[6px] font-ibm text-[12px] leading-[16px] min-w-0">
              <img
                src="/assets/icon-file-doc.svg"
                alt=""
                width={14}
                height={14}
                className="w-[14px] h-[14px] shrink-0"
              />
              <span
                className={`font-medium truncate max-w-[320px] ${
                  hasDocument ? 'text-[#1C211B]' : 'text-[#7A8174]'
                }`}
              >
                {hasDocument ? fileName : t.check.noFile}
              </span>
              {meta && <span className="text-[#6E7469]">· {meta}</span>}
            </div>
          </div>

          {uploadLabel}
        </div>

        {stats?.truncated && !checkPending && (
          /* The audit budget is bounded: say what was actually verified. */
          <div className="flex items-start gap-[8px] border border-[#E4D6A6] bg-[#FBF7EA] rounded-[10px] px-4 py-3 font-ibm text-[12px] leading-[18px] text-[#7A5B12]">
            <span className="w-[16px] h-[16px] rounded-full border border-[#C9A227] text-[10px] leading-[14px] text-center shrink-0">
              !
            </span>
            <span>
              {t.check.truncatedNotice(
                stats.analyzed_chars ?? stats.chars,
                stats.analyzed_clauses ?? stats.clauses
              )}
            </span>
          </div>
        )}

        {showEmptyState ? (
          /* Nothing was audited yet: no demo findings, only the real state. */
          <div className="border border-dashed border-[#DCDAD2] rounded-[16px] px-5 py-10 flex flex-col items-center gap-[12px] text-center">
            <img
              src="/assets/icon-file-doc.svg"
              alt=""
              width={26}
              height={26}
              className="w-[26px] h-[26px] opacity-60"
            />
            <p
              className={`font-ibm text-[14px] leading-[21px] max-w-[560px] ${
                checkError ? 'text-[#9E1C2E]' : 'text-[#6E7469]'
              }`}
            >
              {checkError ? t.check.unavailable : t.check.empty}
            </p>
            {uploadLabel}
          </div>
        ) : (
          <>
            {/* Agent Trace & Counters */}
            <div className="border-b border-[#E6E5DF] pb-[22px] grid grid-cols-1 md:grid-cols-2 gap-[24px] items-start">
              {/* Agent Trace */}
              <div className="flex flex-col gap-[10px]">
                <div className="flex items-center justify-between">
                  <span className="font-ibm font-semibold text-[11px] leading-[15px] tracking-wider uppercase text-[#7A8174]">
                    {t.check.agentTrace}
                  </span>
                  <button
                    type="button"
                    onClick={onRerun}
                    disabled={!canRerun || checkPending}
                    className="flex items-center gap-[4px] font-ibm text-[12px] leading-[16px] text-[#4A5D23] hover:underline disabled:opacity-40 disabled:no-underline disabled:cursor-not-allowed cursor-pointer"
                  >
                    <img
                      src="/assets/icon-rerun.svg"
                      alt=""
                      width={12}
                      height={12}
                      className="w-[12px] h-[12px]"
                    />
                    <span>{t.check.rerun}</span>
                  </button>
                </div>

                <ol className="flex flex-col gap-[10px]">
                  {t.check.agentSteps.map((step, idx) => {
                    const done = idx < stepsDone;
                    const active = idx === stepsDone;
                    return (
                      <li
                        key={idx}
                        className={`flex items-center gap-[10px] font-ibm text-[12px] leading-[16px] transition-colors ${
                          done ? 'text-[#1C211B]' : 'text-[#9AA095]'
                        }`}
                      >
                        {done ? (
                          <img
                            src="/assets/icon-step-dot.svg"
                            alt=""
                            width={8}
                            height={8}
                            className="w-[8px] h-[8px] shrink-0"
                          />
                        ) : (
                          <span
                            className={`w-[8px] h-[8px] rounded-full shrink-0 ${
                              active ? 'bg-[#4A5D23] animate-pulse' : 'bg-[#DCDAD2]'
                            }`}
                          />
                        )}
                        <span>{step}</span>
                        {done && stepDetail(idx) && (
                          <span className="text-[#9AA095]">· {stepDetail(idx)}</span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Counters */}
              <div className="flex flex-col gap-[10px] justify-center font-ibm text-[14px] leading-[20px]">
                <div className="bg-[#FBECEE] text-[#9E1C2E] rounded-[12px] px-[14px] py-[8px] flex items-center justify-between">
                  <span>{t.check.illegal}</span>
                  <strong className="font-semibold">{illegalPending}</strong>
                </div>
                <div className="bg-[#FBF5E8] text-[#855A14] rounded-[12px] px-[14px] py-[8px] flex items-center justify-between">
                  <span>{t.check.missing}</span>
                  <strong className="font-semibold">{missingPending}</strong>
                </div>
                <div className="bg-[#F2F5EC] text-[#3D4E1D] rounded-[12px] px-[14px] py-[8px] flex items-center justify-between">
                  <span>{t.check.conform}</span>
                  <strong className="font-semibold">{conformTotal}</strong>
                </div>
              </div>
            </div>

            {/* Evidence Coverage Report (innovation) */}
            <EvidenceCoverage
              title={t.coverage.title}
              items={coverageItems}
              emptyLabel={t.coverage.empty}
            />

            {/* Findings Cards */}
            <div className="flex flex-col gap-[28px]">
              {checkPending && (
                <div className="flex items-center gap-[8px] font-ibm text-[13px] leading-[18px] text-[#5C6357]">
                  <span className="w-[8px] h-[8px] rounded-full bg-[#4A5D23] animate-pulse shrink-0" />
                  <span>{t.check.agentSteps[t.check.agentSteps.length - 1]}</span>
                </div>
              )}
              {!checkPending &&
                (['illegal', 'missing'] as const).flatMap((kind) => {
                  const group = findings
                    .map((finding, idx) => ({ finding, idx }))
                    .filter(({ finding }) => finding.kind === kind);
                  if (group.length === 0) return [];
                  return [
                    <h3
                      key={`${kind}-header`}
                      className="font-ibm font-semibold text-[12px] leading-[17px] uppercase tracking-wider text-[#7A8174]"
                    >
                      {kind === 'illegal' ? t.check.illegal : t.check.missing} · {group.length}
                    </h3>,
                    ...group.map(({ finding, idx }) => {
                  const st = findingStatus[idx];
                  const isIllegal = finding.kind === 'illegal';
                  const borderColor =
                    st === 'accepted'
                      ? 'border-[#2C5F14]'
                      : isIllegal
                      ? 'border-[#B83243]'
                      : 'border-[#B8862D]';

                  return (
                    <article
                      key={finding.id}
                      className={`border-s-2 ${borderColor} ps-[18px] flex flex-col gap-[10px] transition-opacity ${
                        st === 'rejected' ? 'opacity-60' : ''
                      }`}
                    >
                      {/* Header: Badge + Title + Source link */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-[8px]">
                          <span
                            className={`px-[8px] py-[3px] rounded-full font-ibm font-semibold text-[11px] leading-[15px] ${
                              isIllegal
                                ? 'bg-[#FBECEE] text-[#9E1C2E]'
                                : 'bg-[#FBF5E8] text-[#855A14]'
                            }`}
                          >
                            {isIllegal ? t.check.illegal : t.check.missing}
                          </span>
                          <h2 className="font-ibm font-semibold text-[14px] leading-[20px] text-[#1C211B]">
                            {finding.h[lang]}
                          </h2>
                        </div>

                        {finding.url ? (
                          <a
                            href={finding.url}
                            target="_blank"
                            rel="noreferrer"
                            title={finding.articleLabel}
                            className="inline-flex items-center gap-[6px] px-[10px] py-[3px] rounded-full border border-[#2C5F14]/50 bg-white font-ibm font-semibold text-[12px] leading-[16px] text-[#3D4E1D] hover:bg-[#CDFFB8]/50 transition-colors whitespace-nowrap max-w-[280px]"
                          >
                            <img
                              src="/assets/icon-book-open.svg"
                              alt=""
                              width={12}
                              height={12}
                              className="w-[12px] h-[12px] shrink-0"
                            />
                            <span className="truncate">{finding.articleLabel}</span>
                          </a>
                        ) : (
                          <span
                            title={finding.articleLabel}
                            className="inline-flex items-center px-[10px] py-[3px] rounded-full border border-[#2C5F14]/30 bg-white font-ibm font-semibold text-[12px] leading-[16px] text-[#3D4E1D] max-w-[280px]"
                          >
                            <span className="truncate">{finding.articleLabel || '—'}</span>
                          </span>
                        )}
                      </div>

                      {/* Quote in document */}
                      <p className="font-ibm text-[14px] leading-[21px] max-w-[650px]">
                        <span className="text-[#7A8174]">{t.check.inDoc} : </span>
                        {finding.q ? (
                          <span
                            className={`text-[#6E222B] ${
                              st === 'accepted' ? 'line-through opacity-60' : ''
                            }`}
                          >
                            {finding.q[lang]}
                          </span>
                        ) : (
                          <span className="italic text-[#7A8174]">{finding.none?.[lang]}</span>
                        )}
                      </p>

                      {/* Legal Rationale */}
                      <p className="font-ibm text-[14px] leading-[22px] text-[#4A5046] max-w-[650px]">
                        {finding.why[lang]}
                      </p>

                      {/* Exact article excerpt returned by the backend (proof) */}
                      {finding.citation && (
                        <blockquote className="border-s-2 border-[#2C5F14]/30 bg-[#FCFDFB] ps-3 pe-3 py-2 rounded-e-[8px] max-w-[650px]">
                          <p className="font-ibm text-[13px] leading-[20px] text-[#3A4A32]">
                            {finding.citation}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 pt-1 font-ibm text-[11px] leading-[15px] text-[#7A8174]">
                            {finding.page != null && (
                              <span>
                                {t.proof.meta.page} {finding.page}
                              </span>
                            )}
                            {finding.url && (
                              <a
                                href={finding.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#2C5F14] hover:underline"
                              >
                                {t.proof.viewJoPage}
                              </a>
                            )}
                          </div>
                        </blockquote>
                      )}

                      {/* Proposed Correction Box */}
                      <div className="bg-[#F2F5EC] rounded-[12px] px-[14px] py-[10px] w-full">
                        <p className="font-ibm font-medium text-[13.5px] leading-[20px] text-[#2E3C14] max-w-[700px]">
                          <span className="font-semibold">{t.check.proposedFix} : </span>
                          {finding.fix[lang]}
                        </p>
                      </div>

                      {/* Accept / Reject / Undo Actions */}
                      <div className="flex items-center gap-[8px] pt-0.5">
                        {st === 'pending' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onSetFindingStatus(idx, 'accepted')}
                              className="bg-[#4A5D23] hover:bg-[#3B4B1C] text-white rounded-full px-[14px] py-[7px] font-ibm font-medium text-[12px] leading-[16px] flex items-center gap-[6px] transition-colors cursor-pointer"
                            >
                              <img
                                src="/assets/icon-check-white.svg"
                                alt=""
                                width={12}
                                height={12}
                                className="w-[12px] h-[12px]"
                              />
                              <span>{t.check.accept}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onSetFindingStatus(idx, 'rejected')}
                              className="hover:bg-[#F4F3EE] text-[#6E7469] rounded-full px-[12px] py-[6px] font-ibm text-[12px] leading-[16px] flex items-center gap-[4px] transition-colors cursor-pointer"
                            >
                              <img
                                src="/assets/icon-x-reject.svg"
                                alt=""
                                width={12}
                                height={12}
                                className="w-[12px] h-[12px]"
                              />
                              <span>{t.check.reject}</span>
                            </button>
                          </>
                        ) : (
                          <div className="flex items-center gap-3 font-ibm text-[12px]">
                            <span
                              className={`font-medium ${
                                st === 'accepted' ? 'text-[#2C5F14]' : 'text-[#7A8174]'
                              }`}
                            >
                              {st === 'accepted' ? t.check.accepted : t.check.rejected}
                            </span>
                            <button
                              type="button"
                              onClick={() => onSetFindingStatus(idx, 'pending')}
                              className="text-[#2C5F14] underline cursor-pointer"
                            >
                              {t.check.undo}
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                    }),
                  ];
                })}
            </div>

            {/* Footer: Conform Clauses Accordion + Copy Corrected Contract */}
            <div className="border-t border-[#E6E5DF] pt-[18px] flex flex-wrap items-start justify-between gap-4">
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setConformExpanded((v) => !v)}
                  className="font-ibm font-medium text-[12px] leading-[16px] text-[#1C211B] flex items-center gap-1.5 cursor-pointer hover:text-[#2C5F14]"
                >
                  <span className="inline-block transition-transform duration-150">
                    {conformExpanded ? '▾' : lang === 'ar' ? '◂' : '▸'}
                  </span>
                  <span>
                    {conformClauses.length} {t.check.conformListLabel}
                  </span>
                </button>

                {conformExpanded && conformClauses.length > 0 && (
                  <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 pt-1 font-ibm text-[12px] text-[#5C6357]">
                    {conformClauses.map((clause, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2C5F14]" />
                        <span>{clause}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                type="button"
                onClick={handleCopyCorrected}
                className="bg-white border border-[#DCDAD2] hover:border-[#2C5F14] rounded-full px-[16px] py-[8px] font-ibm font-medium text-[12px] leading-[16px] text-[#1C211B] flex items-center gap-[6px] transition-colors cursor-pointer shrink-0"
              >
                <img
                  src="/assets/icon-copy.svg"
                  alt=""
                  width={14}
                  height={14}
                  className="w-[14px] h-[14px]"
                />
                <span>{t.check.copyFixed}</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
