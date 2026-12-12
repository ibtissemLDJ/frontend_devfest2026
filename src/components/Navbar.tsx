'use client';

import { useEffect, useRef, useState } from 'react';
import type { SanadTranslations } from '@/i18n/translations';
import type { ActiveView, HealthResponse, Language, ModelMode } from '@/types/sanad';

interface NavbarProps {
  t: SanadTranslations;
  lang: Language;
  activeView: ActiveView;
  modelMode: ModelMode;
  healthStats: HealthResponse | null;
  onSelectView: (view: ActiveView) => void;
  onChangeLang: (lang: Language) => void;
  onChangeModel: (mode: ModelMode) => void;
  onToggleMobileSidebar?: () => void;
}

export function Navbar({
  t,
  lang,
  activeView,
  modelMode,
  healthStats,
  onSelectView,
  onChangeLang,
  onChangeModel,
  onToggleMobileSidebar,
}: NavbarProps) {
  const [modelOpen, setModelOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setModelOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: { id: Exclude<ActiveView, 'home'>; label: string }[] = [
    { id: 'demander', label: t.nav.demander },
    { id: 'verifier', label: t.nav.verifier },
    { id: 'rediger', label: t.nav.rediger },
  ];

  const isHome = activeView === 'home';
  const apiOnline = Boolean(healthStats);

  return (
    <header className="sticky top-0 z-40 h-[80px] w-full bg-[#FCFDFB]/95 backdrop-blur-[6px] shadow-[0px_4px_20px_-2px_rgba(11,45,91,0.04)] shrink-0">
      <div className="h-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-3">
        {/* Left: Mobile menu toggle (workspace views) + Sanad Logo */}
        <div className="flex items-center gap-3 min-w-[72px] lg:min-w-[200px]">
          {!isHome && onToggleMobileSidebar && (
            <button
              type="button"
              onClick={onToggleMobileSidebar}
              className="lg:hidden p-2 rounded-full text-[#1E293B] hover:bg-[#F2F5EC] transition-colors cursor-pointer"
              aria-label="Toggle sidebar"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}

          <button
            type="button"
            onClick={() => onSelectView('home')}
            className="flex items-center gap-2.5 cursor-pointer group focus:outline-none"
            aria-label="Sanad Home"
            title="Sanad"
          >
            <img
              src="/assets/sanad-logo.svg"
              alt="Sanad"
              width={45}
              height={48}
              className="w-[42px] h-[45px] sm:w-[45px] sm:h-[48px] object-contain transition-transform duration-200 group-hover:scale-105"
            />
          </button>
        </div>

        {/* Center: Floating Pill Navigation (Demander | Verifier | Rediger) */}
        <nav
          aria-label="Primary navigation"
          className="bg-white shadow-[0px_2px_7px_rgba(112,120,129,0.15)] flex items-center justify-center gap-1 h-[50px] px-2 sm:px-3 rounded-full shrink-0"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`font-jakarta font-bold text-[14px] sm:text-[16px] leading-[24px] px-3.5 sm:px-5 py-2 rounded-full transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#2C5F14] text-white shadow-sm min-w-[96px] sm:min-w-[120px]'
                    : 'text-[#0C2443] hover:text-[#2C5F14] hover:bg-[#2C5F14]/5'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Model Selector Dropdown + AR/FR Language Switcher */}
        <div className="flex items-center justify-end gap-3 sm:gap-5 lg:gap-[32px] min-w-[120px] lg:min-w-[340px]">
          <div className="relative hidden md:block" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setModelOpen((prev) => !prev)}
              className="bg-[#2C5F14] hover:bg-[#234C10] text-white h-[50px] min-w-[175px] px-5 rounded-[40px] flex items-center justify-center gap-3 transition-colors cursor-pointer"
              aria-expanded={modelOpen}
              aria-haspopup="listbox"
            >
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  apiOnline ? 'bg-[#86EFAC] shadow-[0_0_8px_#86EFAC]' : 'bg-[#FBBF24]'
                }`}
                title={apiOnline ? t.models.apiLive : t.models.apiDemo}
              />
              <span className="font-jakarta font-semibold text-[15px] leading-[24px] whitespace-nowrap">
                {modelMode === 'cloud' ? t.models.cloud : t.models.local}
              </span>
              <span className="flex h-[9.25px] w-[15px] items-center justify-center shrink-0">
                <span
                  className={`flex-none transition-transform duration-200 ${
                    modelOpen ? '-rotate-90' : 'rotate-90'
                  }`}
                >
                  <img
                    src="/assets/chevron-down-white.svg"
                    alt=""
                    width={9}
                    height={15}
                    className="w-[9.25px] h-[15px]"
                  />
                </span>
              </span>
            </button>

            {modelOpen && (
              <div
                role="listbox"
                className="absolute end-0 mt-2 w-[272px] bg-white rounded-2xl border border-[#E6E5DF] shadow-[0px_10px_30px_rgba(12,36,67,0.12)] p-2 z-50"
              >
                {(['cloud', 'local'] as const).map((mode) => {
                  const selected = modelMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        onChangeModel(mode);
                        setModelOpen(false);
                      }}
                      className={`w-full text-start px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                        selected ? 'bg-[#F2F5EC] text-[#2C5F14]' : 'hover:bg-[#FAF9F6] text-[#1E293B]'
                      }`}
                    >
                      <div>
                        <div className="font-jakarta font-semibold text-[14px]">
                          {mode === 'cloud' ? t.models.cloud : t.models.local}
                        </div>
                        <div className="font-ibm text-[11.5px] text-[#6E7469] mt-0.5">
                          {mode === 'cloud' ? t.models.cloudDesc : t.models.localDesc}
                        </div>
                      </div>
                      {selected && (
                        <span className="mt-1 w-2.5 h-2.5 rounded-full bg-[#2C5F14] shrink-0" />
                      )}
                    </button>
                  );
                })}
                <div className="mt-1.5 pt-2 px-3 pb-1 border-t border-[#EFECE6] space-y-1">
                  <div className="flex items-center gap-2 text-[11px] font-ibm text-[#1E293B]">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        apiOnline ? 'bg-[#2C5F14]' : 'bg-[#B8862D]'
                      }`}
                    />
                    <span className="font-medium">
                      {apiOnline ? t.models.apiLive : t.models.apiDemo}
                    </span>
                  </div>
                  {healthStats && (
                    <div className="text-[11px] font-ibm text-[#6E7469] ps-4">
                      {t.models.corpusLiveStats(healthStats.issues, healthStats.passages)}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Language Switcher Pill (AR | FR) */}
          <div
            role="group"
            aria-label="Language switcher"
            className="bg-white shadow-[0px_2px_7px_rgba(112,120,129,0.15)] flex items-center justify-center gap-1 h-[50px] px-2 rounded-full shrink-0"
          >
            {(['ar', 'fr'] as const).map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`font-jakarta font-bold text-[15px] sm:text-[16px] leading-[24px] w-[54px] sm:w-[62px] h-[42px] rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-[#2C5F14] text-white shadow-sm'
                      : 'text-[#0C2443] hover:text-[#2C5F14]'
                  }`}
                  aria-pressed={active}
                >
                  {code.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
