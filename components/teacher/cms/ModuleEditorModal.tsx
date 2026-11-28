"use client";

import { useState, useTransition } from "react";
import { Save } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { createModule, updateModule } from "@/actions/cms-actions";
import type { GateType, GradeLevel } from "@/types/database";

/* ------------------------------------------------------------------ */
/*  ModuleEditorModal – create / edit a learning module                 */
/* ------------------------------------------------------------------ */

interface ModuleEditorModalProps {
  gate: GateType;
  gradeLevel: GradeLevel;
  editData?: {
    id: string;
    title: string;
    description: string | null;
    order_index: number;
    content_body: string;
    media_url: string | null;
  };
  onClose: () => void;
  onSaved: () => void;
}

export default function ModuleEditorModal({
  gate,
  gradeLevel,
  editData,
  onClose,
  onSaved,
}: ModuleEditorModalProps) {
  const isEdit = !!editData;
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState(editData?.title ?? "");
  const [description, setDescription] = useState(editData?.description ?? "");
  const [orderIndex, setOrderIndex] = useState(editData?.order_index ?? 1);
  const [contentBody, setContentBody] = useState(editData?.content_body ?? "");
  const [mediaUrl, setMediaUrl] = useState(editData?.media_url ?? "");

  const handleSave = () => {
    if (!title.trim()) {
      setError("Judul modul wajib diisi.");
      return;
    }
    if (!contentBody.trim()) {
      setError("Isi materi wajib diisi.");
      return;
    }
    setError(null);

    startTransition(async () => {
      const payload = {
        title,
        description,
        order_index: orderIndex,
        content_body: contentBody,
        media_url: mediaUrl || undefined,
      };

      const res = isEdit
        ? await updateModule(editData!.id, payload)
        : await createModule({ ...payload, gate, grade_level: gradeLevel });

      if (!res.success) {
        setError(res.error ?? "Gagal menyimpan modul.");
        return;
      }
      onSaved();
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? "Edit Modul" : "Tambah Modul Baru"}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Title */}
        <div>
          <label className="mb-1 block text-sm font-bold text-playmu-navy">
            Judul Modul
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder='Contoh: "Iman kepada Allah SWT"'
            className="h-11 w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-3.5 text-sm font-medium text-playmu-navy placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none"
          />
        </div>

        {/* Description */}
        <div>
          <label className="mb-1 block text-sm font-bold text-playmu-navy">
            Deskripsi Ringkas
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Deskripsi singkat materi (opsional)"
            className="h-11 w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-3.5 text-sm font-medium text-playmu-navy placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none"
          />
        </div>

        {/* Order + Media URL */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-bold text-playmu-navy">
              Urutan Tampil
            </label>
            <input
              type="number"
              min={1}
              value={orderIndex}
              onChange={(e) => setOrderIndex(Number(e.target.value))}
              className="h-11 w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-3.5 text-sm font-medium text-playmu-navy focus:border-playmu-navy focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-playmu-navy">
              URL Media (opsional)
            </label>
            <input
              type="url"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="https://..."
              className="h-11 w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-3.5 text-sm font-medium text-playmu-navy placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Content Body (Markdown) */}
        <div>
          <label className="mb-1 block text-sm font-bold text-playmu-navy">
            Isi Materi (Markdown)
          </label>
          <textarea
            value={contentBody}
            onChange={(e) => setContentBody(e.target.value)}
            rows={10}
            placeholder="Tulis isi materi di sini (mendukung format Markdown)..."
            className="w-full rounded-xl border-2 border-playmu-sky-light bg-playmu-cream/40 px-3.5 py-3 text-sm font-medium text-playmu-navy placeholder:text-playmu-navy/40 focus:border-playmu-navy focus:bg-white focus:outline-none resize-y font-mono"
          />
        </div>

        {/* Save */}
        <Button
          variant="navy"
          size="lg"
          block
          loading={isPending}
          onClick={handleSave}
        >
          <Save className="h-5 w-5" />
          {isEdit ? "Simpan Perubahan" : "Buat Modul"}
        </Button>
      </div>
    </Modal>
  );
}
