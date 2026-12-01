"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Variant & size maps                                                */
/* ------------------------------------------------------------------ */

const variantStyles = {
  gold: "bg-playmu-gold text-playmu-navy-dark hover:bg-playmu-gold-dark hover:text-white focus-visible:ring-playmu-gold-dark",
  navy: "bg-playmu-navy text-white hover:bg-playmu-navy-dark focus-visible:ring-playmu-navy",
  sage: "bg-playmu-sage-dark text-white hover:bg-playmu-sage hover:text-playmu-navy-dark focus-visible:ring-playmu-sage-dark",
  sky: "bg-playmu-sky text-playmu-navy-dark hover:bg-playmu-sky-light focus-visible:ring-playmu-sky",
  ghost: "bg-transparent text-playmu-navy hover:bg-playmu-sky-light focus-visible:ring-playmu-navy",
  outline:
    "border-2 border-playmu-navy text-playmu-navy bg-transparent hover:bg-playmu-navy hover:text-white focus-visible:ring-playmu-navy",
} as const;

const sizeStyles = {
  sm: "h-9 px-3 text-sm rounded-lg",
  md: "h-11 px-5 text-base rounded-xl",
  lg: "h-14 px-8 text-lg rounded-2xl",
} as const;

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type ButtonVariant = keyof typeof variantStyles;
export type ButtonSize = keyof typeof sizeStyles;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Full‑width block button */
  block?: boolean;
  /** Show a loading spinner and disable */
  loading?: boolean;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "gold",
      size = "md",
      block = false,
      loading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        suppressHydrationWarning
        disabled={disabled || loading}
        className={cn(
          // base
          "inline-flex items-center justify-center gap-2 font-semibold",
          "min-w-[48px] min-h-[48px]", // touch‑friendly
          "transition-all duration-200 ease-out",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-playmu-cream",
          "active:scale-[0.97]",
          "disabled:pointer-events-none disabled:opacity-50",
          "select-none cursor-pointer disabled:cursor-not-allowed",
          // variant + size
          variantStyles[variant],
          sizeStyles[size],
          block && "w-full",
          className,
        )}
        {...props}
      >
        {loading && (
          <svg
            className="h-4 w-4 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";
export { Button };
