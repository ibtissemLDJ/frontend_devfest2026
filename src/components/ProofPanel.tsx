'use client';

import { useState } from 'react';
import { TRANSLATIONS } from '@/i18n/translations';
import { buildPdfProofUrl, LAWS, SanadAPI, SOURCES } from '@/services/sanadApi';
import type {
  AnswerJsonItem,
  BackendPassage,
  Language,
  LiveProofCitation,
  SourceId,
} from '@/types/sanad';

interface ProofPanelProps {
  sourceId: SourceId;
  lang: Language;
  isOpen: boolean;
  docked?: boolean;
  /** Demander: the side document shows the live cited article, never a demo page. */
  liveMode?: boolean;
  liveCitation?: LiveProofCitation | null;
  onClose?: () => void;
  onCopy: (text: string, feedback?: string) => void;
  showJsonModal: boolean;
  onCloseJsonModal: () => void;
  sampleJson: AnswerJsonItem[];
}

export function ProofPanel({
  sourceId,
  lang,
  isOpen,
  docked = false,
  liveMode = false,
  liveCitation = null,
  onClose,
  onCopy,
  showJsonModal,
  onCloseJsonModal,
  sampleJson,
}: ProofPanelProps) {
  const [previewMode, setPreviewMode] = useState<'scan' | 'excerpt'>('scan');
  const [modalOpen, setModalOpen] = useState(false);
  const [editionOverride, setEditionOverride] = useState<Language | null>(null);
  // PROVE: resolve the cited passage id to its issue/date/page in the collection.
  // State is keyed by passage id, so switching citation never shows stale metadata.
  const [passageInfo, setPassageInfo] = useState<BackendPassage | null>(null);
  const [passageErrorFor, setPassageErrorFor] = useState<string | null>(null);
  const [passagePendingFor, setPassagePendingFor] = useState<string | null>(null);

  const activePassage =
    liveCitation?.passage_id && passageInfo?.passage_id === liveCitation.passage_id
      ? passageInfo
      : null;
  const passageError = Boolean(
    liveCitation?.passage_id && passageErrorFor === liveCitation.passage_id
  );
  const passagePending = Boolean(
    liveCitation?.passage_id && passagePendingFor === liveCitation.passage_id
  );

  const inspectPassage = () => {
    const id = liveCitation?.passage_id;
    if (!id) return;
    setPassagePendingFor(id);
    setPassageErrorFor(null);
    SanadAPI.passage(id)
      .then((info) => setPassageInfo(info))
      .catch(() => {
        setPassageInfo(null);
        setPassageErrorFor(id);
      })
      .finally(() => setPassagePendingFor(null));
  };

  const t = TRANSLATIONS[lang];
  const src = SOURCES[sourceId] || SOURCES.s18;
  const law = LAWS[src.law];
  const activeEdition: Language = editionOverride || lang;
  const edT = TRANSLATIONS[activeEdition];
  const pdfHref = buildPdfProofUrl(src.id, activeEdition);

  // ---- Live side document (Demander) -------------------------------------
  // No bundled demo page here: the panel shows the article actually cited by
  // the backend, with its real page in the official JORADP PDF.
  if (liveMode) {
    const hasArabic = liveCitation ? /[؀-ۿ]/.test(liveCitation.text) : false;
    const livePanel = (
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
              <div
                dir={hasArabic ? 'rtl' : 'ltr'}
                lang={hasArabic ? 'ar' : 'fr'}
                className="w-full rounded-[12px] border border-[#2C5F14]/25 bg-[#FCFDFB] p-4 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-[#2C5F14] border-b border-[#2C5F14]/20 pb-2">
                  <span className="truncate">{liveCitation.article}</span>
                  {liveCitation.page != null && (
                    <span className="shrink-0">
                      {t.proof.meta.page} {liveCitation.page}
                    </span>
                  )}
                </div>
                <p className="text-[13.5px] leading-[22px] text-[#1F2421] font-ibm">
                  {liveCitation.text}
                </p>
              </div>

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

              {liveCitation.passage_id && (
                <div className="flex flex-col gap-[6px] w-full">
                  <p className="font-mono text-[10.5px] leading-[15px] text-[#7A8174] break-all">
                    {t.proof.passageId} · {liveCitation.passage_id}
                  </p>

                  {!activePassage && (
                    <button
                      type="button"
                      onClick={inspectPassage}
                      disabled={passagePending}
                      className="self-start px-3 py-1.5 rounded-full border border-[#DCDAD2] hover:border-[#2C5F14] disabled:opacity-60 disabled:cursor-not-allowed text-[11.5px] font-medium text-[#1C211B] cursor-pointer transition-colors"
                    >
                      {passagePending ? '…' : t.proof.inspectPassage}
                    </button>
                  )}

                  {passageError && (
                    <p className="font-ibm text-[11.5px] leading-[16px] text-[#9E1C2E]">
                      {t.proof.passageNotFound}
                    </p>
                  )}

                  {activePassage && (
                    <dl
                      dir="ltr"
                      className="grid grid-cols-[84px_minmax(0,1fr)] gap-x-2 gap-y-1 rounded-[8px] bg-[#F8F7F3] px-3 py-2 font-ibm text-[11px] leading-[16px]"
                    >
                      <dt className="text-[#7A8174]">{t.proof.passageMeta}</dt>
                      <dd className="text-[#1F2421]">
                        {activePassage.citation_text}, {activePassage.article_label}
                      </dd>
                      <dt className="text-[#7A8174]">{t.proof.meta.jo}</dt>
                      <dd className="text-[#1F2421]">{activePassage.issue_id}</dd>
                      <dt className="text-[#7A8174]">{t.proof.meta.date}</dt>
                      <dd className="text-[#1F2421]">{activePassage.issue_date || '—'}</dd>
                      <dt className="text-[#7A8174]">{t.proof.meta.page}</dt>
                      <dd className="text-[#1F2421]">{activePassage.page}</dd>
                    </dl>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  onCopy(
                    [
                      liveCitation.article,
                      liveCitation.page != null ? `p. ${liveCitation.page}` : '',
                      liveCitation.text,
                      liveCitation.passage_id || '',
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
            {livePanel}
          </div>
        )}

        {isOpen && (!docked || typeof window !== 'undefined') && (
          <div className={`fixed inset-0 z-50 flex justify-end ${docked ? 'xl:hidden' : ''}`}>
            <div
              className="fixed inset-0 bg-black/20 backdrop-blur-[1px]"
              onClick={onClose}
            />
            <div className="relative z-10 h-full shadow-2xl">{livePanel}</div>
          </div>
        )}
      </>
    );
  }

  const panelBody = (
    <aside
      aria-label={t.proof.title}
      className="bg-white border-s border-[#E6E6E0] flex flex-col justify-between w-full sm:w-[380px] h-full px-[24px] py-[24px] overflow-y-auto shrink-0"
    >
      <div className="flex flex-col gap-[16px] w-full">
        {/* Top bar (Close button on overlay/non-docked mode + Scan/Excerpt toggle) */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-full bg-[#F4F3EE] p-0.5 text-[11px] font-poppins">
            <button
              type="button"
              onClick={() => setPreviewMode('scan')}
              className={`px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                previewMode === 'scan'
                  ? 'bg-white text-[#2C5F14] shadow-xs'
                  : 'text-[#6B6F6A] hover:text-[#1F2421]'
              }`}
            >
              {t.proof.tabScan}
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('excerpt')}
              className={`px-2.5 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                previewMode === 'excerpt'
                  ? 'bg-white text-[#2C5F14] shadow-xs'
                  : 'text-[#6B6F6A] hover:text-[#1F2421]'
              }`}
            >
              {t.proof.tabExcerpt}
            </button>
          </div>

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

        {/* JO Visual Scan or Exact Excerpt */}
        {previewMode === 'scan' ? (
          <div
            onClick={() => setModalOpen(true)}
            className="relative w-full aspect-[331/468] rounded-[6px] overflow-hidden border border-[#E6E6E0] cursor-zoom-in group bg-[#FAF9F6]"
            title={t.proof.viewJoPage}
          >
            <img
              src="/assets/jo-page-preview.png"
              alt={`${t.proof.joHeader} - ${t.proof.meta.page} ${src.pg[lang]}`}
              className="w-full h-full object-cover"
            />
            {/* Dynamic Highlight Overlay Box matching Figma #cdffb840 */}
            <div
              className="absolute bg-[#CDFFB8]/40 border border-[#2C5F14]/35 rounded-[4px] transition-all duration-300 group-hover:bg-[#CDFFB8]/55"
              style={{
                top: src.highlightBox.top,
                left: src.highlightBox.left,
                width: src.highlightBox.width,
                height: src.highlightBox.height,
              }}
            />
          </div>
        ) : (
          <div
            dir={activeEdition === 'ar' ? 'rtl' : 'ltr'}
            lang={activeEdition}
            className="w-full min-h-[290px] rounded-[12px] border border-[#2C5F14]/25 bg-[#FCFDFB] p-4 flex flex-col justify-between gap-3"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#2C5F14] border-b border-[#2C5F14]/20 pb-2">
                <span>
                  {activeEdition === 'fr' ? 'JO n° ' : 'العدد '}
                  {law.jo}
                </span>
                <span className="truncate px-2">{edT.proof.joHeader}</span>
                <span>{law.date[activeEdition]}</span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <p className="text-[11.5px] font-semibold text-[#2E3C14]">
                  {law.name[activeEdition]}
                </p>
                <div className="inline-flex rounded-full bg-[#EEF4EA] p-0.5 text-[10px] shrink-0">
                  {(['fr', 'ar'] as const).map((ed) => (
                    <button
                      key={ed}
                      type="button"
                      onClick={() => setEditionOverride(ed)}
                      className={`px-2 py-0.5 rounded-full font-semibold cursor-pointer ${
                        activeEdition === ed ? 'bg-[#2C5F14] text-white' : 'text-[#2C5F14]'
                      }`}
                    >
                      {ed.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-[13.5px] leading-[22px] text-[#1F2421] font-ibm pt-1">
                <strong className="text-[#2C5F14]">
                  {edT.proof.artFull} {src.art}. —{' '}
                </strong>
                {src.t[activeEdition][0]}
                <mark className="bg-[#CDFFB8] text-[#0A1D02] font-medium px-1 py-0.5 rounded-[3px]">
                  {src.t[activeEdition][1]}
                </mark>
                {src.t[activeEdition][2]}
              </p>
            </div>

            <div className="text-center text-[11px] text-[#6B6F6A] pt-2 border-t border-[#E6E6E0]">
              — {t.proof.meta.page} {src.pg[activeEdition]} —
            </div>
          </div>
        )}

        {/* Metadata Grid (Exact Figma Poppins layout) */}
        <dl className="border-b border-[#E6E6E0] pb-[17px] grid grid-cols-[110px_minmax(0,1fr)] gap-x-[12px] gap-y-[8px] font-poppins">
          <dt className="text-[12px] font-medium leading-[16px] tracking-[0.1px] text-[#6B6F6A]">
            {t.proof.meta.text}
          </dt>
          <dd className="text-[13px] font-medium leading-[18px] text-[#1F2421]">
            {law.short[lang]}
          </dd>

          <dt className="text-[12px] font-medium leading-[16px] tracking-[0.1px] text-[#6B6F6A]">
            {t.proof.meta.art}
          </dt>
          <dd className="text-[13px] font-normal leading-[20px] text-[#1F2421]">
            {t.proof.artFull} {src.art}
          </dd>

          <dt className="text-[12px] font-medium leading-[16px] tracking-[0.1px] text-[#6B6F6A]">
            {t.proof.meta.jo}
          </dt>
          <dd className="text-[13px] font-normal leading-[20px] text-[#1F2421]">{law.jo}</dd>

          <dt className="text-[12px] font-medium leading-[16px] tracking-[0.1px] text-[#6B6F6A]">
            {t.proof.meta.date}
          </dt>
          <dd className="text-[13px] font-normal leading-[20px] text-[#1F2421]">
            {law.date[lang]}
          </dd>

          <dt className="text-[12px] font-medium leading-[16px] tracking-[0.1px] text-[#6B6F6A]">
            {t.proof.meta.page}
          </dt>
          <dd className="text-[13px] font-normal leading-[20px] text-[#1F2421]">
            {src.pg[lang]}
          </dd>
        </dl>

        {/* Exact Match Verification Banner */}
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
      </div>

      {/* Bottom Action Button */}
      <div className="border-t border-[#E6E6E0] pt-[13px] mt-6 w-full shrink-0">
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="w-full bg-[#2C5F14] hover:bg-[#234C10] text-white font-poppins font-medium text-[13px] leading-[18px] py-[9px] px-[16px] rounded-[8px] transition-colors cursor-pointer text-center"
        >
          {t.proof.viewJoPage}
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Docked Desktop Panel (Demander view) */}
      {docked && (
        <div className="hidden xl:block h-[calc(100vh-80px)] sticky top-[80px] shrink-0">
          {panelBody}
        </div>
      )}

      {/* Slide-over Proof Drawer (Verifier / Rediger or mobile/tablet Demander) */}
      {isOpen && (!docked || typeof window !== 'undefined') && (
        <div
          className={`fixed inset-0 z-50 flex justify-end ${docked ? 'xl:hidden' : ''}`}
        >
          <div
            className="fixed inset-0 bg-black/20 backdrop-blur-[1px]"
            onClick={onClose}
          />
          <div className="relative z-10 h-full shadow-2xl">{panelBody}</div>
        </div>
      )}

      {/* Full Official JO Modal Viewer */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col border border-[#E6E6E0]"
          >
            {/* Modal Header */}
            <div className="bg-[#2C5F14] text-white px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#CDFFB8]">
                  {t.proof.joHeader} · {t.proof.meta.jo} {law.jo}
                </div>
                <h3 className="font-jakarta font-bold text-[16px] mt-0.5">
                  {law.name[lang]} — {t.proof.artFull} {src.art}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-full bg-white/15 p-0.5 text-[11px]">
                  {(['fr', 'ar'] as const).map((ed) => (
                    <button
                      key={ed}
                      type="button"
                      onClick={() => setEditionOverride(ed)}
                      className={`px-2.5 py-0.5 rounded-full font-semibold cursor-pointer ${
                        activeEdition === ed ? 'bg-white text-[#2C5F14]' : 'text-white/85'
                      }`}
                    >
                      {ed.toUpperCase()}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
                  aria-label={t.proof.closeModal}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal Body: Side-by-side Scan + Exact Verbatim Excerpt */}
            <div className="p-6 overflow-y-auto grid md:grid-cols-2 gap-6 items-start">
              <div className="relative rounded-xl overflow-hidden border border-[#E6E6E0] bg-[#FAF9F6]">
                <img
                  src="/assets/jo-page-preview.png"
                  alt={t.proof.joHeader}
                  className="w-full h-auto object-cover"
                />
                <div
                  className="absolute bg-[#CDFFB8]/45 border-2 border-[#2C5F14]/50 rounded-[4px]"
                  style={{
                    top: src.highlightBox.top,
                    left: src.highlightBox.left,
                    width: src.highlightBox.width,
                    height: src.highlightBox.height,
                  }}
                />
              </div>

              <div className="space-y-4">
                <div
                  dir={activeEdition === 'ar' ? 'rtl' : 'ltr'}
                  lang={activeEdition}
                  className="bg-[#FCFDFB] border border-[#2C5F14]/25 rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs text-[#2C5F14] font-semibold border-b border-[#2C5F14]/15 pb-2">
                    <span>{src.passageId}</span>
                    <span>
                      {edT.proof.meta.page} {src.pg[activeEdition]}
                    </span>
                  </div>
                  <p className="text-[15px] leading-[26px] text-[#1C211B] font-ibm">
                    <strong className="text-[#2C5F14]">
                      {edT.proof.artFull} {src.art}. —{' '}
                    </strong>
                    {src.t[activeEdition][0]}
                    <mark className="bg-[#CDFFB8] text-[#0A1D02] font-medium px-1.5 py-0.5 rounded">
                      {src.t[activeEdition][1]}
                    </mark>
                    {src.t[activeEdition][2]}
                  </p>
                </div>

                <div className="bg-[#EEF4EA] flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium text-[#3D692B]">
                  <img
                    src="/assets/icon-check-circle-verified.svg"
                    alt=""
                    width={18}
                    height={18}
                    className="w-[18px] h-[18px] shrink-0"
                  />
                  <span>
                    {t.proof.verifiedPagePrefix} {src.pg[activeEdition]}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onCopy(
                        `${law.name[lang]}, ${t.proof.artShort} ${src.art} — ${t.proof.meta.jo} ${law.jo}, ${law.date[lang]}, p. ${src.pg[lang]}`,
                        t.proof.copied
                      )
                    }
                    className="px-4 py-2 rounded-full border border-[#DCDAD2] hover:border-[#2C5F14] text-xs font-medium text-[#1C211B] cursor-pointer transition-colors"
                  >
                    {t.proof.copyRef}
                  </button>
                  <a
                    href={pdfHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-full bg-[#2C5F14] hover:bg-[#234C10] text-white text-xs font-medium transition-colors"
                  >
                    {t.proof.openPdf}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* answers.json Inspector Modal */}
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
