import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { AzzaMark } from "@/components/AzzaLogo";
import { AwardMemeIllustration, AwardWinnerSeal } from "@/components/AwardMemeIllustrations";

async function generateOgImage() {
  const fontsDir = join(process.cwd(), "src", "assets", "fonts");
  const serifBold = readFileSync(join(fontsDir, "NotoSerif-Bold.ttf"));
  const sansRegular = readFileSync(join(fontsDir, "Inter-Regular.otf"));
  const sansMedium = readFileSync(join(fontsDir, "Inter-Medium.otf"));
  const sansBold = readFileSync(join(fontsDir, "Inter-Bold.otf"));

  const width = 1200;
  const height = 630;

  const svg = await satori(
    <div
      style={{
        width: `${width}px`,
        height: `${height}px`,
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#FBF7F0",
        color: "#15221D",
        padding: "56px 64px",
        fontFamily: "Inter",
        position: "relative",
      }}
    >
      {/* Subtle outer frame */}
      <div
        style={{
          position: "absolute",
          top: "20px",
          left: "20px",
          right: "20px",
          bottom: "20px",
          border: "2px solid #E4DAC9",
          borderRadius: "28px",
          display: "flex",
        }}
      />

      {/* Left Editorial Column */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "620px",
          height: "470px",
          paddingRight: "24px",
        }}
      >
        {/* Top Logo Row */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <AzzaMark size={48} />
            <span
              style={{
                fontFamily: "NotoSerif",
                fontWeight: 700,
                fontSize: "34px",
                color: "#0F3D2E",
              }}
            >
              Azza
            </span>
          </div>
          <div
            style={{
              display: "flex",
              padding: "8px 18px",
              borderRadius: "999px",
              backgroundColor: "#0F3D2E",
              color: "#E7BE5E",
              fontSize: "17px",
              fontWeight: 700,
            }}
          >
            azza.website
          </div>
        </div>

        {/* Main Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontFamily: "NotoSerif",
              fontWeight: 700,
              fontSize: "54px",
              lineHeight: 1.06,
              color: "#0F3D2E",
              display: "flex",
            }}
          >
            Christmas is better with your people.
          </div>
          <div
            style={{
              fontSize: "22px",
              lineHeight: 1.45,
              color: "#4B5E56",
              display: "flex",
            }}
          >
            Secretly exchange the gifts your friends actually want, then give them the awards
            they probably deserve.
          </div>
        </div>

        {/* Experience Pills */}
        <div style={{ display: "flex", flexDirection: "row", gap: "14px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "12px 22px",
              borderRadius: "999px",
              backgroundColor: "#B52B27",
              color: "#FFFDF9",
              fontSize: "18px",
              fontWeight: 700,
            }}
          >
            Secret Gift Exchange
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "12px 22px",
              borderRadius: "999px",
              border: "2px solid #0F3D2E",
              backgroundColor: "#FFFDF9",
              color: "#0F3D2E",
              fontSize: "18px",
              fontWeight: 700,
            }}
          >
            Friendship Awards
          </div>
        </div>
      </div>

      {/* Right Visual Showcase Column */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: "420px",
          height: "470px",
          backgroundColor: "#B52B27",
          borderRadius: "32px",
          padding: "24px",
          position: "relative",
        }}
      >
        {/* Evergreen Secret Gift Tag */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            backgroundColor: "#0F3D2E",
            color: "#FFFDF9",
            borderRadius: "18px",
            padding: "14px 20px",
            marginBottom: "18px",
          }}
        >
          <span style={{ fontSize: "16px", fontWeight: 700, color: "#E7BE5E" }}>
            SECRET WISH ASSIGNED
          </span>
          <span style={{ fontSize: "14px", color: "#C8DCD3" }}>Requester hidden</span>
        </div>

        {/* Mini Certificate Preview */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            flex: 1,
            backgroundColor: "#FFFDF9",
            border: "3px solid #E3B64B",
            borderRadius: "24px",
            padding: "24px",
            color: "#15221D",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <AwardMemeIllustration templateKey="best-stupid-friend" size={86} />
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontWeight: 700,
                fontSize: "23px",
                lineHeight: 1.1,
                color: "#15221D",
              }}
            >
              <span>BEST STUPID</span>
              <span>FRIEND AWARD</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: "6px",
            }}
          >
            <span style={{ fontSize: "14px", color: "#4B5E56" }}>
              is proudly presented to:
            </span>
            <div
              style={{
                width: "85%",
                borderBottom: "2px solid #15221D",
                paddingBottom: "6px",
                fontFamily: "NotoSerif",
                fontWeight: 700,
                fontSize: "30px",
                color: "#0F3D2E",
                display: "flex",
                justifyContent: "center",
              }}
            >
              Your Favourite Human
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: "4px",
            }}
          >
            <span style={{ fontSize: "14px", color: "#4B5E56" }}>Dec 2026</span>
            <AwardWinnerSeal size={54} accentColor="#D4A338" textColor="#7A5810" />
            <span style={{ fontSize: "14px", fontWeight: 700, color: "#0F3D2E" }}>
              Azza
            </span>
          </div>
        </div>
      </div>
    </div>,
    {
      width,
      height,
      fonts: [
        { name: "NotoSerif", data: serifBold, weight: 700, style: "normal" },
        { name: "Inter", data: sansRegular, weight: 400, style: "normal" },
        { name: "Inter", data: sansMedium, weight: 500, style: "normal" },
        { name: "Inter", data: sansBold, weight: 700, style: "normal" },
      ],
    }
  );

  const resvg = new Resvg(svg, { fitTo: { mode: "width", value: width } });
  const png = Buffer.from(resvg.render().asPng());

  mkdirSync(join(process.cwd(), "public"), { recursive: true });
  writeFileSync(join(process.cwd(), "public", "og-image.png"), png);
  console.log(`Generated public/og-image.png (${png.length} bytes)`);
}

generateOgImage().catch((err) => {
  console.error(err);
  process.exit(1);
});
