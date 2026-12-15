"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Search, Sparkles, Trophy } from "lucide-react";
import { AwardMemeIllustration, AwardWinnerSeal } from "./AwardMemeIllustrations";
import { DUO_SPRING } from "./MotionPrimitives";
import type { AwardTemplateDto } from "@/services/awards";

export function AwardsGalleryClient({ templates }: { templates: AwardTemplateDto[] }) {
  const [filter, setFilter] = useState<"all" | "funny" | "positive">("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates.filter((tpl) => {
      if (filter !== "all" && tpl.category !== filter) return false;
      if (!q) return true;
      return (
        tpl.title.toLowerCase().includes(q) ||
        tpl.defaultCopy.toLowerCase().includes(q) ||
        tpl.badgeLabel.toLowerCase().includes(q)
      );
    });
  }, [templates, filter, query]);

  return (
    <div>
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter award categories">
          {(
            [
              { key: "all", label: `All (${templates.length})` },
              {
                key: "funny",
                label: `Funny (${templates.filter((t) => t.category === "funny").length})`,
              },
              {
                key: "positive",
                label: `Positive (${templates.filter((t) => t.category === "positive").length})`,
              },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                data-sound="pop"
                onClick={() => setFilter(tab.key)}
                className={`relative min-h-[42px] rounded-full px-4 text-xs font-semibold transition-colors sm:min-h-[44px] sm:px-5 sm:text-sm ${
                  active
                    ? "text-[#FFFDF9]"
                    : "border border-[#E4DAC9] bg-[#FFFDF9] text-[#4B5E56] hover:border-[#0F3D2E]/40 hover:text-[#0F3D2E]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="awardCategoryPill"
                    transition={DUO_SPRING}
                    className="absolute inset-0 rounded-full bg-[#0F3D2E]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5E56]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search award titles..."
            aria-label="Search award templates"
            className="min-h-[44px] w-full rounded-full border border-[#E4DAC9] bg-[#FFFDF9] pl-10 pr-4 text-sm text-[#15221D] placeholder:text-[#4B5E56]/60"
          />
        </div>
      </div>

      {/* Certificate Template Grid matching the clean paper certificate design */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-8 text-center sm:p-10">
          <p className="font-serif text-xl font-bold text-[#0F3D2E]">
            No matching templates found
          </p>
          <p className="mt-1 text-sm text-[#4B5E56]">
            Try clearing your search or switching category filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setQuery("");
            }}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-[#0F3D2E] px-5 text-sm font-semibold text-[#FFFDF9]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:mt-8 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tpl, idx) => (
            <motion.div
              key={tpl.key}
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ ...DUO_SPRING, delay: Math.min((idx % 3) * 0.05, 0.15) }}
              whileHover={{ y: -4, scale: 1.012 }}
              whileTap={{ scale: 0.985 }}
              className="min-w-0"
            >
              <Link
                href={`/awards/create?template=${encodeURIComponent(tpl.key)}`}
                className="group flex aspect-[7/5] h-full flex-col justify-between rounded-2xl border border-[#DFD5C3] bg-[#F4ECE0] p-2 shadow-[0_6px_22px_-10px_rgba(21,34,29,0.16)] transition-shadow hover:shadow-lg sm:rounded-3xl sm:p-3"
              >
                <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-xl border border-[#D4A338] bg-[#FFFDF9] px-3.5 py-3 text-[#15221D] sm:rounded-2xl sm:px-5 sm:py-4">
                  <div className="pointer-events-none absolute inset-1.5 rounded-lg border border-[#E4DAC9]/80 sm:inset-2.5 sm:rounded-xl" />
                  <div className="relative z-10 flex h-full flex-col justify-between">
                  {/* Certificate Header: Meme Drawing + Bold Uppercase Title */}
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="h-10 w-10 shrink-0 sm:h-14 sm:w-14">
                      <AwardMemeIllustration
                        templateKey={tpl.key}
                        size={64}
                        animate
                        style={{ width: "100%", height: "100%" }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          tpl.category === "funny"
                            ? "bg-[#FCEDEC] text-[#B52B27]"
                            : "bg-[#0F3D2E]/10 text-[#0F3D2E]"
                        }`}
                      >
                        {tpl.category === "funny" ? (
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                        ) : (
                          <Trophy className="h-2.5 w-2.5" aria-hidden="true" />
                        )}
                        <span>{tpl.badgeLabel}</span>
                      </span>
                      <h2 className="mt-1 break-words font-sans text-sm font-extrabold uppercase leading-[1.12] tracking-tight text-[#15221D] group-hover:text-[#B52B27] sm:text-base">
                        {tpl.title}
                      </h2>
                    </div>
                  </div>

                  {/* Presented-to line + Quote */}
                  <div className="mt-2.5 text-center sm:mt-3">
                    <p className="text-[9px] font-medium text-[#4B5E56] sm:text-[10px]">
                      is proudly presented to:
                    </p>
                    <div className="mx-auto mt-2.5 w-4/5 border-b border-[#15221D]/60" />
                    <p className="mt-1.5 line-clamp-2 break-words text-[10px] leading-snug text-[#4B5E56] sm:text-xs">
                      {tpl.defaultCopy}
                    </p>
                  </div>
                  </div>

                {/* Certificate Bottom Row: Date | Gold Seal | Personalise */}
                <div className="relative z-10 mt-2 grid grid-cols-[1fr_auto_1fr] items-end gap-2 border-t border-[#E4DAC9] pt-2 sm:mt-3 sm:pt-2.5">
                  <div className="border-t border-[#15221D]/35 pt-1 text-center text-[10px] font-medium text-[#4B5E56]">
                    Date
                  </div>
                  <div className="flex justify-center">
                    <AwardWinnerSeal size={42} accentColor="#D4A338" textColor="#7A5810" />
                  </div>
                  <div className="flex items-center justify-center gap-1 border-t border-[#15221D]/35 pt-1 text-center text-[10px] font-bold text-[#0F3D2E]">
                    <span>Use</span>
                    <ArrowRight
                      className="h-3 w-3 text-[#D4A338] transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
