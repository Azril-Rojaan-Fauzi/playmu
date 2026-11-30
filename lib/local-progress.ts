import { isLocalSessionId } from "@/lib/session-utils";

export interface LocalSubmissionRecord {
  challenge_id: string;
  is_correct: boolean;
  attempt_count: number;
  earned_points: number;
  earned_xp: number;
  completed_at: string;
}

const PROGRESS_KEY = "playmu_local_progress";

export function getLocalSubmissions(sessionId: string): LocalSubmissionRecord[] {
  if (typeof window === "undefined" || !sessionId) return [];
  try {
    const raw = localStorage.getItem(`${PROGRESS_KEY}_${sessionId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalSubmission(
  sessionId: string,
  record: Omit<LocalSubmissionRecord, "completed_at">
): void {
  if (typeof window === "undefined" || !sessionId) return;
  try {
    const existing = getLocalSubmissions(sessionId);
    const filtered = existing.filter((r) => r.challenge_id !== record.challenge_id);
    const next: LocalSubmissionRecord[] = [
      {
        ...record,
        completed_at: new Date().toISOString(),
      },
      ...filtered,
    ];
    localStorage.setItem(`${PROGRESS_KEY}_${sessionId}`, JSON.stringify(next));
  } catch {
    // Abaikan jika localStorage penuh
  }
}

export function saveLocalSubmissionIfLocal(
  sessionId: string | undefined,
  record: Omit<LocalSubmissionRecord, "completed_at">
): void {
  if (!sessionId || !isLocalSessionId(sessionId)) return;
  saveLocalSubmission(sessionId, record);
}

export function clearLocalSubmissions(sessionId: string): void {
  if (typeof window === "undefined" || !sessionId) return;
  try {
    localStorage.removeItem(`${PROGRESS_KEY}_${sessionId}`);
  } catch {
    // Abaikan
  }
}
