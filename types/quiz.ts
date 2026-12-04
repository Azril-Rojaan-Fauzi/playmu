import type { GameMode, GateType, GradeLevel, QuizOption } from "@/types/database";

export type QuizMapTheme = "hutan" | "laut" | "gurun";

export interface TeacherQuiz {
  id: string;
  teacher_id: string;
  title: string;
  description: string | null;
  grade_level: GradeLevel;
  gate: GateType;
  game_mode: GameMode;
  time_limit_seconds?: number | null;
  map_theme?: QuizMapTheme;
  motivation_message: string;
  access_code: string;
  is_active: boolean;
  created_at: string;
}

export interface TeacherQuizQuestion {
  id: string;
  quiz_id: string;
  question: string;
  options: QuizOption[];
  points: number;
  order_index: number;
  created_at: string;
}

export interface QuizAttemptAnswer {
  question_id: string;
  selected_id: string | null;
  is_correct: boolean;
  wrong_attempts?: number;
}

export interface TeacherQuizAttempt {
  id: string;
  quiz_id: string;
  student_name: string;
  score: number;
  correct_count: number;
  wrong_count?: number;
  total_questions: number;
  duration_seconds: number;
  answers?: QuizAttemptAnswer[] | null;
  completed_at: string;
}

export interface TeacherQuizWithStats extends TeacherQuiz {
  question_count: number;
  attempt_count: number;
  top_score: number | null;
}

export interface CreateQuizQuestionInput {
  question: string;
  options: QuizOption[];
  points?: number;
}

export interface CreateTeacherQuizInput {
  title: string;
  description?: string;
  grade_level: GradeLevel;
  gate: GateType;
  game_mode: GameMode;
  time_limit_seconds?: number | null;
  map_theme?: QuizMapTheme;
  motivation_message: string;
  questions: CreateQuizQuestionInput[];
}
