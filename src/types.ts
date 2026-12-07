// ==========================================
// Моделі даних застосунку QuizLibrary
// ==========================================

export interface Question {
  text: string;
  options: string[];
  correctIndex: number;
}

export interface Quiz {
  id: string;
  isDemo?: boolean;
  title: string;
  description: string;
  image: string;
  questions: Question[];
}

export interface HistoryItem {
  id: string;
  quizTitle: string;
  score: number;
  total: number;
  percentage: number;
  date: string;
}

export interface UserAnswer {
  questionText: string;
  userAnswerText: string;
  correctAnswerText: string;
  isCorrect: boolean;
}

export interface RouteParams {
  route: string;
  quizId: string | null;
}