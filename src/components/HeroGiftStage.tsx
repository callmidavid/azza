"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Gift, Trophy, EyeOff } from "lucide-react";
import { DUO_SPRING } from "./MotionPrimitives";
import { playUnwrapShake } from "@/lib/sound";

export function HeroGiftStage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={DUO_SPRING}
      className="relative flex min-h-[calc(100svh-5.75rem)] flex-col justify-between overflow-hidden rounded-[1.75rem] border border-[#921F1C]/20 bg-[#B52B27] px-5 pb-7 pt-7 text-[#FFFDF9] shadow-[0_24px_60px_-24px_rgba(15,61,46,0.28)] sm:min-h-0 sm:rounded-[2rem] sm:px-10 sm:pb-11 sm:pt-10"
    >
      {/* Crisp subtle orbital arc and minimal festive snow flecks */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        viewBox="0 0 1200 680"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle cx="130" cy="95" r="3" fill="#FFFDF9" />
        <circle cx="290" cy="60" r="2" fill="#E7BE5E" />
        <circle cx="480" cy="82" r="2.5" fill="#FFFDF9" />
        <circle cx="760" cy="70" r="3" fill="#FFFDF9" />
        <circle cx="940" cy="110" r="2" fill="#E7BE5E" />
        <circle cx="1090" cy="88" r="3" fill="#FFFDF9" />
        <circle cx="180" cy="240" r="2.5" fill="#FFFDF9" />
        <circle cx="1040" cy="260" r="2.5" fill="#FFFDF9" />
        <path
          d="M 80 650 Q 600 320 1120 650"
          stroke="#FFFDF9"
          strokeOpacity="0.34"
          strokeWidth="1.75"
        />
      </svg>

      {/* Main editorial headline + subheading */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...DUO_SPRING, delay: 0.05 }}
        className="relative z-10 mx-auto max-w-3xl text-center"
      >
        <h1 className="font-serif text-[2.25rem] font-bold leading-[1.03] tracking-[-0.025em] text-[#FFFDF9] sm:text-5xl lg:text-[4rem]">
          Christmas is better with your people.
        </h1>
        <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-[#FFFDF9]/90 sm:mt-4 sm:text-lg">
          Secretly exchange the gifts your friends actually want, then give them the awards
          they probably deserve.
        </p>
      </motion.div>

      {/* Central joyful stage: animated Santa & Gift Box centerpiece + crisp orbital notes */}
      <div className="relative z-10 mx-auto my-4 grid max-w-4xl grid-cols-1 items-center gap-4 sm:my-6 md:grid-cols-12 md:gap-4">
        {/* Left note */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ ...DUO_SPRING, delay: 0.14 }}
          className="hidden justify-end md:col-span-3 md:flex"
        >
          <motion.div
            whileHover={{ scale: 1.04, rotate: -1.5 }}
            transition={DUO_SPRING}
            className="azza-float flex max-w-[190px] flex-col gap-1.5 rounded-2xl border border-[#FFFDF9]/25 bg-[#921F1C]/65 p-4 text-left"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#E7BE5E] text-[#0F3D2E]">
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <p className="text-xs font-semibold text-[#FFFDF9]">Requester stays secret</p>
            <p className="text-[11px] leading-snug text-[#FFFDF9]/85">
              Buyers see the gift wish, never who asked for it.
            </p>
          </motion.div>
        </motion.div>

        {/* Center animated Santa + Gift Box centerpiece */}
        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 18, delay: 0.1 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => playUnwrapShake()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              playUnwrapShake();
            }
          }}
          data-sound="none"
          aria-label="Jiggle Santa's gift box"
          className="flex cursor-pointer flex-col items-center justify-center md:col-span-6"
        >
          <svg
            viewBox="0 0 360 276"
            className="h-44 w-56 sm:h-60 sm:w-76"
            role="img"
            aria-label="Festive Santa holding a wrapped gift box"
          >
            <circle cx="180" cy="148" r="116" fill="#921F1C" fillOpacity="0.45" />
            <circle cx="180" cy="148" r="94" fill="#E7BE5E" fillOpacity="0.14" />

            <g className="azza-santa-breathe">
              <path
                d="M78 195 C64 174 68 150 92 145 C86 168 94 184 110 198 Z"
                fill="#0F3D2E"
              />
              <path
                d="M282 195 C296 174 292 150 268 145 C274 168 266 184 250 198 Z"
                fill="#0F3D2E"
              />
              <path
                d="M84 265 C84 208 122 182 180 182 C238 182 276 208 276 265 Z"
                fill="#0F3D2E"
              />
              <path d="M148 184 L180 265 L212 184 Z" fill="#FBF7F0" />
              <rect x="174" y="198" width="12" height="58" rx="6" fill="#D4A338" />

              <path
                d="M126 98 C128 46 172 28 214 48 C236 58 250 78 248 106 L126 98 Z"
                fill="#921F1C"
              />
              <path
                d="M214 48 C238 56 264 80 258 108 C246 106 236 96 230 82 Z"
                fill="#7D1815"
              />
              <circle className="azza-meme-sparkle" cx="258" cy="112" r="16" fill="#FFFDF9" />
              <rect x="118" y="88" width="124" height="24" rx="12" fill="#FFFDF9" />

              <ellipse cx="180" cy="134" rx="48" ry="44" fill="#F6CBB0" />
              <circle cx="148" cy="140" r="9" fill="#E38A7B" fillOpacity="0.65" />
              <circle cx="212" cy="140" r="9" fill="#E38A7B" fillOpacity="0.65" />
              <path
                d="M144 114 Q156 106 168 114"
                stroke="#FFFDF9"
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M192 114 Q204 106 216 114"
                stroke="#FFFDF9"
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
              <circle className="azza-eye-blink" cx="156" cy="127" r="4.5" fill="#15221D" />
              <circle className="azza-eye-blink" cx="204" cy="127" r="4.5" fill="#15221D" />
              <circle cx="156" cy="127" r="13" stroke="#E7BE5E" strokeWidth="2.5" fill="none" />
              <circle cx="204" cy="127" r="13" stroke="#E7BE5E" strokeWidth="2.5" fill="none" />
              <line x1="169" y1="127" x2="191" y2="127" stroke="#E7BE5E" strokeWidth="2.5" />
              <ellipse cx="180" cy="137" rx="9" ry="7" fill="#E38373" />

              <path
                d="M126 138 C122 184 148 214 180 214 C212 214 238 184 234 138 C222 152 204 156 180 156 C156 156 138 152 126 138 Z"
                fill="#FFFDF9"
              />
              <path
                d="M164 154 Q180 168 196 154"
                stroke="#921F1C"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M144 148 Q162 140 180 148 Q198 140 216 148 Q198 158 180 151 Q162 158 144 148 Z"
                fill="#F4ECE0"
              />
            </g>

            <g className="azza-gift-wiggle">
              <rect
                x="130"
                y="206"
                width="100"
                height="62"
                rx="10"
                fill="#FBF7F0"
                stroke="#E4DAC9"
                strokeWidth="2"
              />
              <rect x="124" y="198" width="112" height="18" rx="6" fill="#E7BE5E" />
              <rect x="172" y="198" width="16" height="70" fill="#B52B27" />
              <path d="M180 198 C164 180 152 190 162 200 Z" fill="#B52B27" />
              <path d="M180 198 C196 180 208 190 198 200 Z" fill="#B52B27" />
            </g>
            <circle cx="128" cy="236" r="12" fill="#F6CBB0" />
            <circle cx="232" cy="236" r="12" fill="#F6CBB0" />
          </svg>
        </motion.div>

        {/* Right note (desktop) */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ ...DUO_SPRING, delay: 0.16 }}
          className="hidden flex-col items-start text-left md:col-span-3 md:flex"
        >
          <p className="font-serif text-xl font-bold leading-snug text-[#FFFDF9]">
            Invite friends and family
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#FFFDF9]/85">
            Share one WhatsApp link, collect gift wishes privately, and let Azza draw the
            match.
          </p>
        </motion.div>
      </div>

      {/* Primary & Secondary Tactile 3D CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...DUO_SPRING, delay: 0.18 }}
        className="relative z-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-3.5"
      >
        <Link
          href="/gift-exchange/new"
          className="azza-btn-3d inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#FFFDF9] px-6 text-sm font-bold text-[#0F3D2E] hover:bg-[#F4ECE0] sm:min-h-[54px] sm:w-auto sm:px-7 sm:text-base"
        >
          <Gift className="h-4 w-4 text-[#B52B27] sm:h-5 sm:w-5" aria-hidden="true" />
          <span>Create a Gift Exchange</span>
        </Link>

        <Link
          href="/awards"
          className="azza-lift inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full border-2 border-[#FFFDF9]/60 bg-[#921F1C]/45 px-6 text-sm font-semibold text-[#FFFDF9] hover:border-[#FFFDF9] hover:bg-[#921F1C]/75 sm:min-h-[54px] sm:w-auto sm:px-7 sm:text-base"
        >
          <Trophy className="h-4 w-4 text-[#E7BE5E] sm:h-5 sm:w-5" aria-hidden="true" />
          <span>Create an Award</span>
        </Link>
      </motion.div>
    </motion.div>
  );
}
