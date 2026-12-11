'use client';

import { useState } from 'react';
import { CitationPill } from '@/components/CitationPill';
import type { SanadTranslations } from '@/i18n/translations';
import { CONFORM_CLAUSES, FINDINGS, formatSourceRef } from '@/services/sanadApi';
import type { ApiFinding, FindingStatus, Language, LiveProofItem, SourceId } from '@/types/sanad';

interface VerifierViewProps {
  t: SanadTranslations;
  lang: Language;
  fileName: string;
  documentText: string;
  stepsDone: number;
  isCheckingLive: boolean;
  checkError: string | null;
  liveFindings: ApiFinding[] | null;
  findingStatus: FindingStatus[];
  curSrc: SourceId;
  activeLiveProof: LiveProofItem | null;
  proofOpen: boolean;
  onChangeDocumentText: (text: string) => void;
  onRunAudit: (docText?: string) => void;
  onSetFindingStatus: (index: number, status: FindingStatus) => void;
  onUploadDocument: (file: File) => void;
  onRerun: () => void;
  onOpenCitation: (srcId: SourceId) => void;
  onOpenLiveProof: (proof: LiveProofItem) => void;
  onCopy: (text: string, feedback?: string) => void;
}

export function VerifierView({
  t,
  lang,
  fileName,
  documentText,
  stepsDone,
  isCheckingLive,
  checkError,
  liveFindings,
  findingStatus,
  curSrc,
  activeLiveProof,
  proofOpen,
  onChangeDocumentText,
  onRunAudit,
  onSetFindingStatus,
  onUploadDocument,
  onRerun,
  onOpenCitation,
  onOpenLiveProof,
  onCopy,
}: VerifierViewProps) {
  const [conformExpanded, setConformExpanded] = useState(false);
  const [editorExpanded, setEditorExpanded] = useState(false);

  const usingLive = liveFindings !== null;

  const illegalPending = usingLive
    ? liveFindings.filter((f, i) => f.type === 'contraire' && findingStatus[i] === 'pending').length
    : FINDINGS.filter((f, i) => f.kind === 'illegal' && findingStatus[i] === 'pending').length;

  const missingPending = usingLive
    ? liveFindings.filter((f, i) => f.type === 'manquant' && findingStatus[i] === 'pending').length
    : FINDINGS.filter((f, i) => f.kind === 'missing' && findingStatus[i] === 'pending').length;

  const acceptedCount = findingStatus.filter((st) => st === 'accepted').length;
  const conformTotal = usingLive
    ? acceptedCount
    : CONFORM_CLAUSES[lang].length + acceptedCount;

  const handleCopyCorrected = () => {
    if (usingLive && liveFindings) {
      const accepted = liveFindings.filter((_, i) => findingStatus[i] === 'accepted');
      const sourceList = accepted.length > 0 ? accepted : liveFindings;
      const text = [
        `${t.check.title} — ${fileName}`,
        '',
        ...sourceList.map((f) => `[${f.type.toUpperCase()}] ${f.article}\n${f.fix}`),
      ].join('\n\n');
      onCopy(text, accepted.length > 0 ? t.check.copiedFixed : t.check.noAcceptedYet);
      return;
    }

    const accepted = FINDINGS.filter((_, i) => findingStatus[i] === 'accepted');
    const sourceList = accepted.length > 0 ? accepted : FINDINGS;
    const text = [
      `${t.check.title} — ${fileName}`,
      '',
      ...sourceList.map((f) => `${f.h[lang]}: ${f.fix[lang]}`),
    ].join('\n');
    onCopy(text, accepted.length > 0 ? t.check.copiedFixed : t.check.noAcceptedYet);
  };

  const renderLiveFindingCard = (finding: ApiFinding, idx: number) => {
    const st = findingStatus[idx] || 'pending';
    const isContraire = finding.type === 'contraire';
    const borderColor =
      st === 'accepted'
        ? 'border-[#2C5F14]'
        : isContraire
        ? 'border-[#B83243]'
        : 'border-[#B8862D]';

    const isSelectedProof = Boolean(
      proofOpen && activeLiveProof && activeLiveProof.passageId === finding.passage_id
    );

    const openProof = () =>
      onOpenLiveProof({
        article: finding.article,
        citation: finding.citation,
        passageId: finding.passage_id,
        page: finding.page,
        url: finding.url,
        lang,
      });

    return (
      <article
        key={`${finding.passage_id}-${idx}`}
        className={`border-s-2 ${borderColor} ps-[18px] flex flex-col gap-[10px] transition-opacity ${
          st === 'rejected' ? 'opacity-60' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-[8px]">
            <span
              className={`px-[8px] py-[3px] rounded-full font-ibm font-semibold text-[11px] leading-[15px] ${
                isContraire ? 'bg-[#FBECEE] text-[#9E1C2E]' : 'bg-[#FBF5E8] text-[#855A14]'
              }`}
            >
              {isContraire ? t.check.illegal : t.check.missing}
            </span>
            <h3 className="font-ibm font-semibold text-[14px] leading-[20px] text-[#1C211B]">
              {finding.article}
            </h3>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <CitationPill
              label={`${finding.article} · p. ${finding.page}`}
              variant="outline"
              withBookIcon={!isContraire}
              active={isSelectedProof}
              onClick={openProof}
            />
            {finding.url && (
              <a
                href={finding.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-ibm text-[11.5px] font-medium text-[#2C5F14] hover:underline"
              >
                {t.check.sourceLink}
              </a>
            )}
          </div>
        </div>

        {finding.requirement && (
          <p className="font-ibm text-[13.5px] leading-[20px] text-[#855A14]">
            <span className="font-semibold">{t.check.requirementLabel} : </span>
            {finding.requirement}
          </p>
        )}

        <p className="font-ibm text-[14px] leading-[21px] max-w-[700px]">
          <span className="text-[#7A8174]">{t.check.inDoc} : </span>
          <span
            className={`${
              isContraire ? 'text-[#6E222B]' : 'italic text-[#5C6357]'
            } ${st === 'accepted' ? 'line-through opacity-60' : ''}`}
          >
            {finding.clause}
          </span>
        </p>

        {/* Official Article Citation Blockquote */}
        <blockquote className="bg-[#FAF9F6] border-s-2 border-[#2C5F14]/40 ps-3 py-2 rounded-e-lg font-ibm text-[13px] leading-[20px] text-[#333A31] max-w-[720px]">
          <span className="font-semibold text-[#2C5F14]">{t.check.citationLabel} : </span>
          « {finding.citation} »
        </blockquote>

        <p className="font-ibm text-[14px] leading-[22px] text-[#4A5046] max-w-[700px]">
          {finding.explanation}
        </p>

        <div className="bg-[#F2F5EC] rounded-[12px] px-[14px] py-[10px] w-full">
          <p className="font-ibm font-medium text-[13.5px] leading-[20px] text-[#2E3C14] max-w-[720px]">
            <span className="font-semibold">{t.check.proposedFix} : </span>
            {finding.fix}
          </p>
        </div>

        <div className="flex items-center gap-[8px] pt-0.5">
          {st === 'pending' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  onSetFindingStatus(idx, 'accepted');
                  openProof();
                }}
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
  };

  const liveContraireIndices = usingLive
    ? liveFindings
        .map((f, idx) => ({ f, idx }))
        .filter(({ f }) => f.type === 'contraire')
    : [];
  const liveManquantIndices = usingLive
    ? liveFindings
        .map((f, idx) => ({ f, idx }))
        .filter(({ f }) => f.type === 'manquant')
    : [];

  return (
    <div className="flex-1 bg-white min-w-0">
      <div className="max-w-[1044px] mx-auto w-full px-5 sm:px-8 lg:px-10 pt-[40px] pb-[64px] flex flex-col gap-[28px]">
        {/* Document Header */}
        <div className="border-b border-[#E6E5DF] pb-[22px] flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-[4px]">
              <h1 className="font-ibm font-semibold text-[18px] leading-[26px] text-[#1C211B]">
                {t.check.title}
              </h1>
              <div className="flex flex-wrap items-center gap-[6px] font-ibm text-[12px] leading-[16px]">
                <img
                  src="/assets/icon-file-doc.svg"
                  alt=""
                  width={14}
                  height={14}
                  className="w-[14px] h-[14px] shrink-0"
                />
                <span className="font-medium text-[#1C211B]">{fileName}</span>
                <span className="text-[#6E7469]">
                  ·{' '}
                  {usingLive
                    ? t.check.liveFindingsMeta(liveFindings.length)
                    : t.check.fileMeta}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setEditorExpanded((v) => !v)}
                className="bg-white border border-[#DCDAD2] hover:border-[#2C5F14] rounded-full px-[14px] py-[7px] font-ibm font-medium text-[12px] leading-[16px] text-[#4A5D23] transition-colors cursor-pointer"
              >
                {t.check.pasteToggle}
              </button>

              <label className="bg-white border border-[#DCDAD2] hover:border-[#2C5F14] rounded-full px-[14px] py-[7px] font-ibm font-medium text-[12px] leading-[16px] text-[#1C211B] transition-colors cursor-pointer shrink-0">
                {t.check.uploadBtn}
                <input
                  type="file"
                  accept=".txt,.md,.pdf,.docx"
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
            </div>
          </div>

          {/* Collapsible Document Text Input for Direct POST /api/check */}
          {editorExpanded && (
            <div className="bg-[#FAF9F6] border border-[#E6E5DF] rounded-2xl p-4 space-y-3">
              <textarea
                rows={7}
                value={documentText}
                onChange={(e) => onChangeDocumentText(e.target.value)}
                placeholder={t.check.pastePlaceholder}
                className="w-full bg-white border border-[#DCDAD2] focus:border-[#2C5F14] rounded-xl p-3 font-ibm text-[13.5px] leading-[21px] text-[#1C211B] focus:outline-none resize-y"
              />
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={isCheckingLive || !documentText.trim()}
                  onClick={() => onRunAudit(documentText)}
                  className="bg-[#2C5F14] hover:bg-[#234C10] disabled:opacity-50 text-white rounded-full px-5 py-2 font-ibm font-medium text-[12.5px] transition-colors cursor-pointer"
                >
                  {isCheckingLive ? t.check.auditingLive : t.check.runAuditBtn}
                </button>
              </div>
            </div>
          )}

          {isCheckingLive && (
            <div className="bg-[#F2F5EC] border border-[#2C5F14]/25 rounded-xl px-4 py-2.5 font-ibm text-[12.5px] text-[#2C5F14] flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2C5F14] animate-pulse shrink-0" />
              <span>{t.check.auditingLive}</span>
            </div>
          )}

          {checkError && (
            <div className="bg-[#FBECEE] border border-[#F1C4CB] rounded-xl px-4 py-2.5 font-ibm text-[12.5px] text-[#9E1C2E]">
              <strong>{t.check.apiErrorText}</strong> ({checkError})
            </div>
          )}
        </div>

        {/* Agent Trace & Counters */}
        <div className="border-b border-[#E6E5DF] pb-[22px] grid grid-cols-1 md:grid-cols-2 gap-[24px] items-start">
          <div className="flex flex-col gap-[10px]">
            <div className="flex items-center justify-between">
              <span className="font-ibm font-semibold text-[11px] leading-[15px] tracking-wider uppercase text-[#7A8174]">
                {t.check.agentTrace}
              </span>
              <button
                type="button"
                disabled={isCheckingLive}
                onClick={onRerun}
                className="flex items-center gap-[4px] font-ibm text-[12px] leading-[16px] text-[#4A5D23] hover:underline disabled:opacity-50 cursor-pointer"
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
                  </li>
                );
              })}
            </ol>
          </div>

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

        {/* Findings List: Live API (split into Contraire & Manquant) OR Local Demo */}
        <div
          className={`flex flex-col gap-[28px] transition-opacity duration-200 ${
            stepsDone < 5 || isCheckingLive ? 'opacity-40 pointer-events-none' : 'opacity-100'
          }`}
        >
          {usingLive ? (
            liveFindings.length === 0 ? (
              <div className="bg-[#EEF4EA] border border-[#2C5F14]/20 rounded-2xl p-6 text-center font-ibm text-[14px] text-[#2C5F14]">
                {t.check.noFindingsLive}
              </div>
            ) : (
              <>
                {liveContraireIndices.length > 0 && (
                  <section className="space-y-5">
                    <h2 className="font-ibm font-semibold text-[13px] uppercase tracking-wider text-[#9E1C2E]">
                      {t.check.sectionContraire} ({liveContraireIndices.length})
                    </h2>
                    <div className="flex flex-col gap-[24px]">
                      {liveContraireIndices.map(({ f, idx }) => renderLiveFindingCard(f, idx))}
                    </div>
                  </section>
                )}

                {liveManquantIndices.length > 0 && (
                  <section className="space-y-5">
                    <h2 className="font-ibm font-semibold text-[13px] uppercase tracking-wider text-[#855A14]">
                      {t.check.sectionManquant} ({liveManquantIndices.length})
                    </h2>
                    <div className="flex flex-col gap-[24px]">
                      {liveManquantIndices.map(({ f, idx }) => renderLiveFindingCard(f, idx))}
                    </div>
                  </section>
                )}
              </>
            )
          ) : (
            FINDINGS.map((finding, idx) => {
              const st = findingStatus[idx] || 'pending';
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

                    <CitationPill
                      label={formatSourceRef(finding.src, lang)}
                      variant="outline"
                      withBookIcon={finding.kind === 'missing'}
                      active={proofOpen && !activeLiveProof && curSrc === finding.src}
                      onClick={() => onOpenCitation(finding.src)}
                    />
                  </div>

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

                  <p className="font-ibm text-[14px] leading-[22px] text-[#4A5046] max-w-[650px]">
                    {finding.why[lang]}
                  </p>

                  <div className="bg-[#F2F5EC] rounded-[12px] px-[14px] py-[10px] w-full">
                    <p className="font-ibm font-medium text-[13.5px] leading-[20px] text-[#2E3C14] max-w-[700px]">
                      <span className="font-semibold">{t.check.proposedFix} : </span>
                      {finding.fix[lang]}
                    </p>
                  </div>

                  <div className="flex items-center gap-[8px] pt-0.5">
                    {st === 'pending' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onSetFindingStatus(idx, 'accepted');
                            onOpenCitation(finding.src);
                          }}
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
            })
          )}
        </div>

        {/* Footer: Conform Clauses Accordion + Copy Corrected Contract */}
        <div className="border-t border-[#E6E5DF] pt-[18px] flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            {!usingLive && (
              <>
                <button
                  type="button"
                  onClick={() => setConformExpanded((v) => !v)}
                  className="font-ibm font-medium text-[12px] leading-[16px] text-[#1C211B] flex items-center gap-1.5 cursor-pointer hover:text-[#2C5F14]"
                >
                  <span className="inline-block transition-transform duration-150">
                    {conformExpanded ? '▾' : lang === 'ar' ? '◂' : '▸'}
                  </span>
                  <span>
                    {CONFORM_CLAUSES[lang].length} {t.check.conformListLabel}
                  </span>
                </button>

                {conformExpanded && (
                  <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 pt-1 font-ibm text-[12px] text-[#5C6357]">
                    {CONFORM_CLAUSES[lang].map((clause, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2C5F14]" />
                        <span>{clause}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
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
      </div>
    </div>
  );
}
