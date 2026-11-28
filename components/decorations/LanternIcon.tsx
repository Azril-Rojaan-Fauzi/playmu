import { cn } from "@/lib/utils";
import type { SVGAttributes } from "react";

/* ------------------------------------------------------------------ */
/*  LanternIcon — fanous / Arabian lantern                             */
/* ------------------------------------------------------------------ */

export interface LanternIconProps extends SVGAttributes<SVGSVGElement> {
  size?: number;
}

export function LanternIcon({
  className,
  size = 48,
  ...props
}: LanternIconProps) {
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
      {/* hook */}
      <path
        d="M28 6h8v2a4 4 0 01-8 0V6z"
        fill="currentColor"
        opacity="0.7"
      />
      <line
        x1="32"
        y1="2"
        x2="32"
        y2="6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.5"
      />

      {/* body */}
      <path
        d="M24 12h16l4 20-4 12H24l-4-12 4-20z"
        fill="currentColor"
        opacity="0.2"
        stroke="currentColor"
        strokeWidth="1.5"
      />

      {/* glass panels */}
      <path
        d="M26 14h12l3 18-3 10H26l-3-10 3-18z"
        fill="currentColor"
        opacity="0.1"
      />

      {/* flame */}
      <ellipse cx="32" cy="28" rx="3" ry="5" fill="currentColor" opacity="0.6" />

      {/* bottom cap */}
      <rect x="26" y="44" width="12" height="3" rx="1.5" fill="currentColor" opacity="0.5" />

      {/* tassel */}
      <line
        x1="32"
        y1="47"
        x2="32"
        y2="56"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.4"
      />
      <circle cx="32" cy="58" r="2" fill="currentColor" opacity="0.3" />
    </svg>
  );
}
