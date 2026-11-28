import { cn } from "@/lib/utils";
import type { SVGAttributes } from "react";

/* ------------------------------------------------------------------ */
/*  SunIcon — Muhammadiyah sun symbol (matahari pencerahan)            */
/* ------------------------------------------------------------------ */

export interface SunIconProps extends SVGAttributes<SVGSVGElement> {
  size?: number;
}

export function SunIcon({
  className,
  size = 48,
  ...props
}: SunIconProps) {
  // 12 rays equally spaced (30° each)
  const rays = Array.from({ length: 12 }, (_, i) => {
    const angle = (i * 30 * Math.PI) / 180;
    const inner = 18;
    const outer = 28;
    return {
      x1: 32 + Math.cos(angle) * inner,
      y1: 32 + Math.sin(angle) * inner,
      x2: 32 + Math.cos(angle) * outer,
      y2: 32 + Math.sin(angle) * outer,
    };
  });

  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("text-playmu-gold", className)}
      {...props}
    >
      {/* rays */}
      {rays.map((r, i) => (
        <line
          key={i}
          x1={r.x1}
          y1={r.y1}
          x2={r.x2}
          y2={r.y2}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.7"
        />
      ))}
      {/* centre circle */}
      <circle
        cx="32"
        cy="32"
        r="12"
        fill="currentColor"
        opacity="0.85"
      />
      {/* inner highlight */}
      <circle
        cx="32"
        cy="32"
        r="6"
        fill="currentColor"
        opacity="0.4"
        stroke="white"
        strokeWidth="1"
      />
    </svg>
  );
}
