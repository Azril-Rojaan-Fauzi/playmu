"use client";

export const SFX_STORAGE_KEY = "playmu_sfx_enabled";

/**
 * Generator efek suara ringan berbasis Web Audio API
 * agar tidak bergantung pada file MP3 eksternal.
 */
function playTone(
  freqs: number[],
  duration = 0.14,
  type: OscillatorType = "sine",
  gainVal = 0.18
) {
  if (typeof window === "undefined") return;
  try {
    if (localStorage.getItem(SFX_STORAGE_KEY) === "false") return;

    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    let startTime = ctx.currentTime;

    for (const freq of freqs) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(gainVal, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
      startTime += duration * 0.75;
    }
  } catch {
    // Abaikan jika browser memblokir autoplay audio
  }
}

export function playTapSound() {
  playTone([220, 160], 0.045, "triangle", 0.08);
}

export function playCorrectSound() {
  playTone([523.25, 659.25, 783.99], 0.12, "triangle", 0.18);
}

export function playWrongSound() {
  playTone([280, 220], 0.16, "sawtooth", 0.1);
}

export function playUnlockSound() {
  playTone([440, 554.37, 659.25, 880], 0.12, "sine", 0.16);
}

export function playTriumphSound() {
  playTone([523.25, 659.25, 783.99, 1046.5], 0.16, "triangle", 0.18);
}
