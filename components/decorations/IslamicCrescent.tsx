import { cn } from "@/lib/utils";
import type { SVGAttributes } from "react";

/* ------------------------------------------------------------------ */
/*  IslamicCrescent — crescent moon + star icon                        */
/* ------------------------------------------------------------------ */

export interface IslamicCrescentProps extends SVGAttributes<SVGSVGElement> {
  size?: number;
}

export function IslamicCrescent({
  className,
  size = 48,
  ...props
}: IslamicCrescentProps) {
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
      {/* crescent */}
      <path
        d="M42 8C30.954 8 22 16.954 22 28s8.954 20 20 20c4.418 0 8.507-1.436 11.822-3.864C49.044 50.078 42.064 54 34 54 20.745 54 10 43.255 10 30S20.745 6 34 6c8.064 0 15.044 3.922 19.822 9.864C50.507 9.436 46.418 8 42 8z"
        fill="currentColor"
        opacity="0.85"
      />
      {/* star */}
      <polygon
        points="52,16 53.5,20.5 58,22 53.5,23.5 52,28 50.5,23.5 46,22 50.5,20.5"
        fill="currentColor"
        opacity="0.9"
      />
    </svg>
  );
}
