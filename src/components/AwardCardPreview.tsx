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
  aspect?: "4x5" | "9x16";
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
  aspect = "4x5",
  stampDrop = false,
  previewProtected = true,
}: AwardCardPreviewProps) {
  const theme = AWARD_THEMES[themeKey] || AWARD_THEMES["evergreen-gold"];
  const displayRecipient = recipientName.trim() || "Your Friend";
  const recipientLength = displayRecipient.length;

  const recipientSizeClass =
    recipientLength <= 14
      ? "text-xl sm:text-3xl"
      : recipientLength <= 24
        ? "text-lg sm:text-2xl"
        : "text-base sm:text-xl";

  return (
    <div
      onContextMenu={previewProtected ? (e) => e.preventDefault() : undefined}
      onDragStart={previewProtected ? (e) => e.preventDefault() : undefined}
      className={`azza-no-print relative w-full select-none overflow-hidden rounded-[1.5rem] p-2.5 shadow-lg sm:rounded-[1.75rem] sm:p-5 ${
        aspect === "9x16" ? "min-h-[460px] sm:aspect-[9/16]" : "min-h-[370px] sm:aspect-[4/5]"
      }`}
      style={{
        backgroundColor: theme.bg,
        WebkitTouchCallout: previewProtected ? "none" : undefined,
        WebkitUserSelect: previewProtected ? "none" : undefined,
      }}
    >
      {/* Crisp White / Warm Paper Certificate Sheet */}
      <div
        className="relative flex h-full min-h-[350px] w-full flex-col justify-between gap-4 overflow-hidden rounded-[1.1rem] border-2 bg-[#FFFDF9] p-4 text-[#15221D] shadow-inner sm:gap-5 sm:rounded-[1.25rem] sm:p-7"
        style={{
          borderColor: theme.accent,
        }}
      >
        {/* Subtle preview-only anti-screenshot watermark (downloaded/shared PNG stays 100% clean) */}
        {previewProtected && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-12 overflow-hidden opacity-[0.14]"
          >
            {[0, 1, 2].map((row) => (
              <p
                key={row}
                className="-rotate-24 whitespace-nowrap font-sans text-xs font-extrabold uppercase tracking-[0.22em] text-[#0F3D2E] sm:text-sm"
              >
                AZZA PREVIEW · DOWNLOAD OR SHARE FOR CLEAN CARD · AZZA PREVIEW
              </p>
            ))}
          </div>
        )}

        {/* Top Brand Micro-Tag */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-[0.12em] text-[#4B5E56] sm:text-[10px]">
          <span className="flex min-w-0 items-center gap-1.5">
            <AzzaMark size={18} />
            <span className="truncate">Azza Certificate</span>
          </span>
          <span
            className="max-w-[55%] truncate rounded-full px-2 py-0.5 text-[9px] font-bold"
            style={{
              backgroundColor: themeKey === "cream-evergreen" ? "#F4ECE0" : theme.bg,
              color: themeKey === "cream-evergreen" ? "#0F3D2E" : theme.accent,
            }}
          >
            {badgeLabel}
          </span>
        </div>

        {/* Certificate Header: Meme Illustration + Bold Uppercase Title */}
        <div className="relative z-10 flex items-center justify-center gap-3 sm:gap-5">
          <div className="h-14 w-14 shrink-0 sm:h-[84px] sm:w-[84px]">
            <AwardMemeIllustration
              templateKey={templateKey}
              size={84}
              animate
              style={{ width: "100%", height: "100%" }}
            />
          </div>
          <div className="min-w-0 flex-1 text-left">
            <h2 className="break-words font-sans text-base font-extrabold uppercase leading-[1.12] tracking-tight text-[#15221D] sm:text-2xl">
              {title}
            </h2>
          </div>
        </div>

        {/* Recipient Signature Line Block */}
        <div className="relative z-10 my-auto flex flex-col items-center space-y-1.5 py-1 text-center sm:space-y-2 sm:py-2">
          <p className="text-[11px] font-medium text-[#4B5E56] sm:text-xs">
            is proudly presented to:
          </p>

          <div className="w-full max-w-[92%] border-b-2 border-[#15221D]/75 pb-1 pt-0.5 sm:max-w-[88%] sm:pb-1.5 sm:pt-1">
            <p
              className={`break-words font-serif font-bold leading-tight text-[#0F3D2E] ${recipientSizeClass}`}
            >
              {displayRecipient}
            </p>
          </div>

          <p className="max-w-[96%] break-words pt-1.5 text-xs leading-relaxed text-[#4B5E56] sm:max-w-[92%] sm:pt-2 sm:text-sm">
            {message}
          </p>
        </div>

        {/* Bottom Signature Row: Date | Laurel Seal | Presented By */}
        <div className="relative z-10 space-y-2">
          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 pt-1">
            <div className="min-w-0 text-center">
              <p className="truncate font-serif text-[10px] font-semibold text-[#15221D] sm:text-[11px]">
                Dec {year}
              </p>
              <div className="mt-1 border-t border-[#15221D]/45 pt-1 text-[9px] font-medium text-[#4B5E56] sm:text-[10px]">
                Date
              </div>
            </div>

            <div className="flex justify-center">
              <StampDrop active={stampDrop}>
                <div className="scale-90 sm:scale-100">
                  <AwardWinnerSeal size={52} accentColor="#D4A338" textColor="#7A5810" />
                </div>
              </StampDrop>
            </div>

            <div className="min-w-0 text-center">
              <p className="truncate font-serif text-[10px] font-semibold text-[#B52B27] sm:text-[11px]">
                Azza · Squad
              </p>
              <div className="mt-1 border-t border-[#15221D]/45 pt-1 text-[9px] font-medium text-[#4B5E56] sm:text-[10px]">
                Presented by
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#E4DAC9] pt-2 text-[10px] text-[#4B5E56]">
            <span>Made with Azza</span>
            <span className="font-bold text-[#0F3D2E]">useazza.tech</span>
          </div>
        </div>
      </div>
    </div>
  );
}
