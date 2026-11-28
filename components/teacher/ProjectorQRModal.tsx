"use client";

import { useEffect, useCallback } from "react";
import { QRCodeSVG } from "qrcode.react";
import { X, Maximize2, Smartphone } from "lucide-react";
import { LanternIcon } from "@/components/decorations/LanternIcon";
import { SunIcon } from "@/components/decorations/SunIcon";

/* ------------------------------------------------------------------ */
/*  Projector QR Modal – fullscreen clean UI for classroom projection  */
/* ------------------------------------------------------------------ */

interface ProjectorQRModalProps {
  classData: {
    id: string;
    name: string;
    grade_level: string;
    access_code: string;
  };
  onClose: () => void;
}

export default function ProjectorQRModal({ classData, onClose }: ProjectorQRModalProps) {
  const joinUrl = `https://playmu.id/join/${classData.access_code}`;

  /* Close on Escape */
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [handleKeyDown]);

  /* Attempt native fullscreen */
  const goFullscreen = () => {
    document.documentElement.requestFullscreen?.();
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-playmu-navy text-white">
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-6 py-4 z-10">
        <div className="flex items-center gap-2 opacity-70">
          <SunIcon size={28} className="text-playmu-gold" />
          <span className="text-sm font-bold">
            <span className="text-playmu-gold">Play</span>MU
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={goFullscreen}
            className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            title="Layar penuh"
          >
            <Maximize2 className="h-5 w-5" />
          </button>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Decorative lanterns */}
      <div className="absolute left-8 top-20 opacity-20 hidden md:block">
        <LanternIcon size={80} className="text-playmu-gold" />
      </div>
      <div className="absolute right-8 top-28 opacity-15 hidden md:block">
        <LanternIcon size={60} className="text-playmu-gold" />
      </div>

      {/* Main content */}
      <div className="flex flex-col items-center gap-6 px-6 max-w-lg text-center">
        {/* Class name */}
        <div>
          <h1 className="text-2xl font-extrabold sm:text-4xl">
            {classData.name}
          </h1>
          <p className="mt-1 text-sm text-playmu-sky opacity-80">
            Jenjang {classData.grade_level}
          </p>
        </div>

        {/* QR Code */}
        <div className="rounded-3xl bg-white p-6 shadow-2xl">
          <QRCodeSVG
            value={joinUrl}
            size={280}
            level="H"
            includeMargin={false}
            bgColor="#FFFFFF"
            fgColor="#28445A"
          />
        </div>

        {/* Access code */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-white/60 uppercase tracking-wider">
            Atau ketik kode akses
          </p>
          <div className="rounded-2xl border-2 border-playmu-gold/50 bg-playmu-navy-light px-8 py-4">
            <span className="font-mono text-4xl font-extrabold tracking-[0.3em] text-playmu-gold sm:text-5xl">
              {classData.access_code}
            </span>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-2 rounded-2xl bg-white/10 backdrop-blur-sm px-6 py-4 text-left space-y-3 w-full">
          <h3 className="text-sm font-bold text-playmu-gold flex items-center gap-2">
            <Smartphone className="h-4 w-4" />
            Panduan untuk Siswa
          </h3>
          <ol className="list-decimal list-inside space-y-1.5 text-sm text-white/80">
            <li>
              <strong>Scan QR Code</strong> di atas menggunakan kamera HP, atau buka{" "}
              <span className="font-mono text-playmu-sky">playmu.id/join</span>
            </li>
            <li>
              <strong>Masukkan kode</strong>{" "}
              <span className="font-mono font-bold text-playmu-gold">
                {classData.access_code}
              </span>{" "}
              lalu ketik namamu dan mulai petualangan!
            </li>
          </ol>
        </div>
      </div>

      {/* Footer */}
      <p className="absolute bottom-4 text-xs text-white/30">
        Tekan <kbd className="rounded border border-white/20 px-1.5 py-0.5 text-[10px]">ESC</kbd>{" "}
        untuk keluar
      </p>
    </div>
  );
}
