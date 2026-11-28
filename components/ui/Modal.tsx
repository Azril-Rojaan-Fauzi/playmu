"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Modal — accessible dialog pop‑up                                   */
/* ------------------------------------------------------------------ */

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  /** Max width class (default "max-w-lg") */
  maxWidth?: string;
  /** Hide the close (X) button */
  hideClose?: boolean;
  className?: string;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = "max-w-lg",
  hideClose = false,
  className,
}: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  /* Close on Escape */
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    if (!open) return;
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, handleKeyDown]);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
    >
      {/* backdrop */}
      <div className="absolute inset-0 bg-playmu-navy/40 backdrop-blur-sm animate-in fade-in duration-200" />

      {/* panel */}
      <div
        className={cn(
          "relative z-10 w-full rounded-2xl bg-white p-6 shadow-xl",
          "animate-in zoom-in-95 fade-in duration-200",
          maxWidth,
          className,
        )}
      >
        {/* header */}
        {(title || !hideClose) && (
          <div className="mb-4 flex items-center justify-between">
            {title && (
              <h2 className="text-lg font-bold text-playmu-navy">
                {title}
              </h2>
            )}
            {!hideClose && (
              <button
                onClick={onClose}
                className="ml-auto rounded-lg p-1.5 text-playmu-navy/60 hover:bg-playmu-sky-light hover:text-playmu-navy transition-colors"
                aria-label="Tutup"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        )}

        {/* body */}
        {children}
      </div>
    </div>
  );
}
