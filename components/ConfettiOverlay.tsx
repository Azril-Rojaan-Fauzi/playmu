import { useEffect } from 'react';
import confetti from 'canvas-confetti';

/**
 * Simple confetti overlay that fires once when the component mounts.
 * Width & height are passed in from the parent to match the viewport.
 */
export default function ConfettiOverlay({
  width,
  height,
}: {
  width: number;
  height: number;
}) {
  useEffect(() => {
    const end = Date.now() + 3000; // 3 seconds of confetti
    const interval = setInterval(() => {
      const timeLeft = end - Date.now();

      if (timeLeft <= 0) {
        clearInterval(interval);
        return;
      }

      const particleCount = 100 * (timeLeft / 3000);
      // random direction
      confetti({
        particleCount,
        spread: 70,
        origin: { x: Math.random(), y: Math.random() - 0.2 },
        startVelocity: 30,
        ticks: 200,
        width,
        height,
      });
    }, 250);
    // cleanup on unmount
    return () => clearInterval(interval);
  }, [width, height]);

  return null; // no visual DOM, confetti draws on canvas
}
