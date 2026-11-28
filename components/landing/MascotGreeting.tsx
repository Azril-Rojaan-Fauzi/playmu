/**
 * Maskot pelajar Muslim yang sopan & ramah untuk menyapa siswa di Landing Page.
 */
export function MascotGreeting() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 rounded-2xl border border-playmu-gold/40 bg-white/90 p-5 shadow-sm sm:flex-row sm:items-center sm:gap-6 sm:p-6">
      {/* Ilustrasi SVG maskot pelajar ramah (berpeci & senyum) */}
      <div className="shrink-0">
        <svg
          width="92"
          height="92"
          viewBox="0 0 96 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Maskot PlayMU"
          className="drop-shadow-sm"
        >
          {/* Latar lingkaran lembut */}
          <circle cx="48" cy="48" r="46" fill="#D9EFF5" stroke="#A9D6E5" strokeWidth="2" />

          {/* Badan / Baju Koko Sopan (Sage Dark) */}
          <path
            d="M22 86C24 68 34 62 48 62C62 62 72 68 74 86"
            fill="#2D5A40"
          />
          {/* Kerah Putih */}
          <path d="M40 62L48 70L56 62H40Z" fill="#FFF7E8" />
          {/* Kancing */}
          <circle cx="48" cy="74" r="1.5" fill="#E5C477" />
          <circle cx="48" cy="80" r="1.5" fill="#E5C477" />

          {/* Leher */}
          <rect x="43" y="54" width="10" height="10" rx="4" fill="#F7D5B8" />

          {/* Kepala */}
          <circle cx="48" cy="40" r="18" fill="#F7D5B8" />

          {/* Peci / Kopiah Navy dengan aksen Gold */}
          <path
            d="M30 34C30 22 37 17 48 17C59 17 66 22 66 34H30Z"
            fill="#28445A"
          />
          <rect x="30" y="31" width="36" height="3.5" rx="1.5" fill="#E5C477" />

          {/* Mata ramah */}
          <circle cx="41.5" cy="41" r="2.2" fill="#28445A" />
          <circle cx="54.5" cy="41" r="2.2" fill="#28445A" />
          <circle cx="42.2" cy="40.2" r="0.8" fill="white" />
          <circle cx="55.2" cy="40.2" r="0.8" fill="white" />

          {/* Pipi hangat */}
          <ellipse cx="37" cy="45.5" rx="3" ry="1.8" fill="#F2A68D" opacity="0.5" />
          <ellipse cx="59" cy="45.5" rx="3" ry="1.8" fill="#F2A68D" opacity="0.5" />

          {/* Senyum hangat */}
          <path
            d="M42.5 47.5C44 50.5 52 50.5 53.5 47.5"
            stroke="#28445A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Gelembung Sapaan */}
      <div className="text-center sm:text-left">
        <p className="text-xs font-bold tracking-wide text-playmu-sage-dark">
          Kak Mu&apos;alim — Pemandu Petualanganmu
        </p>
        <p className="mt-1 text-base font-bold text-playmu-navy sm:text-lg">
          &ldquo;Assalamu&apos;alaikum, Sobat Petualang!&rdquo;
        </p>
        <p className="mt-1 text-sm leading-relaxed text-playmu-navy/80">
          Sudah siap membuka gerbang ilmu hari ini? Pilih gerbangmu, pecahkan tantangannya, dan kumpulkan lencana kebaikan bersama teman sekelas!
        </p>
      </div>
    </div>
  );
}
