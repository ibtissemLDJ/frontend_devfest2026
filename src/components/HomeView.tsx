'use client';

import type { SanadTranslations } from '@/i18n/translations';
import type { ActiveView, CollectionStats } from '@/types/sanad';

interface HomeViewProps {
  t: SanadTranslations;
  stats?: CollectionStats | null;
  onSelectView: (view: Exclude<ActiveView, 'home'>) => void;
}

const num = (n: number) => n.toLocaleString('fr-FR');

export function HomeView({ t, stats, onSelectView }: HomeViewProps) {
  const cards: {
    id: Exclude<ActiveView, 'home'>;
    title: string;
    desc: string;
    iconDefault: string;
    iconHover: string;
    iconSize: string;
  }[] = [
    {
      id: 'demander',
      title: t.home.cards.demander.title,
      desc: t.home.cards.demander.desc,
      iconDefault: '/assets/icon-demander.svg',
      iconHover: '/assets/icon-demander-white.svg',
      iconSize: 'w-[33px] h-[33px]',
    },
    {
      id: 'verifier',
      title: t.home.cards.verifier.title,
      desc: t.home.cards.verifier.desc,
      iconDefault: '/assets/icon-verifier.svg',
      iconHover: '/assets/icon-verifier-white.svg',
      iconSize: 'w-[31px] h-[31px]',
    },
    {
      id: 'rediger',
      title: t.home.cards.rediger.title,
      desc: t.home.cards.rediger.desc,
      iconDefault: '/assets/icon-rediger.svg',
      iconHover: '/assets/icon-rediger-white.svg',
      iconSize: 'w-[36px] h-[36px]',
    },
  ];

  return (
    <main className="flex-1 bg-white w-full flex items-center lg:h-[calc(100dvh-80px)] lg:overflow-hidden">
      <div className="max-w-[1440px] mx-auto w-full px-6 sm:px-10 lg:px-12 py-6 lg:py-3 2xl:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,470px)_minmax(0,799px)] gap-6 lg:gap-8 2xl:gap-12 items-center justify-center">
          {/* Lawyer 3D Illustration + Sage Blob + White Bottom Fade */}
          <div className="relative w-full max-w-[400px] lg:max-w-[440px] 2xl:max-w-[530px] aspect-[574/640] mx-auto select-none">
            {/* Soft organic sage green backdrop blob */}
            <img
              src="/assets/lawyer-blob.svg"
              alt=""
              aria-hidden="true"
              className="absolute left-[6.7%] top-[13.5%] w-[78.6%] h-[79.6%] object-contain pointer-events-none"
            />
            {/* 3D Lawyer character */}
            <img
              src="/assets/lawyer.png"
              alt="Sanad Legal Assistant"
              className="absolute inset-x-0 top-0 w-full h-[93%] object-contain pointer-events-none"
            />
            {/* Soft white fade cloud along bottom edge matching Figma Rectangle 4 */}
            <div
              aria-hidden="true"
              className="absolute left-[9%] bottom-[1%] w-[86%] h-[12%] bg-white blur-[12.5px] rounded-full pointer-events-none"
            />
          </div>

          {/* Hero Copy & 3 Interactive Mode Cards */}
          <div className="flex flex-col gap-6 lg:gap-[22px] 2xl:gap-[40px] w-full max-w-[799px] mx-auto lg:mx-0">
            {/* Greeting & Subtitle */}
            <div className="flex flex-col gap-3 sm:gap-4 2xl:gap-[24px] text-[#1E293B]">
              <h1 className="font-jakarta font-semibold text-[28px] sm:text-[34px] 2xl:text-[40px] leading-[1.22] tracking-[-0.24px]">
                <span>{t.home.welcomePrefix}</span>
                <span className="font-bold text-[#2C5F14]">{t.home.welcomeBrand}</span>
              </h1>
              <div className="font-jakarta font-medium text-[16px] sm:text-[19px] 2xl:text-[24px] leading-[1.4] tracking-[-0.16px] text-[#1E293B]">
                <p>{t.home.subtitleLine1}</p>
                <p>{t.home.subtitleLine2}</p>
              </div>
            </div>

            {/* 3 Action Cards with Exact Figma Green Hover States */}
            <div className="flex flex-col gap-3 sm:gap-4 2xl:gap-[24px] w-full">
              {cards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onSelectView(card.id)}
                  className="group w-full min-h-[70px] 2xl:min-h-[86px] px-5 sm:px-[28px] 2xl:px-[36px] py-3 2xl:py-4 rounded-[24px] 2xl:rounded-[27px] border-[1.5px] border-[#2C5F14] bg-white hover:bg-[#2C5F14] transition-all duration-200 flex items-center justify-between gap-4 text-start cursor-pointer shadow-[0_2px_8px_rgba(44,95,20,0.04)] hover:shadow-[0_10px_28px_rgba(44,95,20,0.22)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2C5F14] focus-visible:ring-offset-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-[16px] flex-1 min-w-0">
                    {/* Icon + Title */}
                    <div className="flex items-center gap-[10px] sm:w-[190px] shrink-0">
                      <span className={`relative shrink-0 ${card.iconSize} flex items-center justify-center`}>
                        <img
                          src={card.iconDefault}
                          alt=""
                          className="w-full h-full object-contain block group-hover:hidden"
                        />
                        <img
                          src={card.iconHover}
                          alt=""
                          className="w-full h-full object-contain hidden group-hover:block"
                        />
                      </span>
                      <span className="font-jakarta font-bold text-[18px] sm:text-[20px] 2xl:text-[22px] leading-[27px] 2xl:leading-[30px] tracking-[-0.132px] text-[#1E293B] group-hover:text-[#F2F2F7] transition-colors">
                        {card.title}
                      </span>
                    </div>

                    {/* Description */}
                    <p className="font-jakarta font-medium text-[12px] sm:text-[13px] 2xl:text-[14px] leading-[18px] 2xl:leading-[20px] tracking-[-0.08px] text-[#1E293B]/60 group-hover:text-[#F2F2F7]/80 transition-colors flex-1">
                      {card.desc}
                    </p>
                  </div>

                  {/* Directional Chevron (points right in LTR, left in RTL) */}
                  <span className="w-[32px] h-[32px] shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                    <span className="w-[32px] h-[32px] ltr:-scale-y-100 ltr:rotate-180">
                      <img
                        src="/assets/icon-chevron-dark.svg"
                        alt=""
                        width={32}
                        height={32}
                        className="w-[32px] h-[32px] block group-hover:hidden"
                      />
                      <img
                        src="/assets/icon-chevron-white.svg"
                        alt=""
                        width={32}
                        height={32}
                        className="w-[32px] h-[32px] hidden group-hover:block"
                      />
                    </span>
                  </span>
                </button>
              ))}
            </div>

            {/* Live collection evidence (Journal officiel 2020 → 2026) */}
            <div className="border-t border-[#E6E5DF] pt-3 2xl:pt-5 flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-ibm text-[11px] leading-[16px] text-[#5C6357]">
                <span className="font-semibold uppercase tracking-wider text-[10.5px] text-[#7A8174]">
                  {t.collection.title}
                </span>
                {stats ? (
                  <>
                    <span>
                      <strong className="text-[#1C211B]">{num(stats.issues)}</strong>{' '}
                      {t.collection.issues}
                    </span>
                    <span>
                      <strong className="text-[#1C211B]">{num(stats.textes)}</strong>{' '}
                      {t.collection.textes}
                    </span>
                    <span>
                      <strong className="text-[#1C211B]">{num(stats.articles)}</strong>{' '}
                      {t.collection.articles}
                    </span>
                    <span>
                      <strong className="text-[#1C211B]">{num(stats.passages)}</strong>{' '}
                      {t.collection.passages}
                    </span>
                    <span>
                      FR <strong className="text-[#1C211B]">{num(stats.by_lang.FR ?? 0)}</strong>
                      {' · '}AR <strong className="text-[#1C211B]">{num(stats.by_lang.AR ?? 0)}</strong>
                    </span>
                    {stats.date_min && stats.date_max && (
                      <span className="text-[#7A8174]">
                        {t.collection.period} {stats.date_min} → {stats.date_max}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-[#7A8174]">{t.collection.loading}</span>
                )}
              </div>
              <a
                href="https://www.joradp.dz"
                target="_blank"
                rel="noopener noreferrer"
                className="self-start font-ibm text-[11px] leading-[15px] text-[#2C5F14] hover:underline"
              >
                {t.collection.source} · joradp.dz
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
