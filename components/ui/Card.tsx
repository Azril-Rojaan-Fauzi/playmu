import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

/* ------------------------------------------------------------------ */
/*  Card (Server Component — no "use client" needed)                   */
/* ------------------------------------------------------------------ */

export type CardVariant = "cream" | "sky" | "sage" | "white";

const bgMap: Record<CardVariant, string> = {
  cream: "bg-playmu-cream",
  sky: "bg-playmu-sky-light",
  sage: "bg-playmu-sage-soft",
  white: "bg-white",
};

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  /** Add extra padding (default true) */
  padded?: boolean;
  /** Hover lift animation */
  hoverable?: boolean;
}

export function Card({
  className,
  variant = "white",
  padded = true,
  hoverable = false,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-playmu-sky-light/50 shadow-sm",
        bgMap[variant],
        padded && "p-5 sm:p-6",
        hoverable &&
          "transition-all duration-200 hover:shadow-md hover:-translate-y-0.5",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/* Sub‑components for structured card layouts */

export function CardHeader({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("mb-3", className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "text-lg font-bold text-playmu-navy leading-tight",
        className,
      )}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardContent({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("text-sm text-playmu-navy/80", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("mt-4 flex items-center gap-3", className)}
      {...props}
    >
      {children}
    </div>
  );
}
