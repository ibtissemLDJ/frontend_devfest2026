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

export interface LiveCheckResponse {
  file_name?: string;
  file_meta?: string;
  findings?: AuditFindingItem[];
  conform_clauses?: string[];
  agent_steps?: string[];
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
