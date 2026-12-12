'use client';

import { useState } from 'react';
import type { SanadTranslations } from '@/i18n/translations';
import type {
  ChatSession,
  CollectionStats,
  HistoryCategory,
  Language,
} from '@/types/sanad';

interface HistorySidebarProps {
  t: SanadTranslations;
  lang: Language;
  activeCategory: HistoryCategory;
  sessions: ChatSession[];
  activeSessionId: string;
  apiOnline: boolean;
  stats?: CollectionStats | null;
  onSelectCategory: (cat: HistoryCategory) => void;
  onSelectSession: (session: ChatSession) => void;
  onCreateNewSession: (cat: HistoryCategory) => void;
  onDeleteSession: (id: string) => void;
  onOpenJsonInspector: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function HistorySidebar({
  t,
  lang,
  activeCategory,
  sessions,
  activeSessionId,
  apiOnline,
  stats,
  onSelectCategory,
  onSelectSession,
  onCreateNewSession,
  onDeleteSession,
  onOpenJsonInspector,
  mobileOpen,
  onCloseMobile,
}: HistorySidebarProps) {
  const [recentExpanded, setRecentExpanded] = useState(true);
  const [menuSessionId, setMenuSessionId] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);

  const filteredSessions = sessions.filter((s) => s.category === activeCategory);

  const tabs: { id: HistoryCategory; label: string }[] = [
    { id: 'demander', label: t.sidebar.tabs.demander },
    { id: 'verifier', label: t.sidebar.tabs.verifier },
    { id: 'rediger', label: t.sidebar.tabs.rediger },
  ];

  const sidebarContent = (
    <aside className="bg-white border-e border-[#E2E8F0]/70 flex flex-col justify-between h-full w-[293px] shrink-0 select-none">
      {/* Top section: Category Tabs + Recent Chats/Items */}
      <div className="flex flex-col min-h-0 flex-1 overflow-hidden">
        {/* Tab Group */}
        <div className="border-b border-[#E2E8F0] grid grid-cols-3 h-[48px] shrink-0">
          {tabs.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectCategory(tab.id)}
                className={`font-jakarta font-bold text-[15px] leading-[22px] tracking-[-0.112px] flex items-center justify-center px-2 h-full border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'border-[#2C5F14] text-[#1E293B]'
                    : 'border-transparent text-[#475569] hover:text-[#1E293B]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Collapsible Recent Section */}
        <div className="border-b border-[#E2E8F0] py-4 flex flex-col min-h-0 overflow-y-auto">
          <div className="flex items-center justify-between px-6 pb-2 pt-1 gap-2">
            <button
              type="button"
              onClick={() => setRecentExpanded((v) => !v)}
              className="flex items-center justify-between flex-1 gap-2 cursor-pointer text-start group"
            >
              <span className="font-jakarta font-bold text-[18px] leading-[24px] tracking-[-0.144px] text-[#1E293B]">
                {t.sidebar.recentHeader[activeCategory]}
              </span>
              <img
                src="/assets/icon-caret-down.svg"
                alt=""
                width={20}
                height={20}
                className={`w-[20px] h-[20px] shrink-0 transition-transform duration-200 ${
                  recentExpanded ? 'rotate-0' : '-rotate-90 rtl:rotate-90'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => {
                onCreateNewSession(activeCategory);
                onCloseMobile();
              }}
              title={t.sidebar.newSession}
              className="w-7 h-7 rounded-full border border-[#E2E8F0] hover:border-[#2C5F14] hover:bg-[#2C5F14] hover:text-white text-[#2C5F14] flex items-center justify-center text-base font-bold transition-colors cursor-pointer shrink-0"
            >
              +
            </button>
          </div>

          {recentExpanded && (
            <div className="flex flex-col mt-1">
              {filteredSessions.map((session) => {
                const isActive = session.id === activeSessionId;
                return (
                  <div
                    key={session.id}
                    className={`relative group flex items-center justify-between gap-2 px-6 py-3 min-h-[44px] transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#2C5F14]/[0.05] border-s-4 border-[#2C5F14] ps-[20px]'
                        : 'hover:bg-[#FAF9F6] border-s-4 border-transparent ps-[20px]'
                    }`}
                    onClick={() => {
                      onSelectSession(session);
                      setMenuSessionId(null);
                      onCloseMobile();
                    }}
                  >
                    <p className="font-jakarta font-medium text-[15px] leading-[22px] tracking-[-0.112px] text-[#1E293B] truncate flex-1">
                      {session.title[lang]}
                    </p>

                    {isActive ? (
                      <div className="relative shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenuSessionId((cur) => (cur === session.id ? null : session.id));
                          }}
                          className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-[#2C5F14]/10 cursor-pointer"
                          aria-label="Session options"
                        >
                          <img
                            src="/assets/icon-dots-three.svg"
                            alt=""
                            width={24}
                            height={24}
                            className="w-[22px] h-[22px]"
                          />
                        </button>
                        {menuSessionId === session.id && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute end-0 top-7 w-36 bg-white border border-[#E6E5DF] rounded-xl shadow-lg py-1 z-30"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteSession(session.id);
                                setMenuSessionId(null);
                              }}
                              className="w-full text-start px-3 py-1.5 text-xs font-ibm text-[#9E1C2E] hover:bg-[#FBECEE] cursor-pointer"
                            >
                              {t.sidebar.deleteSession}
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="font-jakarta font-medium text-[13px] leading-[20px] tracking-[-0.084px] text-[#94A3B8] shrink-0">
                        {session.timeAgo[lang]}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Profile Footer */}
      <div className="relative px-6 py-5 border-t border-[#E2E8F0]/70 shrink-0">
        {profileOpen && (
          <div className="absolute bottom-[84px] inset-x-4 bg-white border border-[#E6E5DF] rounded-2xl shadow-lg p-3.5 space-y-2.5 z-30">
            <div className="text-[11px] font-ibm text-[#6E7469] leading-relaxed">
              {stats ? (
                <>
                  <div className="font-medium text-[#1E293B]">
                    {stats.issues} {t.collection.issues} · {stats.textes}{' '}
                    {t.collection.textes}
                  </div>
                  <div>
                    FR {stats.by_lang.FR ?? 0} · AR {stats.by_lang.AR ?? 0}
                    {stats.date_min && stats.date_max
                      ? ` · ${stats.date_min} → ${stats.date_max}`
                      : ''}
                  </div>
                </>
              ) : (
                t.collection.loading
              )}
            </div>
            <div className="flex items-center gap-2 text-[11px] font-ibm text-[#1E293B]">
              <span
                className={`w-2 h-2 rounded-full ${apiOnline ? 'bg-[#2C5F14]' : 'bg-[#B8862D]'}`}
              />
              <span>{apiOnline ? t.models.apiLive : t.models.apiDemo}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                onOpenJsonInspector();
              }}
              className="w-full text-start px-3 py-1.5 rounded-lg bg-[#F2F5EC] hover:bg-[#E5ECD6] text-[#2C5F14] font-ibm font-medium text-xs transition-colors cursor-pointer"
            >
              {t.sidebar.inspectJson}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setProfileOpen((v) => !v)}
          className="w-full flex items-center justify-between gap-3 cursor-pointer group focus:outline-none"
        >
          <div className="flex items-center gap-3">
            <img
              src="/assets/avatar-ibtissem.png"
              alt={t.sidebar.userName}
              width={48}
              height={48}
              className="w-[48px] h-[48px] rounded-full object-cover shrink-0"
            />
            <span className="font-jakarta font-bold text-[16px] leading-[22px] tracking-[-0.112px] text-[#1E293B]">
              {t.sidebar.userName}
            </span>
          </div>
          <span className="w-[44px] h-[44px] rounded-full flex items-center justify-center group-hover:bg-[#F2F5EC] transition-colors shrink-0">
            <span className="-rotate-90 rtl:rotate-90 flex-none">
              <img
                src="/assets/icon-arrow-right-user.svg"
                alt=""
                width={24}
                height={24}
                className="w-[24px] h-[24px]"
              />
            </span>
          </span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop docked sidebar */}
      <div className="hidden lg:block h-[calc(100vh-80px)] sticky top-[80px] shrink-0">
        {sidebarContent}
      </div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full shadow-2xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
