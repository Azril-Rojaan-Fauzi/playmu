"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
} from "lucide-react";
import { StudentHeader } from "@/components/layout/StudentHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import { IslamicCrescent } from "@/components/decorations/IslamicCrescent";
import { SunIcon } from "@/components/decorations/SunIcon";
import { MarkdownRenderer } from "@/components/module/MarkdownRenderer";
import {
  completeModuleReading,
  type ModuleDetailData,
} from "@/actions/module-actions";

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
    }
    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.slice(1);
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function ModuleViewerClient({ data }: { data: ModuleDetailData }) {
  const router = useRouter();
  const { module, challenges, session } = data;

  const [imgError, setImgError] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [alreadyRead, setAlreadyRead] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [xpToast, setXpToast] = useState(false);

  const storageKey = session
    ? `playmu_read_modules_${session.id}`
    : "playmu_read_modules_guest";

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const ids = JSON.parse(raw) as string[];
        if (ids.includes(module.id)) setAlreadyRead(true);
      }
    } catch {
      // ignore
    }

    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [module.id, storageKey]);

  const readingMinutes = useMemo(() => {
    const words = module.content_body.trim().split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 140));
  }, [module.content_body]);

  const gateLabel =
    module.gate === "al_islam" ? "Gerbang Al-Islam" : "Gerbang Kemuhammadiyahan";

  const toggleNarration = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const plainText = module.content_body
      .replace(/[#>*_`]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const utterance = new SpeechSynthesisUtterance(
      `${module.title}. ${plainText}`
    );
    utterance.lang = "id-ID";
    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const handleFinishReading = async () => {
    setCompleting(true);

    if (!alreadyRead && session) {
      await completeModuleReading(session.id);
      try {
        const raw = localStorage.getItem(storageKey);
        const ids: string[] = raw ? JSON.parse(raw) : [];
        if (!ids.includes(module.id)) {
          ids.push(module.id);
          localStorage.setItem(storageKey, JSON.stringify(ids));
        }
      } catch {
        // ignore
      }
      setAlreadyRead(true);
      setXpToast(true);
    }

    const firstChallenge = challenges[0];
    setTimeout(
      () => {
        if (firstChallenge) {
          router.push(`/adventure/challenge/${firstChallenge.id}`);
        } else {
          router.push("/adventure");
        }
      },
      xpToast || (!alreadyRead && session) ? 900 : 150
    );
  };

  const mediaUrl = module.media_url?.trim() || "";
  const youtubeUrl = mediaUrl ? getYouTubeEmbedUrl(mediaUrl) : null;
  const isAudio = /\.(mp3|wav|ogg|m4a)(\?.*)?$/i.test(mediaUrl);

  return (
    <div className="relative min-h-screen bg-playmu-cream pb-16 text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-15" />

      {session && (
        <StudentHeader
          studentName={session.student_name}
          gradeLevel={session.grade_level}
          totalXp={session.total_xp}
          totalPoints={session.total_points}
          currentLevel={session.current_level}
        />
      )}

      <main className="relative z-10 mx-auto max-w-3xl space-y-6 px-4 pt-6 sm:px-6">
        {/* Breadcrumb & Back */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/adventure"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-playmu-navy/75 hover:text-playmu-navy transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Peta</span>
          </Link>

          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-playmu-navy/70">
            <span>{gateLabel}</span>
            <span>›</span>
            <span>Kelas {module.grade_level}</span>
            <span>›</span>
            <span className="font-bold text-playmu-navy">Materi</span>
          </div>
        </div>

        {/* Module Header Card */}
        <Card variant="white" className="border-playmu-cream-dark shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={module.gate === "al_islam" ? "navy" : "sage"}>
                  {module.gate === "al_islam" ? (
                    <IslamicCrescent size={14} className="mr-1" />
                  ) : (
                    <SunIcon size={14} className="mr-1" />
                  )}
                  {gateLabel}
                </Badge>
                <Badge variant="sky">Kelas {module.grade_level}</Badge>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-playmu-navy/65">
                  <Clock className="h-3.5 w-3.5" />
                  {readingMinutes} menit baca
                </span>
              </div>

              <h1 className="text-2xl font-extrabold text-playmu-navy sm:text-3xl">
                {module.title}
              </h1>

              {module.description && (
                <p className="text-sm leading-relaxed text-playmu-navy/75">
                  {module.description}
                </p>
              )}
            </div>

            <Button
              type="button"
              variant={isSpeaking ? "navy" : "sky"}
              size="sm"
              onClick={toggleNarration}
              className="shrink-0"
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="h-4 w-4" />
                  <span>Hentikan Suara</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4" />
                  <span>Dengarkan Narasi</span>
                </>
              )}
            </Button>
          </div>
        </Card>

        {/* Media Support (Video / Audio / Ilustrasi) */}
        {mediaUrl && (
          <Card variant="white" className="border-playmu-cream-dark overflow-hidden p-3 sm:p-4">
            {youtubeUrl ? (
              <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                <iframe
                  src={youtubeUrl}
                  title={module.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : isAudio ? (
              <div className="space-y-2 p-2">
                <p className="text-xs font-bold text-playmu-navy">
                  Audio Tilawah / Penjelasan Materi
                </p>
                <audio controls className="w-full" src={mediaUrl}>
                  Browser Anda tidak mendukung pemutar audio.
                </audio>
              </div>
            ) : !imgError ? (
              <div className="relative overflow-hidden rounded-xl bg-playmu-sky-light/40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mediaUrl}
                  alt={module.title}
                  onError={() => setImgError(true)}
                  className="max-h-72 w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-playmu-sky-light to-playmu-sage-soft p-6 text-playmu-navy">
                <BookOpen className="h-8 w-8 text-playmu-navy/70" />
                <div>
                  <p className="text-sm font-bold">Ilustrasi Materi {module.title}</p>
                  <p className="text-xs text-playmu-navy/70">
                    Simak penjelasan ringkas berikut untuk memahami materi dengan baik.
                  </p>
                </div>
              </div>
            )}
          </Card>
        )}

        {/* Area Konten Materi */}
        <Card variant="white" className="border-playmu-cream-dark shadow-sm">
          <MarkdownRenderer content={module.content_body} />
        </Card>

        {/* XP Toast Feedback */}
        {xpToast && (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-playmu-sage bg-playmu-sage-soft p-3 text-sm font-bold text-playmu-sage-dark shadow-sm">
            <Sparkles className="h-5 w-5 text-playmu-gold-dark" />
            <span>+10 XP Apresiasi Membaca berhasil ditambahkan!</span>
          </div>
        )}

        {/* Tombol Penyelesaian Materi */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button
            variant="gold"
            size="lg"
            block
            loading={completing}
            onClick={handleFinishReading}
            className="shadow-md"
          >
            {alreadyRead ? (
              <>
                <Swords className="h-5 w-5" />
                <span>
                  {challenges.length > 0
                    ? "Lanjut ke Tantangan Berikutnya"
                    : "Kembali ke Peta Petualangan"}
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-5 w-5" />
                <span>Saya Sudah Membaca &amp; Siap Menghadapi Tantangan</span>
              </>
            )}
          </Button>
        </div>
      </main>
    </div>
  );
}
