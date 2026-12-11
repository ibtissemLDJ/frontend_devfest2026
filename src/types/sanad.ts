export type Language = 'fr' | 'ar';

export type ApiLang = 'FR' | 'AR';

export type ActiveView = 'home' | 'demander' | 'verifier' | 'rediger';

export type HistoryCategory = 'demander' | 'verifier' | 'rediger';

export type ModelMode = 'cloud' | 'local';

export type ConfidenceKind = 'high' | 'mid' | 'out';

export type FindingKind = 'illegal' | 'missing';

export type FindingStatus = 'pending' | 'accepted' | 'rejected';

export type LocalizedText = Record<Language, string>;

export type LawId = 'L1' | 'D1' | 'L90';

export type SourceId = 's18' | 's19' | 'd5' | 's22' | 's39' | 's61';

export type AnswerKey = 'essai' | 'conge' | 'heures' | 'salaire' | 'licenciement' | 'no';

// ============================================================================
// EXACT BACKEND API HANDOFF TYPES (FastAPI: http://localhost:8000)
// ============================================================================

export interface HealthResponse {
  issues: number;
  passages: number;
  fts: number;
}

export interface ApiCitation {
  /** Exact article excerpt from the Official Journal */
  text: string;
  /** Reference label, e.g. "Décret exécutif n° 20-60, Art. 27" */
  article: string;
}

export interface AskResponse {
  id: string; // always "api"
  question: string;
  lang: ApiLang;
  answer: string; // "" when refused
  refused: boolean; // true => no answer, citations empty
  citations: ApiCitation[];
  passages: string[];
}

export interface ApiFinding {
  type: 'manquant' | 'contraire';
  clause: string; // the document clause (doc title for manquant)
  article: string; // e.g. "Décret exécutif n° 20-60, Art. 27"
  citation: string; // exact article text
  passage_id: string;
  page: number;
  url: string; // joradp PDF #page=N
  explanation: string;
  fix: string;
  requirement?: string; // only for "manquant"
}

export interface CheckResponse {
  findings: ApiFinding[];
}

export interface DraftResponse {
  markdown: string; // "" when refused
  refused: boolean;
  citations: ApiCitation[];
}

/** Dynamic proof item constructed from a live backend citation or finding */
export interface LiveProofItem {
  article: string;
  citation: string;
  passageId?: string;
  page?: number;
  url?: string;
  lang?: Language;
}

// ============================================================================
// LOCAL DEMO & UI STATE TYPES
// ============================================================================

export interface LawDefinition {
  name: LocalizedText;
  short: LocalizedText;
  jo: string;
  pdfFile: LocalizedText;
  date: LocalizedText;
}

export interface SourcePassage {
  id: SourceId;
  passageId: string;
  law: LawId;
  art: number;
  pg: Record<Language, number>;
  highlightBox: {
    top: string;
    left: string;
    width: string;
    height: string;
  };
  /** [beforeHighlight, highlightedQuote, afterHighlight] */
  t: Record<Language, [string, string, string]>;
}

export interface DemoAnswerEntry {
  k: ConfidenceKind;
  bars: 0 | 1 | 2 | 3;
  refused: boolean;
  det: LocalizedText;
  text: LocalizedText;
  citations: SourceId[];
}

export interface AuditFindingItem {
  id: string;
  kind: FindingKind;
  src: SourceId;
  h: LocalizedText;
  q: LocalizedText | null;
  none?: LocalizedText;
  why: LocalizedText;
  fix: LocalizedText;
}

export interface DraftParams {
  docType: string;
  objet: string;
  role: string;
  city: string;
  trialMonths: number;
  weeklyHours: number;
  salary: string;
}

export interface DraftArticleBadge {
  type: 'citation' | 'warning' | 'free';
  src?: SourceId;
  label?: string;
  withBookIcon?: boolean;
}

export interface DraftArticle {
  id: string;
  title: string;
  body: string;
  badges: DraftArticleBadge[];
}

export interface AnswerJsonItem {
  id: string;
  question?: string;
  lang?: ApiLang;
  answer: string;
  refused: boolean;
  citations: ApiCitation[];
  passages: string[];
}

export type AskMessage =
  | {
      id: string;
      role: 'user';
      text: string | LocalizedText;
    }
  | {
      id: string;
      role: 'loading';
      step: number;
    }
  | {
      id: string;
      role: 'assistant';
      answerKey?: AnswerKey;
      originalQuestion?: string | LocalizedText;
      livePayload?: AskResponse;
      errorMessage?: string;
    };

export interface ChatSession {
  id: string;
  category: HistoryCategory;
  title: LocalizedText;
  timeAgo: LocalizedText;
  messages?: AskMessage[];
  fileName?: string;
  documentText?: string;
  draftPreset?: Partial<DraftParams>;
}
