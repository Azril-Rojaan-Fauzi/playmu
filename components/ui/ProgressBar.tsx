import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

/* ------------------------------------------------------------------ */
/*  ProgressBar — sage‑to‑gold gradient fill                           */
/* ------------------------------------------------------------------ */

export type ProgressVariant = "default" | "gold" | "sage" | "sky";

const fillStyles: Record<ProgressVariant, string> = {
  default: "bg-gradient-to-r from-playmu-sage to-playmu-gold",
  gold: "bg-playmu-gold",
  sage: "bg-playmu-sage-dark",
  sky: "bg-playmu-sky",
};

export interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  /** 0‑100 */
  value: number;
  /** Maximum value (default 100) */
  max?: number;
  variant?: ProgressVariant;
  /** Show percentage label inside the bar */
  showLabel?: boolean;
  /** Height preset */
  size?: "sm" | "md" | "lg";
}

const heightMap = { sm: "h-2", md: "h-3.5", lg: "h-5" } as const;

export function ProgressBar({
  className,
  value,
  max = 100,
  variant = "default",
  showLabel = false,
  size = "md",
  ...props
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={cn(
        "w-full overflow-hidden rounded-full bg-playmu-cream-dark",
        heightMap[size],
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          "h-full rounded-full transition-all duration-500 ease-out",
          fillStyles[variant],
          showLabel && "flex items-center justify-end pr-2",
        )}
        style={{ width: `${pct}%` }}
      >
        {showLabel && pct >= 15 && (
          <span className="text-[10px] font-bold text-white drop-shadow-sm">
            {Math.round(pct)}%
          </span>
        )}
      </div>
    </div>
  );
}
