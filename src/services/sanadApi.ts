import { TRANSLATIONS } from '@/i18n/translations';
import type {
  AnswerJsonItem,
  AnswerKey,
  ApiLang,
  AskMessage,
  AskResponse,
  AuditFindingItem,
  ChatSession,
  CheckResponse,
  DemoAnswerEntry,
  DraftResponse,
  HealthResponse,
  Language,
  LawDefinition,
  LawId,
  SourceId,
  SourcePassage,
} from '@/types/sanad';

export const API_BASE_URL: string =
  (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '') || 'http://127.0.0.1:8000';

export class SanadApiError extends Error {
  status: number;
  isTimeout: boolean;

  constructor(message: string, status = 0, isTimeout = false) {
    super(message);
    this.name = 'SanadApiError';
    this.status = status;
    this.isTimeout = isTimeout;
  }
}

async function fetchJsonWithTimeout<T>(
  url: string,
  options: RequestInit,
  timeoutMs: number
): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const errBody = (await res.json()) as { detail?: string };
        if (errBody?.detail) detail = `${detail}: ${errBody.detail}`;
      } catch {
        // ignore non-JSON error body
      }
      throw new SanadApiError(detail, res.status, false);
    }

    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof SanadApiError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new SanadApiError('Request timed out', 408, true);
    }
    throw new SanadApiError(
      err instanceof Error ? err.message : 'Network error',
      0,
      false
    );
  } finally {
    window.clearTimeout(timer);
  }
}

// ============================================================================
// REAL FASTAPI CLIENT (MATCHING ALGERIAN LEGAL WORKBENCH HANDOFF)
// - GET  /api/health  -> { issues, passages, fts }
// - POST /api/ask     -> { question, lang?: "FR" | "AR" }  (90s timeout)
// - POST /api/check   -> { document }                      (180s timeout)
// - POST /api/draft   -> { type, objet }                   (180s timeout)
// ============================================================================

export const SanadAPI = {
  async checkHealth(): Promise<HealthResponse | null> {
    try {
      return await fetchJsonWithTimeout<HealthResponse>(
        `${API_BASE_URL}/api/health`,
        {
          method: 'GET',
          headers: { Accept: 'application/json' },
        },
        8000
      );
    } catch {
      return null;
    }
  },

  async ask(question: string, lang?: Language): Promise<AskResponse> {
    const apiLang: ApiLang | undefined = lang ? (lang.toUpperCase() as ApiLang) : undefined;
    return fetchJsonWithTimeout<AskResponse>(
      `${API_BASE_URL}/api/ask`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          Accept: 'application/json',
        },
        body: JSON.stringify(apiLang ? { question, lang: apiLang } : { question }),
      },
      90_000
    );
  },

  async checkDocument(documentText: string): Promise<CheckResponse> {
    return fetchJsonWithTimeout<CheckResponse>(
      `${API_BASE_URL}/api/check`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          Accept: 'application/json',
        },
        body: JSON.stringify({ document: documentText }),
      },
      180_000
    );
  },

  async draftDocument(type: string, objet: string): Promise<DraftResponse> {
    return fetchJsonWithTimeout<DraftResponse>(
      `${API_BASE_URL}/api/draft`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          Accept: 'application/json',
        },
        body: JSON.stringify({ type, objet }),
      },
      180_000
    );
  },
};

// ============================================================================
// SAMPLE CONTRACT TEXT (FOR 1-CLICK DEMO & LIVE /api/check TESTING)
// ============================================================================

export const DEFAULT_CHECK_DOCUMENT: Record<Language, string> = {
  fr: `CONTRAT DE TRAVAIL À DURÉE INDÉTERMINÉE — SARL Exemple Numérique

Article 1 — Parties.
Entre l'employeur SARL Exemple Numérique et le salarié recruté en qualité de Développeur web à Oran.

Article 4 — Période d'essai.
Le salarié est soumis à une période d'essai de neuf (9) mois.

Article 5 — Durée du travail.
La durée hebdomadaire de travail est fixée à quarante (40) heures réparties sur cinq (5) jours ouvrables.

Article 9 — Renonciation.
Le salarié renonce à toute indemnité en cas de rupture du contrat, quelle qu'en soit la cause.`,
  ar: `عقد عمل لمدّة غير محدّدة — شركة مثال الرقمية ذ.م.م

المادة 1 — الأطراف.
بين المستخدم شركة مثال الرقمية والعامل الموظّف بصفة مطوّر ويب في وهران.

المادة 4 — الفترة التجريبية.
يخضع العامل لفترة تجريبية مدّتها تسعة (9) أشهر.

المادة 5 — مدّة العمل.
تُحدَّد المدّة الأسبوعية للعمل بأربعين (40) ساعة موزّعة على خمسة (5) أيام عمل.

المادة 9 — التنازل.
يتنازل العامل عن أيّ تعويض في حال فسخ العقد مهما كان سببه.`,
};

// ============================================================================
// ALGERIAN LEGAL CORPUS (LOCAL FALLBACK DEMO DATA WHEN BACKEND IS OFFLINE)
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

export const ANSWERS_DB: Record<AnswerKey, DemoAnswerEntry> = {
  essai: {
    k: 'high',
    bars: 3,
    refused: false,
    det: {
      fr: '3 articles concordants · citations vérifiées mot pour mot',
      ar: '3 مواد متطابقة · استشهادات مطابقة حرفيًا',
    },
    text: {
      fr: "La période d'essai ne peut pas dépasser 6 mois. Elle peut aller jusqu’à 12 mois pour un poste de haute qualification. Elle doit être prévue par écrit dans le contrat ; à défaut, le salarié est considéré comme confirmé dès sa prise de poste. Pendant l'essai, chaque partie peut rompre la relation sans indemnité ni préavis, sauf clause contraire.",
      ar: 'لا يمكن أن تتجاوز الفترة التجريبية 6 أشهر، ويمكن رفعها إلى 12 شهرًا لمناصب التأهيل العالي. ويجب النصّ عليها كتابيًا في عقد العمل، وإلّا يُعتبر العامل مُثبَّتًا منذ تاريخ تنصيبه. وخلال الفترة التجريبية يمكن لأيّ من الطرفين فسخ علاقة العمل دون تعويض ولا إشعار مسبق، ما لم ينصّ العقد على خلاف ذلك.',
    },
    citations: ['s18', 'd5', 's19'],
  },
  conge: {
    k: 'mid',
    bars: 2,
    refused: false,
    det: {
      fr: '1 article concordant · citation vérifiée mot pour mot',
      ar: 'مادة واحدة متطابقة · استشهاد مطابق حرفيًا',
    },
    text: {
      fr: "Le salarié a droit à 2,5 jours de congé payé par mois de travail effectif, dans la limite de 30 jours calendaires par an. Je n'ai trouvé aucun texte d'application fixant le calendrier des départs : vérifiez la convention collective de l'entreprise.",
      ar: 'للعامل الحقّ في يومين ونصف (2,5) من العطلة المدفوعة الأجر عن كلّ شهر عمل فعلي، في حدود 30 يومًا تقويميًا في السنة. لم أعثر على نصّ تطبيقي يحدّد رزنامة الخروج في عطلة: راجِع الاتفاقية الجماعية للمؤسسة.',
    },
    citations: ['s39'],
  },
  heures: {
    k: 'high',
    bars: 3,
    refused: false,
    det: {
      fr: '1 article concordant · citation vérifiée mot pour mot',
      ar: 'مادة واحدة متطابقة · استشهاد مطابق حرفيًا',
    },
    text: {
      fr: 'La durée légale hebdomadaire de travail est fixée à 40 heures dans les conditions normales, réparties sur au moins cinq (5) jours ouvrables.',
      ar: 'تُحدَّد المدّة القانونية الأسبوعية للعمل بـ 40 ساعة في ظروف العمل العادية، موزّعة على خمسة (5) أيام عمل على الأقل.',
    },
    citations: ['s22'],
  },
  salaire: {
    k: 'high',
    bars: 3,
    refused: false,
    det: {
      fr: '1 article concordant · protection légale des droits',
      ar: 'مادة واحدة متطابقة · حماية قانونية للحقوق',
    },
    text: {
      fr: "Toute clause d'un contrat de travail par laquelle le salarié renonce à un droit reconnu par la loi (rémunération minimale, indemnités légales ou congés) est nulle et de nul effet.",
      ar: 'تُعدّ باطلة وعديمة الأثر كلّ بنود عقد العمل التي يتنازل بموجبها العامل عن حقّ يعترف له به القانون أو الاتفاقية الجماعية، بما في ذلك الأجر والتعويضات القانونية.',
    },
    citations: ['s61'],
  },
  licenciement: {
    k: 'high',
    bars: 3,
    refused: false,
    det: {
      fr: '2 articles concordants · citations vérifiées mot pour mot',
      ar: 'مادتان متطابقتان · استشهادات مطابقة حرفيًا',
    },
    text: {
      fr: "Pendant la période d'essai, chacune des parties peut rompre la relation de travail sans indemnité ni préavis, sauf stipulation contraire du contrat. Hors période d'essai, toute clause par laquelle le salarié renonce à une indemnité légale est nulle et de nul effet.",
      ar: 'خلال الفترة التجريبية يمكن لأيّ من الطرفين فسخ علاقة العمل دون تعويض ولا إشعار مسبق، ما لم ينصّ العقد على خلاف ذلك. أما خارج الفترة التجريبية، فيُعدّ باطلًا كلّ بند يتنازل فيه العامل عن تعويض يقرّه القانون.',
    },
    citations: ['s19', 's61'],
  },
  no: {
    k: 'out',
    bars: 0,
    refused: true,
    det: {
      fr: '0 texte pertinent dans la collection',
      ar: '0 نص ذو صلة في المجموعة',
    },
    text: {
      fr: "Je ne peux pas répondre de façon fiable. Aucun texte publié au Journal officiel entre 2020 et novembre 2026 dans ma collection ne traite de ce sujet, et je n'affirme rien sans article à citer.",
      ar: 'لا يمكنني الإجابة بشكل موثوق. لا يتناول أيّ نص منشور في الجريدة الرسمية بين 2020 ونوفمبر 2026 ضمن مجموعتي هذا الموضوع، ولا أؤكّد أيّ معلومة دون مادة قانونية أستند إليها.',
    },
    citations: [],
  },
};

export const FINDINGS: AuditFindingItem[] = [
  {
    id: 'f-essai',
    kind: 'illegal',
    src: 's18',
    h: { fr: "Clause 4 · Période d'essai", ar: 'البند 4 · الفترة التجريبية' },
    q: {
      fr: "« Le salarié est soumis à une période d'essai de neuf (9) mois. »",
      ar: '«يخضع العامل لفترة تجريبية مدّتها تسعة (9) أشهر.»',
    },
    why: {
      fr: 'Neuf mois dépassent le maximum légal de six mois. Le poste n’est pas classé « haute qualification », l’exception de douze mois ne s’applique donc pas.',
      ar: 'تتجاوز تسعة أشهر الحدّ الأقصى القانوني البالغ ستة أشهر، والمنصب غير مصنّف ضمن مناصب التأهيل العالي، فلا ينطبق استثناء الاثني عشر شهرًا.',
    },
    fix: {
      fr: "« Le salarié est soumis à une période d'essai de six (6) mois. »",
      ar: '«يخضع العامل لفترة تجريبية مدّتها ستة (6) أشهر.»',
    },
  },
  {
    id: 'f-conge',
    kind: 'missing',
    src: 's39',
    h: { fr: 'Congé annuel rémunéré', ar: 'العطلة السنوية مدفوعة الأجر' },
    q: null,
    none: {
      fr: 'Aucune clause ne mentionne le congé annuel.',
      ar: 'لا يتضمّن العقد أيّ بند بشأن العطلة السنوية.',
    },
    why: {
      fr: 'Le congé annuel payé est un droit légal ; le contrat doit en préciser les modalités.',
      ar: 'العطلة السنوية مدفوعة الأجر حقّ قانوني، ويجب أن يحدّد العقد كيفياتها.',
    },
    fix: {
      fr: "Ajouter une clause 6 bis : « Le salarié bénéficie d'un congé annuel rémunéré de deux jours et demi (2,5) par mois de travail effectif. »",
      ar: 'إضافة البند 6 مكرّر: «يستفيد العامل من عطلة سنوية مدفوعة الأجر بحساب يومين ونصف (2,5) يوم عن كلّ شهر عمل فعلي.»',
    },
  },
  {
    id: 'f-renonciation',
    kind: 'illegal',
    src: 's61',
    h: { fr: 'Clause 9 · Renonciation', ar: 'البند 9 · التنازل' },
    q: {
      fr: "« Le salarié renonce à toute indemnité en cas de rupture du contrat, quelle qu'en soit la cause. »",
      ar: '«يتنازل العامل عن أيّ تعويض في حال فسخ العقد مهما كان سببه.»',
    },
    why: {
      fr: 'Une clause par laquelle le salarié renonce à un droit reconnu par la loi est nulle.',
      ar: 'يُعدّ باطلًا كلّ بند يتنازل بموجبه العامل عن حقّ يعترف له به القانون.',
    },
    fix: {
      fr: 'Supprimer la clause 9.',
      ar: 'حذف البند 9.',
    },
  },
];

export const CONFORM_CLAUSES: Record<Language, string[]> = {
  fr: [
    'Clause 1 · Parties',
    'Clause 2 · Poste et lieu de travail',
    "Clause 3 · Date d'effet",
    'Clause 5 · Durée du travail (40 h)',
    'Clause 6 · Rémunération',
    'Clause 7 · Sécurité sociale',
    'Clause 8 · Discipline',
    'Clause 10 · Litiges',
    'Clause 11 · Signatures',
  ],
  ar: [
    'البند 1 · الأطراف',
    'البند 2 · المنصب ومكان العمل',
    'البند 3 · تاريخ السريان',
    'البند 5 · مدّة العمل (40 ساعة)',
    'البند 6 · الأجر',
    'البند 7 · الضمان الاجتماعي',
    'البند 8 · الانضباط',
    'البند 10 · النزاعات',
    'البند 11 · التوقيعات',
  ],
};

export const DEFAULT_ASK_MESSAGES: AskMessage[] = [
  {
    id: 'init-u1',
    role: 'user',
    text: {
      fr: "Quelle est la durée maximale de la période d'essai pour un nouveau salarié ?",
      ar: 'ما هي المدّة القصوى للفترة التجريبية لعامل جديد؟',
    },
  },
  { id: 'init-a1', role: 'assistant', answerKey: 'essai' },
  {
    id: 'init-u2',
    role: 'user',
    text: {
      fr: 'Quel est le régime fiscal des gains en cryptomonnaies ?',
      ar: 'ما هو النظام الضريبي لأرباح العملات المشفّرة؟',
    },
  },
  {
    id: 'init-a2',
    role: 'assistant',
    answerKey: 'no',
    originalQuestion: {
      fr: 'Quel est le régime fiscal des gains en cryptomonnaies ?',
      ar: 'ما هو النظام الضريبي لأرباح العملات المشفّرة؟',
    },
  },
];

export const INITIAL_SESSIONS: ChatSession[] = [
  {
    id: 'ask-session-1',
    category: 'demander',
    title: {
      fr: 'Durée maximale période d’essai CDI',
      ar: 'المدّة القصوى للفترة التجريبية في العقد',
    },
    timeAgo: { fr: '2m', ar: 'منذ دقيقتين' },
    messages: DEFAULT_ASK_MESSAGES,
  },
  {
    id: 'ask-session-2',
    category: 'demander',
    title: {
      fr: 'Calcul des congés annuels rémunérés',
      ar: 'حساب أيام العطلة السنوية مدفوعة الأجر',
    },
    timeAgo: { fr: '14m', ar: 'منذ 14 د' },
    messages: [
      {
        id: 's2-u1',
        role: 'user',
        text: {
          fr: 'Combien de jours de congé annuel rémunéré prévoit la loi ?',
          ar: 'كم عدد أيام العطلة السنوية مدفوعة الأجر التي يقرّها القانون؟',
        },
      },
      { id: 's2-a1', role: 'assistant', answerKey: 'conge' },
    ],
  },
  {
    id: 'ask-session-3',
    category: 'demander',
    title: {
      fr: 'Durée légale hebdomadaire du travail',
      ar: 'المدّة القانونية الأسبوعية للعمل',
    },
    timeAgo: { fr: '1h', ar: 'منذ ساعة' },
    messages: [
      {
        id: 's3-u1',
        role: 'user',
        text: {
          fr: 'Quelle est la durée légale du travail par semaine en Algérie ?',
          ar: 'ما هي المدّة القانونية للعمل أسبوعيًا في الجزائر؟',
        },
      },
      { id: 's3-a1', role: 'assistant', answerKey: 'heures' },
    ],
  },
  {
    id: 'ask-session-4',
    category: 'demander',
    title: {
      fr: 'Rupture du contrat pendant l’essai',
      ar: 'فسخ العقد خلال الفترة التجريبية',
    },
    timeAgo: { fr: '3h', ar: 'منذ 3 سا' },
    messages: [
      {
        id: 's4-u1',
        role: 'user',
        text: {
          fr: "Peut-on rompre un contrat de travail pendant la période d'essai sans préavis ?",
          ar: 'هل يمكن فسخ عقد العمل خلال الفترة التجريبية دون إشعار مسبق؟',
        },
      },
      { id: 's4-a1', role: 'assistant', answerKey: 'licenciement' },
    ],
  },
  {
    id: 'ask-session-5',
    category: 'demander',
    title: {
      fr: 'Nullité des clauses de renonciation',
      ar: 'بطلان بنود التنازل عن الحقوق القانونية',
    },
    timeAgo: { fr: 'Hier', ar: 'أمس' },
    messages: [
      {
        id: 's5-u1',
        role: 'user',
        text: {
          fr: 'Une clause de renonciation aux indemnités est-elle valable ?',
          ar: 'هل يُعدّ بند التنازل عن التعويضات القانونية صحيحًا؟',
        },
      },
      { id: 's5-a1', role: 'assistant', answerKey: 'salaire' },
    ],
  },
  {
    id: 'check-session-1',
    category: 'verifier',
    title: {
      fr: 'Contrat_travail_SARL_Exemple.pdf',
      ar: 'عقد_عمل_شركة_مثال.pdf',
    },
    timeAgo: { fr: '2m', ar: 'منذ دقيقتين' },
    fileName: 'Contrat_travail_SARL_Exemple.pdf',
  },
  {
    id: 'check-session-2',
    category: 'verifier',
    title: {
      fr: 'Avenant_CDI_Ingenieur_Alger.pdf',
      ar: 'ملحق_عقد_مهندس_الجزائر.pdf',
    },
    timeAgo: { fr: '2h', ar: 'منذ ساعتين' },
    fileName: 'Avenant_CDI_Ingenieur_Alger.pdf',
  },
  {
    id: 'check-session-3',
    category: 'verifier',
    title: {
      fr: 'Contrat_CDD_Commercial_Oran.docx',
      ar: 'عقد_محدّد_المدّة_وهران.docx',
    },
    timeAgo: { fr: 'Hier', ar: 'أمس' },
    fileName: 'Contrat_CDD_Commercial_Oran.docx',
  },
  {
    id: 'draft-session-1',
    category: 'rediger',
    title: {
      fr: 'CDI · Développeur web · Oran',
      ar: 'عقد غير محدّد · مطوّر ويب · وهران',
    },
    timeAgo: { fr: '2m', ar: 'منذ دقيقتين' },
    draftPreset: {
      role: 'Développeur web',
      city: 'Oran',
      trialMonths: 9,
      weeklyHours: 40,
      salary: '85 000 DA',
    },
  },
  {
    id: 'draft-session-2',
    category: 'rediger',
    title: {
      fr: 'CDI · Chef de projet · Alger',
      ar: 'عقد غير محدّد · رئيس مشروع · الجزائر',
    },
    timeAgo: { fr: '3h', ar: 'منذ 3 سا' },
    draftPreset: {
      role: 'Chef de projet',
      city: 'Alger',
      trialMonths: 6,
      weeklyHours: 40,
      salary: '140 000 DA',
    },
  },
  {
    id: 'draft-session-3',
    category: 'rediger',
    title: {
      fr: 'CDI · Comptable · Constantine',
      ar: 'عقد غير محدّد · محاسب · قسنطينة',
    },
    timeAgo: { fr: 'Hier', ar: 'أمس' },
    draftPreset: {
      role: 'Comptable',
      city: 'Constantine',
      trialMonths: 3,
      weeklyHours: 40,
      salary: '95 000 DA',
    },
  },
];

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

export function buildSampleAnswersJson(
  lang: Language,
  liveHistory?: AskResponse[]
): AnswerJsonItem[] {
  if (liveHistory && liveHistory.length > 0) {
    return liveHistory.map((item, idx) => ({
      id: `q${String(idx + 1).padStart(2, '0')}`,
      question: item.question,
      lang: item.lang,
      answer: item.answer,
      refused: item.refused,
      citations: item.citations,
      passages: item.passages,
    }));
  }

  const t = TRANSLATIONS[lang];
  return [
    {
      id: 'q01',
      lang: lang.toUpperCase() as ApiLang,
      answer: ANSWERS_DB.essai.text[lang],
      refused: false,
      citations: [
        {
          text: SOURCES.s18.t[lang].join(''),
          article: `${LAWS.L1.short[lang]}, ${t.proof.artFull} 18`,
        },
        {
          text: SOURCES.d5.t[lang].join(''),
          article: `${LAWS.D1.short[lang]}, ${t.proof.artFull} 5`,
        },
        {
          text: SOURCES.s19.t[lang].join(''),
          article: `${LAWS.L1.short[lang]}, ${t.proof.artFull} 19`,
        },
      ],
      passages: [SOURCES.s18.passageId, SOURCES.d5.passageId, SOURCES.s19.passageId],
    },
  ];
}
