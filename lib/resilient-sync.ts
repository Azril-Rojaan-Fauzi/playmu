"use client";

import { submitChallengeAnswer } from "@/actions/student-actions";
import { saveLocalSubmissionIfLocal } from "@/lib/local-progress";
import { isLocalSessionId } from "@/lib/session-utils";

export interface PendingSubmissionPayload {
  sessionId: string;
  challengeId: string;
  isCorrect: boolean;
  attemptCount: number;
  earnedPoints: number;
  earnedXp: number;
  queuedAt: string;
}

const PENDING_SYNC_KEY = "playmu_pending_sync";
let listenerRegistered = false;

function readQueue(): PendingSubmissionPayload[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(PENDING_SYNC_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeQueue(queue: PendingSubmissionPayload[]): void {
  if (typeof window === "undefined") return;
  try {
    if (queue.length === 0) {
      localStorage.removeItem(PENDING_SYNC_KEY);
    } else {
      localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify(queue));
    }
  } catch {
    // Abaikan jika localStorage penuh
  }
}

function enqueueSubmission(payload: Omit<PendingSubmissionPayload, "queuedAt">): void {
  const queue = readQueue();
  const filtered = queue.filter(
    (item) =>
      !(item.sessionId === payload.sessionId && item.challengeId === payload.challengeId)
  );
  filtered.push({ ...payload, queuedAt: new Date().toISOString() });
  writeQueue(filtered);
}

export async function flushPendingSubmissions(): Promise<void> {
  if (typeof window === "undefined" || !navigator.onLine) return;
  const queue = readQueue();
  if (queue.length === 0) return;

  const remaining: PendingSubmissionPayload[] = [];
  for (const item of queue) {
    if (isLocalSessionId(item.sessionId)) continue;
    try {
      const res = await submitChallengeAnswer(
        item.sessionId,
        item.challengeId,
        item.isCorrect,
        item.attemptCount,
        item.earnedPoints,
        item.earnedXp
      );
      if (!res.success) {
        remaining.push(item);
      }
    } catch {
      remaining.push(item);
    }
  }

  writeQueue(remaining);
}

export function registerResilientSyncListener(): void {
  if (typeof window === "undefined" || listenerRegistered) return;
  listenerRegistered = true;
  window.addEventListener("online", () => {
    void flushPendingSubmissions();
  });
}

/**
 * Mengirim jawaban tantangan dengan ketahanan jaringan:
 * - Selalu menyimpan progres lokal jika sesi mandiri.
 * - Jika offline atau gagal kirim ke Supabase, masuk ke antrean retry otomatis.
 */
export async function submitChallengeWithRetry(
  sessionId: string,
  challengeId: string,
  isCorrect: boolean,
  attemptCount: number,
  earnedPoints: number,
  earnedXp: number
): Promise<void> {
  registerResilientSyncListener();

  saveLocalSubmissionIfLocal(sessionId, {
    challenge_id: challengeId,
    is_correct: isCorrect,
    attempt_count: attemptCount,
    earned_points: earnedPoints,
    earned_xp: earnedXp,
  });

  if (isLocalSessionId(sessionId)) return;

  if (typeof navigator !== "undefined" && !navigator.onLine) {
    enqueueSubmission({
      sessionId,
      challengeId,
      isCorrect,
      attemptCount,
      earnedPoints,
      earnedXp,
    });
    return;
  }

  try {
    const res = await submitChallengeAnswer(
      sessionId,
      challengeId,
      isCorrect,
      attemptCount,
      earnedPoints,
      earnedXp
    );
    if (!res.success) {
      enqueueSubmission({
        sessionId,
        challengeId,
        isCorrect,
        attemptCount,
        earnedPoints,
        earnedXp,
      });
    }
  } catch {
    enqueueSubmission({
      sessionId,
      challengeId,
      isCorrect,
      attemptCount,
      earnedPoints,
      earnedXp,
    });
  }
}
