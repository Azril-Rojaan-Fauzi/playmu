"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  FileQuestion,
  Plus,
  Pencil,
  Trash2,
  ChevronRight,
  Loader2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ArabesquePattern } from "@/components/decorations/ArabesquePattern";
import { TeacherHeader } from "@/components/layout/TeacherHeader";
import { signOutTeacher } from "@/actions/auth-actions";
import {
  getModulesByFilter,
  getChallengesByModule,
  deleteModule,
  deleteChallenge,
  importCurriculumTemplate,
} from "@/actions/cms-actions";
import ModuleEditorModal from "@/components/teacher/cms/ModuleEditorModal";
import ChallengeEditorModal from "@/components/teacher/cms/ChallengeEditorModal";
import type { Teacher, GateType, GradeLevel, Challenge, LearningModule } from "@/types/database";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const GATES: { value: GateType; label: string; emoji: string }[] = [
  { value: "al_islam", label: "Al-Islam", emoji: "🕌" },
  { value: "kemuhammadiyahan", label: "Kemuhammadiyahan", emoji: "📖" },
];

const GRADES: { value: GradeLevel; label: string }[] = [
  { value: "VII", label: "VII" },
  { value: "VIII", label: "VIII" },
  { value: "IX", label: "IX" },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function CmsClient({ teacher }: { teacher: Teacher }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Filter state
  const [gate, setGate] = useState<GateType>("al_islam");
  const [grade, setGrade] = useState<GradeLevel>("VII");

  // Data state
  const [modules, setModules] = useState<any[]>([]);
  const [loadedFilter, setLoadedFilter] = useState("");
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(null);
  const [challenges, setChallenges] = useState<Record<string, Challenge[]>>({});

  // Modal state
  const [moduleModal, setModuleModal] = useState<{
    open: boolean;
    editData?: any;
  }>({ open: false });
  const [challengeModal, setChallengeModal] = useState<{
    open: boolean;
    moduleId: string;
    editData?: Challenge;
  }>({ open: false, moduleId: "" });

  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const filterKey = `${gate}:${grade}`;

  const handleSignOut = async () => {
    await signOutTeacher();
    router.push("/");
    router.refresh();
  };

  const handleImportTemplate = () => {
    setStatusMsg(null);
    startTransition(async () => {
      const res = await importCurriculumTemplate(gate, grade);
      if (!res.success) {
        setStatusMsg({ type: "error", text: res.error ?? "Gagal memuat template." });
      } else {
        const { importedModules, importedChallenges } = res.data ?? { importedModules: 0, importedChallenges: 0 };
        setStatusMsg({
          type: "success",
          text: `Berhasil menduplikasi ${importedModules} modul dan ${importedChallenges} soal template kurikulum standar!`,
        });
        loadModules();
      }
    });
  };

  const loadModules = () => {
    startTransition(async () => {
      const res = await getModulesByFilter(gate, grade);
      if (res.success) {
        setModules(res.data as any[]);
        setLoadedFilter(filterKey);
        setExpandedModuleId(null);
        setChallenges({});
      }
    });
  };

  const loadChallenges = (moduleId: string) => {
    if (expandedModuleId === moduleId) {
      setExpandedModuleId(null);
      return;
    }
    setExpandedModuleId(moduleId);
    startTransition(async () => {
      const res = await getChallengesByModule(moduleId);
      if (res.success) {
        setChallenges((prev) => ({ ...prev, [moduleId]: res.data as Challenge[] }));
      }
    });
  };

  const handleDeleteModule = (id: string, title: string) => {
    if (!confirm(`Hapus modul "${title}" beserta semua soalnya?`)) return;
    startTransition(async () => {
      await deleteModule(id);
      loadModules();
    });
  };

  const handleDeleteChallenge = (id: string) => {
    if (!confirm("Hapus soal ini?")) return;
    startTransition(async () => {
      await deleteChallenge(id);
      if (expandedModuleId) loadChallenges(expandedModuleId);
    });
  };

  // Auto-load on filter change
  if (filterKey !== loadedFilter && !isPending) {
    loadModules();
  }

  const getChallengeCount = (mod: any) =>
    mod.challenges?.[0]?.count ?? 0;

  const gameModeBadge = (mode: string) =>
    mode === "siapa_cepat" ? (
      <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-700">
        ⚡ Siapa Cepat
      </span>
    ) : (
      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
        🎯 Siapa Tepat
      </span>
    );

  const typeBadge = (type: string) => {
    switch (type) {
      case "mystery_chest":
        return (
          <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-700">
            🎁 Mystery Chest
          </span>
        );
      case "case_card":
        return (
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
            📋 Case Card
          </span>
        );
      default:
        return (
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-600">
            📝 Kuis
          </span>
        );
    }
  };

  return (
    <div className="relative min-h-screen bg-playmu-cream text-playmu-navy">
      <ArabesquePattern className="fixed inset-0 h-full w-full text-playmu-navy opacity-[0.06]" />
      <TeacherHeader teacherName={teacher.full_name} onSignOut={handleSignOut} />

      <main className="relative z-10 mx-auto max-w-5xl px-4 py-6 space-y-6">
        {/* ── Page Title ──────────────────────────────── */}
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            CMS Konten Pembelajaran
          </h1>
          <p className="text-sm text-playmu-navy/70 mt-1">
            Kelola modul materi dan bank soal untuk siswa.
          </p>
        </div>

        {/* ── Filters ─────────────────────────────────── */}
        <Card variant="white">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            {/* Gate */}
            <div className="flex-1">
              <label className="mb-1.5 block text-xs font-bold text-playmu-navy/70 uppercase tracking-wider">
                Gerbang
              </label>
              <div className="grid grid-cols-2 gap-2">
                {GATES.map((g) => (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => setGate(g.value)}
                    className={`rounded-xl border-2 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                      gate === g.value
                        ? "border-playmu-navy bg-playmu-navy text-white"
                        : "border-playmu-sky-light bg-white text-playmu-navy/70 hover:border-playmu-navy/40"
                    }`}
                  >
                    {g.emoji} {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Grade */}
            <div className="flex-1">
              <label className="mb-1.5 block text-xs font-bold text-playmu-navy/70 uppercase tracking-wider">
                Jenjang
              </label>
              <div className="grid grid-cols-3 gap-2">
                {GRADES.map((g) => (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => setGrade(g.value)}
                    className={`rounded-xl border-2 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                      grade === g.value
                        ? "border-playmu-navy bg-playmu-navy text-white"
                        : "border-playmu-sky-light bg-white text-playmu-navy/70 hover:border-playmu-navy/40"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* ── Status Notification ────────────────────── */}
        {statusMsg && (
          <div
            className={`flex items-start gap-2.5 rounded-xl border p-3 text-sm animate-in fade-in ${
              statusMsg.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {statusMsg.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            )}
            <span className="flex-1 font-medium">{statusMsg.text}</span>
            <button
              onClick={() => setStatusMsg(null)}
              className="text-xs font-bold hover:underline cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* ── Toolbar ─────────────────────────────────── */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Modul Materi
            {isPending && <Loader2 className="h-4 w-4 animate-spin text-playmu-navy/50" />}
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="gold"
              size="sm"
              loading={isPending}
              onClick={handleImportTemplate}
            >
              <Sparkles className="h-4 w-4" />
              Gunakan Template Kurikulum Bawaan
            </Button>
            <Button
              variant="navy"
              size="sm"
              onClick={() => setModuleModal({ open: true })}
            >
              <Plus className="h-4 w-4" />
              Tambah Modul
            </Button>
          </div>
        </div>

        {/* ── Module List ─────────────────────────────── */}
        {modules.length === 0 && loadedFilter === filterKey && !isPending ? (
          <Card variant="white" className="text-center py-10 space-y-4">
            <BookOpen className="mx-auto h-12 w-12 text-playmu-navy/25" />
            <div>
              <p className="text-sm font-semibold text-playmu-navy">
                Belum ada modul untuk filter ini.
              </p>
              <p className="text-xs text-playmu-navy/60 mt-1 max-w-md mx-auto">
                Anda bisa membuat modul baru dari awal atau langsung menyalin modul dan bank soal standar PAI &amp; ISMUBA dengan satu klik.
              </p>
            </div>
            <div className="flex justify-center gap-2 pt-1">
              <Button
                variant="gold"
                size="sm"
                loading={isPending}
                onClick={handleImportTemplate}
              >
                <Sparkles className="h-4 w-4" />
                Gunakan Template Kurikulum Bawaan
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setModuleModal({ open: true })}
              >
                <Plus className="h-4 w-4" />
                Tambah Modul Manual
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-3">
            {modules.map((mod) => (
              <Card key={mod.id} variant="white" hoverable>
                <div className="flex items-center gap-3">
                  {/* Order badge */}
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-playmu-navy text-white text-sm font-bold">
                    {mod.order_index}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm truncate">{mod.title}</p>
                    <p className="text-xs text-playmu-navy/60 truncate">
                      {mod.description || "Tanpa deskripsi"} · {getChallengeCount(mod)} soal
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => loadChallenges(mod.id)}
                      className="rounded-lg p-1.5 text-playmu-navy/50 hover:bg-playmu-sky-light hover:text-playmu-navy transition-colors cursor-pointer"
                      title="Lihat soal"
                    >
                      <ChevronRight
                        className={`h-4 w-4 transition-transform ${
                          expandedModuleId === mod.id ? "rotate-90" : ""
                        }`}
                      />
                    </button>
                    <button
                      onClick={() => setModuleModal({ open: true, editData: mod })}
                      className="rounded-lg p-1.5 text-playmu-navy/50 hover:bg-playmu-sky-light hover:text-playmu-navy transition-colors cursor-pointer"
                      title="Edit modul"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteModule(mod.id, mod.title)}
                      className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                      title="Hapus modul"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Expanded: challenges list */}
                {expandedModuleId === mod.id && (
                  <div className="mt-4 border-t border-playmu-sky-light/50 pt-4 space-y-2">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xs font-bold text-playmu-navy/70 uppercase tracking-wider flex items-center gap-1.5">
                        <FileQuestion className="h-3.5 w-3.5" />
                        Bank Soal
                      </h3>
                      <Button
                        variant="gold"
                        size="sm"
                        onClick={() =>
                          setChallengeModal({ open: true, moduleId: mod.id })
                        }
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Tambah Soal
                      </Button>
                    </div>

                    {!challenges[mod.id] || challenges[mod.id].length === 0 ? (
                      <p className="text-xs text-playmu-navy/50 text-center py-4">
                        Belum ada soal di modul ini.
                      </p>
                    ) : (
                      challenges[mod.id].map((ch, idx) => (
                        <div
                          key={ch.id}
                          className="rounded-xl bg-playmu-cream/60 p-3 flex items-start gap-3"
                        >
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-playmu-navy/10 text-[11px] font-bold text-playmu-navy/70">
                            {idx + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium leading-snug truncate">
                              {ch.question}
                            </p>
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              {typeBadge(ch.challenge_type)}
                              {gameModeBadge(ch.game_mode)}
                              <span className="rounded-full bg-playmu-gold/20 px-2 py-0.5 text-[10px] font-bold text-playmu-gold-dark">
                                {ch.points_reward} poin · {ch.xp_reward} XP
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <button
                              onClick={() =>
                                setChallengeModal({
                                  open: true,
                                  moduleId: mod.id,
                                  editData: ch,
                                })
                              }
                              className="rounded-lg p-1.5 text-playmu-navy/50 hover:bg-white hover:text-playmu-navy transition-colors cursor-pointer"
                              title="Edit soal"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteChallenge(ch.id)}
                              className="rounded-lg p-1.5 text-red-400 hover:bg-white hover:text-red-600 transition-colors cursor-pointer"
                              title="Hapus soal"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* ── Modals ────────────────────────────────────── */}
      {moduleModal.open && (
        <ModuleEditorModal
          gate={gate}
          gradeLevel={grade}
          editData={moduleModal.editData}
          onClose={() => setModuleModal({ open: false })}
          onSaved={() => {
            setModuleModal({ open: false });
            loadModules();
          }}
        />
      )}
      {challengeModal.open && (
        <ChallengeEditorModal
          moduleId={challengeModal.moduleId}
          editData={challengeModal.editData}
          onClose={() => setChallengeModal({ open: false, moduleId: "" })}
          onSaved={() => {
            setChallengeModal({ open: false, moduleId: "" });
            if (expandedModuleId) loadChallenges(expandedModuleId);
          }}
        />
      )}
    </div>
  );
}
