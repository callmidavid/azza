import type { AwardThemeKey } from "@/lib/validation";

export interface SeedAwardTemplate {
  key: string;
  title: string;
  category: "funny" | "positive";
  defaultCopy: string;
  themeKey: AwardThemeKey;
  badgeLabel: string;
  sortOrder: number;
}

export const AWARD_TEMPLATES_SEED: SeedAwardTemplate[] = [
  // Viral Memes Edition Certificates
  {
    key: "biggest-drama-queen",
    title: "Biggest Drama Queen",
    category: "funny",
    defaultCopy:
      "Makes every little issue feel like a soap opera, complete with eye rolls and over-the-top reactions!",
    themeKey: "cream-evergreen",
    badgeLabel: "Memes Edition",
    sortOrder: 1,
  },
  {
    key: "most-likely-to-be-busy",
    title: "Most Likely to Be Busy",
    category: "funny",
    defaultCopy:
      "Always juggling a million things, making it feel like scheduling time together requires a miracle!",
    themeKey: "cream-evergreen",
    badgeLabel: "Memes Edition",
    sortOrder: 2,
  },
  {
    key: "best-at-getting-us-lost",
    title: "Best at Getting Us Lost",
    category: "funny",
    defaultCopy:
      "Always confident about their directions but somehow manages to get everyone lost every time.",
    themeKey: "cream-evergreen",
    badgeLabel: "Memes Edition",
    sortOrder: 3,
  },
  {
    key: "most-likely-to-keep-it-real",
    title: "Most Likely to Keep It Real",
    category: "funny",
    defaultCopy: "Tells it like it is, no matter how brutally honest it might be!",
    themeKey: "cream-evergreen",
    badgeLabel: "Memes Edition",
    sortOrder: 4,
  },
  {
    key: "master-of-bad-decisions",
    title: "Master of Bad Decisions",
    category: "funny",
    defaultCopy:
      "Consistently leads the group into questionable choices, and somehow makes it hilarious!",
    themeKey: "cream-evergreen",
    badgeLabel: "Memes Edition",
    sortOrder: 5,
  },
  {
    key: "best-at-throwing-shade",
    title: "Best at Throwing Shade",
    category: "funny",
    defaultCopy:
      "Can cut someone down with just a look or a witty remark, all in good fun!",
    themeKey: "cream-evergreen",
    badgeLabel: "Memes Edition",
    sortOrder: 6,
  },
  {
    key: "most-likely-to-regret",
    title: "Most Likely to Regret",
    category: "funny",
    defaultCopy:
      "Always dives headfirst into chaos and whispers 'why did I do that?' five minutes later.",
    themeKey: "cream-evergreen",
    badgeLabel: "Memes Edition",
    sortOrder: 7,
  },
  {
    key: "best-at-awkward-laughs",
    title: "Best at Awkward Laughs",
    category: "funny",
    defaultCopy:
      "Can turn any cringy silence into a fit of giggles, making everyone wonder if they should laugh or cry!",
    themeKey: "cream-evergreen",
    badgeLabel: "Memes Edition",
    sortOrder: 8,
  },
  {
    key: "best-at-making-excuses",
    title: "Best at Making Excuses",
    category: "funny",
    defaultCopy:
      "Master of creative justifications for why they can't make it, even when the real reason is laziness!",
    themeKey: "cream-evergreen",
    badgeLabel: "Memes Edition",
    sortOrder: 9,
  },
  {
    key: "social-media-star",
    title: "Social Media Star",
    category: "funny",
    defaultCopy:
      "Posts every moment online, making their life a reality show for all to see!",
    themeKey: "cream-evergreen",
    badgeLabel: "Memes Edition",
    sortOrder: 10,
  },
  {
    key: "most-likely-to-talk-back",
    title: "Most Likely to Talk Back",
    category: "funny",
    defaultCopy:
      "Has a sassy comeback ready for every situation, leaving everyone in stitches!",
    themeKey: "cream-evergreen",
    badgeLabel: "Memes Edition",
    sortOrder: 11,
  },
  // Classic Azza Funny & Positive Launch Templates
  {
    key: "best-stupid-friend",
    title: "Best Stupid Friend Award",
    category: "funny",
    defaultCopy: "Zero common sense in emergencies, 100% loyalty every single day.",
    themeKey: "crimson-cream",
    badgeLabel: "Chaos & Loyalty",
    sortOrder: 12,
  },
  {
    key: "ceo-talking-nonsense",
    title: "CEO of Talking Nonsense",
    category: "funny",
    defaultCopy: "Consistently delivers the loudest nonsense with executive confidence.",
    themeKey: "evergreen-gold",
    badgeLabel: "Executive Honour",
    sortOrder: 13,
  },
  {
    key: "biggest-gossip",
    title: "Biggest Gossip Award",
    category: "funny",
    defaultCopy:
      "Always says 'I don't like drama' right before dropping a 12-minute voice note.",
    themeKey: "midnight-gold",
    badgeLabel: "Breaking News",
    sortOrder: 14,
  },
  {
    key: "professional-heartbreaker",
    title: "Professional Heartbreaker",
    category: "funny",
    defaultCopy: "Has left more situationships on read than Santa has elves.",
    themeKey: "crimson-cream",
    badgeLabel: "Menace Certified",
    sortOrder: 15,
  },
  {
    key: "biggest-food-thief",
    title: "Biggest Food Thief",
    category: "funny",
    defaultCopy: "Said 'I'm not hungry, don't order for me' and still ate half your plate.",
    themeKey: "evergreen-gold",
    badgeLabel: "Plate Security Alert",
    sortOrder: 16,
  },
  {
    key: "certified-attention-seeker",
    title: "Certified Attention Seeker",
    category: "funny",
    defaultCopy:
      "Cannot enter a room quietly and frankly we wouldn't want it any other way.",
    themeKey: "midnight-gold",
    badgeLabel: "Main Character",
    sortOrder: 17,
  },
  {
    key: "most-likely-to-disappear",
    title: "Most Likely to Disappear",
    category: "funny",
    defaultCopy: "Replies to texts three business weeks later with 'omg just seeing this!'",
    themeKey: "cream-evergreen",
    badgeLabel: "Witness Protection",
    sortOrder: 18,
  },
  {
    key: "soft-life-ambassador",
    title: "Soft Life Ambassador",
    category: "funny",
    defaultCopy:
      "Refuses stress on spiritual grounds and always knows the best spot in town.",
    themeKey: "cream-evergreen",
    badgeLabel: "Luxury Only",
    sortOrder: 19,
  },
  {
    key: "best-friend-of-the-year",
    title: "Best Friend of the Year",
    category: "positive",
    defaultCopy: "Showed up, held it down, and made this entire year feel lighter.",
    themeKey: "evergreen-gold",
    badgeLabel: "Top Tier Human",
    sortOrder: 20,
  },
  {
    key: "most-supportive-friend",
    title: "Most Supportive Friend",
    category: "positive",
    defaultCopy: "Your biggest cheerleader in public and your safest place in private.",
    themeKey: "cream-evergreen",
    badgeLabel: "Heart of Gold",
    sortOrder: 21,
  },
  {
    key: "biggest-glow-up",
    title: "Biggest Glow-Up",
    category: "positive",
    defaultCopy: "Stepped into the year quietly and finished it looking unstoppable.",
    themeKey: "midnight-gold",
    badgeLabel: "Iconic Era",
    sortOrder: 22,
  },
  {
    key: "future-billionaire",
    title: "Future Billionaire",
    category: "positive",
    defaultCopy: "Remember the group chat when the private jet lands. We believed first.",
    themeKey: "evergreen-gold",
    badgeLabel: "Soft Life Incoming",
    sortOrder: 23,
  },
  {
    key: "chief-vibe-curator",
    title: "Chief Vibe Curator",
    category: "positive",
    defaultCopy: "If they aren't coming, the hangout isn't happening. Simple as that.",
    themeKey: "crimson-cream",
    badgeLabel: "Essential Personnel",
    sortOrder: 24,
  },
];

export const AWARD_THEMES: Record<
  AwardThemeKey,
  {
    name: string;
    bg: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    accentText: string;
    border: string;
  }
> = {
  "cream-evergreen": {
    name: "Classic Certificate",
    bg: "#F7F1E5",
    surface: "#FFFDF8",
    text: "#123528",
    muted: "#546960",
    accent: "#B82925",
    accentText: "#FFFDF8",
    border: "#DFD5C3",
  },
  "evergreen-gold": {
    name: "Deep Evergreen",
    bg: "#0F3D2E",
    surface: "#154D3B",
    text: "#FBF7F0",
    muted: "#C8DCD3",
    accent: "#E3B64B",
    accentText: "#0F3D2E",
    border: "#2A6B54",
  },
  "crimson-cream": {
    name: "Festive Crimson",
    bg: "#A32220",
    surface: "#BA2D2A",
    text: "#FBF7F0",
    muted: "#F5D2CF",
    accent: "#E8C05A",
    accentText: "#5D1210",
    border: "#D25551",
  },
  "midnight-gold": {
    name: "Midnight Gold",
    bg: "#131C19",
    surface: "#1B2924",
    text: "#FAF5EB",
    muted: "#B4C2BC",
    accent: "#E3B64B",
    accentText: "#131C19",
    border: "#32473F",
  },
};
