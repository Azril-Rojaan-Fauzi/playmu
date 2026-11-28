export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      challenges: {
        Row: {
          appreciation_message: string | null;
          challenge_type: string;
          created_at: string;
          game_mode: string;
          hint_text: string | null;
          id: string;
          module_id: string;
          options: Json;
          points_reward: number;
          question: string;
          xp_reward: number;
        };
        Insert: {
          appreciation_message?: string | null;
          challenge_type: string;
          created_at?: string;
          game_mode: string;
          hint_text?: string | null;
          id?: string;
          module_id: string;
          options: Json;
          points_reward?: number;
          question: string;
          xp_reward?: number;
        };
        Update: {
          appreciation_message?: string | null;
          challenge_type?: string;
          created_at?: string;
          game_mode?: string;
          hint_text?: string | null;
          id?: string;
          module_id?: string;
          options?: Json;
          points_reward?: number;
          question?: string;
          xp_reward?: number;
        };
        Relationships: [
          {
            foreignKeyName: "challenges_module_id_fkey";
            columns: ["module_id"];
            isOneToOne: false;
            referencedRelation: "learning_modules";
            referencedColumns: ["id"];
          },
        ];
      };
      classes: {
        Row: {
          access_code: string;
          created_at: string;
          grade_level: string;
          id: string;
          is_active: boolean;
          name: string;
          teacher_id: string;
        };
        Insert: {
          access_code: string;
          created_at?: string;
          grade_level: string;
          id?: string;
          is_active?: boolean;
          name: string;
          teacher_id: string;
        };
        Update: {
          access_code?: string;
          created_at?: string;
          grade_level?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          teacher_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "classes_teacher_id_fkey";
            columns: ["teacher_id"];
            isOneToOne: false;
            referencedRelation: "teachers";
            referencedColumns: ["id"];
          },
        ];
      };
      learning_modules: {
        Row: {
          content_body: string;
          created_at: string;
          description: string | null;
          gate: string;
          grade_level: string;
          id: string;
          media_url: string | null;
          order_index: number;
          title: string;
        };
        Insert: {
          content_body: string;
          created_at?: string;
          description?: string | null;
          gate: string;
          grade_level: string;
          id?: string;
          media_url?: string | null;
          order_index?: number;
          title: string;
        };
        Update: {
          content_body?: string;
          created_at?: string;
          description?: string | null;
          gate?: string;
          grade_level?: string;
          id?: string;
          media_url?: string | null;
          order_index?: number;
          title?: string;
        };
        Relationships: [];
      };
      student_badges: {
        Row: {
          badge_key: string;
          id: string;
          student_session_id: string;
          unlocked_at: string;
        };
        Insert: {
          badge_key: string;
          id?: string;
          student_session_id: string;
          unlocked_at?: string;
        };
        Update: {
          badge_key?: string;
          id?: string;
          student_session_id?: string;
          unlocked_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "student_badges_student_session_id_fkey";
            columns: ["student_session_id"];
            isOneToOne: false;
            referencedRelation: "student_sessions";
            referencedColumns: ["id"];
          },
        ];
      };
      student_sessions: {
        Row: {
          class_id: string;
          created_at: string;
          current_level: number;
          id: string;
          last_active_at: string;
          student_name: string;
          total_points: number;
          total_xp: number;
        };
        Insert: {
          class_id: string;
          created_at?: string;
          current_level?: number;
          id?: string;
          last_active_at?: string;
          student_name: string;
          total_points?: number;
          total_xp?: number;
        };
        Update: {
          class_id?: string;
          created_at?: string;
          current_level?: number;
          id?: string;
          last_active_at?: string;
          student_name?: string;
          total_points?: number;
          total_xp?: number;
        };
        Relationships: [
          {
            foreignKeyName: "student_sessions_class_id_fkey";
            columns: ["class_id"];
            isOneToOne: false;
            referencedRelation: "classes";
            referencedColumns: ["id"];
          },
        ];
      };
      student_submissions: {
        Row: {
          attempt_count: number;
          challenge_id: string;
          completed_at: string;
          earned_points: number;
          id: string;
          is_correct: boolean;
          student_session_id: string;
        };
        Insert: {
          attempt_count?: number;
          challenge_id: string;
          completed_at?: string;
          earned_points?: number;
          id?: string;
          is_correct: boolean;
          student_session_id: string;
        };
        Update: {
          attempt_count?: number;
          challenge_id?: string;
          completed_at?: string;
          earned_points?: number;
          id?: string;
          is_correct?: boolean;
          student_session_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "student_submissions_challenge_id_fkey";
            columns: ["challenge_id"];
            isOneToOne: false;
            referencedRelation: "challenges";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "student_submissions_student_session_id_fkey";
            columns: ["student_session_id"];
            isOneToOne: false;
            referencedRelation: "student_sessions";
            referencedColumns: ["id"];
          },
        ];
      };
      teachers: {
        Row: {
          created_at: string;
          email: string;
          full_name: string;
          id: string;
          school_name: string | null;
        };
        Insert: {
          created_at?: string;
          email: string;
          full_name?: string;
          id: string;
          school_name?: string | null;
        };
        Update: {
          created_at?: string;
          email?: string;
          full_name?: string;
          id?: string;
          school_name?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

// ==============================================================================
// CONVENIENCE & DOMAIN TYPES
// ==============================================================================
export type Teacher = Database["public"]["Tables"]["teachers"]["Row"];
export type ClassRoom = Database["public"]["Tables"]["classes"]["Row"];
export type StudentSession = Database["public"]["Tables"]["student_sessions"]["Row"];
export type LearningModule = Database["public"]["Tables"]["learning_modules"]["Row"];
export type Challenge = Database["public"]["Tables"]["challenges"]["Row"];
export type Submission = Database["public"]["Tables"]["student_submissions"]["Row"];
export type StudentBadge = Database["public"]["Tables"]["student_badges"]["Row"];

export type GradeLevel = "VII" | "VIII" | "IX";
export type GateType = "al_islam" | "kemuhammadiyahan";
export type ChallengeType = "quiz" | "mystery_chest" | "case_card";
export type GameMode = "siapa_cepat" | "siapa_tepat";

export interface QuizOption {
  id: string;
  text: string;
  is_correct: boolean;
  explanation?: string;
}

export type BadgeKey =
  | "knowledge_explorer"
  | "critical_thinker"
  | "islamic_character"
  | "history_adventurer"
  | "playmu_champion";
