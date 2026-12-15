"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gift, Trophy, Menu, X } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AzzaWordmark } from "./AzzaLogo";
import { DUO_SPRING } from "./MotionPrimitives";

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isExchange = pathname.startsWith("/gift-exchange") || pathname.startsWith("/g/");
  const isAwards = pathname.startsWith("/awards") || pathname.startsWith("/a/");

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4DAC9] bg-[#FBF7F0]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-xl pr-2 focus-visible:outline-offset-4"
          onClick={() => setMenuOpen(false)}
          aria-label="Azza home"
        >
          <AzzaWordmark size={34} />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-2 sm:flex" aria-label="Primary navigation">
          <Link
            href="/awards"
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors ${
              isAwards
                ? "bg-[#0F3D2E]/10 text-[#0F3D2E]"
                : "text-[#4B5E56] hover:bg-[#0F3D2E]/5 hover:text-[#0F3D2E]"
            }`}
          >
            <Trophy className="h-4 w-4" aria-hidden="true" />
            <span>Friendship Awards</span>
          </Link>
          <Link
            href="/gift-exchange/new"
            className={`azza-lift inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-sm font-semibold shadow-sm ${
              isExchange
                ? "bg-[#0A2B20] text-[#FFFDF9]"
                : "bg-[#0F3D2E] text-[#FFFDF9] hover:bg-[#16523E]"
            }`}
          >
            <Gift className="h-4 w-4 text-[#E7BE5E]" aria-hidden="true" />
            <span>Create Gift Exchange</span>
          </Link>
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E4DAC9] bg-[#FFFDF9] text-[#0F3D2E] sm:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={DUO_SPRING}
            className="overflow-hidden border-t border-[#E4DAC9] bg-[#FBF7F0] sm:hidden"
          >
            <nav className="flex flex-col gap-2 px-4 py-4" aria-label="Mobile navigation">
              <Link
                href="/gift-exchange/new"
                onClick={() => setMenuOpen(false)}
                className="azza-btn-3d inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-5 text-base font-semibold text-[#FFFDF9]"
              >
                <Gift className="h-4 w-4 text-[#E7BE5E]" aria-hidden="true" />
                <span>Create a Gift Exchange</span>
              </Link>
              <Link
                href="/awards"
                onClick={() => setMenuOpen(false)}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#0F3D2E]/20 bg-[#FFFDF9] px-5 text-base font-semibold text-[#0F3D2E]"
              >
                <Trophy className="h-4 w-4 text-[#B52B27]" aria-hidden="true" />
                <span>Create an Award</span>
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
