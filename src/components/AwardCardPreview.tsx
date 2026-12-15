"use client";

import { AWARD_THEMES } from "@/db/seed-data";
import type { AwardThemeKey } from "@/lib/validation";
import { AzzaMark } from "./AzzaLogo";
import { AwardMemeIllustration, AwardWinnerSeal } from "./AwardMemeIllustrations";
import { StampDrop } from "./MotionPrimitives";

interface AwardCardPreviewProps {
  templateKey?: string;
  title: string;
  badgeLabel: string;
  recipientName: string;
  message: string;
  themeKey: AwardThemeKey;
  year?: number;
  aspect?: "landscape" | "4x5" | "9x16";
  stampDrop?: boolean;
  previewProtected?: boolean;
}

export function AwardCardPreview({
  templateKey = "best-stupid-friend",
  title,
  badgeLabel,
  recipientName,
  message,
  themeKey,
  year = 2026,
  aspect = "landscape",
  stampDrop = false,
  previewProtected = true,
}: AwardCardPreviewProps) {
  const theme = AWARD_THEMES[themeKey] || AWARD_THEMES["evergreen-gold"];
  const displayRecipient = recipientName.trim() || "Your Friend";
  const recipientLength = displayRecipient.length;
  const isStory = aspect === "9x16";

  const recipientSizeClass = isStory
    ? recipientLength <= 14
      ? "text-xl sm:text-3xl"
      : recipientLength <= 24
        ? "text-lg sm:text-2xl"
        : "text-base sm:text-xl"
    : recipientLength <= 14
      ? "text-lg sm:text-2xl md:text-[1.75rem]"
      : recipientLength <= 24
        ? "text-base sm:text-xl md:text-2xl"
        : "text-sm sm:text-lg";

  return (
    <div
      onContextMenu={previewProtected ? (e) => e.preventDefault() : undefined}
      onDragStart={previewProtected ? (e) => e.preventDefault() : undefined}
      className={`azza-no-print relative w-full select-none overflow-hidden shadow-lg ${
        isStory
          ? "aspect-[9/16] rounded-[1.5rem] p-2.5 sm:rounded-[1.75rem] sm:p-5"
          : "aspect-[7/5] rounded-2xl p-2 sm:rounded-3xl sm:p-4"
      }`}
      style={{
        backgroundColor: theme.bg,
        borderRadius: isStory ? "1.5rem" : "1.25rem",
        WebkitTouchCallout: previewProtected ? "none" : undefined,
        WebkitUserSelect: previewProtected ? "none" : undefined,
      }}
    >
      {/* Crisp White / Warm Paper Certificate Sheet */}
      <div
        className={`relative flex h-full w-full flex-col justify-between overflow-hidden border-2 bg-[#FFFDF9] text-[#15221D] shadow-inner ${
          isStory
            ? "gap-4 rounded-[1.1rem] p-4 sm:gap-5 sm:rounded-[1.25rem] sm:p-7"
            : "gap-1 rounded-xl px-3.5 py-2.5 sm:gap-2 sm:rounded-2xl sm:px-7 sm:py-5"
        }`}
        style={{
          borderColor: theme.accent,
          borderRadius: isStory ? "1.1rem" : "0.9rem",
        }}
      >
        {/* Subtle inner certificate hairline border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-1.5 rounded-lg border border-[#E4DAC9]/80 sm:inset-2.5 sm:rounded-xl"
        />

        {/* Subtle preview-only anti-screenshot watermark (downloaded/shared PNG stays 100% clean) */}
        {previewProtected && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-8 overflow-hidden opacity-[0.13] sm:gap-10"
          >
            {[0, 1, 2].map((row) => (
              <p
                key={row}
                className="-rotate-18 whitespace-nowrap font-sans text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#0F3D2E] sm:text-xs"
              >
                AZZA PREVIEW · DOWNLOAD OR SHARE FOR CLEAN CARD · AZZA PREVIEW
              </p>
            ))}
          </div>
        )}

        {/* Top Brand Micro-Tag */}
        <div className="relative z-10 flex items-center justify-between gap-2 text-[8px] font-bold uppercase tracking-[0.12em] text-[#4B5E56] sm:text-[10px]">
          <span className="flex min-w-0 items-center gap-1 sm:gap-1.5">
            <AzzaMark size={16} />
            <span className="truncate">Azza Award Card</span>
          </span>
          <span
            className="max-w-[52%] truncate rounded-full px-2 py-0.5 text-[8px] font-bold sm:text-[9px]"
            style={{
              backgroundColor: themeKey === "cream-evergreen" ? "#F4ECE0" : theme.bg,
              color: themeKey === "cream-evergreen" ? "#0F3D2E" : theme.accent,
            }}
          >
            {badgeLabel}
          </span>
        </div>

        {/* Certificate Header: Meme Illustration + Bold Uppercase Title */}
        <div
          className={`relative z-10 flex items-center justify-center ${
            isStory ? "gap-3 sm:gap-5" : "gap-2.5 sm:gap-4"
          }`}
        >
          <div
            className={
              isStory
                ? "h-14 w-14 shrink-0 sm:h-[84px] sm:w-[84px]"
                : "h-10 w-10 shrink-0 sm:h-16 sm:w-16"
            }
          >
            <AwardMemeIllustration
              templateKey={templateKey}
              size={64}
              animate
              style={{ width: "100%", height: "100%" }}
            />
          </div>
          <div className="min-w-0 max-w-[76%] text-left">
            <h2
              className={`break-words font-sans font-extrabold uppercase leading-[1.08] tracking-tight text-[#15221D] ${
                isStory
                  ? "text-base sm:text-2xl"
                  : "text-xs sm:text-xl md:text-[1.4rem]"
              }`}
            >
              {title}
            </h2>
          </div>
        </div>

        {/* Recipient Signature Line Block */}
        <div
          className={`relative z-10 my-auto flex flex-col items-center text-center ${
            isStory ? "space-y-1.5 py-1 sm:space-y-2 sm:py-2" : "space-y-0.5 py-0.5 sm:space-y-1.5"
          }`}
        >
          <p className="text-[9px] font-medium text-[#4B5E56] sm:text-xs">
            is proudly presented to:
          </p>

          <div className="w-full max-w-[88%] border-b-[1.5px] border-[#15221D]/75 pb-0.5 sm:max-w-[80%] sm:border-b-2 sm:pb-1">
            <p
              className={`break-words font-serif font-bold leading-tight text-[#0F3D2E] ${recipientSizeClass}`}
            >
              {displayRecipient}
            </p>
          </div>

          <p
            className={`max-w-[94%] break-words text-[#4B5E56] ${
              isStory
                ? "pt-1.5 text-xs leading-relaxed sm:max-w-[92%] sm:pt-2 sm:text-sm"
                : "line-clamp-2 pt-0.5 text-[10px] leading-snug sm:max-w-[86%] sm:pt-1 sm:text-xs sm:leading-relaxed"
            }`}
          >
            {message}
          </p>
        </div>

        {/* Bottom Signature Row: Date | Laurel Seal | Presented By */}
        <div className="relative z-10 space-y-1 sm:space-y-1.5">
          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 sm:gap-4">
            <div className="min-w-0 text-center">
              <p className="truncate font-serif text-[9px] font-semibold text-[#15221D] sm:text-[11px]">
                Dec {year}
              </p>
              <div className="mt-0.5 border-t border-[#15221D]/45 pt-0.5 text-[8px] font-medium text-[#4B5E56] sm:mt-1 sm:pt-1 sm:text-[10px]">
                Date
              </div>
            </div>

            <div className="flex justify-center">
              <StampDrop active={stampDrop}>
                <div className={isStory ? "scale-90 sm:scale-100" : "scale-[0.68] sm:scale-95"}>
                  <AwardWinnerSeal size={48} accentColor="#D4A338" textColor="#7A5810" />
                </div>
              </StampDrop>
            </div>

            <div className="min-w-0 text-center">
              <p className="truncate font-serif text-[9px] font-semibold text-[#B52B27] sm:text-[11px]">
                Azza · Squad
              </p>
              <div className="mt-0.5 border-t border-[#15221D]/45 pt-0.5 text-[8px] font-medium text-[#4B5E56] sm:mt-1 sm:pt-1 sm:text-[10px]">
                Presented by
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#E4DAC9] pt-1 text-[8px] text-[#4B5E56] sm:pt-1.5 sm:text-[10px]">
            <span>Made with Azza</span>
            <span className="font-bold text-[#0F3D2E]">azza.website</span>
          </div>
        </div>
      </div>
    </div>
  );
}
