import type { CSSProperties } from "react";

interface AzzaMarkProps {
  size?: number;
  variant?: "default" | "light";
  style?: CSSProperties;
}

/**
 * Bespoke geometric Azza monogram mark:
 * Architectural "A" crowned with a folded gift-ribbon knot inside a crisp evergreen seal.
 * Pure SVG paths so it renders cleanly at favicon sizes, in UI, and inside Satori PNG exports.
 */
export function AzzaMark({ size = 36, variant = "default", style }: AzzaMarkProps) {
  const sealFill = variant === "light" ? "#FFFDF9" : "#0F3D2E";
  const letterStroke = variant === "light" ? "#0F3D2E" : "#FBF7F0";
  const bowFill = "#B52B27";
  const goldAccent = "#D4A338";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      style={style}
      aria-hidden="true"
    >
      {/* Rounded architectural gift-tag seal */}
      <rect x="2" y="2" width="36" height="36" rx="11" fill={sealFill} />
      <rect
        x="3.25"
        y="3.25"
        width="33.5"
        height="33.5"
        rx="9.75"
        stroke={goldAccent}
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />

      {/* Folded gift-ribbon bow crown */}
      <path
        d="M20 11.5 C16.8 8.2 13.2 9.4 14.2 12.2 C14.9 14 18 13.4 20 12.6 C22 13.4 25.1 14 25.8 12.2 C26.8 9.4 23.2 8.2 20 11.5 Z"
        fill={goldAccent}
      />

      {/* Architectural "A" legs */}
      <path
        d="M12.5 30 L20 12.5 L27.5 30"
        stroke={letterStroke}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Crimson ribbon crossbar */}
      <rect x="14.5" y="22.2" width="11" height="3.2" rx="1.6" fill={bowFill} />
    </svg>
  );
}

export function AzzaWordmark({
  size = 36,
  variant = "default",
}: {
  size?: number;
  variant?: "default" | "light";
}) {
  const textColor = variant === "light" ? "text-[#FFFDF9]" : "text-[#0F3D2E]";
  return (
    <span className="inline-flex items-center gap-2.5">
      <AzzaMark size={size} variant={variant} />
      <span
        className={`font-serif text-[1.35rem] font-bold tracking-[-0.02em] ${textColor}`}
      >
        Azza
      </span>
    </span>
  );
}
