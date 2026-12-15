"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Gift, Share2, Trophy, Users } from "lucide-react";
import type { PublicStatsDto } from "@/services/stats";
import { DUO_SPRING, ScrollReveal } from "./MotionPrimitives";

function formatCount(n: number): string {
  return new Intl.NumberFormat("en-NG").format(n);
}

export function LiveStatsStrip({ initial }: { initial: PublicStatsDto }) {
  const [stats, setStats] = useState<PublicStatsDto>(initial);

  useEffect(() => {
    function handleStatsUpdate(e: Event) {
      const custom = e as CustomEvent<PublicStatsDto>;
      if (custom.detail) {
        setStats(custom.detail);
      }
    }
    window.addEventListener("azza:stats", handleStatsUpdate);

    const timer = setInterval(async () => {
      if (document.visibilityState === "hidden") return;
      try {
        const res = await fetch("/api/v1/stats", { cache: "no-store" });
        if (res.ok) {
          const fresh = (await res.json()) as PublicStatsDto;
          setStats(fresh);
        }
      } catch {
        // ignore network hiccup
      }
    }, 30_000);

    return () => {
      window.removeEventListener("azza:stats", handleStatsUpdate);
      clearInterval(timer);
    };
  }, []);

  const items = [
    {
      key: "visitors",
      label: "Active visitors now",
      value: Math.max(1, stats.activeVisitors),
      icon: Users,
      live: true,
      accent: "text-[#0F3D2E]",
      iconBg: "bg-[#0F3D2E]/10 text-[#0F3D2E]",
    },
    {
      key: "shared",
      label: "Certificates shared & saved",
      value: stats.awardsSharedOrDownloaded,
      icon: Share2,
      live: false,
      accent: "text-[#B52B27]",
      iconBg: "bg-[#B52B27]/10 text-[#B52B27]",
    },
    {
      key: "awards",
      label: "Certificates created",
      value: stats.awardsCreated,
      icon: Trophy,
      live: false,
      accent: "text-[#0F3D2E]",
      iconBg: "bg-[#FBF3DC] text-[#8F6510]",
    },
    {
      key: "groups",
      label: "Gift exchange groups",
      value: stats.groupsCreated,
      icon: Gift,
      live: false,
      accent: "text-[#0F3D2E]",
      iconBg: "bg-[#0F3D2E]/10 text-[#0F3D2E]",
    },
  ];

  return (
    <ScrollReveal className="mt-12 sm:mt-16">
      <section
        aria-label="Live Azza community activity"
        className="rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-5 shadow-sm sm:p-7"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-lg font-bold text-[#0F3D2E] sm:text-xl">
            Happening on Azza right now
          </h2>
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F3D2E]">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#16523E] opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#16523E]" />
            </span>
            <span>Live database counts</span>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.key}
                whileHover={{ y: -2 }}
                transition={DUO_SPRING}
                className="flex min-w-0 flex-col justify-between rounded-2xl border border-[#E4DAC9] bg-[#FBF7F0]/75 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${item.iconBg}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {item.live && (
                    <span className="rounded-full bg-[#0F3D2E]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0F3D2E]">
                      Online
                    </span>
                  )}
                </div>
                <div className="mt-3">
                  <motion.p
                    key={item.value}
                    initial={{ scale: 0.94, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={DUO_SPRING}
                    className={`font-serif text-2xl font-bold tabular-nums sm:text-3xl ${item.accent}`}
                  >
                    {formatCount(item.value)}
                  </motion.p>
                  <p className="mt-0.5 text-xs font-medium text-[#4B5E56] sm:text-sm">
                    {item.label}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </ScrollReveal>
  );
}
