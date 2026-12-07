export type QuestionKind = 'choice' | 'boolean' | 'short';
export type StageKind = 'normal' | 'challenge' | 'puzzle' | 'boss';

export interface Question {
  id: string;
  prompt: string;
  kind: QuestionKind;
  options?: string[];
  answer: string;
  explanation: string;
  hint: string;
  topic: string;
  difficulty: 1 | 2 | 3;
}

export interface Stage {
  id: string;
  title: string;
  chapterId: string;
  chapterTitle: string;
  description: string;
  kind: StageKind;
  difficulty: number;
  questions: Question[];
  rewardCoins: number;
  rewardXp: number;
  passRate: number;
  unlockAfter?: string;
  timeLimit?: number;
}

export interface World {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  accent: string;
  stages: Stage[];
}

export interface HistoryItem {
  id: string;
  at: string;
  questionId: string;
  stageId: string;
  subjectId: string;
  topic: string;
  correct: boolean;
  hintUsed: boolean;
}

export interface ClearItem {
  stageId: string;
  at: string;
}

export interface PlayerState {
  profile: { name: string; avatar: string } | null;
  coins: number;
  exp: number;
  completed: string[];
  inventory: string[];
  equipped: string;
  history: HistoryItem[];
  clears: ClearItem[];
  claimedQuests: string[];
  createdAt: string;
}

export interface SessionAnswer {
  questionId: string;
  value: string;
  correct: boolean;
  hintUsed: boolean;
}

export interface GameSession {
  stageId: string;
  questions: Question[];
  index: number;
  answers: SessionAnswer[];
  value: string;
  submitted: boolean;
  currentCorrect: boolean;
  hintVisible: boolean;
  hintUsed: boolean;
  startedAt: number;
}
