"use client";

import { useEffect, useState } from "react";
import { Check, RotateCcw, Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { MuslimAvatar } from "@/components/avatar/MuslimAvatar";
import { cn } from "@/lib/utils";
import {
  AKHWAT_HIJAB_OPTIONS,
  AKHWAT_TOP_OPTIONS,
  BOTTOM_COLORS,
  DEFAULT_AVATAR_CONFIG,
  IKHWAN_HEAD_OPTIONS,
  SKIN_TONES,
  TOP_COLORS,
  type MuslimAvatarConfig,
} from "@/types/avatar";

interface AvatarCustomizerModalProps {
  open: boolean;
  onClose: () => void;
  config: MuslimAvatarConfig;
  onSave: (nextConfig: MuslimAvatarConfig) => void;
}

export function AvatarCustomizerModal({
  open,
  onClose,
  config,
  onSave,
}: AvatarCustomizerModalProps) {
  const [draft, setDraft] = useState<MuslimAvatarConfig>(config);

  useEffect(() => {
    if (open) {
      setDraft(config);
    }
  }, [open, config]);

  const isIkhwan = draft.gender === "ikhwan";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Kustomisasi Avatar Muslim"
    >
      <div className="space-y-5">
        {/* Preview Banner */}
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-playmu-cream-dark bg-gradient-to-b from-playmu-sky-light/40 to-playmu-cream p-5 text-center">
          <MuslimAvatar config={draft} size="xl" />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDraft((d) => ({ ...d, gender: "ikhwan" }))}
              className={cn(
                "rounded-xl px-4 py-1.5 text-xs font-extrabold transition-all cursor-pointer",
                isIkhwan
                  ? "bg-playmu-navy text-white shadow-sm"
                  : "bg-white text-playmu-navy/70 border border-playmu-cream-dark hover:bg-playmu-sky-light/40"
              )}
            >
              Laki-laki (Ikhwan)
            </button>
            <button
              type="button"
              onClick={() => setDraft((d) => ({ ...d, gender: "akhwat" }))}
              className={cn(
                "rounded-xl px-4 py-1.5 text-xs font-extrabold transition-all cursor-pointer",
                !isIkhwan
                  ? "bg-playmu-navy text-white shadow-sm"
                  : "bg-white text-playmu-navy/70 border border-playmu-cream-dark hover:bg-playmu-sky-light/40"
              )}
            >
              Perempuan (Akhwat)
            </button>
          </div>
        </div>

        {/* Warna Kulit */}
        <div className="space-y-2">
          <p className="text-xs font-extrabold text-playmu-navy">Warna Kulit</p>
          <div className="flex flex-wrap gap-2">
            {SKIN_TONES.map((tone) => (
              <button
                key={tone.id}
                type="button"
                onClick={() => setDraft((d) => ({ ...d, skinTone: tone.id }))}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer",
                  draft.skinTone === tone.id
                    ? "border-playmu-navy bg-playmu-sky-light/40 text-playmu-navy"
                    : "border-playmu-cream-dark bg-white text-playmu-navy/75"
                )}
              >
                <span
                  className="h-4 w-4 rounded-full border border-slate-400"
                  style={{ backgroundColor: tone.hex }}
                />
                <span>{tone.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Bagian Kepala */}
        {isIkhwan ? (
          <div className="space-y-2">
            <p className="text-xs font-extrabold text-playmu-navy">
              Penutup Kepala (Kopiah / Peci / Sorban)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {IKHWAN_HEAD_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({ ...d, ikhwanHead: opt.id }))
                  }
                  className={cn(
                    "rounded-xl border-2 px-3 py-2 text-xs font-bold transition-all cursor-pointer",
                    draft.ikhwanHead === opt.id
                      ? "border-playmu-navy bg-playmu-navy text-white"
                      : "border-playmu-cream-dark bg-white text-playmu-navy hover:border-playmu-sky"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-2">
              <p className="text-xs font-extrabold text-playmu-navy">
                Gaya Kerudung
              </p>
              <div className="grid grid-cols-3 gap-2">
                {AKHWAT_HIJAB_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({ ...d, akhwatHijab: opt.id }))
                    }
                    className={cn(
                      "rounded-xl border-2 px-3 py-2 text-xs font-bold transition-all cursor-pointer",
                      draft.akhwatHijab === opt.id
                        ? "border-playmu-navy bg-playmu-navy text-white"
                        : "border-playmu-cream-dark bg-white text-playmu-navy hover:border-playmu-sky"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-extrabold text-playmu-navy">
                Warna Kerudung
              </p>
              <div className="flex flex-wrap gap-2">
                {TOP_COLORS.map((c) => {
                  const active = draft.akhwatHijabColor === c.hex;
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({ ...d, akhwatHijabColor: c.hex }))
                      }
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full border-2 transition-transform cursor-pointer",
                        active
                          ? "scale-110 border-playmu-navy ring-2 ring-playmu-gold"
                          : "border-slate-300"
                      )}
                      style={{ backgroundColor: c.hex }}
                      title={c.label}
                    >
                      {active && (
                        <Check className="h-4 w-4 text-playmu-gold drop-shadow" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Bagian Badan / Baju */}
        <div className="space-y-3">
          {!isIkhwan && (
            <div className="space-y-2">
              <p className="text-xs font-extrabold text-playmu-navy">
                Model Busana
              </p>
              <div className="grid grid-cols-2 gap-2">
                {AKHWAT_TOP_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({ ...d, akhwatTop: opt.id }))
                    }
                    className={cn(
                      "rounded-xl border-2 px-3 py-2 text-xs font-bold transition-all cursor-pointer",
                      draft.akhwatTop === opt.id
                        ? "border-playmu-navy bg-playmu-navy text-white"
                        : "border-playmu-cream-dark bg-white text-playmu-navy hover:border-playmu-sky"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-xs font-extrabold text-playmu-navy">
              {isIkhwan
                ? "Warna Baju Koko"
                : draft.akhwatTop === "gamis"
                  ? "Warna Gamis"
                  : "Warna Baju Muslim"}
            </p>
            <div className="flex flex-wrap gap-2">
              {TOP_COLORS.map((c) => {
                const active = draft.topColor === c.hex;
                return (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, topColor: c.hex }))}
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full border-2 transition-transform cursor-pointer",
                      active
                        ? "scale-110 border-playmu-navy ring-2 ring-playmu-gold"
                        : "border-slate-300"
                    )}
                    style={{ backgroundColor: c.hex }}
                    title={c.label}
                  >
                    {active && (
                      <Check
                        className={cn(
                          "h-4 w-4",
                          c.hex === "#F8FAFC" || c.hex === "#F5E6C8"
                            ? "text-playmu-navy"
                            : "text-white"
                        )}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bagian Bawahan */}
        {(isIkhwan || draft.akhwatTop === "baju_muslim") && (
          <div className="space-y-2">
            <p className="text-xs font-extrabold text-playmu-navy">
              {isIkhwan ? "Warna Sarung" : "Warna Rok Panjang"}
            </p>
            <div className="flex flex-wrap gap-2">
              {BOTTOM_COLORS.map((c) => {
                const active = draft.bottomColor === c.hex;
                return (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({ ...d, bottomColor: c.hex }))
                    }
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full border-2 transition-transform cursor-pointer",
                      active
                        ? "scale-110 border-playmu-navy ring-2 ring-playmu-gold"
                        : "border-slate-300"
                    )}
                    style={{ backgroundColor: c.hex }}
                    title={c.label}
                  >
                    {active && (
                      <Check
                        className={cn(
                          "h-4 w-4",
                          c.hex === "#D6C3A5" ? "text-playmu-navy" : "text-white"
                        )}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-playmu-cream-dark pt-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setDraft(DEFAULT_AVATAR_CONFIG)}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Default</span>
          </Button>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Batal
            </Button>
            <Button
              type="button"
              variant="gold"
              size="sm"
              onClick={() => {
                onSave(draft);
                onClose();
              }}
            >
              <Sparkles className="h-4 w-4" />
              <span>Simpan Avatar</span>
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
