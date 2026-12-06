export interface MatchAnalysis {
  match_score: number;
  matched_skills: string[];
  missing_keywords: string[];
  rewritten_bullets: string[];
  interview_questions: {
    question: string;
    answer_tip: string;
  }[];
  summary?: string;
}

export type Theme = 'light' | 'dark';

export interface ApiKeyState {
  key: string;
  remember: boolean;
}
