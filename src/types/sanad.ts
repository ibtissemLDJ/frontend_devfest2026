export type Language = 'fr' | 'ar';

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
  /** Visual highlight coordinates (%) on the JO page facsimile */
  highlightBox: {
    top: string;
    left: string;
    width: string;
    height: string;
  };
  /** [beforeHighlight, highlightedQuote, afterHighlight] */
  t: Record<Language, [string, string, string]>;
}

export interface AnswerCitationRef {
  text: string;
  article: string;
  source_id?: SourceId;
  passage_id?: string;
  /** Page of the article inside the official JORADP PDF. */
  page?: number | null;
  /** Official JORADP PDF URL, so every live citation links to its source. */
  url?: string;
}

export interface DemoAnswerEntry {
  k: ConfidenceKind;
  bars: 0 | 1 | 2 | 3;
  refused: boolean;
  det: LocalizedText;
  text: LocalizedText;
  citations: SourceId[];
}

export interface LiveAskResponse {
  id?: string;
  answer: string;
  refused?: boolean;
  confidence?: ConfidenceKind;
  confidence_detail?: string;
  citations?: AnswerCitationRef[];
  passages?: string[];
}

/** A citation selected in the chat, displayed in the proof panel. */
export interface LiveProofCitation {
  article: string;
  text: string;
  page?: number | null;
  url?: string;
  passage_id?: string;
}

export interface AuditFindingItem {
  id: string;
  kind: FindingKind;
  /** Local JORADP extract, when the passage belongs to the 6 bundled sources. */
  src?: SourceId;
  /** Legal reference returned by the backend, e.g. "Décret exécutif n° 20-60, Art. 27". */
  articleLabel?: string;
  /** JORADP PDF link (#page=N) returned by the backend. */
  url?: string;
  page?: number;
  /** Exact article excerpt returned by the backend (PROVE blockquote). */
  citation?: string;
  h: LocalizedText;
  q: LocalizedText | null;
  none?: LocalizedText;
  why: LocalizedText;
  fix: LocalizedText;
}

export interface CheckStats {
  chars: number;
  clauses: number;
  /** Characters/clauses the backend actually audited (budget is bounded). */
  analyzed_chars?: number;
  analyzed_clauses?: number;
  /** True when the document exceeds the audit budget. */
  truncated?: boolean;
  conform: number;
  findings: number;
  illegal: number;
  missing: number;
  articles: number;
  passages: number;
  fixes: number;
}

export interface LiveCheckResponse {
  file_name?: string;
  findings?: AuditFindingItem[];
  conform_clauses?: string[];
  /** Real counters computed by the backend from the audit output. */
  stats?: CheckStats;
}

export interface CollectionStats {
  issues: number;
  textes: number;
  articles: number;
  passages: number;
  fts: number;
  by_lang: Record<string, number>;
  date_min: string | null;
  date_max: string | null;
  years: { year: number; issues: number; fr: number; ar: number }[];
  source: string;
}

export interface BackendPassage {
  passage_id: string;
  text: string;
  article_label: string;
  article_num: number | null;
  suffix: string | null;
  citation_text: string;
  type: string;
  texte_number: string | null;
  title: string;
  issue_id: string;
  issue_date: string | null;
  lang: 'FR' | 'AR';
  page: number;
  url: string;
}

// ---------------------------------------------------------------------------
// Raw backend (FastAPI) payloads — see api/README.md in the backend repo
// ---------------------------------------------------------------------------

export interface BackendCitation {
  text: string;
  article: string;
  passage_id?: string;
  page?: number | null;
  url?: string;
}

export interface BackendAskResponse {
  id: string;
  question: string;
  lang: 'FR' | 'AR';
  answer: string;
  refused: boolean;
  citations: BackendCitation[];
  passages: string[];
}

export interface BackendFinding {
  type: 'manquant' | 'contraire';
  clause: string;
  article: string;
  citation: string;
  passage_id: string;
  page: number | null;
  url: string;
  explanation: string;
  fix: string;
  requirement?: string;
}

export interface BackendCheckFileResponse {
  file_name?: string;
  findings: BackendFinding[];
  conform_clauses?: string[];
  stats?: CheckStats;
}

export interface BackendDraftResponse {
  markdown: string;
  refused: boolean;
  citations: BackendCitation[];
  passages?: string[];
  points?: string[];
  stats?: { passages: number; citations: number; points?: number };
}

export interface DraftParams {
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

export interface LiveDraftResponse {
  title?: string;
  subtitle?: string;
  /** Drafted document returned by the backend (Markdown). */
  markdown?: string;
  refused?: boolean;
  citations?: AnswerCitationRef[];
  /** Passage IDs the draft relies on (checklist output contract). */
  passages?: string[];
  /** Points/obligations planned by the backend before writing. */
  points?: string[];
  stats?: { passages: number; citations: number; points?: number };
}

export interface AnswerJsonItem {
  id: string;
  answer: string;
  refused: boolean;
  citations: AnswerCitationRef[];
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
      livePayload?: LiveAskResponse;
      /** Backend unreachable / request failed: no fabricated answer. */
      errorText?: LocalizedText;
    };

export interface ChatSession {
  id: string;
  category: HistoryCategory;
  title: LocalizedText;
  timeAgo: LocalizedText;
  messages?: AskMessage[];
  fileName?: string;
  draftPreset?: Partial<DraftParams>;
}
