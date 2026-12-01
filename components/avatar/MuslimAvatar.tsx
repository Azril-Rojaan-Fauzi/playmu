"use client";

import { SKIN_TONES, type MuslimAvatarConfig } from "@/types/avatar";
import { cn } from "@/lib/utils";

interface MuslimAvatarProps {
  config: MuslimAvatarConfig;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE_MAP = {
  xs: "h-9 w-9",
  sm: "h-12 w-12",
  md: "h-16 w-16",
  lg: "h-24 w-24",
  xl: "h-32 w-32",
};

export function MuslimAvatar({
  config,
  size = "lg",
  className,
}: MuslimAvatarProps) {
  const skinHex =
    SKIN_TONES.find((s) => s.id === config.skinTone)?.hex ?? "#E5B48C";
  const isIkhwan = config.gender === "ikhwan";
  const isLightTop =
    config.topColor.toUpperCase() === "#F8FAFC" ||
    config.topColor.toUpperCase() === "#F5E6C8";

  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-playmu-gold/60 bg-gradient-to-b from-playmu-sky-light/70 via-playmu-cream to-playmu-sage-soft/50 shadow-sm",
        SIZE_MAP[size],
        className
      )}
    >
      <svg
        viewBox="0 0 120 140"
        className="h-full w-full"
        aria-label="Avatar Muslim PlayMU"
      >
        {/* Subtle decorative halo */}
        <circle cx="60" cy="70" r="54" fill="rgba(255,255,255,0.35)" />

        {/* === LOWER BODY (Bawahan) === */}
        {isIkhwan ? (
          /* Sarung Ikhwan */
          <g>
            <path
              d="M36 96 L84 96 L88 138 L32 138 Z"
              fill={config.bottomColor}
              stroke="#1E293B"
              strokeWidth="1.5"
            />
            {/* Motif garis tenun sarung */}
            <line
              x1="34"
              y1="110"
              x2="86"
              y2="110"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="2.5"
            />
            <line
              x1="33"
              y1="124"
              x2="87"
              y2="124"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="2"
            />
            <line
              x1="54"
              y1="96"
              x2="52"
              y2="138"
              stroke="rgba(0,0,0,0.16)"
              strokeWidth="1.5"
            />
          </g>
        ) : (
          /* Rok Panjang Akhwat */
          <g>
            <path
              d="M38 94 L82 94 L92 138 L28 138 Z"
              fill={
                config.akhwatTop === "gamis"
                  ? config.topColor
                  : config.bottomColor
              }
              stroke="#1E293B"
              strokeWidth="1.5"
            />
            {/* Lipitan rok */}
            <line
              x1="50"
              y1="98"
              x2="44"
              y2="137"
              stroke="rgba(0,0,0,0.12)"
              strokeWidth="1.5"
            />
            <line
              x1="70"
              y1="98"
              x2="76"
              y2="137"
              stroke="rgba(0,0,0,0.12)"
              strokeWidth="1.5"
            />
          </g>
        )}

        {/* === UPPER BODY (Atasan) === */}
        {isIkhwan ? (
          /* Baju Koko Ikhwan */
          <g>
            {/* Lengan */}
            <path
              d="M36 66 Q24 72 24 94 L35 96 L40 76 Z"
              fill={config.topColor}
              stroke="#1E293B"
              strokeWidth="1.5"
            />
            <path
              d="M84 66 Q96 72 96 94 L85 96 L80 76 Z"
              fill={config.topColor}
              stroke="#1E293B"
              strokeWidth="1.5"
            />
            {/* Badan Baju Koko */}
            <path
              d="M36 66 Q60 60 84 66 L85 100 L35 100 Z"
              fill={config.topColor}
              stroke="#1E293B"
              strokeWidth="1.5"
            />
            {/* Kerah Koko & Plaket Kancing */}
            <path
              d="M50 62 L60 69 L70 62"
              fill="none"
              stroke={isLightTop ? "#CBD5E1" : "rgba(255,255,255,0.55)"}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1="60"
              y1="69"
              x2="60"
              y2="92"
              stroke={isLightTop ? "#94A3B8" : "rgba(255,255,255,0.55)"}
              strokeWidth="2"
            />
            <circle cx="60" cy="75" r="1.5" fill="#D4AF37" />
            <circle cx="60" cy="82" r="1.5" fill="#D4AF37" />
            <circle cx="60" cy="89" r="1.5" fill="#D4AF37" />
          </g>
        ) : (
          /* Gamis atau Baju Muslim Akhwat */
          <g>
            {/* Lengan panjang */}
            <path
              d="M37 66 Q24 74 25 97 L35 98 L40 76 Z"
              fill={config.topColor}
              stroke="#1E293B"
              strokeWidth="1.5"
            />
            <path
              d="M83 66 Q96 74 95 97 L85 98 L80 76 Z"
              fill={config.topColor}
              stroke="#1E293B"
              strokeWidth="1.5"
            />
            {/* Badan */}
            <path
              d={
                config.akhwatTop === "gamis"
                  ? "M37 66 Q60 60 83 66 L86 108 L34 108 Z"
                  : "M37 66 Q60 60 83 66 L84 97 L36 97 Z"
              }
              fill={config.topColor}
              stroke="#1E293B"
              strokeWidth="1.5"
            />
            {config.akhwatTop === "gamis" && (
              <path
                d="M36 94 Q60 98 84 94"
                fill="none"
                stroke="#D4AF37"
                strokeWidth="2"
              />
            )}
          </g>
        )}

        {/* === HANDS === */}
        <circle
          cx="29"
          cy="97"
          r="4.5"
          fill={skinHex}
          stroke="#1E293B"
          strokeWidth="1.2"
        />
        <circle
          cx="91"
          cy="97"
          r="4.5"
          fill={skinHex}
          stroke="#1E293B"
          strokeWidth="1.2"
        />

        {/* === NECK === */}
        <rect x="53" y="53" width="14" height="13" rx="5" fill={skinHex} />

        {/* === BACK HIJAB LAYER (Akhwat) === */}
        {!isIkhwan && (
          <path
            d={
              config.akhwatHijab === "bergo"
                ? "M32 42 C32 20, 88 20, 88 42 L92 84 Q60 94 28 84 Z"
                : config.akhwatHijab === "pashmina"
                  ? "M33 42 C33 19, 87 19, 87 42 L89 78 Q60 84 31 78 Z"
                  : "M34 42 C34 20, 86 20, 86 42 L87 76 Q60 82 33 76 Z"
            }
            fill={config.akhwatHijabColor}
            stroke="#1E293B"
            strokeWidth="1.5"
          />
        )}

        {/* === HEAD / FACE === */}
        {isIkhwan && (
          <>
            {/* Ears */}
            <circle
              cx="37"
              cy="42"
              r="4.5"
              fill={skinHex}
              stroke="#1E293B"
              strokeWidth="1.2"
            />
            <circle
              cx="83"
              cy="42"
              r="4.5"
              fill={skinHex}
              stroke="#1E293B"
              strokeWidth="1.2"
            />
            {/* Hair sideburns */}
            <path
              d="M38 35 C38 22, 82 22, 82 35"
              fill="#1E293B"
            />
          </>
        )}

        {/* Face oval */}
        <ellipse
          cx="60"
          cy="41"
          rx="21"
          ry="20"
          fill={skinHex}
          stroke="#1E293B"
          strokeWidth="1.5"
        />

        {/* Eyes & Smile */}
        <circle cx="52" cy="40" r="2.4" fill="#1E293B" />
        <circle cx="68" cy="40" r="2.4" fill="#1E293B" />
        <circle cx="52.8" cy="39.2" r="0.8" fill="#FFFFFF" />
        <circle cx="68.8" cy="39.2" r="0.8" fill="#FFFFFF" />

        {/* Eyebrows */}
        <path
          d="M48 35 Q52 33 56 35"
          fill="none"
          stroke="#1E293B"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M64 35 Q68 33 72 35"
          fill="none"
          stroke="#1E293B"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Rosy cheeks */}
        <ellipse cx="46" cy="45" rx="3.2" ry="1.8" fill="rgba(244,114,182,0.35)" />
        <ellipse cx="74" cy="45" rx="3.2" ry="1.8" fill="rgba(244,114,182,0.35)" />

        {/* Friendly Smile */}
        <path
          d="M54 48 Q60 53 66 48"
          fill="none"
          stroke="#1E293B"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* === HEADWEAR (Ikhwan) === */}
        {isIkhwan && config.ikhwanHead === "peci" && (
          <g>
            <path
              d="M39 29 L42 15 Q60 12 78 15 L81 29 Q60 26 39 29 Z"
              fill="#1E293B"
              stroke="#0F172A"
              strokeWidth="1.5"
            />
            <path
              d="M41 26 Q60 23.5 79 26"
              fill="none"
              stroke="#D4AF37"
              strokeWidth="1.4"
            />
          </g>
        )}

        {isIkhwan && config.ikhwanHead === "kopiah" && (
          <g>
            <path
              d="M39 29 C39 14, 81 14, 81 29 Z"
              fill="#F8FAFC"
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
            <path
              d="M42 25 Q60 22 78 25"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="1.5"
              strokeDasharray="2 2"
            />
          </g>
        )}

        {isIkhwan && config.ikhwanHead === "sorban" && (
          <g>
            {/* Lilitan Sorban */}
            <path
              d="M35 28 C34 11, 86 11, 85 28 Q60 32 35 28 Z"
              fill="#F8FAFC"
              stroke="#64748B"
              strokeWidth="1.5"
            />
            <path
              d="M37 22 Q60 17 83 22"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="1.8"
            />
            {/* Pengikat / Igal */}
            <path
              d="M40 18 Q60 14 80 18"
              fill="none"
              stroke="#D4AF37"
              strokeWidth="2.4"
            />
            {/* Ujung sorban menjuntai */}
            <path
              d="M78 27 L86 58 L75 62 L73 30 Z"
              fill="#F8FAFC"
              stroke="#64748B"
              strokeWidth="1.3"
            />
          </g>
        )}

        {/* === FRONT HIJAB DETAILS (Akhwat) === */}
        {!isIkhwan && (
          <g>
            {/* Bingkai wajah kerudung */}
            <path
              d="M39 40 C39 21, 81 21, 81 40 C81 55, 72 62, 60 63 C48 62, 39 55, 39 40 Z"
              fill="none"
              stroke={config.akhwatHijabColor}
              strokeWidth="4.5"
            />
            {config.akhwatHijab === "bergo" && (
              /* Pet bergo di dahi */
              <path
                d="M42 26 Q60 19 78 26"
                fill="none"
                stroke="rgba(0,0,0,0.18)"
                strokeWidth="2"
              />
            )}
            {config.akhwatHijab === "segiempat" && (
              /* Lipatan rapi & bros kecil di dagu */
              <circle
                cx="60"
                cy="64"
                r="2.4"
                fill="#D4AF37"
                stroke="#1E293B"
                strokeWidth="0.8"
              />
            )}
            {config.akhwatHijab === "pashmina" && (
              /* Selendang pashmina menjuntai ke bahu */
              <path
                d="M41 54 Q52 67 68 62 L74 88 L56 86 Z"
                fill={config.akhwatHijabColor}
                stroke="#1E293B"
                strokeWidth="1.2"
              />
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
