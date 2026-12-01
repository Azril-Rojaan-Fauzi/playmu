"use client";

import { useId } from "react";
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

/** Helper untuk menggelapkan/menerangkan warna hex secara halus untuk shading */
function shadeHex(hex: string, amount: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function MuslimAvatar({
  config,
  size = "lg",
  className,
}: MuslimAvatarProps) {
  const uid = useId().replace(/:/g, "");
  const skinBase =
    SKIN_TONES.find((s) => s.id === config.skinTone)?.hex ?? "#E5B48C";
  const skinShadow = shadeHex(skinBase, -22);
  const skinHighlight = shadeHex(skinBase, 14);

  const topBase = config.topColor;
  const topDark = shadeHex(topBase, -24);
  const topLight = shadeHex(topBase, 14);

  const bottomBase =
    !config.gender || config.gender === "ikhwan"
      ? config.bottomColor
      : config.akhwatTop === "gamis"
        ? config.topColor
        : config.bottomColor;
  const bottomDark = shadeHex(bottomBase, -24);

  const hijabBase = config.akhwatHijabColor;
  const hijabDark = shadeHex(hijabBase, -26);
  const hijabLight = shadeHex(hijabBase, 18);
  const hijabInner = shadeHex(hijabBase, 34);

  const isIkhwan = config.gender === "ikhwan";
  const isLightTop =
    topBase.toUpperCase() === "#F8FAFC" || topBase.toUpperCase() === "#F5E6C8";

  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-playmu-gold/60 bg-gradient-to-b from-playmu-sky-light/65 via-playmu-cream to-playmu-sage-soft/45 shadow-sm",
        SIZE_MAP[size],
        className
      )}
    >
      <svg
        viewBox="0 0 120 140"
        className="h-full w-full"
        aria-label="Avatar Muslim PlayMU"
      >
        <defs>
          <radialGradient id={`skin-${uid}`} cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor={skinHighlight} />
            <stop offset="65%" stopColor={skinBase} />
            <stop offset="100%" stopColor={skinShadow} />
          </radialGradient>

          <linearGradient id={`top-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={topLight} />
            <stop offset="55%" stopColor={topBase} />
            <stop offset="100%" stopColor={topDark} />
          </linearGradient>

          <linearGradient id={`bottom-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={bottomBase} />
            <stop offset="100%" stopColor={bottomDark} />
          </linearGradient>

          <linearGradient id={`hijab-${uid}`} x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor={hijabLight} />
            <stop offset="50%" stopColor={hijabBase} />
            <stop offset="100%" stopColor={hijabDark} />
          </linearGradient>

          <linearGradient id={`peci-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>

          <linearGradient id={`kopiah-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>

        {/* === LOWER BODY (Bawahan: Sarung / Rok Panjang) === */}
        {isIkhwan ? (
          <g>
            <path
              d="M35 102 L85 102 L89 140 L31 140 Z"
              fill={`url(#bottom-${uid})`}
            />
            {/* Soft woven sarung stripes */}
            <rect
              x="33"
              y="114"
              width="54"
              height="3.5"
              rx="1.5"
              fill="rgba(255,255,255,0.22)"
            />
            <rect
              x="32"
              y="126"
              width="56"
              height="2.5"
              rx="1"
              fill="rgba(255,255,255,0.16)"
            />
            <path
              d="M54 102 L52 140"
              stroke="rgba(0,0,0,0.12)"
              strokeWidth="2"
            />
          </g>
        ) : (
          <g>
            <path
              d="M36 100 L84 100 L93 140 L27 140 Z"
              fill={`url(#bottom-${uid})`}
            />
            {/* Soft skirt folds */}
            <path
              d="M49 102 L43 140 M71 102 L77 140"
              stroke="rgba(0,0,0,0.09)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* === HANDS (Soft rounded hands without fingers) === */}
        <g>
          <ellipse cx="29" cy="108.5" rx="4.6" ry="5" fill={`url(#skin-${uid})`} />
          <ellipse cx="91" cy="108.5" rx="4.6" ry="5" fill={`url(#skin-${uid})`} />
        </g>

        {/* === UPPER BODY (Baju Koko / Gamis / Baju Muslim) === */}
        {isIkhwan ? (
          <g>
            {/* Soft rounded torso & sleeves */}
            <path
              d="M23 106 C24 80, 34 72, 49 71 L71 71 C86 72, 96 80, 97 106 C97 109, 89 109, 86 105 L84 104 L36 104 L34 105 C31 109, 23 109, 23 106 Z"
              fill={`url(#top-${uid})`}
            />
            {/* Soft sleeve shadow creases */}
            <path
              d="M37 87 L35 104 M83 87 L85 104"
              stroke="rgba(0,0,0,0.08)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Delicate Koko placket & stitches */}
            <line
              x1="60"
              y1="71"
              x2="60"
              y2="90"
              stroke={isLightTop ? "#94A3B8" : "rgba(255,255,255,0.45)"}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M57 76 H63 M57 81 H63 M57 86 H63"
              stroke={isLightTop ? "#CBD5E1" : "rgba(255,255,255,0.35)"}
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>
        ) : (
          <g>
            {/* Soft rounded muslimah top/gamis */}
            <path
              d={
                config.akhwatTop === "gamis"
                  ? "M24 106 C25 80, 35 72, 49 71 L71 71 C85 72, 95 80, 96 106 L86 112 L34 112 Z"
                  : "M24 106 C25 80, 35 72, 49 71 L71 71 C85 72, 95 80, 96 106 L85 103 L35 103 Z"
              }
              fill={`url(#top-${uid})`}
            />
            <path
              d="M37 87 L35 103 M83 87 L85 103"
              stroke="rgba(0,0,0,0.08)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {config.akhwatTop === "gamis" && (
              <path
                d="M36 98 Q60 102 84 98"
                fill="none"
                stroke="rgba(212,175,55,0.65)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
          </g>
        )}

        {/* === SOFT NECK & CHIN SHADOW === */}
        <path
          d="M53 60 L67 60 L67 73 Q60 76 53 73 Z"
          fill={skinShadow}
        />

        {/* === AKHWAT BACK HIJAB LAYER (Soft draped silhouette) === */}
        {!isIkhwan && (
          <g>
            <path
              d={
                config.akhwatHijab === "bergo"
                  ? "M32 44 C33 22, 47 8, 60 8 C73 8, 87 22, 88 44 C86 55, 83 62, 81 67 C86 76, 89 84, 85 91 Q60 109 35 91 C31 84, 34 76, 39 67 C37 62, 34 55, 32 44 Z"
                  : config.akhwatHijab === "pashmina"
                    ? "M33 43 C34 22, 47 8, 60 8 C73 8, 86 22, 87 43 C85 54, 82 61, 80 66 C85 75, 87 82, 83 88 Q60 103 37 88 C33 82, 35 75, 40 66 C38 61, 35 54, 33 43 Z"
                    : "M33 43 C34 22, 47 8, 60 8 C73 8, 86 22, 87 43 C85 54, 82 61, 80 66 C85 75, 86 81, 82 87 Q60 102 38 87 C34 81, 35 75, 40 66 C38 61, 35 54, 33 43 Z"
              }
              fill={`url(#hijab-${uid})`}
            />
            {/* Soft draped fold shadow */}
            <path
              d="M40 74 Q59 88 80 73"
              fill="none"
              stroke={hijabDark}
              strokeOpacity="0.35"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* === IKHWAN EARS === */}
        {isIkhwan && (
          <g>
            <ellipse cx="35.5" cy="48" rx="4.5" ry="5.5" fill={skinShadow} />
            <ellipse cx="84.5" cy="48" rx="4.5" ry="5.5" fill={skinShadow} />
          </g>
        )}

        {/* === FACE (Soft shaded oval + friendly matching expression) === */}
        <ellipse
          cx="60"
          cy="45"
          rx="23.5"
          ry="22.5"
          fill={`url(#skin-${uid})`}
        />

        {/* Soft facial features matching lineless style */}
        <g>
          {/* Gentle eyebrows */}
          <path
            d="M47 38.5 Q51.5 36.5 55.5 38.5"
            fill="none"
            stroke="#5C4033"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M64.5 38.5 Q68.5 36.5 73 38.5"
            fill="none"
            stroke="#5C4033"
            strokeWidth="1.7"
            strokeLinecap="round"
          />

          {/* Soft eyes with catchlight */}
          <ellipse cx="51.5" cy="44" rx="2.5" ry="2.8" fill="#2D241E" />
          <ellipse cx="68.5" cy="44" rx="2.5" ry="2.8" fill="#2D241E" />
          <circle cx="52.3" cy="43" r="0.9" fill="#FFFFFF" />
          <circle cx="69.3" cy="43" r="0.9" fill="#FFFFFF" />

          {/* Soft blush */}
          <ellipse
            cx="45"
            cy="49.5"
            rx="4"
            ry="2.2"
            fill="rgba(244,114,182,0.26)"
          />
          <ellipse
            cx="75"
            cy="49.5"
            rx="4"
            ry="2.2"
            fill="rgba(244,114,182,0.26)"
          />

          {/* Warm friendly smile */}
          <path
            d="M54 53 Q60 58 66 53"
            fill="none"
            stroke="#7C4A3A"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {/* === IKHWAN HAIR & HEADWEAR === */}
        {isIkhwan && (
          <g>
            {/* Soft brown hair peeking beneath headwear */}
            <path
              d="M36 41 C36 22, 84 22, 84 41 C80 35, 73 34, 67 36 C61 32, 53 33, 47 36 C42 34, 38 37, 36 41 Z"
              fill="#6B3A1E"
            />

            {config.ikhwanHead === "peci" && (
              <g>
                <path
                  d="M36.5 34 L40 17 Q60 13 80 17 L83.5 34 Q60 30 36.5 34 Z"
                  fill={`url(#peci-${uid})`}
                />
                <path
                  d="M39 30.5 Q60 27 81 30.5"
                  fill="none"
                  stroke="#D4AF37"
                  strokeOpacity="0.8"
                  strokeWidth="1.4"
                />
              </g>
            )}

            {config.ikhwanHead === "kopiah" && (
              <g>
                <path
                  d="M36.5 34 C36.5 14, 83.5 14, 83.5 34 Q60 30 36.5 34 Z"
                  fill={`url(#kopiah-${uid})`}
                />
                <path
                  d="M40 29.5 Q60 26 80 29.5"
                  fill="none"
                  stroke="#94A3B8"
                  strokeOpacity="0.55"
                  strokeWidth="1.4"
                  strokeDasharray="2.5 2.5"
                />
              </g>
            )}

            {config.ikhwanHead === "sorban" && (
              <g>
                <path
                  d="M33 33 C32 11, 88 11, 87 33 Q60 36 33 33 Z"
                  fill={`url(#kopiah-${uid})`}
                />
                <path
                  d="M35 25 Q60 20 85 25"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="2"
                />
                <path
                  d="M39 20 Q60 15.5 81 20"
                  fill="none"
                  stroke="#D4AF37"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                {/* Tail draping on right shoulder */}
                <path
                  d="M79 31 L87 67 Q81 71 75 68 L74 34 Z"
                  fill="#F1F5F9"
                />
              </g>
            )}
          </g>
        )}

        {/* === AKHWAT FRONT HIJAB FRAME (Inner Ciput + Peaked Forehead Fold) === */}
        {!isIkhwan && (
          <g>
            {/* Inner ciput lembut menutup seluruh bagian atas dahi agar tidak ada kulit terlihat */}
            <path
              d="M37 35 C37 20, 48 15, 60 15 C72 15, 83 20, 83 35 Q60 28 37 35 Z"
              fill={hijabInner}
            />

            {/* Lipatan kerudung bagian atas dahi dibuat agak mancung (lancip lembut di tengah atas dahi) */}
            <path
              d="M33 43 C34 22, 47 8, 60 8 C73 8, 86 22, 87 43 L83 43 Q78 26 60 16 Q42 26 37 43 Z"
              fill={`url(#hijab-${uid})`}
            />

            {/* Bingkai lembut sisi kiri, kanan, dan dagu */}
            <path
              d="M37 42 C37 58, 47 66, 60 67 C73 66, 83 58, 83 42"
              fill="none"
              stroke={`url(#hijab-${uid})`}
              strokeWidth="5.5"
              strokeLinecap="round"
            />

            {config.akhwatHijab === "bergo" && (
              <path
                d="M38 35 Q48 23 60 16 Q72 23 82 35"
                fill="none"
                stroke={hijabDark}
                strokeOpacity="0.35"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}

            {config.akhwatHijab === "segiempat" && (
              <circle
                cx="60"
                cy="68"
                r="2.3"
                fill="#EAB308"
                opacity="0.9"
              />
            )}

            {config.akhwatHijab === "pashmina" && (
              <path
                d="M39 58 Q53 72 72 64 L79 92 Q64 96 54 90 Z"
                fill={`url(#hijab-${uid})`}
              />
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
