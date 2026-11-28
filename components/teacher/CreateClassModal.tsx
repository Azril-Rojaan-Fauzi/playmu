"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, GraduationCap, Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { createNewClass } from "@/actions/class-actions";
import type { GradeLevel } from "@/types/database";

/* ------------------------------------------------------------------ */
/*  CreateClassModal – 3-click class creation                          */
/* ------------------------------------------------------------------ */

interface CreateClassModalProps {
  open: boolean;
  onClose: () => void;
}

const GRADE_OPTIONS: { value: GradeLevel; label: string }[] = [
  { value: "VII", label: "Kelas VII" },
  { value: "VIII", label: "Kelas VIII" },
  { value: "IX", label: "Kelas IX" },
];

export default function CreateClassModal({ open, onClose }: CreateClassModalProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [grade, setGrade] = useState<GradeLevel>("VII");
  const [error, setError] = useState<string | null>(null);
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  const handleCreate = () => {
    if (!name.trim()) {
      setError("Nama kelas wajib diisi.");
      return;
    }
    setError(null);

    startTransition(async () => {
      const res = await createNewClass(name.trim(), grade);
      if (!res.success) {
        setError(res.error ?? "Gagal membuat kelas.");
        return;
      }
      const created = res.data as { access_code: string };
      setCreatedCode(created.access_code);
      router.refresh();
    });
  };

  const handleClose = () => {
    setName("");
    setGrade("VII");
    setError(null);
    setCreatedCode(null);
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Buat Kelas Baru" maxWidth="max-w-md">
      {createdCode ? (
        /* ── Success state ─────────────────────────────── */
        <div className="text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
            <Sparkles className="h-8 w-8 text-emerald-600" />
          </div>
          <h3 className="text-lg font-bold text-playmu-navy">Kelas Berhasil Dibuat! 🎉</h3>
          <p className="text-sm text-playmu-navy/70">
            Bagikan kode akses berikut kepada siswa:
          </p>
          <div className="rounded-2xl bg-playmu-cream border-2 border-playmu-gold px-6 py-4">
            <span className="font-mono text-3xl font-extrabold tracking-[0.25em] text-playmu-navy">
              {createdCode}
            </span>
          </div>
          <Button variant="navy" size="md" block onClick={handleClose}>
            Kembali ke Dashboard
          </Button>
        </div>
      ) : (
        /* ── Form state ────────────────────────────────── */
        <div className="space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Class Name */}
          <div>
            <label htmlFor="className" className="mb-1.5 block text-sm font-bold text-playmu-navy">
              Nama Kelas
            </label>
            <input
              id="className"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder='Contoh: "Kelas VII-A SMP Muh 1"'
              className="h-11 w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-3.5 text-sm font-medium text-playmu-navy placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none"
            />
          </div>

          {/* Grade Level */}
          <div>
            <label className="mb-1.5 block text-sm font-bold text-playmu-navy">
              <GraduationCap className="mr-1 inline-block h-4 w-4" />
              Pilih Jenjang
            </label>
            <div className="grid grid-cols-3 gap-2">
              {GRADE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setGrade(opt.value)}
                  className={`rounded-xl border-2 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                    grade === opt.value
                      ? "border-playmu-navy bg-playmu-navy text-white"
                      : "border-playmu-sky-light bg-white text-playmu-navy/70 hover:border-playmu-navy/40"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <Button
            variant="gold"
            size="lg"
            block
            loading={isPending}
            onClick={handleCreate}
          >
            <Plus className="h-5 w-5" />
            Buat Kelas Sekarang
          </Button>
        </div>
      )}
    </Modal>
  );
}


