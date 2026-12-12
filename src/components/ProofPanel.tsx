'use client';

import { useEffect, useState } from 'react';
import { TRANSLATIONS } from '@/i18n/translations';
import { SanadAPI } from '@/services/sanadApi';
import type {
  AnswerJsonItem,
  BackendPassage,
  Language,
  LiveProofCitation,
} from '@/types/sanad';

interface ProofPanelProps {
  lang: Language;
  isOpen: boolean;
  /** Docked on Demander desktop, slide-over elsewhere. */
  docked?: boolean;
  liveCitation?: LiveProofCitation | null;
  onClose?: () => void;
  onCopy: (text: string, feedback?: string) => void;
  showJsonModal: boolean;
  onCloseJsonModal: () => void;
  sampleJson: AnswerJsonItem[];
}

/** Highlights the cited excerpt inside the official passage text. */
function HighlightedText({ full, quote }: { full: string; quote: string }) {
  const q = (quote || '').trim();
  const idx = q ? full.indexOf(q) : -1;
  if (idx < 0) return <>{full}</>;
  return (
    <>
      {full.slice(0, idx)}
      <mark className="animate-proof-highlight bg-[#FFF3A8] text-[#1F2421] px-0.5 rounded-[2px]">
        {full.slice(idx, idx + q.length)}
      </mark>
      {full.slice(idx + q.length)}
    </>
  );
}

/**
 * PROVE panel — only live, backend-cited content.
 * The document facsimile is built from `/api/passage/{id}`: official issue,
 * date, legal text, article, page, and the exact excerpt highlighted.
 */
export function ProofPanel({
  lang,
  isOpen,
  docked = false,
  liveCitation = null,
  onClose,
  onCopy,
  showJsonModal,
  onCloseJsonModal,
  sampleJson,
}: ProofPanelProps) {
  const t = TRANSLATIONS[lang];

  // Passage metadata is cached per passage id, so switching citation never
  // shows the previous article's issue/page.
  const [passageInfo, setPassageInfo] = useState<BackendPassage | null>(null);
  const [passageErrorFor, setPassageErrorFor] = useState<string | null>(null);

  const passageId = liveCitation?.passage_id;
  const activePassage =
    passageId && passageInfo?.passage_id === passageId ? passageInfo : null;
  const passageError = Boolean(passageId && passageErrorFor === passageId);
  const passagePending = Boolean(passageId && !activePassage && !passageError);

  useEffect(() => {
    if (!passageId) return;
    let cancelled = false;
    // Async callbacks only: no synchronous setState in the effect body.
    SanadAPI.passage(passageId)
      .then((info) => {
        if (!cancelled) setPassageInfo(info);
      })
      .catch(() => {
        if (!cancelled) setPassageErrorFor(passageId);
      });
    return () => {
      cancelled = true;
    };
  }, [passageId]);

  const documentText = activePassage?.text || liveCitation?.text || '';
  const hasArabic = /[؀-ۿ]/.test(documentText);
  const page = activePassage?.page ?? liveCitation?.page ?? null;
  const issueLabel = activePassage?.issue_id || '—';
  const dateLabel = activePassage?.issue_date || '';
  const lawLabel = activePassage?.citation_text || liveCitation?.article || '';
  const articleLabel = activePassage?.article_label || liveCitation?.article || '';

  const panel = (
    <aside
      aria-label={t.proof.title}
      className="bg-white border-s border-[#E6E6E0] flex flex-col justify-between w-full sm:w-[380px] h-full px-[24px] py-[24px] overflow-y-auto shrink-0"
    >
      <div className="flex flex-col gap-[16px] w-full">
        <div className="flex items-center justify-between gap-2">
          <span className="font-poppins font-semibold text-[11px] leading-[15px] tracking-wider uppercase text-[#7A8174]">
            {t.proof.title}
          </span>
          {!docked && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-full hover:bg-[#F4F3EE] text-[#6B6F6A] flex items-center justify-center cursor-pointer"
              aria-label={t.proof.closeModal}
            >
              ✕
            </button>
          )}
        </div>

        {liveCitation ? (
          <>
            {/* Official document facsimile with the cited excerpt highlighted */}
            <div
              dir={hasArabic ? 'rtl' : 'ltr'}
              lang={hasArabic ? 'ar' : 'fr'}
              className="w-full rounded-[10px] border border-[#DCD6C6] bg-[#FFFDF6] shadow-[0_1px_0_#E9E3D4_inset,0_8px_20px_-14px_rgba(28,33,26,0.35)] px-4 py-3 flex flex-col gap-[10px]"
            >
              <div className="flex items-center justify-between gap-2 text-[9.5px] leading-[13px] uppercase tracking-wider text-[#8A8577] border-b border-[#E6E1D2] pb-2">
                <span className="truncate">{t.proof.joHeader}</span>
                <span className="shrink-0 font-mono">{issueLabel}</span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10.5px] leading-[14px] text-[#7A7466]">
                <span className="font-medium text-[#3D3A30]">{lawLabel}</span>
                <span>
                  {dateLabel ? `${dateLabel} · ` : ''}
                  {page != null ? `${t.proof.meta.page} ${page}` : ''}
                </span>
              </div>

              <p className="font-ibm text-[13px] leading-[21px] text-[#2A2E28]">
                {passagePending ? (
                  <span className="inline-flex flex-col gap-1.5 w-full" aria-hidden="true">
                    <span className="h-3 w-11/12 rounded bg-[#EFEADB] animate-pulse" />
                    <span className="h-3 w-10/12 rounded bg-[#EFEADB] animate-pulse" />
                    <span className="h-3 w-9/12 rounded bg-[#EFEADB] animate-pulse" />
                  </span>
                ) : activePassage ? (
                  <HighlightedText full={documentText} quote={liveCitation.text} />
                ) : (
                  <mark className="animate-proof-highlight bg-[#FFF3A8] text-[#1F2421] px-0.5 rounded-[2px]">
                    {documentText}
                  </mark>
                )}
              </p>

              <div className="border-t border-[#E6E1D2] pt-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] leading-[14px] text-[#7A7466]">
                <span className="font-medium">{articleLabel}</span>
                <span className="font-mono break-all">{passageId}</span>
              </div>
            </div>

            {passageError && (
              <p className="font-ibm text-[11px] leading-[15px] text-[#A06A12]">
                {t.proof.passageNotFound}
              </p>
            )}

            <div className="bg-[#EEF4EA] flex items-center gap-[8px] px-[12px] py-[8px] rounded-[8px] w-full">
              <img
                src="/assets/icon-check-circle-verified.svg"
                alt=""
                width={18}
                height={18}
                className="w-[18px] h-[18px] shrink-0"
              />
              <span className="font-poppins font-medium text-[12px] leading-[16px] tracking-[0.1px] text-[#3D692B]">
                {t.proof.verifiedBadge}
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                onCopy(
                  [
                    articleLabel,
                    page != null ? `p. ${page}` : '',
                    liveCitation.text,
                    passageId || '',
                    liveCitation.url || '',
                  ]
                    .filter(Boolean)
                    .join(' — '),
                  t.proof.copied
                )
              }
              className="self-start px-4 py-2 rounded-full border border-[#DCDAD2] hover:border-[#2C5F14] text-xs font-medium text-[#1C211B] cursor-pointer transition-colors"
            >
              {t.proof.copyRef}
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 text-center py-12">
            <img
              src="/assets/icon-book-open.svg"
              alt=""
              width={26}
              height={26}
              className="w-[26px] h-[26px] opacity-60"
            />
            <p className="font-ibm text-[12.5px] leading-[19px] text-[#6E7469] max-w-[260px]">
              {t.proof.livePlaceholder}
            </p>
          </div>
        )}
      </div>

      {liveCitation?.url && (
        <div className="border-t border-[#E6E6E0] pt-[13px] mt-6 w-full shrink-0">
          <a
            href={liveCitation.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full bg-[#2C5F14] hover:bg-[#234C10] text-white font-poppins font-medium text-[13px] leading-[18px] py-[9px] px-[16px] rounded-[8px] transition-colors text-center"
          >
            {t.proof.viewJoPage}
          </a>
        </div>
      )}
    </aside>
  );

  return (
    <>
      {docked && (
        <div className="hidden xl:block h-[calc(100vh-80px)] sticky top-[80px] shrink-0">
          {panel}
        </div>
      )}

      {isOpen && (!docked || typeof window !== 'undefined') && (
        <div className={`fixed inset-0 z-50 flex justify-end ${docked ? 'xl:hidden' : ''}`}>
          <div className="fixed inset-0 bg-black/20 backdrop-blur-[1px]" onClick={onClose} />
          <div className="relative z-10 h-full shadow-2xl">{panel}</div>
        </div>
      )}

      {/* answers.json Inspector — shows the last live payload, never a sample. */}
      {showJsonModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={onCloseJsonModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-hidden shadow-2xl flex flex-col border border-[#E6E6E0]"
          >
            <div className="bg-[#2C5F14] text-white px-5 py-3.5 flex items-center justify-between">
              <span className="font-mono text-sm font-semibold">answers.json</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onCopy(JSON.stringify(sampleJson, null, 2), t.proof.copied)}
                  className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-xs font-medium cursor-pointer"
                >
                  {t.proof.copyRef}
                </button>
                <button
                  type="button"
                  onClick={onCloseJsonModal}
                  className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>
            <pre
              dir="ltr"
              className="p-5 text-xs font-mono text-[#1C211B] overflow-auto bg-[#FAF9F6] leading-relaxed"
            >
              {JSON.stringify(sampleJson, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </>
  );
}
