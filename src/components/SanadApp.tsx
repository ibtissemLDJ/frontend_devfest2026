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
  DEFAULT_CHECK_DOCUMENT,
  INITIAL_SESSIONS,
  routeQuestionLocal,
  SanadAPI,
  SanadApiError,
  SOURCES,
} from '@/services/sanadApi';
import type {
  ActiveView,
  ApiFinding,
  AskMessage,
  AskResponse,
  ChatSession,
  DraftParams,
  DraftResponse,
  FindingStatus,
  HealthResponse,
  HistoryCategory,
  Language,
  LiveProofItem,
  LocalizedText,
  ModelMode,
  SourceId,
} from '@/types/sanad';

export function SanadApp() {
  const [lang, setLang] = useState<Language>('fr');
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [modelMode, setModelMode] = useState<ModelMode>('cloud');
  const [healthStats, setHealthStats] = useState<HealthResponse | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Sessions & History
  const [sessions, setSessions] = useState<ChatSession[]>(INITIAL_SESSIONS);
  const [activeSessionId, setActiveSessionId] = useState<string>('ask-session-1');

  // Proof Panel State (local demo source OR live backend citation/finding)
  const [curSrc, setCurSrc] = useState<SourceId>('s18');
  const [liveProof, setLiveProof] = useState<LiveProofItem | null>(null);
  const [proofOverlayOpen, setProofOverlayOpen] = useState(false);
  const [showJsonModal, setShowJsonModal] = useState(false);

  // Demander (Ask) State
  const [messages, setMessages] = useState<AskMessage[]>(DEFAULT_ASK_MESSAGES);
  const [inputTxt, setInputTxt] = useState('');
  const [liveAskHistory, setLiveAskHistory] = useState<AskResponse[]>([]);

  // Verifier (Check) State
  const [fileName, setFileName] = useState('Contrat_travail_SARL_Exemple.pdf');
  const [documentText, setDocumentText] = useState<string>(DEFAULT_CHECK_DOCUMENT.fr);
  const [docEdited, setDocEdited] = useState(false);
  const [stepsDone, setStepsDone] = useState(5);
  const [isCheckingLive, setIsCheckingLive] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [liveFindings, setLiveFindings] = useState<ApiFinding[] | null>(null);
  const [findingStatus, setFindingStatus] = useState<FindingStatus[]>([
    'pending',
    'pending',
    'pending',
  ]);

  // Rediger (Draft) State — defaults to 9 trial months matching Figma Final UI
  const [draftParams, setDraftParams] = useState<DraftParams>({
    docType: 'Contrat de travail à durée indéterminée (CDI)',
    objet:
      'Contrat de travail algérien précisant la période d’essai, la durée légale hebdomadaire, le congé annuel rémunéré et la protection des droits du salarié.',
    role: 'Développeur web',
    city: 'Oran',
    trialMonths: 9,
    weeklyHours: 40,
    salary: '85 000 DA',
  });
  const [docTypeEdited, setDocTypeEdited] = useState(false);
  const [objetEdited, setObjetEdited] = useState(false);
  const [roleEdited, setRoleEdited] = useState(false);
  const [cityEdited, setCityEdited] = useState(false);
  const [salaryEdited, setSalaryEdited] = useState(false);
  const [isDraftingLive, setIsDraftingLive] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [liveDraftResult, setLiveDraftResult] = useState<DraftResponse | null>(null);

  // Toast Notification
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef<number | null>(null);

  const t = TRANSLATIONS[lang];
  const isRTL = lang === 'ar';
  const apiOnline = Boolean(healthStats);

  // Sync HTML lang, dir, page title, and default check sample if unedited
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.title = t.appTitle;
    if (!docEdited) {
      setDocumentText(DEFAULT_CHECK_DOCUMENT[lang]);
    }
  }, [lang, isRTL, t.appTitle, docEdited]);

  // Check backend health (`GET /api/health`) on mount
  useEffect(() => {
    void SanadAPI.checkHealth().then(setHealthStats);
  }, []);

  const notify = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(''), 2400);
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
    setLiveProof(null);
    setCurSrc(srcId);
    setProofOverlayOpen(true);
  };

  const handleOpenLiveProof = (proof: LiveProofItem) => {
    setLiveProof(proof);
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
      if (session.documentText) {
        setDocumentText(session.documentText);
        setDocEdited(true);
      }
      setLiveFindings(null);
      setCheckError(null);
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
        fileName: 'Nouveau_Contrat_CDI.txt',
      };
      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(newId);
      setFileName('Nouveau_Contrat_CDI.txt');
      setLiveFindings(null);
      setCheckError(null);
      setFindingStatus(['pending', 'pending', 'pending']);
      setActiveView('verifier');
      triggerDemoRerun();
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
      setDraftParams((prev) => ({
        ...prev,
        role: t.draft.defaultRole,
        city: t.draft.defaultCity,
        trialMonths: 6,
        weeklyHours: 40,
        salary: t.draft.defaultSalary,
      }));
      setRoleEdited(false);
      setCityEdited(false);
      setSalaryEdited(false);
      setLiveDraftResult(null);
      setDraftError(null);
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

  // ============================================================================
  // 1. POST /api/ask  (90s timeout, fallback to local JORADP demo if offline)
  // ============================================================================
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

    // Re-check health if not yet detected (in case backend was started after page load)
    let online = apiOnline;
    if (!online) {
      const freshHealth = await SanadAPI.checkHealth();
      if (freshHealth) {
        setHealthStats(freshHealth);
        online = true;
      }
    }

    if (online) {
      // Animate progress steps while awaiting LLM response (up to 90s)
      let progressStep = 0;
      const progressTimer = window.setInterval(() => {
        progressStep = Math.min(progressStep + 1, 2);
        setMessages((prev) =>
          prev.map((m) => (m.id === wId ? { ...m, step: progressStep } : m))
        );
      }, 900);

      try {
        const res = await SanadAPI.ask(queryStr, lang);
        window.clearInterval(progressTimer);

        setLiveAskHistory((prev) => [...prev, res]);
        if (!res.refused && res.citations.length > 0) {
          setLiveProof({
            article: res.citations[0].article,
            citation: res.citations[0].text,
            passageId: res.passages?.[0],
            lang: res.lang === 'AR' ? 'ar' : 'fr',
          });
        }

        setMessages((prev) => {
          const resolved = prev.map((m) =>
            m.id === wId
              ? ({
                  id: `a-${Date.now()}`,
                  role: 'assistant',
                  livePayload: res,
                  originalQuestion: pair || queryStr,
                } as AskMessage)
              : m
          );
          syncCurrentMessagesToSession(resolved, queryStr);
          return resolved;
        });
        return;
      } catch (err) {
        window.clearInterval(progressTimer);
        if (err instanceof SanadApiError && err.status !== 0) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === wId
                ? ({
                    id: `err-${Date.now()}`,
                    role: 'assistant',
                    errorMessage: err.message,
                  } as AskMessage)
                : m
            )
          );
          return;
        }
        // Network unreachable -> fall back transparently to local demo
        setHealthStats(null);
      }
    }

    // Local demo fallback when backend is offline
    let step = 0;
    const interval = window.setInterval(() => {
      step += 1;
      if (step < 3) {
        setMessages((prev) => prev.map((m) => (m.id === wId ? { ...m, step } : m)));
      } else {
        window.clearInterval(interval);
        const ansKey = routeQuestionLocal(queryStr);
        const firstCite = ANSWERS_DB[ansKey].citations[0];
        if (firstCite) {
          setLiveProof(null);
          setCurSrc(firstCite);
        }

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

  // ============================================================================
  // 2. POST /api/check  (180s timeout, JSON { document })
  // ============================================================================
  const triggerDemoRerun = () => {
    setStepsDone(0);
    let s = 0;
    const iv = window.setInterval(() => {
      s += 1;
      setStepsDone(s);
      if (s >= 5) window.clearInterval(iv);
    }, 300);
  };

  const runLiveCheck = async (docToCheck: string) => {
    const cleanDoc = docToCheck.trim();
    if (!cleanDoc) return;

    let online = apiOnline;
    if (!online) {
      const freshHealth = await SanadAPI.checkHealth();
      if (freshHealth) {
        setHealthStats(freshHealth);
        online = true;
      }
    }

    if (!online) {
      setLiveFindings(null);
      setCheckError(null);
      setFindingStatus(['pending', 'pending', 'pending']);
      triggerDemoRerun();
      return;
    }

    setIsCheckingLive(true);
    setCheckError(null);
    setStepsDone(1);

    let s = 1;
    const progressTimer = window.setInterval(() => {
      s = Math.min(s + 1, 4);
      setStepsDone(s);
    }, 2500);

    try {
      const res = await SanadAPI.checkDocument(cleanDoc);
      window.clearInterval(progressTimer);
      setStepsDone(5);
      setLiveFindings(res.findings);
      setFindingStatus(res.findings.map(() => 'pending'));
    } catch (err) {
      window.clearInterval(progressTimer);
      setStepsDone(5);
      if (err instanceof SanadApiError && err.status !== 0) {
        setCheckError(err.message);
      } else {
        setHealthStats(null);
        setLiveFindings(null);
        setFindingStatus(['pending', 'pending', 'pending']);
      }
    } finally {
      setIsCheckingLive(false);
    }
  };

  const handleUploadDocument = async (file: File, switchToCheck = false) => {
    setFileName(file.name);
    if (switchToCheck) setActiveView('verifier');

    let extractedText = documentText;
    try {
      const rawText = await file.text();
      // Only adopt extracted text if it looks like readable UTF-8 (e.g. .txt, .md, plain contract)
      const nonPrintableRatio =
        (rawText.match(/[\u0000-\u0008\u000E-\u001F\uFFFD]/g) || []).length /
        Math.max(1, rawText.length);
      if (rawText.trim().length > 20 && nonPrintableRatio < 0.05) {
        extractedText = rawText;
        setDocumentText(rawText);
        setDocEdited(true);
      }
    } catch {
      // Keep current contract text if binary read fails
    }

    const newId = `check-${Date.now()}`;
    setSessions((prev) => [
      {
        id: newId,
        category: 'verifier',
        title: { fr: file.name, ar: file.name },
        timeAgo: { fr: 'À l’instant', ar: 'الآن' },
        fileName: file.name,
        documentText: extractedText,
      },
      ...prev,
    ]);
    setActiveSessionId(newId);

    void runLiveCheck(extractedText);
  };

  // ============================================================================
  // 3. POST /api/draft  (180s timeout, JSON { type, objet })
  // ============================================================================
  const handleGenerateLiveDraft = async (type: string, objet: string) => {
    let online = apiOnline;
    if (!online) {
      const freshHealth = await SanadAPI.checkHealth();
      if (freshHealth) {
        setHealthStats(freshHealth);
        online = true;
      }
    }

    if (!online) {
      setDraftError(t.models.apiDemo + ' — ' + t.draft.apiErrorText);
      return;
    }

    setIsDraftingLive(true);
    setDraftError(null);
    try {
      const res = await SanadAPI.draftDocument(type, objet);
      setLiveDraftResult(res);
      if (!res.refused && res.citations.length > 0) {
        setLiveProof({
          article: res.citations[0].article,
          citation: res.citations[0].text,
          lang,
        });
      }
    } catch (err) {
      if (err instanceof SanadApiError && err.status === 501) {
        setDraftError(t.draft.unavailable501);
      } else {
        setDraftError(
          err instanceof Error ? `${t.draft.apiErrorText} (${err.message})` : t.draft.apiErrorText
        );
      }
    } finally {
      setIsDraftingLive(false);
    }
  };

  const handleChangeDraftParams = (
    next: Partial<DraftParams>,
    editedField?: 'docType' | 'objet' | 'role' | 'city' | 'salary'
  ) => {
    if (editedField === 'docType') setDocTypeEdited(true);
    if (editedField === 'objet') setObjetEdited(true);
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
        healthStats={healthStats}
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
          <HistorySidebar
            t={t}
            lang={lang}
            activeCategory={currentHistoryCategory}
            sessions={sessions}
            activeSessionId={activeSessionId}
            healthStats={healthStats}
            onSelectCategory={handleSelectCategory}
            onSelectSession={handleSelectSession}
            onCreateNewSession={handleCreateNewSession}
            onDeleteSession={handleDeleteSession}
            onOpenJsonInspector={() => setShowJsonModal(true)}
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
          />

          {activeView === 'demander' && (
            <DemanderView
              t={t}
              lang={lang}
              messages={messages}
              inputTxt={inputTxt}
              curSrc={curSrc}
              activeLiveProof={liveProof}
              onChangeInput={setInputTxt}
              onSubmitQuestion={(raw, pair) => void submitQuestion(raw, pair)}
              onUploadFileToCheck={(file) => void handleUploadDocument(file, true)}
              onOpenCitation={handleOpenCitation}
              onOpenLiveProof={handleOpenLiveProof}
            />
          )}

          {activeView === 'verifier' && (
            <VerifierView
              t={t}
              lang={lang}
              fileName={fileName}
              documentText={documentText}
              stepsDone={stepsDone}
              isCheckingLive={isCheckingLive}
              checkError={checkError}
              liveFindings={liveFindings}
              findingStatus={findingStatus}
              curSrc={curSrc}
              activeLiveProof={liveProof}
              proofOpen={proofOverlayOpen}
              onChangeDocumentText={(txt) => {
                setDocEdited(true);
                setDocumentText(txt);
              }}
              onRunAudit={(txt) => void runLiveCheck(txt ?? documentText)}
              onSetFindingStatus={(idx, status) =>
                setFindingStatus((prev) => prev.map((v, i) => (i === idx ? status : v)))
              }
              onUploadDocument={(file) => void handleUploadDocument(file, false)}
              onRerun={() => void runLiveCheck(documentText)}
              onOpenCitation={handleOpenCitation}
              onOpenLiveProof={handleOpenLiveProof}
              onCopy={copyText}
            />
          )}

          {activeView === 'rediger' && (
            <RedigerView
              t={t}
              lang={lang}
              params={draftParams}
              docTypeEdited={docTypeEdited}
              objetEdited={objetEdited}
              roleEdited={roleEdited}
              cityEdited={cityEdited}
              salaryEdited={salaryEdited}
              isDraftingLive={isDraftingLive}
              draftError={draftError}
              liveDraftResult={liveDraftResult}
              curSrc={curSrc}
              activeLiveProof={liveProof}
              proofOpen={proofOverlayOpen}
              onChangeParams={handleChangeDraftParams}
              onGenerateLiveDraft={(type, objet) => void handleGenerateLiveDraft(type, objet)}
              onOpenCitation={handleOpenCitation}
              onOpenLiveProof={handleOpenLiveProof}
              onCopy={copyText}
            />
          )}

          <ProofPanel
            sourceId={curSrc}
            liveProof={liveProof}
            lang={lang}
            docked={activeView === 'demander'}
            isOpen={proofOverlayOpen}
            onClose={() => setProofOverlayOpen(false)}
            onCopy={copyText}
            showJsonModal={showJsonModal}
            onCloseJsonModal={() => setShowJsonModal(false)}
            sampleJson={buildSampleAnswersJson(lang, liveAskHistory)}
          />
        </div>
      )}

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
