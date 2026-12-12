'use client';

import { useEffect, useRef } from 'react';
import { CitationPill } from '@/components/CitationPill';
import { EvidenceCoverage, type CoverageItem } from '@/components/EvidenceCoverage';
import type { SanadTranslations } from '@/i18n/translations';
import type {
  AnswerCitationRef,
  AskMessage,
  Language,
  LocalizedText,
} from '@/types/sanad';

interface DemanderViewProps {
  t: SanadTranslations;
  lang: Language;
  messages: AskMessage[];
  inputTxt: string;
  onChangeInput: (val: string) => void;
  onSubmitQuestion: (rawTxt: string | null, pair?: LocalizedText | null) => void;
  onUploadFileToCheck: (file: File) => void;
  onOpenLiveCitation: (cite: AnswerCitationRef) => void;
}

const SUGGESTION_PAIRS: LocalizedText[] = [
  {
    fr: 'Quel est le délai de recours ?',
    ar: 'ما هي مدة الطعن؟',
  },
  {
    fr: 'Quelles sanctions sont prévues ?',
    ar: 'ما هي العقوبات المقررة؟',
  },
  {
    fr: "Quelles sont les conditions d'agrément ?",
    ar: 'ما هي شروط الاعتماد؟',
  },
];

export function DemanderView({
  t,
  lang,
  messages,
  inputTxt,
  onChangeInput,
  onSubmitQuestion,
  onUploadFileToCheck,
  onOpenLiveCitation,
}: DemanderViewProps) {
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-1 flex flex-col justify-between min-h-[calc(100vh-80px)] bg-white min-w-0">
      {/* Chat Thread */}
      <div className="max-w-[762px] mx-auto w-full px-4 sm:px-[45px] pt-[36px] pb-[48px] flex-1">
        {messages.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <img
              src="/assets/sanad-logo.svg"
              alt="Sanad"
              width={52}
              height={55}
              className="w-[52px] h-[55px] mx-auto opacity-90"
            />
            <h2 className="font-jakarta font-bold text-[22px] text-[#1E293B]">
              {t.ask.emptyTitle}
            </h2>
            <p className="font-ibm text-[14.5px] text-[#6E7469] max-w-md mx-auto leading-relaxed">
              {t.ask.emptySub}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-[32px]">
            {messages.map((m) => {
              if (m.role === 'user') {
                const text = typeof m.text === 'object' ? m.text[lang] : m.text;
                return (
                  <div key={m.id} className="flex justify-end w-full">
                    <div className="bg-[#2C5F14] text-white px-[20px] py-[14px] rounded-[24px] rounded-ee-[6px] max-w-[88%] shadow-xs">
                      <p className="font-ibm font-normal text-[15px] leading-[23px]">{text}</p>
                    </div>
                  </div>
                );
              }

              if (m.role === 'loading') {
                return (
                  <div key={m.id} className="flex flex-col gap-2.5 py-1">
                    <span className="font-ibm text-[12px] font-medium text-[#2C5F14]">
                      {t.ask.thinking}
                    </span>
                    <ul className="space-y-1.5">
                      {t.ask.waitSteps.map((stLabel, idx) => (
                        <li
                          key={idx}
                          className="flex items-center gap-2.5 font-ibm text-[12px] text-[#6E7469]"
                        >
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              idx < m.step
                                ? 'bg-[#2C5F14]'
                                : idx === m.step
                                ? 'bg-[#2C5F14] animate-pulse'
                                : 'bg-[#DCDAD2]'
                            }`}
                          />
                          <span>{stLabel}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              }

              // Live FastAPI response
              if (m.livePayload) {
                // The backend may quote the same article twice (two excerpts):
                // one pill per article/passage is enough.
                const seen = new Set<string>();
                const cites = (m.livePayload.citations ?? []).filter((c) => {
                  const key = `${c.passage_id ?? ''}|${c.article}`;
                  if (seen.has(key)) return false;
                  seen.add(key);
                  return true;
                });
                return (
                  <div key={m.id} className="flex flex-col gap-[12px] items-start w-full">
                    {m.livePayload.confidence_detail && (
                      <p className="font-ibm text-[12px] leading-[16px] text-[#7A8174]">
                        {m.livePayload.confidence_detail}
                      </p>
                    )}
                    <p
                      className={`font-ibm text-[15.5px] leading-[25px] whitespace-pre-wrap ${
                        m.livePayload.refused ? 'text-[#5C6357]' : 'text-[#1C211B]'
                      }`}
                    >
                      {m.livePayload.answer}
                    </p>
                    {cites.length > 0 && (
                      <div className="flex flex-col gap-[6px]">
                        <span className="font-ibm text-[11px] leading-[15px] tracking-wide text-[#7A8174]">
                          {t.ask.sourcesLabel}
                        </span>
                        <div className="flex flex-wrap gap-[6px] items-center">
                          {cites.map((cite, idx) => (
                            <CitationPill
                              key={idx}
                              // Backend quotes can span several lines: the pill
                              // shows the compact legal reference, the full
                              // quote stays available in `cite.text`.
                              label={cite.article || cite.text}
                              title={[
                                cite.article,
                                cite.page ? `p. ${cite.page}` : '',
                                cite.text,
                              ]
                                .filter(Boolean)
                                .join(' — ')}
                              withBookIcon={Boolean(cite.url)}
                              onClick={() => onOpenLiveCitation(cite)}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                    {cites.length > 0 && (
                      <EvidenceCoverage
                        title={t.coverage.title}
                        items={[
                          {
                            label: t.coverage.supported,
                            value: cites.length,
                            tone: 'ok',
                          } satisfies CoverageItem,
                          {
                            label: t.coverage.passages,
                            value: m.livePayload.passages?.length ?? 0,
                            tone: 'neutral',
                          } satisfies CoverageItem,
                        ]}
                        emptyLabel={t.coverage.empty}
                      />
                    )}
                  </div>
                );
              }

              // Backend unreachable — never show a canned answer.
              if (m.errorText) {
                return (
                  <div key={m.id} className="w-full">
                    <p className="font-ibm text-[14px] leading-[21px] text-[#9E1C2E] bg-[#FBECEE] rounded-[12px] px-[14px] py-[10px]">
                      {m.errorText[lang]}
                    </p>
                  </div>
                );
              }

              // Honest abstention: the backend found no article to cite.
              if (m.answerKey !== 'no') return null;

              return (
                <div key={m.id} className="flex flex-col gap-[12px] items-start w-full">
                  {/* Confidence Meta */}
                  <p className="font-ibm font-normal text-[12px] leading-[16px] text-[#7A8174]">
                    {t.ask.refusedMeta}
                  </p>

                  {/* Abstention Body */}
                  <p className="font-ibm font-normal text-[15.5px] leading-[25px] text-[#5C6357]">
                    {t.ask.refused}
                  </p>

                  {/* Abstention Actions */}
                  <div className="flex flex-col items-start gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        const qText =
                          typeof m.originalQuestion === 'object'
                            ? m.originalQuestion[lang]
                            : m.originalQuestion || '';
                        onChangeInput(qText);
                        inputRef.current?.focus();
                      }}
                      className="bg-white border border-[#DCDAD2] hover:border-[#2C5F14] rounded-full px-[12px] py-[5px] font-ibm text-[12px] leading-[16px] text-[#333A31] transition-colors cursor-pointer"
                    >
                      {t.ask.rephrase}
                    </button>

                    <details className="font-ibm text-[12px] text-[#5C6357]">
                      <summary className="cursor-pointer text-[#2C5F14] font-medium select-none">
                        {t.ask.coveredLabel}
                      </summary>
                      <p className="mt-1.5 leading-relaxed text-[#6E7469]">
                        {t.ask.coveredTopics}
                      </p>
                    </details>
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Floating Input Dock */}
      <div className="sticky bottom-0 z-20 bg-gradient-to-t from-white via-white/95 to-transparent pt-4 pb-6 px-4 sm:px-[45px]">
        <div className="max-w-[672px] mx-auto w-full flex flex-col gap-[10px]">
          {/* Suggestions Row */}
          <div className="flex items-center gap-[6px] overflow-x-auto pb-0.5">
            {t.ask.suggestions.map((sug, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onSubmitQuestion(null, SUGGESTION_PAIRS[idx])}
                className="shrink-0 bg-white border border-[#E6E5DF] hover:border-[#2C5F14] rounded-full px-[11px] py-[5px] font-ibm font-normal text-[11px] leading-[16px] text-[#5C6357] hover:text-[#1C211B] transition-colors cursor-pointer whitespace-nowrap"
              >
                {sug}
              </button>
            ))}
          </div>

          {/* Chat Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitQuestion(inputTxt);
            }}
            className="bg-white border border-[#DCDAD2] focus-within:border-[#2C5F14] rounded-[40px] shadow-[0px_2px_8px_0px_rgba(28,33,26,0.06)] h-[58px] ps-[22px] pe-[14px] flex items-center justify-between gap-3 transition-colors"
          >
            <div className="flex items-center gap-[12px] flex-1 min-w-0">
              <label
                title={t.ask.attachTooltip}
                className="shrink-0 w-[28px] h-[28px] rounded-full hover:bg-[#F2F5EC] flex items-center justify-center cursor-pointer transition-colors"
              >
                <img
                  src="/assets/icon-paperclip.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="w-[16px] h-[16px]"
                />
                <input
                  type="file"
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      onUploadFileToCheck(file);
                      e.target.value = '';
                    }
                  }}
                />
              </label>

              <input
                ref={inputRef}
                type="text"
                value={inputTxt}
                onChange={(e) => onChangeInput(e.target.value)}
                placeholder={t.ask.placeholder}
                className="flex-1 min-w-0 bg-transparent font-ibm font-normal text-[14px] leading-[20px] text-[#1C211B] placeholder-[#949A8E] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              aria-label={t.ask.sendAria}
              className="bg-[#2C5F14] hover:bg-[#234C10] rounded-full w-[36px] h-[36px] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <img
                src="/assets/icon-send.svg"
                alt=""
                width={15}
                height={15}
                className="w-[15px] h-[15px] rtl:-scale-x-100"
              />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
