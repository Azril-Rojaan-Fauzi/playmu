"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Compass,
  Gift,
  Lock,
  ScrollText,
  Sparkles,
  Swords,
  Trophy,
  Award,
  Navigation,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { StudentHeader } from "@/components/layout/StudentHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import { IslamicCrescent } from "@/components/decorations/IslamicCrescent";
import { LanternIcon } from "@/components/decorations/LanternIcon";
import { SunIcon } from "@/components/decorations/SunIcon";
import type { AdventureDashboardData } from "@/actions/adventure-actions";
import type { GateType, GradeLevel } from "@/types/database";

const GRADES: GradeLevel[] = ["VII", "VIII", "IX"];

interface AdventureMapProps {
  data: AdventureDashboardData;
}

export function AdventureMap({ data }: AdventureMapProps) {
  const { session, modules, completedChallengeIds } = data;
  const completedSet = useMemo(
    () => new Set(completedChallengeIds),
    [completedChallengeIds]
  );

  const defaultGrade = (session.classes?.grade_level as GradeLevel) || "VII";
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(defaultGrade);
  const [activeGate, setActiveGate] = useState<GateType>("al_islam");
  const [highlightedNodeId, setHighlightedNodeId] = useState<string | null>(
    null
  );

  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Filter modul sesuai jenjang terpilih
  const gradeModules = useMemo(
    () => modules.filter((m) => m.grade_level === selectedGrade),
    [modules, selectedGrade]
  );

  const alIslamModules = useMemo(
    () => gradeModules.filter((m) => m.gate === "al_islam"),
    [gradeModules]
  );

  const kemuhammadiyahanModules = useMemo(
    () => gradeModules.filter((m) => m.gate === "kemuhammadiyahan"),
    [gradeModules]
  );

  // Hitung total progres keseluruhan di jenjang terpilih
  const { totalChallenges, completedCount, progressPct } = useMemo(() => {
    const allChallenges = gradeModules.flatMap((m) => m.challenges);
    const total = allChallenges.length;
    const done = allChallenges.filter((c) => completedSet.has(c.id)).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { totalChallenges: total, completedCount: done, progressPct: pct };
  }, [gradeModules, completedSet]);

  // Cari misi aktif berikutnya untuk fitur Smart Guided Path
  const nextMission = useMemo(() => {
    for (const mod of gradeModules) {
      for (const ch of mod.challenges) {
        if (!completedSet.has(ch.id)) {
          return {
            challengeId: ch.id,
            gate: mod.gate as GateType,
            title: mod.title,
            challengeType: ch.challenge_type,
          };
        }
      }
    }
    return null;
  }, [gradeModules, completedSet]);

  const handleGuidedPath = () => {
    if (!nextMission) return;
    setActiveGate(nextMission.gate);
    setHighlightedNodeId(nextMission.challengeId);

    // Tunggu render gate switch jika berbeda tab di mobile
    setTimeout(() => {
      const target = nodeRefs.current[nextMission.challengeId];
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 100);

    setTimeout(() => {
      setHighlightedNodeId((prev) =>
        prev === nextMission.challengeId ? null : prev
      );
    }, 2600);
  };

  const renderGateSection = (
    gate: GateType,
    gateTitle: string,
    gateSubtitle: string,
    gateModules: typeof modules
  ) => {
    const isAlIslam = gate === "al_islam";

    return (
      <section
        className={cn(
          "rounded-3xl border-2 p-5 sm:p-6 shadow-sm transition-all",
          isAlIslam
            ? "border-playmu-sky bg-gradient-to-b from-playmu-sky-light/60 via-white to-playmu-cream"
            : "border-playmu-sage bg-gradient-to-b from-playmu-sage-soft/60 via-white to-playmu-cream",
          // Di mobile tampilkan hanya gate yang aktif; di desktop (lg) tampilkan berdampingan
          activeGate !== gate ? "hidden lg:block" : "block"
        )}
      >
        {/* Gate Header */}
        <div className="mb-6 flex items-center gap-4 border-b border-playmu-navy/10 pb-4">
          <div
            className={cn(
              "flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl shadow-md",
              isAlIslam ? "bg-playmu-navy" : "bg-playmu-sage-dark"
            )}
          >
            {isAlIslam ? (
              <IslamicCrescent size={36} className="text-playmu-gold" />
            ) : (
              <SunIcon size={38} className="text-playmu-gold" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Badge variant={isAlIslam ? "navy" : "sage"}>
                {isAlIslam ? "Gerbang 1" : "Gerbang 2"}
              </Badge>
              <LanternIcon
                size={18}
                className="hidden sm:inline-block text-playmu-gold-dark"
              />
            </div>
            <h2 className="mt-1 text-xl font-extrabold text-playmu-navy truncate">
              {gateTitle}
            </h2>
            <p className="text-xs text-playmu-navy/75">{gateSubtitle}</p>
          </div>
        </div>

        {/* Stepping Stones Path */}
        {gateModules.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-playmu-navy/20 bg-white/60 p-8 text-center text-sm text-playmu-navy/60">
            Belum ada modul untuk jenjang Kelas {selectedGrade} di gerbang ini.
          </div>
        ) : (
          <div className="space-y-6">
            {gateModules.map((mod, modIdx) => {
              const modChallenges = mod.challenges;
              const modDoneCount = modChallenges.filter((c) =>
                completedSet.has(c.id)
              ).length;
              const allModDone =
                modChallenges.length > 0 &&
                modDoneCount === modChallenges.length;

              return (
                <div
                  key={mod.id}
                  className="relative rounded-2xl border border-playmu-cream-dark bg-white/90 p-4 shadow-sm"
                >
                  {/* Module Title Header */}
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-playmu-navy/50">
                        Bab {modIdx + 1}
                      </span>
                      <h3 className="text-base font-extrabold text-playmu-navy leading-snug">
                        {mod.title}
                      </h3>
                      {mod.description && (
                        <p className="mt-0.5 text-xs text-playmu-navy/70 line-clamp-2">
                          {mod.description}
                        </p>
                      )}
                    </div>
                    <Badge
                      variant={allModDone ? "success" : "sky"}
                      className="shrink-0"
                    >
                      {modDoneCount}/{modChallenges.length} Misi
                    </Badge>
                  </div>

                  {/* Stepping Stone Nodes */}
                  <div className="relative pl-4 space-y-3 before:absolute before:left-[27px] before:top-4 before:bottom-4 before:w-0.5 before:bg-playmu-sky-light">
                    {/* Node Materi */}
                    <Link
                      href={`/adventure/module/${mod.id}`}
                      className="group relative flex items-center gap-3.5 rounded-xl border border-playmu-sky/40 bg-playmu-sky-light/30 p-3 transition-all hover:border-playmu-navy/40 hover:bg-playmu-sky-light/60"
                    >
                      <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-playmu-navy text-white shadow-sm group-hover:scale-105 transition-transform">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-playmu-navy">
                          Pelajari Materi
                        </p>
                        <p className="text-xs text-playmu-navy/70 truncate">
                          Baca ringkasan &amp; hikmah sebelum tantangan
                        </p>
                      </div>
                      <span className="text-xs font-bold text-playmu-navy group-hover:translate-x-0.5 transition-transform">
                        Buka →
                      </span>
                    </Link>

                    {/* Challenge Nodes */}
                    {modChallenges.map((ch, idx) => {
                      const isDone = completedSet.has(ch.id);
                      // Node tantangan terbuka jika sudah selesai, atau ini tantangan pertama, atau tantangan sebelumnya sudah selesai
                      const prevDone =
                        idx === 0 ||
                        completedSet.has(modChallenges[idx - 1].id);
                      const isUnlocked = isDone || prevDone;
                      const isHighlighted = highlightedNodeId === ch.id;

                      const typeInfo =
                        ch.challenge_type === "mystery_chest"
                          ? {
                              label: "Peti Misteri",
                              Icon: Gift,
                              badge: "gold" as const,
                            }
                          : ch.challenge_type === "case_card"
                            ? {
                                label: "Kartu Kasus",
                                Icon: ScrollText,
                                badge: "sage" as const,
                              }
                            : {
                                label:
                                  ch.game_mode === "siapa_cepat"
                                    ? "Kuis Siapa Cepat"
                                    : "Kuis Siapa Tepat",
                                Icon: Swords,
                                badge: "sky" as const,
                              };

                      const NodeIcon = isDone
                        ? CheckCircle2
                        : !isUnlocked
                          ? Lock
                          : typeInfo.Icon;

                      const nodeContent = (
                        <div
                          ref={(el) => {
                            nodeRefs.current[ch.id] = el;
                          }}
                          className={cn(
                            "relative flex items-center gap-3.5 rounded-xl border p-3 transition-all",
                            isDone
                              ? "border-playmu-sage bg-playmu-sage-soft/50 hover:bg-playmu-sage-soft"
                              : isUnlocked
                                ? "border-playmu-gold bg-playmu-cream hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
                                : "border-slate-200 bg-slate-50/80 opacity-65 cursor-not-allowed",
                            isHighlighted &&
                              "ring-4 ring-playmu-gold animate-pulse"
                          )}
                        >
                          <div
                            className={cn(
                              "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-sm",
                              isDone
                                ? "bg-playmu-sage-dark text-white"
                                : isUnlocked
                                  ? "bg-playmu-gold text-playmu-navy-dark"
                                  : "bg-slate-200 text-slate-500"
                            )}
                          >
                            <NodeIcon className="h-5 w-5" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge variant={typeInfo.badge}>
                                {typeInfo.label}
                              </Badge>
                              <span className="text-[11px] font-bold text-playmu-gold-dark">
                                +{ch.points_reward} Poin • +{ch.xp_reward} XP
                              </span>
                            </div>
                            <p className="mt-1 text-sm font-bold text-playmu-navy line-clamp-1">
                              {ch.question}
                            </p>
                          </div>

                          {isUnlocked && (
                            <span
                              className={cn(
                                "shrink-0 text-xs font-bold",
                                isDone
                                  ? "text-playmu-sage-dark"
                                  : "text-playmu-navy"
                              )}
                            >
                              {isDone ? "Ulangi" : "Main →"}
                            </span>
                          )}
                        </div>
                      );

                      return isUnlocked ? (
                        <Link
                          key={ch.id}
                          href={`/adventure/challenge/${ch.id}`}
                          className="block"
                        >
                          {nodeContent}
                        </Link>
                      ) : (
                        <div key={ch.id}>{nodeContent}</div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="relative min-h-screen bg-playmu-cream pb-24 text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-15" />

      {/* Header Petualang */}
      <StudentHeader
        studentName={session.student_name}
        gradeLevel={session.classes?.grade_level ?? selectedGrade}
        totalXp={session.total_xp}
        totalPoints={session.total_points}
        currentLevel={session.current_level}
      />

      <main className="relative z-10 mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6">
        {/* Banner Status Petualang & Progress Keseluruhan */}
        <Card variant="white" className="border-playmu-cream-dark shadow-sm">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="gold" dot>
                  Level {session.current_level}
                </Badge>
                {session.classes && (
                  <span className="text-xs font-semibold text-playmu-navy/70">
                    {session.classes.name}
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-extrabold text-playmu-navy sm:text-3xl">
                Peta Petualangan Two Gates
              </h1>
              <p className="text-sm text-playmu-navy/75">
                Selesaikan materi dan tantangan di Gerbang Al-Islam &amp; Kemuhammadiyahan.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:min-w-[260px]">
              <div className="flex items-center justify-between text-xs font-bold text-playmu-navy">
                <span className="flex items-center gap-1.5">
                  <Compass className="h-4 w-4 text-playmu-sage-dark" />
                  Progres Kelas {selectedGrade}
                </span>
                <span>
                  {completedCount}/{totalChallenges} Misi ({progressPct}%)
                </span>
              </div>
              <ProgressBar value={progressPct} size="lg" showLabel />

              <div className="flex items-center justify-between gap-2 pt-1">
                <Link
                  href="/adventure/achievements"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-playmu-navy hover:text-playmu-gold-dark transition-colors"
                >
                  <Award className="h-4 w-4 text-playmu-gold-dark" />
                  <span>
                    Lencana Saya ({session.student_badges.length}/5)
                  </span>
                </Link>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-playmu-gold-dark">
                  <Trophy className="h-3.5 w-3.5" />
                  {session.total_points} Poin
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* Seleksi Jenjang Kelas (VII, VIII, IX) + Mobile Gate Switcher */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-playmu-navy/70">
              Pilih Jenjang:
            </span>
            <div className="inline-flex rounded-xl bg-white p-1 shadow-sm border border-playmu-cream-dark">
              {GRADES.map((grade) => (
                <button
                  key={grade}
                  type="button"
                  onClick={() => setSelectedGrade(grade)}
                  className={cn(
                    "rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer",
                    selectedGrade === grade
                      ? "bg-playmu-navy text-white"
                      : "text-playmu-navy/70 hover:text-playmu-navy"
                  )}
                >
                  Kelas {grade}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Gate Tabs */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-1 shadow-sm border border-playmu-cream-dark lg:hidden">
            <button
              type="button"
              onClick={() => setActiveGate("al_islam")}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition-colors cursor-pointer",
                activeGate === "al_islam"
                  ? "bg-playmu-navy text-white"
                  : "text-playmu-navy/70"
              )}
            >
              <IslamicCrescent size={16} />
              Al-Islam
            </button>
            <button
              type="button"
              onClick={() => setActiveGate("kemuhammadiyahan")}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition-colors cursor-pointer",
                activeGate === "kemuhammadiyahan"
                  ? "bg-playmu-sage-dark text-white"
                  : "text-playmu-navy/70"
              )}
            >
              <SunIcon size={16} />
              Kemuhammadiyahan
            </button>
          </div>
        </div>

        {/* Two Gates Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {renderGateSection(
            "al_islam",
            "Gerbang Al-Islam",
            "Al-Qur'an, Akidah, Akhlak & Fiqih Ibadah",
            alIslamModules
          )}
          {renderGateSection(
            "kemuhammadiyahan",
            "Gerbang Kemuhammadiyahan",
            "Sejarah, Tokoh, Amal Usaha & Kepribadian",
            kemuhammadiyahanModules
          )}
        </div>
      </main>

      {/* Smart Guided Path Floating Button */}
      <div className="fixed bottom-5 right-5 z-30">
        {nextMission ? (
          <Button
            variant="gold"
            size="lg"
            onClick={handleGuidedPath}
            className="shadow-xl ring-2 ring-white"
          >
            <Navigation className="h-5 w-5" />
            <span>Lanjut Misi Berikutnya</span>
          </Button>
        ) : (
          <Link href="/adventure/achievements">
            <Button
              variant="sage"
              size="lg"
              className="shadow-xl ring-2 ring-white"
            >
              <Sparkles className="h-5 w-5" />
              <span>Lihat Prestasi Kelas {selectedGrade}</span>
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
