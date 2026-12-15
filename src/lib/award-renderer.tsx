import { readFileSync } from "node:fs";
import { join } from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { AzzaMark } from "@/components/AzzaLogo";
import { AwardMemeIllustration, AwardWinnerSeal } from "@/components/AwardMemeIllustrations";
import { AWARD_THEMES } from "@/db/seed-data";
import type { AwardDto } from "@/services/awards";

export type AwardImageFormat = "landscape" | "4x5" | "9x16";

interface LoadedFonts {
  serifRegular: Buffer;
  serifBold: Buffer;
  sansRegular: Buffer;
  sansMedium: Buffer;
  sansBold: Buffer;
}

let cachedFonts: LoadedFonts | null = null;
const emojiSvgCache = new Map<string, string>();

function loadFonts(): LoadedFonts {
  if (cachedFonts) return cachedFonts;
  const fontsDir = join(process.cwd(), "src", "assets", "fonts");
  cachedFonts = {
    serifRegular: readFileSync(join(fontsDir, "NotoSerif-Regular.ttf")),
    serifBold: readFileSync(join(fontsDir, "NotoSerif-Bold.ttf")),
    sansRegular: readFileSync(join(fontsDir, "Inter-Regular.otf")),
    sansMedium: readFileSync(join(fontsDir, "Inter-Medium.otf")),
    sansBold: readFileSync(join(fontsDir, "Inter-Bold.otf")),
  };
  return cachedFonts;
}

function toEmojiCodePoint(segment: string): string {
  const codePoints: string[] = [];
  for (const char of segment) {
    const cp = char.codePointAt(0);
    if (cp !== undefined && cp !== 0xfe0f) {
      codePoints.push(cp.toString(16));
    }
  }
  return codePoints.join("-");
}

const FALLBACK_EMOJI_DATA_URI =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" fill="#E3B64B"/><path d="M18 7l2.6 7.4L28 17l-7.4 2.6L18 27l-2.6-7.4L8 17l7.4-2.6z" fill="#0F3D2E"/></svg>'
  );

async function loadAdditionalAsset(code: string, segment: string): Promise<string> {
  if (code !== "emoji") return "";
  const cp = toEmojiCodePoint(segment);
  if (!cp) return FALLBACK_EMOJI_DATA_URI;

  const cached = emojiSvgCache.get(cp);
  if (cached) return cached;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1200);
    const res = await fetch(
      `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${cp}.svg`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (res.ok) {
      const svgText = await res.text();
      const dataUri = `data:image/svg+xml;utf8,${encodeURIComponent(svgText)}`;
      emojiSvgCache.set(cp, dataUri);
      return dataUri;
    }
  } catch {
    // Offline or timeout fallback
  }
  return FALLBACK_EMOJI_DATA_URI;
}

function getRecipientFontSize(name: string, isStory: boolean): number {
  const len = name.length;
  if (len <= 12) return isStory ? 82 : 74;
  if (len <= 20) return isStory ? 66 : 60;
  if (len <= 32) return isStory ? 52 : 46;
  return isStory ? 42 : 36;
}

function getTitleFontSize(title: string, isStory: boolean): number {
  const len = title.length;
  if (len <= 20) return isStory ? 56 : 50;
  if (len <= 30) return isStory ? 48 : 42;
  return isStory ? 42 : 36;
}

export async function renderAwardPng(
  award: AwardDto,
  format: AwardImageFormat = "landscape"
): Promise<Buffer> {
  const fonts = loadFonts();
  const theme = AWARD_THEMES[award.themeKey] || AWARD_THEMES["evergreen-gold"];
  const isStory = format === "9x16";

  // Classic rectangular landscape certificate (1400x1000, 7:5) by default; 1080x1920 optional story.
  const width = isStory ? 1080 : 1400;
  const height = isStory ? 1920 : 1000;
  const year = new Date(award.createdAt).getFullYear() || 2026;
  const bodyCopy = award.customMessage?.trim() || award.defaultCopy;
  const recipientFontSize = getRecipientFontSize(award.recipientName, isStory);
  const titleFontSize = getTitleFontSize(award.title, isStory);

  const svg = await satori(
    <div
      style={{
        width: `${width}px`,
        height: `${height}px`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: theme.bg,
        padding: isStory ? "76px 56px" : "46px 54px",
        fontFamily: "Inter",
      }}
    >
      {/* Crisp White / Warm Paper Certificate Sheet */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          border: `5px solid ${theme.accent}`,
          borderRadius: isStory ? "36px" : "30px",
          backgroundColor: "#FFFDF9",
          color: "#15221D",
          padding: isStory ? "72px 64px" : "44px 68px",
        }}
      >
        {/* Top Row: Azza Certificate + Category Pill */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <AzzaMark size={44} />
            <span
              style={{
                fontSize: "20px",
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: "#4B5E56",
              }}
            >
              AZZA AWARD CARD
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 24px",
              borderRadius: "999px",
              backgroundColor: award.themeKey === "cream-evergreen" ? "#F4ECE0" : theme.bg,
              color: award.themeKey === "cream-evergreen" ? "#0F3D2E" : theme.accent,
              fontSize: "18px",
              fontWeight: 700,
              letterSpacing: "0.08em",
            }}
          >
            {award.badgeLabel.toUpperCase()}
          </div>
        </div>

        {/* Certificate Header: Meme Illustration + Bold Uppercase Title */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: isStory ? "36px" : "34px",
            width: "100%",
            marginTop: isStory ? "48px" : "10px",
          }}
        >
          <div style={{ display: "flex", flexShrink: 0 }}>
            <AwardMemeIllustration
              templateKey={award.templateKey}
              size={isStory ? 240 : 176}
            />
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              maxWidth: isStory ? "560px" : "860px",
            }}
          >
            <div
              style={{
                fontFamily: "Inter",
                fontWeight: 700,
                fontSize: `${titleFontSize}px`,
                lineHeight: 1.08,
                color: "#15221D",
                textTransform: "uppercase",
                display: "flex",
              }}
            >
              {award.title.toUpperCase()}
            </div>
          </div>
        </div>

        {/* Recipient Signature Line & Citation */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            width: "100%",
            gap: isStory ? "28px" : "20px",
            marginTop: isStory ? "32px" : "12px",
            marginBottom: isStory ? "32px" : "12px",
          }}
        >
          <span
            style={{
              fontSize: "24px",
              fontWeight: 500,
              color: "#4B5E56",
            }}
          >
            is proudly presented to:
          </span>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              width: isStory ? "88%" : "78%",
              borderBottom: "3px solid #15221D",
              paddingBottom: isStory ? "18px" : "14px",
              paddingTop: "8px",
            }}
          >
            <div
              style={{
                fontFamily: "NotoSerif",
                fontWeight: 700,
                fontSize: `${recipientFontSize}px`,
                lineHeight: 1.1,
                color: "#0F3D2E",
                textAlign: "center",
                wordBreak: "break-word",
                display: "flex",
                justifyContent: "center",
              }}
            >
              {award.recipientName}
            </div>
          </div>

          <div
            style={{
              fontSize: isStory ? "34px" : "28px",
              lineHeight: 1.4,
              color: "#4B5E56",
              textAlign: "center",
              maxWidth: isStory ? "820px" : "960px",
              wordBreak: "break-word",
              paddingTop: isStory ? "12px" : "6px",
              display: "flex",
              justifyContent: "center",
            }}
          >
            {bodyCopy}
          </div>
        </div>

        {/* Bottom Row: Date | Golden Laurel Wreath | Presented By */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            gap: isStory ? "24px" : "18px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "flex-end",
              justifyContent: "space-between",
              width: "100%",
              paddingLeft: isStory ? "16px" : "28px",
              paddingRight: isStory ? "16px" : "28px",
            }}
          >
            {/* Date Signature */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: isStory ? "240px" : "300px",
              }}
            >
              <span
                style={{
                  fontFamily: "NotoSerif",
                  fontWeight: 700,
                  fontSize: "24px",
                  color: "#15221D",
                  marginBottom: "8px",
                }}
              >
                Dec {year}
              </span>
              <div
                style={{
                  width: "100%",
                  borderTop: "2px solid #4B5E56",
                  paddingTop: "8px",
                  display: "flex",
                  justifyContent: "center",
                  fontSize: "20px",
                  color: "#4B5E56",
                }}
              >
                Date
              </div>
            </div>

            {/* Golden Laurel Seal */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <AwardWinnerSeal
                size={isStory ? 168 : 136}
                accentColor="#D4A338"
                textColor="#7A5810"
              />
            </div>

            {/* Presented By Signature */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: isStory ? "240px" : "300px",
              }}
            >
              <span
                style={{
                  fontFamily: "NotoSerif",
                  fontWeight: 700,
                  fontSize: "24px",
                  color: "#B52B27",
                  marginBottom: "8px",
                }}
              >
                Azza · Squad
              </span>
              <div
                style={{
                  width: "100%",
                  borderTop: "2px solid #4B5E56",
                  paddingTop: "8px",
                  display: "flex",
                  justifyContent: "center",
                  fontSize: "20px",
                  color: "#4B5E56",
                }}
              >
                Presented by
              </div>
            </div>
          </div>

          {/* Azza Viral Footer */}
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              width: "100%",
              paddingTop: "18px",
              borderTop: "2px solid #E4DAC9",
            }}
          >
            <span style={{ fontSize: "20px", color: "#4B5E56" }}>Made with Azza</span>
            <span style={{ fontSize: "22px", fontWeight: 700, color: "#0F3D2E" }}>
              azza.website
            </span>
          </div>
        </div>
      </div>
    </div>,
    {
      width,
      height,
      fonts: [
        {
          name: "NotoSerif",
          data: fonts.serifRegular,
          weight: 400,
          style: "normal",
        },
        {
          name: "NotoSerif",
          data: fonts.serifBold,
          weight: 700,
          style: "normal",
        },
        {
          name: "Inter",
          data: fonts.sansRegular,
          weight: 400,
          style: "normal",
        },
        {
          name: "Inter",
          data: fonts.sansMedium,
          weight: 500,
          style: "normal",
        },
        {
          name: "Inter",
          data: fonts.sansBold,
          weight: 700,
          style: "normal",
        },
      ],
      loadAdditionalAsset,
    }
  );

  const resvg = new Resvg(svg, {
    fitTo: {
      mode: "width",
      value: width,
    },
  });
  const rendered = resvg.render();
  return Buffer.from(rendered.asPng());
}
