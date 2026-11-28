"use client";

import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Camera, AlertCircle } from "lucide-react";

export interface QrScannerModalProps {
  open: boolean;
  onClose: () => void;
  onScanSuccess: (code: string) => void;
}

/**
 * Ekstrak kode kelas 6 karakter dari hasil scan QR (baik kode langsung maupun URL seperti /c/ABCDEF).
 */
function extractClassCode(rawText: string): string {
  const trimmed = rawText.trim();
  // Jika berupa URL, ambil segmen path terakhir
  try {
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      const url = new URL(trimmed);
      const parts = url.pathname.split("/").filter(Boolean);
      const last = parts[parts.length - 1] ?? "";
      return last.toUpperCase().slice(0, 6);
    }
  } catch {
    // Abaikan jika bukan URL valid
  }

  // Ambil 6 karakter alfanumerik terakhir jika ada slash
  if (trimmed.includes("/")) {
    const parts = trimmed.split("/").filter(Boolean);
    const last = parts[parts.length - 1] ?? "";
    return last.toUpperCase().slice(0, 6);
  }

  return trimmed.toUpperCase().slice(0, 6);
}

export function QrScannerModal({
  open,
  onClose,
  onScanSuccess,
}: QrScannerModalProps) {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const regionId = "playmu-qr-reader";

  useEffect(() => {
    if (!open) return;

    let isMounted = true;
    setErrorMsg(null);
    setStarting(true);

    const startScanner = async () => {
      // Tunggu elemen DOM modal ter-render
      await new Promise((r) => setTimeout(r, 150));
      if (!isMounted) return;

      try {
        const html5QrCode = new Html5Qrcode(regionId);
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 220, height: 220 },
          },
          (decodedText) => {
            const code = extractClassCode(decodedText);
            if (code.length > 0) {
              html5QrCode
                .stop()
                .then(() => {
                  html5QrCode.clear();
                  scannerRef.current = null;
                  onScanSuccess(code);
                })
                .catch(() => {
                  onScanSuccess(code);
                });
            }
          },
          () => {
            // Abaikan error per-frame saat belum mendeteksi QR
          },
        );

        if (isMounted) setStarting(false);
      } catch {
        if (isMounted) {
          setStarting(false);
          setErrorMsg(
            "Kamera tidak dapat diakses. Pastikan izin kamera diaktifkan atau ketik kode kelas secara manual.",
          );
        }
      }
    };

    startScanner();

    return () => {
      isMounted = false;
      const scanner = scannerRef.current;
      if (scanner) {
        scannerRef.current = null;
        if (scanner.isScanning) {
          scanner
            .stop()
            .then(() => scanner.clear())
            .catch(() => {});
        }
      }
    };
  }, [open, onScanSuccess]);

  return (
    <Modal open={open} onClose={onClose} title="Pindai QR Code Kelas">
      <div className="space-y-4">
        <p className="text-sm text-playmu-navy/80">
          Arahkan kamera ke QR Code yang ditampilkan guru di papan tulis atau layar proyektor.
        </p>

        <div className="relative overflow-hidden rounded-2xl border-2 border-playmu-sky bg-playmu-navy-dark/5">
          <div id={regionId} className="min-h-[260px] w-full" />

          {starting && !errorMsg && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-playmu-cream/90 text-playmu-navy">
              <Camera className="h-8 w-8 animate-pulse text-playmu-gold-dark" />
              <span className="text-sm font-semibold">Menyiapkan kamera...</span>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex justify-end">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Tutup
          </Button>
        </div>
      </div>
    </Modal>
  );
}
