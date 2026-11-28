"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";

/* ------------------------------------------------------------------ */
/*  ConfettiOverlay — fires a burst of confetti on mount               */
/* ------------------------------------------------------------------ */

export default function ConfettiOverlay() {
  useEffect(() => {
    const end = Date.now() + 2500;

    const frame = () => {
      const timeLeft = end - Date.now();
      if (timeLeft <= 0) return;

      confetti({
        particleCount: Math.max(20, Math.floor(80 * (timeLeft / 2500))),
        spread: 80,
        origin: { x: Math.random(), y: Math.random() * 0.4 },
        startVelocity: 30,
        ticks: 180,
        colors: ["#E5C477", "#A9D6E5", "#28445A", "#A8BDA0", "#FFF7E8"],
      });

      requestAnimationFrame(frame);
    };

    // Stagger start
    const timer = setTimeout(frame, 200);
    return () => clearTimeout(timer);
  }, []);

  return null;
}
