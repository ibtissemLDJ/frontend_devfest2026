'use client';

import { CitationPill } from '@/components/CitationPill';
import type { SanadTranslations } from '@/i18n/translations';
import { formatSourceRef } from '@/services/sanadApi';
import type { DraftArticle, DraftParams, Language, SourceId } from '@/types/sanad';

interface RedigerViewProps {
  t: SanadTranslations;
  lang: Language;
  params: DraftParams;
  roleEdited: boolean;
  cityEdited: boolean;
  salaryEdited: boolean;
  curSrc: SourceId;
  proofOpen: boolean;
  onChangeParams: (next: Partial<DraftParams>, editedField?: 'role' | 'city' | 'salary') => void;
  onOpenCitation: (srcId: SourceId) => void;
  onCopy: (text: string, feedback?: string) => void;
}

export function RedigerView({
  t,
  lang,
  params,
  roleEdited,
  cityEdited,
  salaryEdited,
  curSrc,
  proofOpen,
  onChangeParams,
  onOpenCitation,
  onCopy,
}: RedigerViewProps) {
  const activeRole = roleEdited ? params.role : t.draft.defaultRole;
  const activeCity = cityEdited ? params.city : t.draft.defaultCity;
  const activeSalary = salaryEdited ? params.salary : t.draft.defaultSalary;

  const trialIllegal = params.trialMonths > 6;
  const hoursIllegal = params.weeklyHours > 40;

  const articles: DraftArticle[] =
    lang === 'fr'
      ? [
          {
            id: 'art-1',
            title: 'Article 1 · Engagement',
            body: `SARL Exemple Numérique engage le salarié en qualité de ${activeRole || '—'}, à ${activeCity || '—'}, pour une durée indéterminée.`,
            badges: [{ type: 'free' }],
          },
          {
            id: 'art-2',
            title: "Article 2 · Période d'essai",
            body: `Le salarié est soumis à une période d'essai de ${params.trialMonths} mois, stipulée par écrit dans le présent contrat. Pendant cette période, chaque partie peut rompre le contrat sans indemnité ni préavis.`,
            badges: [
              { type: 'citation', src: 's18' },
              ...(trialIllegal
                ? [{ type: 'warning' as const, src: 's18' as const, label: t.draft.warnTrial }]
                : []),
              { type: 'citation', src: 'd5' },
              { type: 'citation', src: 's19' },
            ],
          },
          {
            id: 'art-3',
            title: 'Article 3 · Durée du travail',
            body: `La durée du travail est de ${params.weeklyHours} heures par semaine, réparties sur cinq jours ouvrables.`,
            badges: [
              { type: 'citation', src: 's22' },
              ...(hoursIllegal
                ? [{ type: 'warning' as const, src: 's22' as const, label: t.draft.warnHours }]
                : []),
            ],
          },
          {
            id: 'art-4',
            title: 'Article 4 · Rémunération',
            body: `Le salarié perçoit un salaire mensuel brut de ${activeSalary || '—'}.`,
            badges: [{ type: 'free' }],
          },
          {
            id: 'art-5',
            title: 'Article 5 · Congé annuel',
            body: "Le salarié bénéficie d'un congé annuel rémunéré de deux jours et demi par mois de travail effectif.",
            badges: [{ type: 'citation', src: 's39' }],
          },
          {
            id: 'art-6',
            title: 'Article 6 · Droits du salarié',
            body: 'Toute clause par laquelle le salarié renoncerait à un droit reconnu par la loi est nulle.',
            badges: [{ type: 'citation', src: 's61' }],
          },
        ]
      : [
          {
            id: 'art-1',
            title: 'المادة 1 · التوظيف',
            body: `توظّف شركة «مثال الرقمية» ذ.م.م العاملَ بصفة ${activeRole || '—'} في ${activeCity || '—'}، لمدّة غير محدّدة.`,
            badges: [{ type: 'free' }],
          },
          {
            id: 'art-2',
            title: 'المادة 2 · الفترة التجريبية',
            body: `يخضع العامل لفترة تجريبية مدّتها ${params.trialMonths} أشهر، منصوص عليها كتابيًا في هذا العقد. ويمكن لكلّ طرف خلال هذه الفترة فسخ العقد دون تعويض ولا إشعار مسبق.`,
            badges: [
              { type: 'citation', src: 's18' },
              ...(trialIllegal
                ? [{ type: 'warning' as const, src: 's18' as const, label: t.draft.warnTrial }]
                : []),
              { type: 'citation', src: 'd5' },
              { type: 'citation', src: 's19' },
            ],
          },
          {
            id: 'art-3',
            title: 'المادة 3 · مدّة العمل',
            body: `تُحدَّد مدّة العمل بـ ${params.weeklyHours} ساعة أسبوعيًا، موزّعة على خمسة أيام عمل.`,
            badges: [
              { type: 'citation', src: 's22' },
              ...(hoursIllegal
                ? [{ type: 'warning' as const, src: 's22' as const, label: t.draft.warnHours }]
                : []),
            ],
          },
          {
            id: 'art-4',
            title: 'المادة 4 · الأجر',
            body: `يتقاضى العامل أجرًا شهريًا إجماليًا قدره ${activeSalary || '—'}.`,
            badges: [{ type: 'free' }],
          },
          {
            id: 'art-5',
            title: 'المادة 5 · العطلة السنوية',
            body: 'يستفيد العامل من عطلة سنوية مدفوعة الأجر بحساب يومين ونصف (2,5) يوم عن كلّ شهر عمل فعلي.',
            badges: [{ type: 'citation', src: 's39' }],
          },
          {
            id: 'art-6',
            title: 'المادة 6 · حقوق العامل',
            body: 'يُعدّ باطلًا كلّ بند يتنازل بموجبه العامل عن حقّ يعترف له به القانون.',
            badges: [{ type: 'citation', src: 's61' }],
          },
        ];

  const citationCount = articles.reduce(
    (sum, a) => sum + a.badges.filter((b) => b.type === 'citation').length,
    0
  );
  const alertCount = articles.reduce(
    (sum, a) => sum + a.badges.filter((b) => b.type === 'warning').length,
    0
  );

  const handleCopyDraft = () => {
    const fullText = [
      t.draft.docTitle,
      t.draft.docSub,
      '',
      ...articles.map((a) => {
        const cites = a.badges
          .filter((b) => b.type === 'citation' && b.src)
          .map((b) => `[${formatSourceRef(b.src!, lang)}]`)
          .join(' ');
        return `${a.title}\n${a.body}${cites ? ` ${cites}` : ''}`;
      }),
    ].join('\n\n');
    onCopy(fullText, t.proof.copied);
  };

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
                className={`bg-white border rounded-[12px] px-[12px] py-[8px] font-ibm text-[14px] leading-[20px] focus:outline-none transition-colors ${
                  trialIllegal
                    ? 'border-[#B83243] text-[#9E1C2E] font-semibold'
                    : 'border-[#DCDAD2] focus:border-[#2C5F14] text-[#1C211B]'
                }`}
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
                className={`bg-white border rounded-[12px] px-[12px] py-[8px] font-ibm text-[14px] leading-[20px] focus:outline-none transition-colors ${
                  hoursIllegal
                    ? 'border-[#B83243] text-[#9E1C2E] font-semibold'
                    : 'border-[#DCDAD2] focus:border-[#2C5F14] text-[#1C211B]'
                }`}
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

          <p className="font-ibm text-[12px] leading-[16px] text-[#7A8174]">{t.draft.hint}</p>
        </section>

        {/* Draft Document Card */}
        <article className="bg-white border border-[#E6E5DF] rounded-[16px] px-5 sm:px-[40px] py-[32px] flex flex-col gap-[24px]">
          {/* Status Bar */}
          <div className="border-b border-[#EFECE6] pb-[16px] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-[10px]">
              {alertCount > 0 ? (
                <span className="bg-[#FBECEE] text-[#9E1C2E] rounded-full px-[10px] py-[4px] flex items-center gap-[6px] font-ibm font-medium text-[12px] leading-[16px]">
                  <img
                    src="/assets/icon-alert-circle.svg"
                    alt=""
                    width={14}
                    height={14}
                    className="w-[14px] h-[14px] shrink-0"
                  />
                  <span>{t.draft.alertsCount(alertCount)}</span>
                </span>
              ) : (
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
              )}
              <span className="font-ibm text-[12px] leading-[16px] text-[#7A8174]">
                · {t.draft.verifiedCount(citationCount)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCopyDraft}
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

          {/* Centered Title Block */}
          <div className="text-center flex flex-col items-center gap-[4px]">
            <h2 className="font-ibm font-semibold text-[18px] leading-[26px] text-[#1C211B]">
              {t.draft.docTitle}
            </h2>
            <p className="font-ibm text-[12px] leading-[16px] text-[#7A8174]">{t.draft.docSub}</p>
          </div>

          {/* Draft Articles */}
          <div className="flex flex-col gap-[24px]">
            {articles.map((art) => (
              <div key={art.id} className="flex flex-col gap-[6px] items-start">
                <h3 className="font-ibm font-semibold text-[14px] leading-[20px] text-[#1C211B]">
                  {art.title}
                </h3>
                <p className="font-ibm font-normal text-[15px] leading-[24px] text-[#2F352E] max-w-[688px]">
                  {art.body}
                </p>
                <div className="flex flex-wrap items-center gap-[6px] pt-0.5">
                  {art.badges.map((badge, bIdx) => {
                    if (badge.type === 'free') {
                      return (
                        <span
                          key={bIdx}
                          className="bg-[#F4F3EE] border border-[#E6E5DF] rounded-full px-[8px] py-[3px] font-ibm text-[11px] leading-[15px] text-[#7A8174]"
                        >
                          {t.draft.freeClause}
                        </span>
                      );
                    }
                    if (badge.type === 'warning' && badge.src) {
                      return (
                        <button
                          key={bIdx}
                          type="button"
                          onClick={() => onOpenCitation(badge.src!)}
                          className="bg-[#FBECEE] border border-[#F1C4CB] hover:border-[#9E1C2E] rounded-full px-[8px] py-[3px] flex items-center gap-[4px] font-ibm font-semibold text-[12px] leading-[16px] text-[#9E1C2E] transition-colors cursor-pointer"
                        >
                          <img
                            src="/assets/icon-warning-small.svg"
                            alt=""
                            width={12}
                            height={12}
                            className="w-[12px] h-[12px] shrink-0"
                          />
                          <span>{badge.label}</span>
                        </button>
                      );
                    }
                    if (badge.type === 'citation' && badge.src) {
                      return (
                        <CitationPill
                          key={bIdx}
                          label={formatSourceRef(badge.src, lang)}
                          variant="outline"
                          active={proofOpen && curSrc === badge.src}
                          onClick={() => onOpenCitation(badge.src!)}
                        />
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
