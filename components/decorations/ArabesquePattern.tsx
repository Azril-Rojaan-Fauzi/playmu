import { cn } from "@/lib/utils";
import type { SVGAttributes } from "react";

/* ------------------------------------------------------------------ */
/*  ArabesquePattern — repeating Islamic geometric pattern overlay      */
/* ------------------------------------------------------------------ */

export interface ArabesquePatternProps extends SVGAttributes<SVGSVGElement> {
  /** Stroke colour token (tailwind class applied via className) */
  color?: string;
}

export function ArabesquePattern({
  className,
  color,
  ...props
}: ArabesquePatternProps) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none select-none", className)}
      {...props}
    >
      {/* 8‑fold star motif – purely decorative */}
      <defs>
        <pattern
          id="arabesque"
          x="0"
          y="0"
          width="100"
          height="100"
          patternUnits="userSpaceOnUse"
        >
          {/* outer octagon */}
          <polygon
            points="50,5 72,15 85,35 85,65 72,85 50,95 28,85 15,65 15,35 28,15"
            stroke={color ?? "currentColor"}
            strokeWidth="0.8"
            fill="none"
            opacity="0.15"
          />
          {/* inner star */}
          <polygon
            points="50,20 58,38 78,38 62,50 68,68 50,56 32,68 38,50 22,38 42,38"
            stroke={color ?? "currentColor"}
            strokeWidth="0.6"
            fill="none"
            opacity="0.1"
          />
          {/* corner diamonds */}
          <polygon
            points="0,0 12,6 6,12"
            stroke={color ?? "currentColor"}
            strokeWidth="0.5"
            fill="none"
            opacity="0.08"
          />
          <polygon
            points="100,0 88,6 94,12"
            stroke={color ?? "currentColor"}
            strokeWidth="0.5"
            fill="none"
            opacity="0.08"
          />
          <polygon
            points="0,100 12,94 6,88"
            stroke={color ?? "currentColor"}
            strokeWidth="0.5"
            fill="none"
            opacity="0.08"
          />
          <polygon
            points="100,100 88,94 94,88"
            stroke={color ?? "currentColor"}
            strokeWidth="0.5"
            fill="none"
            opacity="0.08"
          />
        </pattern>
      </defs>
      <rect width="200" height="200" fill="url(#arabesque)" />
    </svg>
  );
}
