"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  HeartHandshake,
  Target,
  Trophy,
  XCircle,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import { QuizBoardMap } from "@/components/game/QuizBoardMap";
import { submitTeacherQuizAttempt } from "@/actions/quiz-actions";
import {
  playCorrectSound,
  playTapSound,
  playTriumphSound,
  playWrongSound,
} from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { QuizOption } from "@/types/database";
import type {
  QuizAttemptAnswer,
  TeacherQuiz,
  TeacherQuizAttempt,
  TeacherQuizQuestion,
} from "@/types/quiz";

interface TeacherQuizRunnerProps {
  quiz: TeacherQuiz;
  questions: TeacherQuizQuestion[];
  studentName: string;
  existingAttempt?: TeacherQuizAttempt | null;
}

const SPEED_SECONDS_PER_QUESTION = 15;

function formatCountdown(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m === 0) return `${rem} detik`;
  return `${m}:${String(rem).padStart(2, "0")}`;
}

export default function TeacherQuizRunner({
  quiz,
  questions,
  studentName,
  existingAttempt = null,
}: TeacherQuizRunnerProps) {
  const router = useRouter();
  const [exitModalOpen, setExitModalOpen] = useState(false);
  const isSpeedMode = quiz.game_mode === "siapa_cepat";
  const perQuestionSeconds = isSpeedMode
    ? quiz.time_limit_seconds && quiz.time_limit_seconds > 0
      ? quiz.time_limit_seconds
      : SPEED_SECONDS_PER_QUESTION
    : 0;
  const cotTotalSeconds =
    !isSpeedMode && quiz.time_limit_seconds && quiz.time_limit_seconds > 0
      ? quiz.time_limit_seconds
      : null;

  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [movingToQuestionId, setMovingToQuestionId] = useState<string | null>(
    null
  );
  const [lastCompletedQuestionId, setLastCompletedQuestionId] = useState<
    string | null
  >(null);
  const [timeLeft, setTimeLeft] = useState(perQuestionSeconds);
  const [cotLeft, setCotLeft] = useState(cotTotalSeconds ?? 0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [wrongOptionIds, setWrongOptionIds] = useState<string[]>([]);
  const [retryNotice, setRetryNotice] = useState<string | null>(null);
  const [currentQuestionWrongs, setCurrentQuestionWrongs] = useState(0);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    earned: number;
    explanation?: string;
  } | null>(null);

  const [score, setScore] = useState(existingAttempt?.score ?? 0);
  const [rawPoints, setRawPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [wrongCount, setWrongCount] = useState(
    existingAttempt?.wrong_count ??
    existingAttempt?.answers?.reduce(
      (sum, a) => sum + (a.wrong_attempts ?? (a.is_correct ? 0 : 1)),
      0
    ) ??
    0
  );
  const [correctCount, setCorrectCount] = useState(
    existingAttempt?.correct_count ?? 0
  );
  const [answers, setAnswers] = useState<QuizAttemptAnswer[]>(
    existingAttempt?.answers ?? []
  );

  const startedAtRef = useRef<number>(0);
  const cotDeadlineRef = useRef<number | null>(null);
  const questionDeadlineRef = useRef<number | null>(null);
  const [isRestored, setIsRestored] = useState(Boolean(existingAttempt));
  const [durationSeconds, setDurationSeconds] = useState(
    existingAttempt?.duration_seconds ?? 0
  );
  const [isFinished, setIsFinished] = useState(Boolean(existingAttempt));

  const progressStorageKey = `playmu_quiz_progress:${quiz.id}:${studentName.trim().toLowerCase()}`;

  const answersByQuestionId = useMemo(() => {
    const map: Record<string, QuizAttemptAnswer> = {};
    for (const ans of answers) {
      map[ans.question_id] = ans;
    }
    return map;
  }, [answers]);

  const activeQuestion = useMemo(
    () => questions.find((q) => q.id === activeQuestionId) ?? null,
    [questions, activeQuestionId]
  );

  const activeQuestionIndex = useMemo(
    () => questions.findIndex((q) => q.id === activeQuestionId),
    [questions, activeQuestionId]
  );

  // Pulihkan progress & timer dari localStorage saat halaman di-refresh
  useEffect(() => {
    if (existingAttempt) {
      try {
        localStorage.removeItem(progressStorageKey);
      } catch {
        // Abaikan
      }
      setIsRestored(true);
      return;
    }

    const now = Date.now();
    try {
      const raw = localStorage.getItem(progressStorageKey);
      if (raw) {
        const saved = JSON.parse(raw) as {
          activeQuestionId?: string | null;
          lastCompletedQuestionId?: string | null;
          answers?: QuizAttemptAnswer[];
          score?: number;
          rawPoints?: number;
          streak?: number;
          wrongCount?: number;
          correctCount?: number;
          selectedId?: string | null;
          wrongOptionIds?: string[];
          retryNotice?: string | null;
          currentQuestionWrongs?: number;
          feedback?: {
            isCorrect: boolean;
            earned: number;
            explanation?: string;
          } | null;
          startedAtMs?: number;
          cotDeadlineMs?: number | null;
          questionDeadlineMs?: number | null;
        };

        if (Array.isArray(saved.answers)) setAnswers(saved.answers);
        if (saved.activeQuestionId !== undefined) {
          setActiveQuestionId(saved.activeQuestionId);
        }
        if (saved.lastCompletedQuestionId !== undefined) {
          setLastCompletedQuestionId(saved.lastCompletedQuestionId);
        }
        if (typeof saved.score === "number") setScore(saved.score);
        if (typeof saved.rawPoints === "number") setRawPoints(saved.rawPoints);
        if (typeof saved.streak === "number") setStreak(saved.streak);
        if (typeof saved.wrongCount === "number") setWrongCount(saved.wrongCount);
        if (typeof saved.correctCount === "number") {
          setCorrectCount(saved.correctCount);
        }
        if (saved.selectedId !== undefined) setSelectedId(saved.selectedId);
        if (Array.isArray(saved.wrongOptionIds)) {
          setWrongOptionIds(saved.wrongOptionIds);
        }
        if (saved.retryNotice !== undefined) setRetryNotice(saved.retryNotice);
        if (typeof saved.currentQuestionWrongs === "number") {
          setCurrentQuestionWrongs(saved.currentQuestionWrongs);
        }
        if (saved.feedback !== undefined) setFeedback(saved.feedback);

        startedAtRef.current =
          typeof saved.startedAtMs === "number" && saved.startedAtMs > 0
            ? saved.startedAtMs
            : now;

        if (cotTotalSeconds !== null) {
          const deadline =
            typeof saved.cotDeadlineMs === "number"
              ? saved.cotDeadlineMs
              : now + cotTotalSeconds * 1000;
          cotDeadlineRef.current = deadline;
          setCotLeft(Math.max(0, Math.ceil((deadline - now) / 1000)));
        }

        if (isSpeedMode && saved.activeQuestionId && saved.questionDeadlineMs) {
          questionDeadlineRef.current = saved.questionDeadlineMs;
          setTimeLeft(
            Math.max(0, Math.ceil((saved.questionDeadlineMs - now) / 1000))
          );
        }

        setIsRestored(true);
        return;
      }
    } catch {
      // Abaikan jika JSON rusak
    }

    startedAtRef.current = now;
    if (cotTotalSeconds !== null) {
      cotDeadlineRef.current = now + cotTotalSeconds * 1000;
    }
    setIsRestored(true);
  }, [
    existingAttempt,
    progressStorageKey,
    cotTotalSeconds,
    isSpeedMode,
  ]);

  // Simpan progress & deadline ke localStorage setiap kali berubah
  useEffect(() => {
    if (!isRestored || isFinished || existingAttempt) return;
    try {
      localStorage.setItem(
        progressStorageKey,
        JSON.stringify({
          activeQuestionId,
          lastCompletedQuestionId,
          answers,
          score,
          rawPoints,
          streak,
          wrongCount,
          correctCount,
          selectedId,
          wrongOptionIds,
          retryNotice,
          currentQuestionWrongs,
          feedback,
          startedAtMs: startedAtRef.current || Date.now(),
          cotDeadlineMs: cotDeadlineRef.current,
          questionDeadlineMs: questionDeadlineRef.current,
        })
      );
    } catch {
      // Abaikan jika storage penuh
    }
  }, [
    isRestored,
    isFinished,
    existingAttempt,
    progressStorageKey,
    activeQuestionId,
    lastCompletedQuestionId,
    answers,
    score,
    rawPoints,
    streak,
    wrongCount,
    correctCount,
    selectedId,
    wrongOptionIds,
    retryNotice,
    currentQuestionWrongs,
    feedback,
  ]);

  const finishQuiz = useCallback(
    (
      finalScore: number,
      finalCorrect: number,
      finalWrong: number,
      finalAnswers: QuizAttemptAnswer[]
    ) => {
      const elapsed = startedAtRef.current
        ? Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000))
        : 1;
      setDurationSeconds(elapsed);
      setActiveQuestionId(null);
      setIsFinished(true);
      playTriumphSound();

      try {
        localStorage.removeItem(progressStorageKey);
      } catch {
        // Abaikan
      }

      void submitTeacherQuizAttempt({
        quizId: quiz.id,
        studentName,
        score: finalScore,
        correctCount: finalCorrect,
        wrongCount: finalWrong,
        totalQuestions: questions.length,
        durationSeconds: elapsed,
        answers: finalAnswers,
      });
    },
    [quiz.id, studentName, questions.length, progressStorageKey]
  );

  // Buka titik bulat di peta dengan animasi menyusuri garis path terlebih dahulu
  const handleSelectNode = (question: TeacherQuizQuestion) => {
    // Jika titik sudah selesai, masih ada soal aktif, atau sedang bergerak, blokir
    if (answersByQuestionId[question.id]) return;
    if (activeQuestionId !== null || movingToQuestionId !== null) return;

    playTapSound();
    setMovingToQuestionId(question.id);
  };

  // Dipanggil tepat setelah animasi avatar benar-benar sampai di pos tujuan
  const handleArriveAtNode = useCallback(
    (questionId: string) => {
      setMovingToQuestionId(null);
      setActiveQuestionId(questionId);
      setSelectedId(null);
      setWrongOptionIds([]);
      setRetryNotice(null);
      setCurrentQuestionWrongs(0);
      setFeedback(null);

      if (isSpeedMode) {
        questionDeadlineRef.current = Date.now() + perQuestionSeconds * 1000;
        setTimeLeft(perQuestionSeconds);
      }
    },
    [isSpeedMode, perQuestionSeconds]
  );

  // Tutup pop-up soal setelah titik selesai & cek apakah seluruh titik selesai
  const completeActiveNodeAndReturnToMap = useCallback(
    (
      nextScore: number,
      nextCorrect: number,
      nextWrong: number,
      nextAnswers: QuizAttemptAnswer[],
      completedQId: string
    ) => {
      setLastCompletedQuestionId(completedQId);
      setActiveQuestionId(null);
      setSelectedId(null);
      setWrongOptionIds([]);
      setRetryNotice(null);
      setCurrentQuestionWrongs(0);
      setFeedback(null);
      questionDeadlineRef.current = null;

      if (nextAnswers.length >= questions.length) {
        finishQuiz(nextScore, nextCorrect, nextWrong, nextAnswers);
      }
    },
    [questions.length, finishQuiz]
  );

  // Timer COT (Cut-Off Time) untuk mode Siapa Tepat
  useEffect(() => {
    if (!isRestored || isSpeedMode || cotTotalSeconds === null || isFinished) {
      return;
    }

    if (cotLeft <= 0) {
      finishQuiz(score, correctCount, wrongCount, answers);
      return;
    }

    const timer = setInterval(() => {
      if (cotDeadlineRef.current !== null) {
        setCotLeft(
          Math.max(0, Math.ceil((cotDeadlineRef.current - Date.now()) / 1000))
        );
      } else {
        setCotLeft((t) => Math.max(0, t - 1));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [
    isRestored,
    isSpeedMode,
    cotTotalSeconds,
    isFinished,
    cotLeft,
    finishQuiz,
    score,
    correctCount,
    wrongCount,
    answers,
  ]);

  // Timer per soal untuk mode Siapa Cepat saat pop-up soal aktif
  useEffect(() => {
    if (
      !isRestored ||
      !isSpeedMode ||
      isFinished ||
      feedback !== null ||
      !activeQuestion
    ) {
      return;
    }

    if (timeLeft <= 0) {
      playWrongSound();
      setStreak(0);
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      const timeoutAnswer: QuizAttemptAnswer = {
        question_id: activeQuestion.id,
        selected_id: null,
        is_correct: false,
        wrong_attempts: 1,
      };
      const nextAnswers = [...answers, timeoutAnswer];
      setAnswers(nextAnswers);
      setFeedback({
        isCorrect: false,
        earned: 0,
        explanation: "Waktu habis! Titik ini selesai, silakan pilih titik lain di peta.",
      });
      return;
    }

    const timer = setInterval(() => {
      if (questionDeadlineRef.current !== null) {
        setTimeLeft(
          Math.max(
            0,
            Math.ceil((questionDeadlineRef.current - Date.now()) / 1000)
          )
        );
      } else {
        setTimeLeft((t) => Math.max(0, t - 1));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [
    isRestored,
    isSpeedMode,
    isFinished,
    feedback,
    activeQuestion,
    timeLeft,
    answers,
    wrongCount,
  ]);

  const totalMaxPoints = questions.reduce((sum, q) => sum + (q.points || 20), 0);

  const handleSelectOption = (opt: QuizOption) => {
    if (feedback !== null || !activeQuestion) return;
    if (!isSpeedMode && wrongOptionIds.includes(opt.id)) return;

    const isCorrect = Boolean(opt.is_correct);

    // Mode Siapa Tepat: wajib menemukan jawaban benar sebelum bisa menutup/pindah titik
    if (!isSpeedMode && !isCorrect) {
      playWrongSound();
      setStreak(0);
      setWrongOptionIds((prev) => [...prev, opt.id]);
      setWrongCount((w) => w + 1);
      setCurrentQuestionWrongs((cw) => cw + 1);
      setRetryNotice(
        "Belum tepat! Kamu harus menyelesaikan soal ini sampai menemukan jawaban yang benar."
      );
      return;
    }

    const questionPoints = isCorrect ? activeQuestion.points || 20 : 0;
    const nextRawPoints = rawPoints + questionPoints;
    const nextScore =
      totalMaxPoints > 0
        ? Math.min(100, Math.round((nextRawPoints / totalMaxPoints) * 100))
        : 0;
    const earned = Math.max(0, nextScore - score);

    let nextWrong = wrongCount;
    if (isCorrect) {
      playCorrectSound();
      setStreak((s) => s + 1);
      setRetryNotice(null);
    } else {
      playWrongSound();
      setStreak(0);
      nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
    }

    const nextCorrect = isCorrect ? correctCount + 1 : correctCount;
    const nextAnswers: QuizAttemptAnswer[] = [
      ...answers,
      {
        question_id: activeQuestion.id,
        selected_id: opt.id,
        is_correct: isCorrect,
        wrong_attempts: !isSpeedMode
          ? currentQuestionWrongs
          : isCorrect
            ? 0
            : 1,
      },
    ];

    setSelectedId(opt.id);
    setRawPoints(nextRawPoints);
    setScore(nextScore);
    setCorrectCount(nextCorrect);
    setAnswers(nextAnswers);
    setFeedback({
      isCorrect,
      earned,
      explanation: opt.explanation,
    });

    if (isSpeedMode && isCorrect) {
      const qId = activeQuestion.id;
      setTimeout(() => {
        completeActiveNodeAndReturnToMap(
          nextScore,
          nextCorrect,
          nextWrong,
          nextAnswers,
          qId
        );
      }, 900);
    }
  };

  if (questions.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-playmu-cream p-4 text-playmu-navy">
        <Card variant="white" className="max-w-md text-center space-y-4">
          <p className="font-bold">Quiz ini belum memiliki soal.</p>
          <Link href="/adventure">
            <Button variant="navy" size="sm">
              Kembali ke Peta
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (isFinished) {
    const accuracy = Math.round((correctCount / questions.length) * 100);
    return (
      <div className="relative min-h-screen bg-playmu-cream px-4 py-8 text-playmu-navy">
        <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-15" />

        <div className="relative z-10 mx-auto max-w-2xl space-y-5">
          <Card
            variant="white"
            className="border-2 border-playmu-gold text-center space-y-4"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-playmu-gold text-playmu-navy-dark shadow-md">
              <Trophy className="h-8 w-8" />
            </div>

            <div>
              <Badge variant={isSpeedMode ? "gold" : "sky"}>
                {isSpeedMode ? "Mode Siapa Cepat" : "Mode Siapa Tepat"}
              </Badge>
              <h1 className="mt-2 text-2xl font-extrabold text-playmu-navy">
                Quiz Selesai, {studentName}!
              </h1>
              <p className="text-sm text-playmu-navy/70">{quiz.title}</p>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="rounded-xl bg-playmu-cream p-3">
                <p className="text-[11px] font-bold text-playmu-navy/60">
                  Skor Total
                </p>
                <p className="text-2xl font-extrabold text-playmu-gold-dark">
                  {score}
                </p>
              </div>
              <div className="rounded-xl bg-playmu-sage-soft/50 p-3">
                <p className="text-[11px] font-bold text-playmu-navy/60">
                  Benar
                </p>
                <p className="text-2xl font-extrabold text-playmu-sage-dark">
                  {correctCount}/{questions.length}
                </p>
              </div>
              <div className="rounded-xl bg-playmu-sky-light/50 p-3">
                <p className="text-[11px] font-bold text-playmu-navy/60">
                  Akurasi
                </p>
                <p className="text-2xl font-extrabold text-playmu-navy">
                  {accuracy}%
                </p>
              </div>
            </div>

            <p className="text-xs text-playmu-navy/60">
              Waktu penyelesaian: {durationSeconds} detik (
              {(durationSeconds / 60).toFixed(2)} menit)
              {!isSpeedMode && ` • Total percobaan salah: ${wrongCount}x`}
            </p>

            {/* Kata-kata Motivasi / Apresiasi dari Guru */}
            <div className="rounded-2xl border-2 border-playmu-sage bg-playmu-sage-soft/40 p-4 text-left">
              <div className="flex items-center gap-2 text-xs font-extrabold text-playmu-sage-dark">
                <HeartHandshake className="h-4 w-4" />
                <span>Pesan Motivasi &amp; Apresiasi dari Guru</span>
              </div>
              <p className="mt-1.5 text-sm font-medium italic text-playmu-navy">
                &ldquo;{quiz.motivation_message}&rdquo;
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <Link href="/adventure">
                <Button variant="gold" size="sm">
                  <ArrowLeft className="h-4 w-4" />
                  Kembali ke Dashboard Siswa
                </Button>
              </Link>
            </div>
          </Card>

          {/* Detail Soal & Jawaban */}
          <Card variant="white" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-playmu-navy">
                Detail Soal &amp; Jawaban
              </h2>
              <Badge variant="sky">{questions.length} Soal</Badge>
            </div>
            {questions.map((q, idx) => {
              const ans = answersByQuestionId[q.id] ?? answers[idx];
              const correctOpt = q.options.find((o) => o.is_correct);
              const pickedOpt = q.options.find((o) => o.id === ans?.selected_id);
              return (
                <div
                  key={q.id}
                  className={cn(
                    "rounded-xl border p-4 text-xs space-y-2.5",
                    ans?.is_correct
                      ? "border-playmu-sage bg-playmu-sage-soft/25"
                      : "border-red-200 bg-red-50/40"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-playmu-navy">
                      Soal #{idx + 1}
                    </span>
                    <Badge variant={ans?.is_correct ? "success" : "gold"}>
                      {ans?.is_correct ? "Benar" : "Salah"}
                    </Badge>
                  </div>
                  <p className="text-sm font-bold text-playmu-navy leading-snug">
                    {q.question}
                  </p>

                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => {
                      const isPicked = opt.id === ans?.selected_id;
                      const isRight = opt.is_correct;
                      const letter = String.fromCharCode(65 + optIdx);

                      return (
                        <div
                          key={opt.id}
                          className={cn(
                            "flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs",
                            isRight
                              ? "border-playmu-sage bg-playmu-sage-soft/60 font-bold text-playmu-sage-dark"
                              : isPicked
                                ? "border-red-300 bg-red-100/70 font-semibold text-red-700"
                                : "border-playmu-cream-dark bg-white/70 text-playmu-navy/75"
                          )}
                        >
                          <span>
                            {letter}. {opt.text}
                          </span>
                          <div className="flex shrink-0 items-center gap-1.5">
                            {isPicked && (
                              <span className="rounded bg-playmu-navy/10 px-1.5 py-0.5 text-[10px] font-bold text-playmu-navy">
                                Pilihanmu
                              </span>
                            )}
                            {isRight && (
                              <CheckCircle2 className="h-4 w-4 text-playmu-sage-dark" />
                            )}
                            {isPicked && !isRight && (
                              <XCircle className="h-4 w-4 text-red-600" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {!pickedOpt && (
                    <p className="text-red-700 font-semibold">
                      Jawabanmu: Tidak terjawab (waktu habis)
                    </p>
                  )}

                  {correctOpt?.explanation && (
                    <p className="rounded-lg bg-white/80 px-3 py-2 text-[11px] text-playmu-navy/80 italic">
                      <span className="font-bold not-italic text-playmu-navy">
                        Hikmah:{" "}
                      </span>
                      {correctOpt.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-playmu-cream px-4 py-6 text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-15" />

      <div className="relative z-10 mx-auto max-w-4xl space-y-5">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setExitModalOpen(true)}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-playmu-navy/75 hover:text-playmu-navy cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Keluar
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={isSpeedMode ? "gold" : "sky"}>
              {isSpeedMode ? (
                <span className="inline-flex items-center gap-1">
                  <Zap className="h-3.5 w-3.5" /> Siapa Cepat
                </span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <Target className="h-3.5 w-3.5" /> Siapa Tepat
                </span>
              )}
            </Badge>

            {!isSpeedMode && cotTotalSeconds !== null && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold",
                  cotLeft <= 60
                    ? "bg-red-100 text-red-600 animate-pulse"
                    : "bg-playmu-sage-soft text-playmu-sage-dark"
                )}
              >
                <Clock className="h-3.5 w-3.5" />
                Sisa Waktu: {formatCountdown(cotLeft)}
              </span>
            )}
          </div>

          <span className="text-xs font-extrabold text-playmu-gold-dark">
            Skor: {score}
          </span>
        </div>

        {/* Judul & Petunjuk Board-Game */}
        <Card variant="white" className="border-playmu-cream-dark">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-lg font-extrabold text-playmu-navy sm:text-xl">
                {quiz.title}
              </h1>
              <p className="text-xs text-playmu-navy/70">
                Ketuk titik bulat oranye mana saja di peta untuk membuka soal. Selesaikan pos yang dibuka sebelum memilih pos lainnya!
              </p>
            </div>
          </div>
        </Card>

        {/* Peta Board-Game Interaktif */}
        <QuizBoardMap
          theme={quiz.map_theme ?? "hutan"}
          questions={questions}
          answersByQuestionId={answersByQuestionId}
          activeQuestionId={activeQuestionId}
          movingToQuestionId={movingToQuestionId}
          lastCompletedQuestionId={lastCompletedQuestionId}
          streak={streak}
          onSelectNode={handleSelectNode}
          onArriveAtNode={handleArriveAtNode}
        />
      </div>

      {/* Pop-up Soal (Harus diselesaikan sebelum pindah titik lain) */}
      <Modal
        open={Boolean(activeQuestion)}
        onClose={() => {
          if (feedback && activeQuestion) {
            completeActiveNodeAndReturnToMap(
              score,
              correctCount,
              wrongCount,
              answers,
              activeQuestion.id
            );
          }
        }}
        hideClose={feedback === null}
        title={
          activeQuestionIndex >= 0
            ? `Tantangan Pos #${activeQuestionIndex + 1}`
            : "Tantangan Pos"
        }
        maxWidth="max-w-xl"
      >
        {activeQuestion && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="rounded-full bg-playmu-cream px-3 py-1 text-playmu-navy">
                Pos #{activeQuestionIndex + 1} dari {questions.length}
              </span>
              {isSpeedMode && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3 py-1 font-extrabold",
                    timeLeft <= 5
                      ? "bg-red-100 text-red-600 animate-pulse"
                      : "bg-playmu-sky-light/60 text-playmu-navy"
                  )}
                >
                  <Clock className="h-3.5 w-3.5" />
                  {formatCountdown(timeLeft)}
                </span>
              )}
            </div>

            <h2 className="text-base font-extrabold text-playmu-navy leading-snug sm:text-lg">
              {activeQuestion.question}
            </h2>

            <div className="space-y-2.5">
              {activeQuestion.options.map((opt) => {
                const isSelected = selectedId === opt.id;
                const isTriedWrong =
                  !isSpeedMode && wrongOptionIds.includes(opt.id);
                const showResult = feedback !== null;
                const isCorrectOpt = Boolean(opt.is_correct);

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={showResult || isTriedWrong}
                    onClick={() => handleSelectOption(opt)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl border-2 border-b-4 p-3.5 text-left text-sm font-semibold transition-all cursor-pointer active:translate-y-0.5 active:border-b-2",
                      !showResult &&
                      !isTriedWrong &&
                      "border-playmu-sky-light bg-playmu-cream/35 hover:border-playmu-navy hover:bg-white",
                      !showResult &&
                      isTriedWrong &&
                      "border-red-300 bg-red-50 text-red-600 opacity-75 cursor-not-allowed",
                      showResult &&
                      isCorrectOpt &&
                      "border-playmu-sage-dark bg-playmu-sage-soft text-playmu-sage-dark",
                      showResult &&
                      isSelected &&
                      !isCorrectOpt &&
                      "border-red-400 bg-red-50 text-red-700",
                      showResult &&
                      !isSelected &&
                      !isCorrectOpt &&
                      "border-slate-200 bg-slate-50 opacity-60"
                    )}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white border border-playmu-sky-light text-xs font-extrabold text-playmu-navy shadow-2xs">
                      {opt.id.toUpperCase()}
                    </span>
                    <span className="flex-1">{opt.text}</span>
                    {isTriedWrong && !showResult && (
                      <XCircle className="h-5 w-5 shrink-0 text-red-500" />
                    )}
                    {showResult && isCorrectOpt && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-playmu-sage-dark" />
                    )}
                    {showResult && isSelected && !isCorrectOpt && (
                      <XCircle className="h-5 w-5 shrink-0 text-red-500" />
                    )}
                  </button>
                );
              })}
            </div>

            {!feedback && retryNotice && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-bold text-amber-800">
                {retryNotice}
              </div>
            )}

            {feedback && (
              <div className="space-y-3 pt-1">
                <div
                  className={cn(
                    "rounded-xl border p-3 text-xs font-medium",
                    feedback.isCorrect
                      ? "border-playmu-sage bg-playmu-sage-soft/50 text-playmu-sage-dark"
                      : "border-amber-200 bg-amber-50 text-amber-800"
                  )}
                >
                  <p className="font-extrabold">
                    {feedback.isCorrect
                      ? `Tepat sekali! +${feedback.earned} Poin${streak >= 2 ? ` (${streak}x beruntun!)` : ""}`
                      : "Belum tepat."}
                  </p>
                  {feedback.explanation && (
                    <p className="mt-1">{feedback.explanation}</p>
                  )}
                </div>

                {(!isSpeedMode || !feedback.isCorrect) && (
                  <Button
                    variant="gold"
                    size="md"
                    block
                    onClick={() =>
                      completeActiveNodeAndReturnToMap(
                        score,
                        correctCount,
                        wrongCount,
                        answers,
                        activeQuestion.id
                      )
                    }
                  >
                    <span>
                      {answers.length >= questions.length
                        ? "Lihat Hasil & Gerbang Akhir"
                        : "Selesai & Kembali ke Peta"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Pop-up Konfirmasi Keluar Quiz */}
      <Modal
        open={exitModalOpen}
        onClose={() => setExitModalOpen(false)}
        title="Keluar dari Quiz?"
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p className="leading-relaxed">
              Apakah kamu yakin ingin keluar dari quiz ini sekarang? Progress dan waktu pengerjaan tetap tersimpan sementara jika kamu kembali lagi.
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="gold"
              size="sm"
              onClick={() => setExitModalOpen(false)}
            >
              Batal, Lanjut Quiz
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setExitModalOpen(false);
                router.push("/adventure");
              }}
            >
              Ya, Keluar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
