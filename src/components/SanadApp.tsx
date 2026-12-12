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
import { DEFAULT_ASK_MESSAGES, INITIAL_SESSIONS, SanadAPI } from '@/services/sanadApi';
import type {
  ActiveView,
  AnswerCitationRef,
  AnswerJsonItem,
  AskMessage,
  AuditFindingItem,
  ChatSession,
  CheckStats,
  CollectionStats,
  DraftParams,
  FindingStatus,
  HistoryCategory,
  Language,
  LiveDraftResponse,
  LiveProofCitation,
  LocalizedText,
  ModelMode,
} from '@/types/sanad';

export function SanadApp() {
  const [lang, setLang] = useState<Language>('fr');
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [modelMode, setModelMode] = useState<ModelMode>('cloud');
  const [apiOnline, setApiOnline] = useState(false);
  // Live collection evidence (/api/stats): dates, volumes and FR/AR split.
  const [collectionStats, setCollectionStats] = useState<CollectionStats | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Sessions & History
  const [sessions, setSessions] = useState<ChatSession[]>(INITIAL_SESSIONS);
  const [activeSessionId, setActiveSessionId] = useState<string>('ask-session-1');

  // Proof Panel State
  const [proofOverlayOpen, setProofOverlayOpen] = useState(false);
  const [showJsonModal, setShowJsonModal] = useState(false);
  // Last live answer, shown by the answers.json inspector (no canned payload).
  const [liveAnswerJson, setLiveAnswerJson] = useState<AnswerJsonItem[]>([]);

  // Demander (Ask) State
  const [messages, setMessages] = useState<AskMessage[]>(DEFAULT_ASK_MESSAGES);
  const [inputTxt, setInputTxt] = useState('');
  // Source shown in the side document for the live answer (null = no answer yet).
  const [liveProof, setLiveProof] = useState<LiveProofCitation | null>(null);

  // Verifier (Check) State — starts empty: nothing is audited until an upload.
  const [fileName, setFileName] = useState('');
  const [stepsDone, setStepsDone] = useState(0);
  const [findingStatus, setFindingStatus] = useState<FindingStatus[]>([]);
  // Live audit result from the FastAPI backend (always live, never bundled).
  const [liveFindings, setLiveFindings] = useState<AuditFindingItem[]>([]);
  const [liveConformClauses, setLiveConformClauses] = useState<string[]>([]);
  const [checkPending, setCheckPending] = useState(false);
  const [checkError, setCheckError] = useState(false);
  const [checkStats, setCheckStats] = useState<CheckStats | undefined>(undefined);
  // Last uploaded document, so "Relancer" really re-runs the backend audit.
  const lastAuditFile = useRef<File | null>(null);

  // Rediger (Draft) State — nothing is drafted until the user asks for it.
  const [draftParams, setDraftParams] = useState<DraftParams>({
    role: 'Développeur web',
    city: 'Oran',
    trialMonths: 6,
    weeklyHours: 40,
    salary: '85 000 DA',
  });
  const [draftResult, setDraftResult] = useState<LiveDraftResponse | null>(null);
  const [draftPending, setDraftPending] = useState(false);
  const [draftError, setDraftError] = useState(false);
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

  // Check backend health on mount, then keep polling so a backend started
  // after the frontend is picked up without a reload.
  useEffect(() => {
    let cancelled = false;
    const ping = () => {
      void SanadAPI.checkHealth().then((ok) => {
        if (!cancelled) setApiOnline(ok);
      });
      void SanadAPI.stats()
        .then((s) => {
          if (!cancelled) setCollectionStats(s);
        })
        .catch(() => {
          /* stats are evidence-only: leave the last known values */
        });
    };
    ping();
    const id = window.setInterval(ping, 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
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

  const handleOpenLiveCitation = (cite: AnswerCitationRef) => {
    setLiveProof({
      article: cite.article,
      text: cite.text,
      page: cite.page,
      url: cite.url,
      passage_id: cite.passage_id,
    });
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
    // Re-selecting the open session must not wipe a live audit/draft.
    if (session.id === activeSessionId) {
      setActiveView(session.category);
      return;
    }
    setActiveSessionId(session.id);
    setActiveView(session.category);
    setProofOverlayOpen(false);
    setLiveProof(null);

    if (session.category === 'demander') {
      setMessages(session.messages || []);
      setLiveAnswerJson([]);
    } else if (session.category === 'verifier') {
      setFileName(session.fileName ?? '');
      lastAuditFile.current = null;
      setCheckPending(false);
      setCheckError(false);
      setLiveFindings([]);
      setLiveConformClauses([]);
      setFindingStatus([]);
      setCheckStats(undefined);
      setStepsDone(0);
    } else if (session.category === 'rediger') {
      if (session.draftPreset) {
        setDraftParams((prev) => ({ ...prev, ...session.draftPreset }));
        setRoleEdited(Boolean(session.draftPreset.role && session.id !== 'draft-session-1'));
        setCityEdited(Boolean(session.draftPreset.city && session.id !== 'draft-session-1'));
        setSalaryEdited(Boolean(session.draftPreset.salary && session.id !== 'draft-session-1'));
      }
      setDraftResult(null);
      setDraftError(false);
      setDraftPending(false);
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
      setLiveProof(null);
      setLiveAnswerJson([]);
      setActiveView('demander');
    } else if (cat === 'verifier') {
      const newSession: ChatSession = {
        id: newId,
        category: 'verifier',
        title: { fr: 'Nouvel audit de contrat', ar: 'تدقيق عقد جديد' },
        timeAgo: { fr: 'À l’instant', ar: 'الآن' },
        fileName: '',
      };
      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(newId);
      setFileName('');
      lastAuditFile.current = null;
      setCheckPending(false);
      setCheckError(false);
      setLiveFindings([]);
      setLiveConformClauses([]);
      setFindingStatus([]);
      setCheckStats(undefined);
      setStepsDone(0);
      setActiveView('verifier');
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
      setDraftResult(null);
      setDraftError(false);
      setDraftPending(false);
      setActiveView('rediger');
    }
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (activeSessionId === id) {
        setCheckPending(false);
        setCheckError(false);
        setLiveFindings([]);
        setLiveConformClauses([]);
        setFindingStatus([]);
        setCheckStats(undefined);
        setStepsDone(0);
        setLiveProof(null);
        setDraftResult(null);
        setDraftError(false);
        setLiveAnswerJson([]);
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

    // Animate the retrieval steps while the backend works.
    let step = 0;
    const progress = window.setInterval(() => {
      step = step < 2 ? step + 1 : 0;
      setMessages((prev) =>
        prev.map((m) => (m.id === wId && m.role === 'loading' ? { ...m, step } : m))
      );
    }, 1400);

    try {
      if (!apiOnline) throw new Error('backend offline');
      const res = await SanadAPI.ask(queryStr, modelMode);

      setLiveAnswerJson([
        {
          id: res.id || `a-${Date.now()}`,
          answer: res.answer,
          refused: Boolean(res.refused),
          citations: res.citations ?? [],
          passages: res.passages ?? [],
        },
      ]);

      if (res.refused) {
        // The backend found no article to cite: honest abstention, no fake answer.
        setLiveProof(null);
        const refusedMsgs = appended.map((m) =>
          m.id === wId
            ? ({
                id: `a-${Date.now()}`,
                role: 'assistant',
                answerKey: 'no',
                originalQuestion: pair || queryStr,
              } as AskMessage)
            : m
        );
        setMessages(refusedMsgs);
        syncCurrentMessagesToSession(refusedMsgs, queryStr);
        return;
      }

      // The side document follows the answer: first cited article by default.
      const first = res.citations?.[0];
      setLiveProof(
        first
          ? {
              article: first.article,
              text: first.text,
              page: first.page,
              url: first.url,
              passage_id: first.passage_id,
            }
          : null
      );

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
    } catch (err) {
      // No static fallback: state the service is unavailable instead of
      // showing a canned answer that the backend never produced.
      console.warn('[Sanad] ask failed:', err);
      setLiveProof(null);
      setLiveAnswerJson([]);
      const errorMsgs = appended.map((m) =>
        m.id === wId
          ? ({
              id: `a-${Date.now()}`,
              role: 'assistant',
              errorText: {
                fr: TRANSLATIONS.fr.ask.unavailable,
                ar: TRANSLATIONS.ar.ask.unavailable,
              },
              originalQuestion: pair || queryStr,
            } as AskMessage)
          : m
      );
      setMessages(errorMsgs);
      syncCurrentMessagesToSession(errorMsgs, queryStr);
    } finally {
      window.clearInterval(progress);
    }
  };

  /** Runs the real backend audit. No demo findings on failure, only an error. */
  const runAudit = async (file: File) => {
    lastAuditFile.current = file;
    setCheckPending(true);
    setCheckError(false);
    setLiveFindings([]);
    setLiveConformClauses([]);
    setFindingStatus([]);
    setCheckStats(undefined);
    setStepsDone(0);

    // Advance the trace while the backend works; the last step completes on result.
    let step = 0;
    const progress = window.setInterval(() => {
      step = Math.min(step + 1, 3);
      setStepsDone(step);
    }, 1200);

    try {
      if (!apiOnline) throw new Error('backend offline');
      const res = await SanadAPI.checkDocument(file, modelMode, lang);
      const findings = res.findings ?? [];
      setLiveFindings(findings);
      setLiveConformClauses(res.conform_clauses ?? []);
      setFindingStatus(findings.map(() => 'pending'));
      setCheckStats(res.stats);
    } catch (err) {
      // No static fallback: the audit is unavailable, say so.
      console.warn('[Sanad] check failed:', err);
      setCheckError(true);
      setLiveFindings([]);
      setLiveConformClauses([]);
      setFindingStatus([]);
      setCheckStats(undefined);
    } finally {
      window.clearInterval(progress);
      setStepsDone(5);
      setCheckPending(false);
    }
  };

  const handleUploadDocument = (file: File, switchToCheck = false) => {
    setFileName(file.name);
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
    void runAudit(file);
  };

  const handleRerunAudit = () => {
    const file = lastAuditFile.current;
    if (file) void runAudit(file);
  };

  const handleGenerateDraft = async () => {
    if (draftPending) return;
    setDraftPending(true);
    setDraftError(false);
    try {
      if (!apiOnline) throw new Error('backend offline');
      const res = await SanadAPI.draftDocument(draftParams, modelMode, lang);
      setDraftResult(res);
      const first = res.citations?.[0];
      setLiveProof(
        first
          ? {
              article: first.article,
              text: first.text,
              page: first.page,
              url: first.url,
              passage_id: first.passage_id,
            }
          : null
      );
    } catch (err) {
      // No static fallback: the draft is unavailable, say so.
      console.warn('[Sanad] draft failed:', err);
      setDraftError(true);
      setDraftResult(null);
      setLiveProof(null);
    } finally {
      setDraftPending(false);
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
    // The brief changed: the previous draft no longer matches it.
    setDraftResult(null);
    setDraftError(false);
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
        <HomeView t={t} stats={collectionStats} onSelectView={handleSelectView} />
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
            stats={collectionStats}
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
              onChangeInput={setInputTxt}
              onSubmitQuestion={(raw, pair) => void submitQuestion(raw, pair)}
              onUploadFileToCheck={(file) => handleUploadDocument(file, true)}
              onOpenLiveCitation={handleOpenLiveCitation}
            />
          )}

          {activeView === 'verifier' && (
            <VerifierView
              t={t}
              lang={lang}
              fileName={fileName}
              stepsDone={stepsDone}
              findingStatus={findingStatus}
              findings={liveFindings}
              conformClauses={liveConformClauses}
              stats={checkStats}
              checkPending={checkPending}
              checkError={checkError}
              canRerun={Boolean(fileName)}
              onSetFindingStatus={(idx, status) =>
                setFindingStatus((prev) => prev.map((v, i) => (i === idx ? status : v)))
              }
              onUploadDocument={(file) => handleUploadDocument(file, false)}
              onRerun={handleRerunAudit}
              onCopy={copyText}
            />
          )}

          {activeView === 'rediger' && (
            <RedigerView
              t={t}
              params={draftParams}
              roleEdited={roleEdited}
              cityEdited={cityEdited}
              salaryEdited={salaryEdited}
              draft={draftResult}
              pending={draftPending}
              error={draftError}
              onChangeParams={handleChangeDraftParams}
              onGenerate={() => void handleGenerateDraft()}
              onOpenLiveCitation={handleOpenLiveCitation}
              onCopy={copyText}
            />
          )}

          {/* Right Official Proof Panel (docked on Demander desktop, slide-over on others/mobile) */}
          <ProofPanel
            sourceId="s18"
            lang={lang}
            docked={activeView === 'demander'}
            liveMode
            liveCitation={liveProof}
            isOpen={proofOverlayOpen}
            onClose={() => setProofOverlayOpen(false)}
            onCopy={copyText}
            showJsonModal={showJsonModal}
            onCloseJsonModal={() => setShowJsonModal(false)}
            sampleJson={liveAnswerJson}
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
