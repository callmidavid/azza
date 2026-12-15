import type { CSSProperties } from "react";

interface IllustrationProps {
  templateKey: string;
  size?: number;
  style?: CSSProperties;
  animate?: boolean;
}

/**
 * Hand-drawn black-ink meme illustrations matching the Memes Edition certificates.
 * Pure SVG primitives (no React fragments) so it renders identically in React DOM and Satori PNG export.
 */
export function AwardMemeIllustration({
  templateKey,
  size = 84,
  style,
  animate = false,
}: IllustrationProps) {
  const stroke = "#15221D";
  const c = (cls: string) => (animate ? cls : undefined);

  const renderCharacter = () => {
    switch (templateKey) {
      case "biggest-drama-queen":
      case "most-dramatic-friend":
        // Waterfall crying Flork with dramatic hands up
        return (
          <g>
            <path
              d="M32 112 C32 60 36 22 58 22 C80 22 84 60 84 112"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              className={c("azza-meme-tear")}
              d="M44 46 C32 54 28 72 32 88"
              fill="none"
              stroke="#5B9BD5"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              className={c("azza-meme-tear")}
              d="M72 46 C84 54 88 72 84 88"
              fill="none"
              stroke="#5B9BD5"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <circle cx="46" cy="44" r="3" fill={stroke} />
            <circle cx="70" cy="44" r="3" fill={stroke} />
            <ellipse cx="58" cy="58" rx="6" ry="7" fill="none" stroke={stroke} strokeWidth="3" />
            <path d="M32 76 L16 54" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M84 76 L100 54" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
          </g>
        );

      case "most-likely-to-be-busy":
        // Flork hunched at a computer desk & monitor
        return (
          <g>
            {/* Monitor on left */}
            <rect
              x="12"
              y="38"
              width="34"
              height="26"
              rx="2"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="3.2"
            />
            <line x1="29" y1="64" x2="29" y2="74" stroke={stroke} strokeWidth="3.2" />
            <line x1="10" y1="76" x2="104" y2="76" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
            {/* Busy Flork on right leaning in */}
            <path
              d="M54 108 C54 66 58 34 78 34 C96 34 100 66 100 108"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="3.8"
              strokeLinecap="round"
            />
            {/* Tired glasses */}
            <circle cx="67" cy="52" r="5" fill="#FFFDF9" stroke={stroke} strokeWidth="2.5" />
            <circle cx="81" cy="52" r="5" fill="#FFFDF9" stroke={stroke} strokeWidth="2.5" />
            <line x1="72" y1="52" x2="76" y2="52" stroke={stroke} strokeWidth="2.2" />
            <circle cx="66" cy="52" r="1.6" fill={stroke} />
            <circle cx="80" cy="52" r="1.6" fill={stroke} />
            {/* Typing arm */}
            <path d="M56 70 L38 74" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
          </g>
        );

      case "best-at-getting-us-lost":
        // Confident smiling meme guy looking cluelessly certain
        return (
          <g>
            <path
              d="M28 110 C28 90 40 80 58 80 C76 80 88 90 88 110"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <ellipse cx="58" cy="52" rx="22" ry="26" fill="#FFFDF9" stroke={stroke} strokeWidth="3.4" />
            {/* Hairline */}
            <path d="M38 42 C42 26 74 26 78 42 C72 34 44 34 38 42 Z" fill={stroke} />
            {/* Confident eyebrows & squint eyes */}
            <path d="M44 46 Q49 43 53 46" fill="none" stroke={stroke} strokeWidth="2.4" />
            <path d="M63 46 Q67 43 72 46" fill="none" stroke={stroke} strokeWidth="2.4" />
            <circle cx="49" cy="51" r="2.2" fill={stroke} />
            <circle cx="67" cy="51" r="2.2" fill={stroke} />
            {/* Nose & big confident grin */}
            <path d="M58 51 L56 60 L60 61" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M48 66 Q58 72 68 66" fill="none" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );

      case "most-likely-to-keep-it-real":
        // Plaid-shirt blunt/honest guy
        return (
          <g>
            {/* Plaid shirt shoulders */}
            <path
              d="M26 112 C26 88 40 78 58 78 C76 78 90 88 90 112"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="3.4"
            />
            <line x1="44" y1="82" x2="44" y2="112" stroke={stroke} strokeWidth="2" />
            <line x1="58" y1="80" x2="58" y2="112" stroke={stroke} strokeWidth="2" />
            <line x1="72" y1="82" x2="72" y2="112" stroke={stroke} strokeWidth="2" />
            <line x1="30" y1="96" x2="86" y2="96" stroke={stroke} strokeWidth="2" />
            {/* Head */}
            <ellipse cx="58" cy="50" rx="20" ry="24" fill="#FFFDF9" stroke={stroke} strokeWidth="3.4" />
            <path d="M40 38 C46 24 70 24 76 38" fill="none" stroke={stroke} strokeWidth="3.5" />
            <circle cx="50" cy="48" r="2.3" fill={stroke} />
            <circle cx="66" cy="48" r="2.3" fill={stroke} />
            {/* Straight blunt mouth */}
            <line x1="50" y1="62" x2="66" y2="62" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );

      case "master-of-bad-decisions":
        // Hands-on-head stressed meme face
        return (
          <g>
            <ellipse cx="58" cy="56" rx="23" ry="26" fill="#FFFDF9" stroke={stroke} strokeWidth="3.4" />
            {/* Hands gripping sides of head */}
            <path d="M34 62 C22 52 24 34 38 30" fill="none" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M82 62 C94 52 92 34 78 30" fill="none" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
            {/* Wide stressed eyes */}
            <circle cx="49" cy="52" r="4" fill="#FFFDF9" stroke={stroke} strokeWidth="2.4" />
            <circle cx="49" cy="52" r="1.5" fill={stroke} />
            <circle cx="67" cy="52" r="4" fill="#FFFDF9" stroke={stroke} strokeWidth="2.4" />
            <circle cx="67" cy="52" r="1.5" fill={stroke} />
            {/* Grimace mouth */}
            <rect x="46" y="65" width="24" height="8" rx="3" fill="#FFFDF9" stroke={stroke} strokeWidth="2.4" />
            <line x1="54" y1="65" x2="54" y2="73" stroke={stroke} strokeWidth="1.8" />
            <line x1="62" y1="65" x2="62" y2="73" stroke={stroke} strokeWidth="1.8" />
          </g>
        );

      case "best-at-throwing-shade":
        // Cat wearing cool pixel sunglasses
        return (
          <g>
            {/* Cat head & ears */}
            <path
              d="M28 108 L28 52 L22 22 L44 38 L72 38 L94 22 L88 52 L88 108"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="3.8"
              strokeLinejoin="round"
            />
            {/* Pixel sunglasses */}
            <rect x="33" y="48" width="22" height="12" fill={stroke} rx="1" />
            <rect x="61" y="48" width="22" height="12" fill={stroke} rx="1" />
            <line x1="55" y1="53" x2="61" y2="53" stroke={stroke} strokeWidth="3" />
            <rect x="37" y="51" width="5" height="3" fill="#FFFDF9" />
            <rect x="65" y="51" width="5" height="3" fill="#FFFDF9" />
            {/* Cat nose & smug mouth */}
            <path d="M55 68 L61 68 L58 72 Z" fill={stroke} />
            <path d="M50 76 Q58 73 66 77" fill="none" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
            {/* Whiskers */}
            <line x1="16" y1="64" x2="28" y2="66" stroke={stroke} strokeWidth="2.2" />
            <line x1="88" y1="66" x2="100" y2="64" stroke={stroke} strokeWidth="2.2" />
          </g>
        );

      case "most-likely-to-regret":
        // Deadpan crying-stream Flork
        return (
          <g>
            <path
              d="M32 112 C32 60 36 22 58 22 C80 22 84 60 84 112"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <line x1="46" y1="45" x2="46" y2="96" stroke="#5B9BD5" strokeWidth="4" strokeLinecap="round" />
            <line x1="70" y1="45" x2="70" y2="96" stroke="#5B9BD5" strokeWidth="4" strokeLinecap="round" />
            <circle cx="46" cy="43" r="3.2" fill={stroke} />
            <circle cx="70" cy="43" r="3.2" fill={stroke} />
            <line x1="51" y1="58" x2="65" y2="58" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          </g>
        );

      case "best-at-awkward-laughs":
        // Wide-grinning awkward laugh meme face
        return (
          <g>
            <ellipse cx="58" cy="56" rx="24" ry="28" fill="#FFFDF9" stroke={stroke} strokeWidth="3.4" />
            <path d="M36 42 C42 26 74 26 80 42" fill={stroke} />
            {/* Squinting laughing eyes */}
            <path d="M42 50 Q48 45 53 50" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M63 50 Q68 45 74 50" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
            {/* Big awkward open laugh mouth */}
            <path
              d="M42 62 Q58 60 74 62 Q72 78 58 78 Q44 78 42 62 Z"
              fill={stroke}
            />
            <path d="M45 64 Q58 63 71 64 L69 68 L47 68 Z" fill="#FFFDF9" />
          </g>
        );

      case "best-at-making-excuses":
        // Smug cheeky troll-grin meme face
        return (
          <g>
            <ellipse cx="56" cy="56" rx="28" ry="26" fill="#FFFDF9" stroke={stroke} strokeWidth="3.4" />
            <path d="M38 45 Q45 40 52 45" fill="none" stroke={stroke} strokeWidth="2.6" />
            <path d="M62 45 Q69 40 76 45" fill="none" stroke={stroke} strokeWidth="2.6" />
            <circle cx="45" cy="48" r="2.2" fill={stroke} />
            <circle cx="69" cy="48" r="2.2" fill={stroke} />
            {/* Huge cheeky smirk */}
            <path
              d="M36 60 Q56 76 78 57 Q74 72 56 73 Q38 72 36 60 Z"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="2.8"
            />
          </g>
        );

      case "social-media-star":
        // Flork holding up smartphone taking a selfie/video
        return (
          <g>
            <path
              d="M28 112 C28 60 32 22 56 22 C80 22 84 60 84 112"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="46" cy="44" r="3" fill={stroke} />
            <circle cx="66" cy="44" r="3" fill={stroke} />
            <path d="M48 56 Q56 62 64 56" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
            {/* Arm holding phone */}
            <path d="M84 72 L96 58" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
            <rect x="88" y="34" width="16" height="28" rx="3" fill="#FFFDF9" stroke={stroke} strokeWidth="3" />
            <circle cx="96" cy="42" r="2" fill="#B52B27" />
          </g>
        );

      case "most-likely-to-talk-back":
        // Side-eye sassy comeback face
        return (
          <g>
            <ellipse cx="58" cy="56" rx="23" ry="28" fill="#FFFDF9" stroke={stroke} strokeWidth="3.4" />
            {/* Raised eyebrow + side-eye */}
            <path d="M42 42 Q49 38 55 43" fill="none" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M62 45 L74 44" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
            <ellipse cx="48" cy="50" rx="5" ry="3" fill="#FFFDF9" stroke={stroke} strokeWidth="2.2" />
            <circle cx="46" cy="50" r="1.8" fill={stroke} />
            <ellipse cx="68" cy="50" rx="5" ry="3" fill="#FFFDF9" stroke={stroke} strokeWidth="2.2" />
            <circle cx="66" cy="50" r="1.8" fill={stroke} />
            {/* Sassy pursed smirk */}
            <path d="M48 66 Q56 69 66 63" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );

      case "best-stupid-friend":
        // Cool pixel-shades Flork holding a bright red heart
        return (
          <g>
            <path
              d="M28 112 C28 60 32 22 56 22 C80 22 84 60 84 112"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <rect x="34" y="42" width="20" height="11" fill={stroke} rx="1" />
            <rect x="58" y="42" width="20" height="11" fill={stroke} rx="1" />
            <line x1="54" y1="46" x2="58" y2="46" stroke={stroke} strokeWidth="3" />
            <rect x="38" y="45" width="4" height="3" fill="#FFFDF9" />
            <rect x="62" y="45" width="4" height="3" fill="#FFFDF9" />
            <path
              d="M28 78 C18 82 22 95 40 94"
              fill="none"
              stroke={stroke}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M84 78 C94 82 90 95 72 94"
              fill="none"
              stroke={stroke}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              className={c("azza-meme-heart")}
              d="M56 104 C44 95 38 86 44 79 C48 74 54 76 56 81 C58 76 64 74 68 79 C74 86 68 95 56 104 Z"
              fill="#C8322E"
              stroke={stroke}
              strokeWidth="2.8"
            />
          </g>
        );

      case "ceo-talking-nonsense":
        return (
          <g>
            <path
              d="M26 112 C26 60 30 22 52 22 C74 22 78 60 78 112"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="44" cy="44" r="3" fill={stroke} />
            <circle cx="62" cy="44" r="3" fill={stroke} />
            <ellipse cx="56" cy="56" rx="5" ry="4" fill={stroke} />
            <path d="M52 72 L48 92 L52 99 L56 92 Z" fill="#B52B27" stroke={stroke} strokeWidth="2.5" />
            <path d="M74 52 L98 42 L98 66 L74 58 Z" fill="#E3B64B" stroke={stroke} strokeWidth="2.8" />
            <line x1="104" y1="46" x2="112" y2="42" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="104" y1="54" x2="114" y2="54" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="104" y1="62" x2="112" y2="66" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );

      case "biggest-gossip":
        return (
          <g>
            <path
              d="M28 112 C28 60 32 22 56 22 C80 22 84 60 84 112"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="45" cy="44" r="5" fill="#FFFDF9" stroke={stroke} strokeWidth="2.8" />
            <circle cx="46" cy="44" r="2" fill={stroke} />
            <circle cx="67" cy="44" r="5" fill="#FFFDF9" stroke={stroke} strokeWidth="2.8" />
            <circle cx="68" cy="44" r="2" fill={stroke} />
            <path d="M48 58 Q56 62 64 58" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M72 78 L96 78 L92 98 L76 98 Z" fill="#FFFDF9" stroke={stroke} strokeWidth="3" />
            <path d="M96 81 C103 81 103 92 94 92" fill="none" stroke={stroke} strokeWidth="2.8" />
            <path d="M80 71 Q82 65 80 60" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M88 71 Q90 65 88 60" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        );

      case "professional-heartbreaker":
        return (
          <g>
            <path
              d="M28 112 C28 60 32 22 56 22 C80 22 84 60 84 112"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path d="M36 42 L53 42 L51 52 L38 52 Z" fill={stroke} />
            <path d="M59 42 L76 42 L74 52 L61 52 Z" fill={stroke} />
            <line x1="53" y1="45" x2="59" y2="45" stroke={stroke} strokeWidth="2.8" />
            <path d="M48 61 Q58 64 66 57" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
            <path
              d="M84 96 C74 88 70 80 75 75 C79 71 84 74 86 78 C88 74 93 71 97 75 C102 80 96 88 86 96 Z"
              fill="#C8322E"
              stroke={stroke}
              strokeWidth="2.5"
            />
            <path d="M86 77 L83 84 L89 88 L85 95" fill="none" stroke="#FFFDF9" strokeWidth="2" />
          </g>
        );

      case "biggest-food-thief":
        return (
          <g>
            <path
              d="M28 112 C28 60 32 22 56 22 C80 22 84 60 84 112"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="44" cy="44" r="3" fill={stroke} />
            <circle cx="68" cy="44" r="3" fill={stroke} />
            <path d="M44 56 Q56 64 68 54" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="86" cy="90" rx="18" ry="8" fill="#FFFDF9" stroke={stroke} strokeWidth="3" />
            <circle cx="86" cy="89" r="5" fill="#E3B64B" />
            <line x1="22" y1="62" x2="22" y2="96" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <line x1="17" y1="62" x2="17" y2="72" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="27" y1="62" x2="27" y2="72" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );

      case "certified-attention-seeker":
        return (
          <g>
            <path
              d="M30 112 C30 62 34 24 58 24 C82 24 86 62 86 112"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="48" cy="46" r="3" fill={stroke} />
            <circle cx="68" cy="46" r="3" fill={stroke} />
            <path d="M48 58 Q58 68 68 58" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <path className={c("azza-meme-sparkle")} d="M22 28 L25 36 L33 39 L25 42 L22 50 L19 42 L11 39 L19 36 Z" fill="#E3B64B" stroke={stroke} strokeWidth="1.5" />
            <path className={c("azza-meme-sparkle")} d="M96 24 L98 30 L104 32 L98 34 L96 40 L94 34 L88 32 L94 30 Z" fill="#E3B64B" stroke={stroke} strokeWidth="1.5" />
            <path d="M30 78 L16 66" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M86 78 L100 66" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
          </g>
        );

      case "most-likely-to-disappear":
        return (
          <g>
            <path
              d="M30 112 C30 60 34 22 58 22 C82 22 86 60 86 112"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="3.8"
              strokeDasharray="7 5"
              strokeLinecap="round"
            />
            <circle cx="48" cy="45" r="3" fill={stroke} />
            <circle cx="68" cy="45" r="3" fill={stroke} />
            <path d="M52 57 Q58 54 64 57" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M84 74 C96 64 102 52 96 44" fill="none" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
            <line x1="92" y1="36" x2="96" y2="30" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
            <line x1="102" y1="40" x2="108" y2="38" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        );

      case "future-billionaire":
        return (
          <g>
            <path
              d="M28 112 C28 64 32 30 56 30 C80 30 84 64 84 112"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M38 30 L42 12 L52 22 L56 10 L60 22 L70 12 L74 30 Z"
              fill="#E3B64B"
              stroke={stroke}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <rect x="36" y="48" width="18" height="10" fill={stroke} rx="2" />
            <rect x="58" y="48" width="18" height="10" fill={stroke} rx="2" />
            <line x1="54" y1="52" x2="58" y2="52" stroke={stroke} strokeWidth="2.8" />
            <path d="M48 68 Q56 74 64 68" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );

      case "biggest-glow-up":
        return (
          <g>
            <ellipse cx="58" cy="14" rx="18" ry="5" fill="none" stroke="#E3B64B" strokeWidth="3.2" />
            <path
              d="M30 112 C30 62 34 26 58 26 C82 26 86 62 86 112"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path d="M46 42 L48 47 L53 49 L48 51 L46 56 L44 51 L39 49 L44 47 Z" fill={stroke} />
            <path d="M70 42 L72 47 L77 49 L72 51 L70 56 L68 51 L63 49 L68 47 Z" fill={stroke} />
            <path d="M48 64 Q58 72 68 64" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          </g>
        );

      case "most-supportive-friend":
      case "best-friend-of-the-year":
        return (
          <g>
            <path
              d="M28 112 C28 60 32 22 56 22 C80 22 84 60 84 112"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path d="M41 44 Q46 39 51 44" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <path d="M61 44 Q66 39 71 44" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <path d="M47 56 Q56 64 65 56" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <path
              className={c("azza-meme-heart")}
              d="M56 105 C42 94 35 84 42 76 C47 71 53 73 56 79 C59 73 65 71 70 76 C77 84 70 94 56 105 Z"
              fill="#C8322E"
              stroke={stroke}
              strokeWidth="2.8"
            />
          </g>
        );

      default:
        return (
          <g>
            <path
              d="M28 112 C28 60 32 24 56 24 C80 24 84 60 84 112"
              fill="#FFFDF9"
              stroke={stroke}
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path d="M26 52 C26 20 86 20 86 52" fill="none" stroke="#0F3D2E" strokeWidth="4.5" />
            <rect x="20" y="45" width="9" height="18" rx="4" fill="#B52B27" stroke={stroke} strokeWidth="2" />
            <rect x="83" y="45" width="9" height="18" rx="4" fill="#B52B27" stroke={stroke} strokeWidth="2" />
            <circle cx="46" cy="48" r="3" fill={stroke} />
            <circle cx="66" cy="48" r="3" fill={stroke} />
            <path d="M48 61 Q56 68 64 61" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          </g>
        );
    }
  };

  const svgClass = animate
    ? templateKey === "most-likely-to-disappear"
      ? "azza-meme-ghost"
      : "azza-meme-bob"
    : undefined;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 116 116"
      fill="none"
      className={svgClass}
      style={style}
      aria-hidden="true"
    >
      {renderCharacter()}
    </svg>
  );
}

/**
 * Gold Laurel Wreath Seal (pure SVG vector paths so Satori + React DOM render identically).
 */
export function AwardWinnerSeal({
  size = 64,
  accentColor = "#D4A338",
  textColor = "#7A5810",
}: {
  size?: number;
  accentColor?: string;
  textColor?: string;
}) {
  return (
    <div
      style={{
        position: "relative",
        width: `${size}px`,
        height: `${size}px`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        style={{ position: "absolute", top: 0, left: 0 }}
        aria-hidden="true"
      >
        <path
          d="M25 63 C12 52 10 30 22 17"
          stroke={accentColor}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path d="M16 48 L9 44" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
        <path d="M14 36 L8 31" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
        <path d="M17 25 L12 19" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />

        <path
          d="M55 63 C68 52 70 30 58 17"
          stroke={accentColor}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path d="M64 48 L71 44" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
        <path d="M66 36 L72 31" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
        <path d="M63 25 L68 19" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />

        <path
          d="M40 53 L42.5 58.5 L48.5 59.2 L44 63.2 L45.2 69 L40 66 L34.8 69 L36 63.2 L31.5 59.2 L37.5 58.5 Z"
          fill={accentColor}
        />
      </svg>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          marginBottom: `${Math.round(size * 0.1)}px`,
          color: textColor,
          fontWeight: 700,
          fontSize: `${Math.max(8, Math.round(size * 0.14))}px`,
          lineHeight: 1.05,
          letterSpacing: "0.04em",
        }}
      >
        <span>AWARD</span>
        <span>WINNER</span>
      </div>
    </div>
  );
}
