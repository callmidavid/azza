import Link from "next/link";
import {
  CheckCircle2,
  Download,
  EyeOff,
  Gift,
  Lock,
  Share2,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import { HeroGiftStage } from "@/components/HeroGiftStage";
import { AwardMemeIllustration, AwardWinnerSeal } from "@/components/AwardMemeIllustrations";
import { LiveStatsStrip } from "@/components/LiveStatsStrip";
import {
  ScrollReveal,
  ScrollStagger,
  ScrollStaggerItem,
  SpringCard,
} from "@/components/MotionPrimitives";
import { ensureDbReady } from "@/db";
import { AWARD_TEMPLATES_SEED, AWARD_THEMES } from "@/db/seed-data";
import { getPublicStats } from "@/services/stats";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await ensureDbReady();
  const initialStats = await getPublicStats(db);

  const featuredTemplates = [
    AWARD_TEMPLATES_SEED[0], // Biggest Drama Queen
    AWARD_TEMPLATES_SEED[5], // Best at Throwing Shade
    AWARD_TEMPLATES_SEED[11], // Best Stupid Friend Award
  ];

  return (
    <div className="mx-auto max-w-6xl overflow-x-clip px-4 pb-20 pt-4 sm:px-6 sm:pt-8">
      {/* Hero Section */}
      <section aria-label="Welcome to Azza">
        <HeroGiftStage />
      </section>

      {/* Live Real-Time Platform Stats */}
      <LiveStatsStrip initial={initialStats} />

      {/* Two Experiences */}
      <ScrollStagger
        className="mt-14 grid gap-6 sm:mt-20 md:grid-cols-2"
        stagger={0.09}
      >
        <ScrollStaggerItem className="min-w-0">
          <div className="flex h-full flex-col justify-between rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#0F3D2E]/10 px-3.5 py-1.5 text-xs font-semibold text-[#0F3D2E]">
                  <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Secret Gift Exchange</span>
                </span>
                <span className="text-xs font-medium text-[#4B5E56]">Minimum 3 friends</span>
              </div>
              <h2 className="mt-4 font-serif text-xl font-bold text-[#0F3D2E] sm:text-3xl">
                Get gifts your friends actually want
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4B5E56] sm:text-base">
                Everyone drops one gift they want privately, and Azza matches each person to
                another participant&apos;s request—without ever revealing who asked for it.
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-[#15221D]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3D2E]"
                    aria-hidden="true"
                  />
                  <span>Start a group and share one invite link on WhatsApp.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <EyeOff
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3D2E]"
                    aria-hidden="true"
                  />
                  <span>Buyers see only the gift details—never the requester&apos;s name.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Lock
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3D2E]"
                    aria-hidden="true"
                  />
                  <span>Hosts see readiness counts, never requests or assignments.</span>
                </li>
              </ul>
            </div>

            <div className="mt-7">
              <Link
                href="/gift-exchange/new"
                className="azza-btn-3d inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#0F3D2E] px-6 text-sm font-semibold text-[#FFFDF9] hover:bg-[#16523E] sm:w-auto"
              >
                Create a Gift Exchange
              </Link>
            </div>
          </div>
        </ScrollStaggerItem>

        <ScrollStaggerItem className="min-w-0">
          <div className="flex h-full flex-col justify-between rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#B52B27]/10 px-3.5 py-1.5 text-xs font-semibold text-[#B52B27]">
                  <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Friendship Awards</span>
                </span>
                <span className="text-xs font-medium text-[#4B5E56]">No sign-up required</span>
              </div>
              <h2 className="mt-4 font-serif text-xl font-bold text-[#0F3D2E] sm:text-3xl">
                Hand out certificates made for the chat
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4B5E56] sm:text-base">
                Pick a funny or heartfelt award—from <em>Biggest Drama Queen</em> to{" "}
                <em>Best at Throwing Shade</em>—add their name, and export crisp cards in
                seconds.
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-[#15221D]">
                <li className="flex items-start gap-2.5">
                  <Sparkles
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#B52B27]"
                    aria-hidden="true"
                  />
                  <span>24 illustrated funny and heartfelt templates ready to personalise.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Download
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#B52B27]"
                    aria-hidden="true"
                  />
                  <span>Download 4:5 feed and 9:16 WhatsApp Status / Story PNGs.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Share2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#B52B27]"
                    aria-hidden="true"
                  />
                  <span>Share straight to WhatsApp, X, or copy a branded link.</span>
                </li>
              </ul>
            </div>

            <div className="mt-7">
              <Link
                href="/awards"
                className="azza-lift inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-[#0F3D2E] bg-transparent px-6 text-sm font-semibold text-[#0F3D2E] hover:bg-[#0F3D2E]/5 sm:w-auto"
              >
                Browse Award Templates
              </Link>
            </div>
          </div>
        </ScrollStaggerItem>
      </ScrollStagger>

      {/* How the Secret Exchange Works */}
      <ScrollReveal className="mt-14 sm:mt-20">
        <section className="rounded-3xl border border-[#E4DAC9] bg-[#F4ECE0]/70 p-6 sm:p-10">
          <div className="max-w-2xl">
            <h2 className="font-serif text-xl font-bold text-[#0F3D2E] sm:text-3xl">
              How the Secret Gift Exchange works
            </h2>
            <p className="mt-2 text-sm text-[#4B5E56] sm:text-base">
              Four quick steps from your group chat to exchange day.
            </p>
          </div>

          <ScrollStagger className="mt-6 grid gap-4 sm:mt-7 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {[
              {
                step: "1",
                icon: Users,
                title: "Create and invite",
                body: "Set your group name and optional budget guide, then drop the private invite link in your WhatsApp group.",
              },
              {
                step: "2",
                icon: Gift,
                title: "Drop one wish",
                body: "Each friend joins with their name and privately submits one gift they want, plus optional links or sizing notes.",
              },
              {
                step: "3",
                icon: ShieldCheck,
                title: "Lock and match",
                body: "Once 3 or more members have all submitted, the host draws the matches—no one ever receives their own request.",
              },
              {
                step: "4",
                icon: EyeOff,
                title: "Shop in secret",
                body: "Open your private gift page to see what to buy. Who asked for it stays hidden until exchange day.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <ScrollStaggerItem key={item.step} className="min-w-0">
                  <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E4DAC9] bg-[#FFFDF9] p-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0F3D2E] text-[#E7BE5E]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="text-xs font-semibold text-[#4B5E56]">
                          Step {item.step}
                        </span>
                      </div>
                      <h3 className="mt-4 font-serif text-lg font-bold text-[#0F3D2E]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#4B5E56]">{item.body}</p>
                    </div>
                  </div>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStagger>
        </section>
      </ScrollReveal>

      {/* Friendship Awards Showcase */}
      <ScrollReveal className="mt-14 sm:mt-20">
        <section>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <h2 className="font-serif text-xl font-bold text-[#0F3D2E] sm:text-3xl">
                Friendship Awards built to be posted
              </h2>
              <p className="mt-2 text-sm text-[#4B5E56] sm:text-base">
                Pick a category, type your friend&apos;s name, add an inside joke, and share to
                WhatsApp or X.
              </p>
            </div>
            <Link
              href="/awards"
              className="inline-flex min-h-[44px] shrink-0 items-center text-sm font-semibold text-[#0F3D2E] underline decoration-[#D4A338] decoration-2 underline-offset-4 hover:text-[#B52B27]"
            >
              See all 24 templates
            </Link>
          </div>

          <ScrollStagger className="mt-6 grid gap-5 sm:mt-7 md:grid-cols-3">
            {featuredTemplates.map((tpl) => {
              const theme = AWARD_THEMES[tpl.themeKey];
              const sampleNames: Record<string, string> = {
                "biggest-drama-queen": "Tunde",
                "best-at-throwing-shade": "Chisom",
                "best-stupid-friend": "Zainab",
              };
              return (
                <ScrollStaggerItem key={tpl.key} className="min-w-0">
                  <SpringCard className="h-full">
                    <Link
                      href={`/awards/create?template=${encodeURIComponent(tpl.key)}`}
                      className="group flex aspect-[7/5] h-full flex-col justify-between rounded-2xl border p-2 shadow-sm transition-shadow hover:shadow-md sm:rounded-3xl sm:p-3"
                      style={{
                        backgroundColor: theme.bg,
                        borderColor: theme.border,
                      }}
                    >
                      <div
                        className="relative flex h-full flex-col justify-between overflow-hidden rounded-xl border bg-[#FFFDF9] px-3.5 py-3 text-[#15221D] sm:rounded-2xl sm:px-5 sm:py-4"
                        style={{ borderColor: theme.accent }}
                      >
                        <div>
                          <div className="relative z-10 flex items-center gap-2.5 sm:gap-3">
                            <div className="h-10 w-10 shrink-0 sm:h-14 sm:w-14">
                              <AwardMemeIllustration
                                templateKey={tpl.key}
                                size={64}
                                animate
                                style={{ width: "100%", height: "100%" }}
                              />
                            </div>
                            <h3 className="min-w-0 flex-1 break-words font-sans text-sm font-extrabold uppercase leading-tight tracking-tight text-[#15221D] sm:text-base">
                              {tpl.title}
                            </h3>
                          </div>

                          <div className="relative z-10 mt-2.5 text-center sm:mt-3">
                            <p className="text-[9px] font-medium text-[#4B5E56] sm:text-[10px]">
                              is proudly presented to:
                            </p>
                            <p className="mt-0.5 border-b border-[#15221D]/60 pb-0.5 font-serif text-base font-bold text-[#0F3D2E] sm:text-lg">
                              {sampleNames[tpl.key] || "Your Friend"}
                            </p>
                            <p className="mt-1.5 line-clamp-2 break-words text-[10px] leading-snug text-[#4B5E56] sm:text-xs">
                              {tpl.defaultCopy}
                            </p>
                          </div>
                        </div>

                        <div className="relative z-10 mt-2 flex items-center justify-between border-t border-[#E4DAC9] pt-2 text-[10px] font-semibold text-[#0F3D2E] sm:mt-3 sm:pt-2.5 sm:text-xs">
                          <span>Personalise award</span>
                          <AwardWinnerSeal size={32} accentColor="#D4A338" textColor="#7A5810" />
                        </div>
                      </div>
                    </Link>
                  </SpringCard>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStagger>
        </section>
      </ScrollReveal>

      {/* Final Evergreen CTA Band */}
      <ScrollReveal className="mt-14 sm:mt-20">
        <section className="rounded-3xl bg-[#0F3D2E] px-6 py-10 text-center text-[#FBF7F0] sm:px-12 sm:py-14">
          <h2 className="mx-auto max-w-2xl font-serif text-2xl font-bold sm:text-4xl">
            Start your group&apos;s Christmas tradition tonight.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#C8DCD3] sm:text-base">
            No passwords, no address forms, and no app downloads—just your crew, one wish, and
            a few awards they earned all year.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:mt-7 sm:flex-row">
            <Link
              href="/gift-exchange/new"
              className="azza-btn-3d-gold inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#E3B64B] px-7 text-sm font-bold text-[#0F3D2E] hover:bg-[#E7BE5E] sm:w-auto"
            >
              Create a Gift Exchange
            </Link>
            <Link
              href="/awards"
              className="azza-lift inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-[#FBF7F0]/35 px-7 text-sm font-semibold text-[#FBF7F0] hover:bg-[#16523E] sm:w-auto"
            >
              Create an Award
            </Link>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
