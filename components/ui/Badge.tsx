import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

/* ------------------------------------------------------------------ */
/*  Badge — visual tag for lencana, status, label                      */
/* ------------------------------------------------------------------ */

export type BadgeVariant =
  | "gold"
  | "navy"
  | "sage"
  | "sky"
  | "success"
  | "danger";

const variantStyles: Record<BadgeVariant, string> = {
  gold: "bg-playmu-gold/20 text-playmu-gold-dark border-playmu-gold/30",
  navy: "bg-playmu-navy/10 text-playmu-navy border-playmu-navy/20",
  sage: "bg-playmu-sage-soft text-playmu-sage-dark border-playmu-sage/30",
  sky: "bg-playmu-sky-light text-playmu-navy border-playmu-sky/30",
  success: "bg-emerald-100 text-emerald-700 border-emerald-200",
  danger: "bg-red-100 text-red-700 border-red-200",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  /** Dot indicator on the left */
  dot?: boolean;
}

export function Badge({
  className,
  variant = "gold",
  dot = false,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-normal",
        variantStyles[variant],
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          className="inline-block h-1.5 w-1.5 rounded-full bg-current"
          aria-hidden
        />
      )}
      {children}
    </span>
  );
}
