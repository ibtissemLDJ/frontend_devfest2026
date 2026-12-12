import { TRANSLATIONS } from '@/i18n/translations';
import type {
  AnswerKey,
  AskMessage,
  AuditFindingItem,
  BackendAskResponse,
  BackendCheckFileResponse,
  BackendDraftResponse,
  BackendFinding,
  BackendPassage,
  ChatSession,
  CollectionStats,
  DraftParams,
  FindingKind,
  Language,
  LawDefinition,
  LawId,
  LiveAskResponse,
  LiveCheckResponse,
  LiveDraftResponse,
  ModelMode,
  SourceId,
  SourcePassage,
} from '@/types/sanad';

export const API_BASE_URL: string =
  (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '') || 'http://localhost:8000';

/** The backend enum is case-sensitive: "FR" | "AR" (lowercase is rejected 422). */
export function toBackendLang(lang: Language): 'FR' | 'AR' {
  return lang === 'ar' ? 'AR' : 'FR';
}

/** The answer must be in the language of the question, not of the UI. */
function questionLang(text: string): 'FR' | 'AR' {
  return /[؀-ۿ]/.test(text) ? 'AR' : 'FR';
}

async function fetchWithTimeout(
  input: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

/**
 * Backend findings are French, single-language strings. The demo UI expects
 * bilingual LocalizedText, so the same string is shown in both languages.
 * `src` is only set when the passage happens to be one of the bundled extracts
 * (the backend corpus has 120k+ passages with JORADP ids of its own).
 */
function mapBackendFinding(f: BackendFinding, index: number): AuditFindingItem {
  const kind: FindingKind = f.type === 'manquant' ? 'missing' : 'illegal';
  const localSrc = Object.values(SOURCES).find((s) => s.passageId === f.passage_id)?.id;
  const clause = (f.clause || '').trim();
  const explanation = (f.explanation || '').trim();
  const fix = (f.fix || '').trim();
  const requirement = (f.requirement || '').trim();

  return {
    id: `live-${index}-${f.passage_id || 'x'}`,
    kind,
    src: localSrc,
    articleLabel: f.article,
    url: f.url,
    page: f.page ?? undefined,
    citation: (f.citation || '').trim() || undefined,
    h: { fr: f.article || 'Article', ar: f.article || 'مادة' },
    q: kind === 'illegal' && clause ? { fr: clause, ar: clause } : null,
    none:
      kind === 'missing'
        ? { fr: requirement || clause || '—', ar: requirement || clause || '—' }
        : undefined,
    why: { fr: explanation, ar: explanation },
    fix: { fr: fix, ar: fix },
  };
}

// ============================================================================
// ALGERIAN LEGAL CORPUS (JORADP)
// ============================================================================

export const LAWS: Record<LawId, LawDefinition> = {
  L1: {
    name: {
      fr: 'Loi n° EX-21-07 relative aux relations de travail',
      ar: 'القانون رقم EX-21-07 المتعلّق بعلاقات العمل',
    },
    short: { fr: 'Loi EX-21-07', ar: 'القانون EX-21-07' },
    jo: '17',
    pdfFile: { fr: 'F2021034.pdf', ar: 'A2021034.pdf' },
    date: { fr: '25 avril 1990', ar: '25 أفريل 1990' },
  },
  D1: {
    name: {
      fr: "Décret exécutif n° EX-22-114 fixant les modalités de la période d'essai",
      ar: 'المرسوم التنفيذي رقم EX-22-114 المحدّد لكيفيات الفترة التجريبية',
    },
    short: { fr: 'Décret EX-22-114', ar: 'المرسوم EX-22-114' },
    jo: '51',
    pdfFile: { fr: 'F2022051.pdf', ar: 'A2022051.pdf' },
    date: { fr: '3 août 2022', ar: '3 أوت 2022' },
  },
  L90: {
    name: {
      fr: 'Loi n° 90-11 relative aux relations de travail',
      ar: 'القانون رقم 90-11 المتعلّق بعلاقات العمل',
    },
    short: { fr: 'Loi n° 90-11', ar: 'القانون 90-11' },
    jo: '17',
    pdfFile: { fr: 'F1990017.pdf', ar: 'A1990017.pdf' },
    date: { fr: '25 avril 1990', ar: '25 أفريل 1990' },
  },
};

export const SOURCES: Record<SourceId, SourcePassage> = {
  s18: {
    id: 's18',
    passageId: 'JO_2021_EX34_art18',
    law: 'L1',
    art: 18,
    pg: { fr: 7, ar: 9 },
    highlightBox: { top: '8%', left: '7.2%', width: '42%', height: '8.7%' },
    t: {
      fr: [
        "Le travailleur nouvellement recruté peut être soumis à une période d'essai ",
        'dont la durée ne peut excéder six (6) mois',
        '. Cette durée peut être portée à douze (12) mois pour les postes de haute qualification.',
      ],
      ar: [
        'يمكن أن يخضع العامل المعيَّن حديثًا لفترة تجريبية ',
        'لا تتعدّى مدّتها ستة (6) أشهر',
        '، ويمكن رفع هذه المدّة إلى اثني عشر (12) شهرًا لمناصب العمل ذات التأهيل العالي.',
      ],
    },
  },
  s19: {
    id: 's19',
    passageId: 'JO_2021_EX34_art19',
    law: 'L1',
    art: 19,
    pg: { fr: 7, ar: 9 },
    highlightBox: { top: '18%', left: '7.2%', width: '42%', height: '10%' },
    t: {
      fr: [
        "Pendant la période d'essai, le travailleur a les mêmes droits et obligations que les travailleurs occupant des postes similaires. ",
        "La relation de travail peut être rompue à tout moment, par l'une ou l'autre des parties, sans indemnité ni préavis",
        ', sauf stipulation contraire du contrat.',
      ],
      ar: [
        'يتمتّع العامل خلال الفترة التجريبية بنفس الحقوق ويخضع لنفس الواجبات التي يخضع لها العمّال الذين يشغلون مناصب مماثلة. ',
        'ويمكن لأحد الطرفين فسخ علاقة العمل في أيّ وقت دون تعويض ولا إشعار مسبق',
        '، ما لم ينصّ العقد على خلاف ذلك.',
      ],
    },
  },
  d5: {
    id: 'd5',
    passageId: 'JO_2022_EX51_art5',
    law: 'D1',
    art: 5,
    pg: { fr: 12, ar: 14 },
    highlightBox: { top: '14%', left: '51%', width: '42%', height: '9.5%' },
    t: {
      fr: [
        '',
        "La période d'essai est stipulée par écrit dans le contrat de travail ; à défaut, le travailleur est réputé confirmé dès sa prise de fonction",
        '.',
      ],
      ar: [
        '',
        'تُحدَّد الفترة التجريبية كتابيًا في عقد العمل، وإلّا اعتُبر العامل مُثبَّتًا في منصبه منذ تاريخ تنصيبه',
        '.',
      ],
    },
  },
  s22: {
    id: 's22',
    passageId: 'JO_2021_EX34_art22',
    law: 'L1',
    art: 22,
    pg: { fr: 8, ar: 10 },
    highlightBox: { top: '53%', left: '7.2%', width: '42%', height: '9%' },
    t: {
      fr: [
        '',
        'La durée légale hebdomadaire de travail est fixée à quarante (40) heures',
        ' dans les conditions normales de travail. Elle est répartie sur au moins cinq (5) jours ouvrables.',
      ],
      ar: [
        '',
        'تُحدَّد المدّة القانونية الأسبوعية للعمل بأربعين (40) ساعة',
        ' في ظروف العمل العادية، وتُوزَّع على خمسة (5) أيام عمل على الأقل.',
      ],
    },
  },
  s39: {
    id: 's39',
    passageId: 'JO_2021_EX34_art39',
    law: 'L1',
    art: 39,
    pg: { fr: 10, ar: 12 },
    highlightBox: { top: '63%', left: '51%', width: '42%', height: '10%' },
    t: {
      fr: [
        '',
        'Le travailleur a droit à un congé annuel rémunéré à raison de deux jours et demi (2,5) par mois de travail effectif',
        ', sans que la durée globale puisse excéder trente (30) jours calendaires par année de travail.',
      ],
      ar: [
        '',
        'للعامل الحقّ في عطلة سنوية مدفوعة الأجر بحساب يومين ونصف (2,5) يوم عن كلّ شهر عمل فعلي',
        '، دون أن تتجاوز المدّة الإجمالية ثلاثين (30) يومًا تقويميًا عن سنة العمل.',
      ],
    },
  },
  s61: {
    id: 's61',
    passageId: 'JO_2021_EX34_art61',
    law: 'L1',
    art: 61,
    pg: { fr: 13, ar: 15 },
    highlightBox: { top: '75%', left: '7.2%', width: '42%', height: '9.5%' },
    t: {
      fr: [
        '',
        "Est nulle et de nul effet toute clause d'un contrat de travail par laquelle le travailleur renonce à un droit qui lui est reconnu par la loi",
        ' ou par la convention collective.',
      ],
      ar: [
        '',
        'تُعدّ باطلة وعديمة الأثر كلّ بنود عقد العمل التي يتنازل بموجبها العامل عن حقّ يعترف له به القانون',
        ' أو الاتفاقية الجماعية.',
      ],
    },
  },
};

// ============================================================================
// INITIAL CONVERSATIONS & SIDEBAR HISTORY SESSIONS (BILINGUAL)
// ============================================================================

// Demander starts empty: every answer must come from the live backend.
export const DEFAULT_ASK_MESSAGES: AskMessage[] = [];

export const INITIAL_SESSIONS: ChatSession[] = [
  // Demander starts with one empty live session (no canned conversation).
  {
    id: 'ask-session-1',
    category: 'demander',
    title: {
      fr: 'Nouvelle consultation',
      ar: 'استشارة جديدة',
    },
    timeAgo: { fr: 'À l’instant', ar: 'الآن' },
    messages: DEFAULT_ASK_MESSAGES,
  },

  // Verifier starts with one empty audit: findings only exist after an upload.
  {
    id: 'check-session-1',
    category: 'verifier',
    title: {
      fr: 'Nouvel audit de contrat',
      ar: 'تدقيق عقد جديد',
    },
    timeAgo: { fr: 'À l’instant', ar: 'الآن' },
    fileName: '',
  },

  // Rediger starts with one empty brief: no draft exists until it is generated.
  {
    id: 'draft-session-1',
    category: 'rediger',
    title: {
      fr: 'Nouveau brouillon CDI',
      ar: 'مسودّة عقد جديدة',
    },
    timeAgo: { fr: 'À l’instant', ar: 'الآن' },
    draftPreset: {
      role: 'Développeur web',
      city: 'Oran',
      trialMonths: 6,
      weeklyHours: 40,
      salary: '85 000 DA',
    },
  },
];

// ============================================================================
// FORMATTING & LOCAL ROUTING UTILITIES
// ============================================================================

export function formatSourceRef(srcId: SourceId, lang: Language): string {
  const s = SOURCES[srcId];
  return `${LAWS[s.law].short[lang]} · ${TRANSLATIONS[lang].proof.artShort} ${s.art}`;
}

export function buildPdfProofUrl(srcId: SourceId, edition: Language): string {
  const src = SOURCES[srcId];
  const law = LAWS[src.law];
  return `/joradp/${law.pdfFile[edition]}#page=${src.pg[edition]}`;
}

export function routeQuestionLocal(question: string): AnswerKey {
  if (/essai|tjrib|تجريب/i.test(question)) return 'essai';
  if (/rompre|licenci|rupture|فسخ|فصل|طرد/i.test(question)) return 'licenciement';
  if (/cong|عطل|إجازة|اجازة/i.test(question)) return 'conge';
  if (/heure|durée (légale )?du travail|ساع|مدّة القانونية|المدة القانونية|أسبوع/i.test(question)) {
    return 'heures';
  }
  if (/renonc|nullit|indemnit|salaire|أجر|تنازل|تعويض|باطل/i.test(question)) {
    return 'salaire';
  }
  return 'no';
}

// ============================================================================
// TYPED FASTAPI CLIENT (WITH TRANSPARENT LOCAL FALLBACK)
// ============================================================================

export const SanadAPI = {
  async checkHealth(): Promise<boolean> {
    try {
      // The backend exposes /api/health (there is no bare /health route).
      const res = await fetchWithTimeout(
        `${API_BASE_URL}/api/health`,
        { cache: 'no-store' },
        2500
      );
      return res.ok;
    } catch {
      return false;
    }
  },

  /** Collection evidence: issues/textes/articles/passages and FR/AR coverage. */
  async stats(): Promise<CollectionStats> {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/api/stats`,
      { cache: 'no-store' },
      5000
    );
    if (!res.ok) throw new Error(`Stats failed: HTTP ${res.status}`);
    return (await res.json()) as CollectionStats;
  },

  /** PROVE: resolve any passage_id to its text, article and official PDF page. */
  async passage(passageId: string): Promise<BackendPassage> {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/api/passage/${encodeURIComponent(passageId)}`,
      { cache: 'no-store' },
      8000
    );
    if (!res.ok) throw new Error(`Passage failed: HTTP ${res.status}`);
    return (await res.json()) as BackendPassage;
  },

  async ask(question: string, modelMode: ModelMode): Promise<LiveAskResponse> {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/api/ask`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({
          question,
          lang: questionLang(question),
          // Ignored by the current backend (provider is chosen in .env);
          // kept so the UI contract stays stable if it gains support.
          model_mode: modelMode,
        }),
      },
      90_000
    );
    if (!res.ok) throw new Error(`Ask failed: HTTP ${res.status}`);
    const data = (await res.json()) as BackendAskResponse;
    return {
      id: data.id,
      answer: data.answer,
      refused: data.refused,
      citations: (data.citations ?? []).map((c) => ({
        text: c.text,
        article: c.article,
        passage_id: c.passage_id,
        page: c.page,
        url: c.url,
      })),
      passages: data.passages ?? [],
    };
  },

  async checkDocument(file: File, modelMode: ModelMode): Promise<LiveCheckResponse> {
    // The backend's /api/check takes extracted text; /api/check-file accepts the
    // upload and extracts it with PyMuPDF / python-docx (same pipeline as ingestion).
    // `lang` is intentionally omitted: the backend detects the language of the
    // document itself. Sending the UI language would audit Arabic contracts as
    // French (and vice versa).
    const form = new FormData();
    form.append('file', file, file.name);
    form.append('model_mode', modelMode);
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/api/check-file`,
      { method: 'POST', body: form },
      240_000 // backend budget is 180 s; leave headroom for upload + extraction
    );
    if (!res.ok) throw new Error(`Check failed: HTTP ${res.status}`);
    const data = (await res.json()) as BackendCheckFileResponse;
    return {
      file_name: data.file_name || file.name,
      findings: (data.findings ?? []).map(mapBackendFinding),
      conform_clauses: data.conform_clauses ?? [],
      stats: data.stats,
    };
  },

  async draftDocument(
    params: DraftParams,
    modelMode: ModelMode,
    lang: Language
  ): Promise<LiveDraftResponse> {
    // The backend drafts from a short brief: { type, objet }. The UI form is
    // folded into a deterministic brief so the generated document is grounded.
    const type = 'Contrat de travail à durée indéterminée (CDI)';
    const objet = [
      `Poste : ${params.role}`,
      `Lieu de travail : ${params.city}`,
      `Période d'essai : ${params.trialMonths} mois`,
      `Durée hebdomadaire : ${params.weeklyHours} heures`,
      `Salaire mensuel brut : ${params.salary}`,
      `Langue de rédaction : ${lang === 'ar' ? 'arabe' : 'français'}`,
    ].join('. ');

    const res = await fetchWithTimeout(
      `${API_BASE_URL}/api/draft`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ type, objet, model_mode: modelMode }),
      },
      240_000
    );
    if (!res.ok) throw new Error(`Draft failed: HTTP ${res.status}`);
    const data = (await res.json()) as BackendDraftResponse;
    return {
      title: type,
      markdown: data.markdown,
      refused: data.refused,
      citations: (data.citations ?? []).map((c) => ({
        text: c.text,
        article: c.article,
        passage_id: c.passage_id,
        page: c.page,
        url: c.url,
      })),
      passages: data.passages ?? [],
      points: data.points ?? [],
      stats: data.stats,
    };
  },
};
