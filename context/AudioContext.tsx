"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { SFX_STORAGE_KEY } from "@/lib/sound";

/* ------------------------------------------------------------------ */
/*  AudioContext — SFX & background music toggle                       */
/* ------------------------------------------------------------------ */

interface AudioState {
  /** Sound effects enabled */
  sfxEnabled: boolean;
  /** Background music enabled */
  musicEnabled: boolean;
  toggleSfx: () => void;
  toggleMusic: () => void;
  /** Play a one‑shot sound effect (no‑op when muted) */
  playSfx: (src: string) => void;
}

const AudioCtx = createContext<AudioState | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(false); // off by default

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SFX_STORAGE_KEY);
      if (saved === "false") setSfxEnabled(false);
    } catch {
      // Abaikan
    }
  }, []);

  const toggleSfx = useCallback(() => {
    setSfxEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SFX_STORAGE_KEY, String(next));
      } catch {
        // Abaikan
      }
      return next;
    });
  }, []);
  const toggleMusic = useCallback(() => setMusicEnabled((v) => !v), []);

  const playSfx = useCallback(
    (src: string) => {
      if (!sfxEnabled) return;
      try {
        const audio = new Audio(src);
        audio.volume = 0.5;
        audio.play().catch(() => {
          /* ignore autoplay policy errors */
        });
      } catch {
        /* SSR guard — Audio not available */
      }
    },
    [sfxEnabled],
  );

  const value = useMemo<AudioState>(
    () => ({ sfxEnabled, musicEnabled, toggleSfx, toggleMusic, playSfx }),
    [sfxEnabled, musicEnabled, toggleSfx, toggleMusic, playSfx],
  );

  return <AudioCtx.Provider value={value}>{children}</AudioCtx.Provider>;
}

export function useAudio(): AudioState {
  const ctx = useContext(AudioCtx);
  if (!ctx) {
    throw new Error("useAudio harus digunakan di dalam <AudioProvider>");
  }
  return ctx;
}
