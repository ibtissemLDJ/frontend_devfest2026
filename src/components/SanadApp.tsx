'use client';

import { useEffect, useRef, useState } from 'react';
import { DemanderView } from '@/components/DemanderView';
import { HistorySidebar } from '@/components/HistorySidebar';
import { HomeView } from '@/components/HomeView';
import { Navbar } from '@/components/Navbar';
import { ProofPanel } from '@/components/ProofPanel';
import { RedigerView } from '@/components/RedigerView';
import { VerifierView } from '@/components/VerifierView';
import { TRANSLATIONS } from '@/i18n/translations';
import {
  ANSWERS_DB,
  buildSampleAnswersJson,
  DEFAULT_ASK_MESSAGES,
  INITIAL_SESSIONS,
  routeQuestionLocal,
  SanadAPI,
  SOURCES,
} from '@/services/sanadApi';
import type {
  ActiveView,
  AskMessage,
  ChatSession,
  DraftParams,
  FindingStatus,
  HistoryCategory,
  Language,
  LocalizedText,
  ModelMode,
  SourceId,
} from '@/types/sanad';

export function SanadApp() {
  const [lang, setLang] = useState<Language>('fr');
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [modelMode, setModelMode] = useState<ModelMode>('cloud');
  const [apiOnline, setApiOnline] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Sessions & History
  const [sessions, setSessions] = useState<ChatSession[]>(INITIAL_SESSIONS);
  const [activeSessionId, setActiveSessionId] = useState<string>('ask-session-1');

  // Proof Panel State
  const [curSrc, setCurSrc] = useState<SourceId>('s18');
  const [proofOverlayOpen, setProofOverlayOpen] = useState(false);
  const [showJsonModal, setShowJsonModal] = useState(false);

  // Demander (Ask) State
  const [messages, setMessages] = useState<AskMessage[]>(DEFAULT_ASK_MESSAGES);
  const [inputTxt, setInputTxt] = useState('');

  // Verifier (Check) State
  const [fileName, setFileName] = useState('Contrat_travail_SARL_Exemple.pdf');
  const [stepsDone, setStepsDone] = useState(5);
  const [findingStatus, setFindingStatus] = useState<FindingStatus[]>([
    'pending',
    'pending',
    'pending',
  ]);

  // Rediger (Draft) State — defaults to 9 trial months matching Figma Final UI
  const [draftParams, setDraftParams] = useState<DraftParams>({
    role: 'Développeur web',
    city: 'Oran',
    trialMonths: 9,
    weeklyHours: 40,
    salary: '85 000 DA',
  });
  const [roleEdited, setRoleEdited] = useState(false);
  const [cityEdited, setCityEdited] = useState(false);
  const [salaryEdited, setSalaryEdited] = useState(false);

  // Toast Notification
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef<number | null>(null);

  const t = TRANSLATIONS[lang];
  const isRTL = lang === 'ar';

  // Sync HTML lang, dir, and page title
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.title = t.appTitle;
  }, [lang, isRTL, t.appTitle]);

  // Check backend health once on mount
  useEffect(() => {
    void SanadAPI.checkHealth().then(setApiOnline);
  }, []);

  const notify = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(''), 2200);
  };

  const copyText = (text: string, feedback?: string) => {
    const done = () => notify(feedback || t.proof.copied);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(done);
      return;
    }
    try {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      done();
    } catch {
      done();
    }
  };

  const handleSelectView = (view: ActiveView) => {
    setActiveView(view);
    setProofOverlayOpen(false);
    if (view !== 'home') {
      const matching = sessions.find((s) => s.category === view);
      if (matching && !sessions.some((s) => s.id === activeSessionId && s.category === view)) {
        setActiveSessionId(matching.id);
      }
    }
  };

  const handleOpenCitation = (srcId: SourceId) => {
    if (!SOURCES[srcId]) return;
    setCurSrc(srcId);
    setProofOverlayOpen(true);
  };

  const handleSelectCategory = (cat: HistoryCategory) => {
    setActiveView(cat);
    setProofOverlayOpen(false);
    const first = sessions.find((s) => s.category === cat);
    if (first) {
      handleSelectSession(first);
    }
  };

  const handleSelectSession = (session: ChatSession) => {
    setActiveSessionId(session.id);
    setActiveView(session.category);
    setProofOverlayOpen(false);

    if (session.category === 'demander') {
      setMessages(session.messages || []);
    } else if (session.category === 'verifier') {
      if (session.fileName) setFileName(session.fileName);
      setFindingStatus(['pending', 'pending', 'pending']);
      setStepsDone(5);
    } else if (session.category === 'rediger' && session.draftPreset) {
      setDraftParams((prev) => ({ ...prev, ...session.draftPreset }));
      setRoleEdited(Boolean(session.draftPreset.role && session.id !== 'draft-session-1'));
      setCityEdited(Boolean(session.draftPreset.city && session.id !== 'draft-session-1'));
      setSalaryEdited(Boolean(session.draftPreset.salary && session.id !== 'draft-session-1'));
    }
  };

  const handleCreateNewSession = (cat: HistoryCategory) => {
    const newId = `${cat}-${Date.now()}`;
    if (cat === 'demander') {
      const newSession: ChatSession = {
        id: newId,
        category: 'demander',
        title: { fr: 'Nouvelle consultation', ar: 'استشارة جديدة' },
        timeAgo: { fr: 'À l’instant', ar: 'الآن' },
        messages: [],
      };
      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(newId);
      setMessages([]);
      setActiveView('demander');
    } else if (cat === 'verifier') {
      const newSession: ChatSession = {
        id: newId,
        category: 'verifier',
        title: { fr: 'Nouvel audit de contrat', ar: 'تدقيق عقد جديد' },
        timeAgo: { fr: 'À l’instant', ar: 'الآن' },
        fileName: 'Nouveau_Contrat_CDI.pdf',
      };
      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(newId);
      setFileName('Nouveau_Contrat_CDI.pdf');
      setFindingStatus(['pending', 'pending', 'pending']);
      setActiveView('verifier');
      triggerRerun();
    } else {
      const newSession: ChatSession = {
        id: newId,
        category: 'rediger',
        title: { fr: 'Nouveau brouillon CDI', ar: 'مسودّة عقد جديدة' },
        timeAgo: { fr: 'À l’instant', ar: 'الآن' },
        draftPreset: {
          role: t.draft.defaultRole,
          city: t.draft.defaultCity,
          trialMonths: 6,
          weeklyHours: 40,
          salary: t.draft.defaultSalary,
        },
      };
      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(newId);
      setDraftParams({
        role: t.draft.defaultRole,
        city: t.draft.defaultCity,
        trialMonths: 6,
        weeklyHours: 40,
        salary: t.draft.defaultSalary,
      });
      setRoleEdited(false);
      setCityEdited(false);
      setSalaryEdited(false);
      setActiveView('rediger');
    }
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (activeSessionId === id) {
        const next = remaining.find((s) => s.category === activeView);
        if (next) {
          setActiveSessionId(next.id);
          if (next.category === 'demander') setMessages(next.messages || []);
        } else {
          setMessages([]);
        }
      }
      return remaining;
    });
  };

  const syncCurrentMessagesToSession = (nextMessages: AskMessage[], firstQuery?: string) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== activeSessionId || s.category !== 'demander') return s;
        const shouldRename =
          firstQuery &&
          (s.title.fr === 'Nouvelle consultation' || s.title.ar === 'استشارة جديدة');
        return {
          ...s,
          messages: nextMessages,
          title: shouldRename ? { fr: firstQuery, ar: firstQuery } : s.title,
        };
      })
    );
  };

  const submitQuestion = async (rawTxt: string | null, pair: LocalizedText | null = null) => {
    const queryStr = pair ? pair[lang] : (rawTxt ?? '').trim();
    if (!queryStr) return;

    const uId = `u-${Date.now()}`;
    const wId = `w-${Date.now()}`;

    const appended: AskMessage[] = [
      ...messages,
      { id: uId, role: 'user', text: pair || queryStr },
      { id: wId, role: 'loading', step: 0 },
    ];
    setMessages(appended);
    setInputTxt('');

    if (apiOnline) {
      try {
        const res = await SanadAPI.ask(queryStr, modelMode, lang);
        const resolved = appended.map((m) =>
          m.id === wId
            ? ({
                id: `a-${Date.now()}`,
                role: 'assistant',
                livePayload: res,
                originalQuestion: pair || queryStr,
              } as AskMessage)
            : m
        );
        setMessages(resolved);
        syncCurrentMessagesToSession(resolved, queryStr);
        return;
      } catch {
        // Transparent fallback to local JORADP engine
      }
    }

    let step = 0;
    const interval = window.setInterval(() => {
      step += 1;
      if (step < 3) {
        setMessages((prev) => prev.map((m) => (m.id === wId ? { ...m, step } : m)));
      } else {
        window.clearInterval(interval);
        const ansKey = routeQuestionLocal(queryStr);
        const firstCite = ANSWERS_DB[ansKey].citations[0];
        if (firstCite) setCurSrc(firstCite);

        setMessages((prev) => {
          const finalMsgs = prev.map((m) =>
            m.id === wId
              ? ({
                  id: `a-${Date.now()}`,
                  role: 'assistant',
                  answerKey: ansKey,
                  originalQuestion: pair || queryStr,
                } as AskMessage)
              : m
          );
          syncCurrentMessagesToSession(finalMsgs, queryStr);
          return finalMsgs;
        });
      }
    }, 320);
  };

  const triggerRerun = () => {
    setStepsDone(0);
    let s = 0;
    const iv = window.setInterval(() => {
      s += 1;
      setStepsDone(s);
      if (s >= 5) window.clearInterval(iv);
    }, 300);
  };

  const handleUploadDocument = (file: File, switchToCheck = false) => {
    setFileName(file.name);
    setFindingStatus(['pending', 'pending', 'pending']);
    if (switchToCheck) setActiveView('verifier');
    const newId = `check-${Date.now()}`;
    setSessions((prev) => [
      {
        id: newId,
        category: 'verifier',
        title: { fr: file.name, ar: file.name },
        timeAgo: { fr: 'À l’instant', ar: 'الآن' },
        fileName: file.name,
      },
      ...prev,
    ]);
    setActiveSessionId(newId);
    triggerRerun();

    if (apiOnline) {
      void SanadAPI.checkDocument(file, modelMode, lang).catch(() => {
        // Fallback silently to local audit trace
      });
    }
  };

  const handleChangeDraftParams = (
    next: Partial<DraftParams>,
    editedField?: 'role' | 'city' | 'salary'
  ) => {
    if (editedField === 'role') setRoleEdited(true);
    if (editedField === 'city') setCityEdited(true);
    if (editedField === 'salary') setSalaryEdited(true);
    setDraftParams((prev) => ({ ...prev, ...next }));
  };

  const currentHistoryCategory: HistoryCategory =
    activeView === 'home' ? 'demander' : activeView;

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="min-h-screen bg-white text-[#1E293B] flex flex-col selection:bg-[#CDFFB8] selection:text-[#0A1D02]"
    >
      <Navbar
        t={t}
        lang={lang}
        activeView={activeView}
        modelMode={modelMode}
        apiOnline={apiOnline}
        onSelectView={handleSelectView}
        onChangeLang={setLang}
        onChangeModel={setModelMode}
        onToggleMobileSidebar={
          activeView !== 'home' ? () => setMobileSidebarOpen((v) => !v) : undefined
        }
      />

      {activeView === 'home' ? (
        <HomeView t={t} onSelectView={handleSelectView} />
      ) : (
        <div className="flex-1 flex w-full max-w-[1440px] mx-auto relative">
          {/* Left History Sidebar */}
          <HistorySidebar
            t={t}
            lang={lang}
            activeCategory={currentHistoryCategory}
            sessions={sessions}
            activeSessionId={activeSessionId}
            apiOnline={apiOnline}
            onSelectCategory={handleSelectCategory}
            onSelectSession={handleSelectSession}
            onCreateNewSession={handleCreateNewSession}
            onDeleteSession={handleDeleteSession}
            onOpenJsonInspector={() => setShowJsonModal(true)}
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
          />

          {/* Active Workspace View */}
          {activeView === 'demander' && (
            <DemanderView
              t={t}
              lang={lang}
              messages={messages}
              inputTxt={inputTxt}
              curSrc={curSrc}
              onChangeInput={setInputTxt}
              onSubmitQuestion={(raw, pair) => void submitQuestion(raw, pair)}
              onUploadFileToCheck={(file) => handleUploadDocument(file, true)}
              onOpenCitation={handleOpenCitation}
            />
          )}

          {activeView === 'verifier' && (
            <VerifierView
              t={t}
              lang={lang}
              fileName={fileName}
              stepsDone={stepsDone}
              findingStatus={findingStatus}
              curSrc={curSrc}
              proofOpen={proofOverlayOpen}
              onSetFindingStatus={(idx, status) =>
                setFindingStatus((prev) => prev.map((v, i) => (i === idx ? status : v)))
              }
              onUploadDocument={(file) => handleUploadDocument(file, false)}
              onRerun={triggerRerun}
              onOpenCitation={handleOpenCitation}
              onCopy={copyText}
            />
          )}

          {activeView === 'rediger' && (
            <RedigerView
              t={t}
              lang={lang}
              params={draftParams}
              roleEdited={roleEdited}
              cityEdited={cityEdited}
              salaryEdited={salaryEdited}
              curSrc={curSrc}
              proofOpen={proofOverlayOpen}
              onChangeParams={handleChangeDraftParams}
              onOpenCitation={handleOpenCitation}
              onCopy={copyText}
            />
          )}

          {/* Right Official Proof Panel (docked on Demander desktop, slide-over on others/mobile) */}
          <ProofPanel
            sourceId={curSrc}
            lang={lang}
            docked={activeView === 'demander'}
            isOpen={proofOverlayOpen}
            onClose={() => setProofOverlayOpen(false)}
            onCopy={copyText}
            showJsonModal={showJsonModal}
            onCloseJsonModal={() => setShowJsonModal(false)}
            sampleJson={buildSampleAnswersJson(lang)}
          />
        </div>
      )}

      {/* Toast Feedback */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#1C211B] text-white font-ibm text-[12.5px] font-medium shadow-lg"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
