"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  EyeOff,
  Gift,
  Lock,
  Sparkles,
  Wallet,
} from "lucide-react";
import { ConfettiBurst } from "@/components/ConfettiBurst";
import { BOUNCY_SPRING, DUO_SPRING } from "@/components/MotionPrimitives";
import { formatBudgetRange, formatExchangeDate } from "@/lib/format";
import { playCelebrate, playUnwrapShake } from "@/lib/sound";
import type { SafeAssignedGiftDto } from "@/services/groups";

export default function MyAssignedGiftPage() {
  const params = useParams<{ slug: string }>();
  const groupId = params.slug;

  const [data, setData] = useState<SafeAssignedGiftDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<"sealed" | "opening" | "revealed">("sealed");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`/api/v1/groups/${encodeURIComponent(groupId)}/my-assignment`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (!active) return;
        if (!res.ok) {
          setError(json.message || "Assignment is not available yet.");
          return;
        }
        setData(json);
      } catch {
        if (active) setError("Network error while loading your assigned gift.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [groupId]);

  function handleUnwrap() {
    if (stage !== "sealed") return;
    playUnwrapShake();
    setStage("opening");
    setTimeout(() => {
      setStage("revealed");
      playCelebrate();
    }, 440);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <div className="animate-pulse space-y-4 rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-8">
          <div className="h-6 w-36 rounded-full bg-[#F4ECE0]" />
          <div className="h-10 w-3/4 rounded-xl bg-[#F4ECE0]" />
          <div className="h-44 w-full rounded-2xl bg-[#F4ECE0]" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FBF3DC] text-[#8F6510]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-bold text-[#0F3D2E]">
            Assignment not ready
          </h1>
          <p className="mt-2 text-sm text-[#4B5E56]">
            {error || "Wait for your group host to start the gift exchange."}
          </p>
          <Link
            href={`/g/${groupId}/dashboard`}
            className="azza-btn-3d mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#0F3D2E] px-6 text-sm font-semibold text-[#FFFDF9]"
          >
            Return to Group Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const { group, assignedGift } = data;
  const budgetLabel = formatBudgetRange(group.currency, group.budgetMin, group.budgetMax);
  const dateLabel = formatExchangeDate(group.exchangeAt);

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:px-6 sm:py-12">
      <ConfettiBurst trigger={stage === "revealed"} />

      <Link
        href={`/g/${groupId}/dashboard`}
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#0F3D2E] hover:text-[#B52B27]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to {group.name}</span>
      </Link>

      <AnimatePresence mode="wait">
        {stage !== "revealed" ? (
          <motion.div
            key="sealed"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={
              stage === "opening"
                ? {
                    scale: [1, 1.07, 0.92, 1.12],
                    rotate: [0, -6, 6, -4, 4, 0],
                    opacity: [1, 1, 1, 0],
                  }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={{ opacity: 0, scale: 1.08 }}
            transition={stage === "opening" ? { duration: 0.44 } : DUO_SPRING}
            className="mt-4 rounded-3xl border border-[#2A6B54] bg-[#0F3D2E] p-8 text-center text-[#FBF7F0] shadow-lg sm:p-12"
          >
            <motion.button
              type="button"
              onClick={handleUnwrap}
              whileHover={{ scale: 1.08, rotate: -3 }}
              whileTap={{ scale: 0.92 }}
              transition={BOUNCY_SPRING}
              aria-label="Tap to unwrap your secret gift"
              className="azza-gift-wiggle mx-auto flex h-20 w-20 cursor-pointer items-center justify-center rounded-full bg-[#E3B64B] text-[#0F3D2E] shadow-[0_0_0_8px_rgba(227,182,75,0.18)]"
            >
              <Gift className="h-10 w-10" aria-hidden="true" />
            </motion.button>
            <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-[#E7BE5E]">
              {group.name}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
              Your Secret Assignment is Sealed
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#C8DCD3]">
              Make sure nobody is peeking over your shoulder before you unwrap what you&apos;re
              buying.
            </p>
            <button
              type="button"
              onClick={handleUnwrap}
              disabled={stage === "opening"}
              className="azza-btn-3d-gold mt-7 inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-[#E3B64B] px-8 text-base font-bold text-[#0F3D2E] hover:bg-[#E7BE5E] disabled:opacity-75"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{stage === "opening" ? "Unwrapping..." : "Tap to Unwrap Gift"}</span>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="revealed"
            initial={{ opacity: 0, scale: 0.86, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={BOUNCY_SPRING}
            className="mt-4 overflow-hidden rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] shadow-lg"
          >
            {/* Evergreen Header Band */}
            <div className="bg-[#0F3D2E] px-6 py-6 text-[#FBF7F0] sm:px-8">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#16523E] px-3 py-1 text-xs font-semibold text-[#E7BE5E]">
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Anonymous Requester</span>
                </span>
                <span className="text-xs text-[#C8DCD3]">{group.name}</span>
              </div>
              <p className="mt-4 text-xs font-medium uppercase tracking-widest text-[#C8DCD3]">
                You are buying
              </p>
              <h1 className="mt-1 font-serif text-3xl font-bold leading-tight text-[#FFFDF9] sm:text-4xl">
                {assignedGift.title}
              </h1>
            </div>

            <div className="space-y-5 p-6 sm:p-8">
              {assignedGift.description && (
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#4B5E56]">
                    Details from requester
                  </h2>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#15221D] sm:text-base">
                    {assignedGift.description}
                  </p>
                </div>
              )}

              {assignedGift.preferences && (
                <div className="rounded-2xl border border-[#E4DAC9] bg-[#FBF7F0] p-4">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#4B5E56]">
                    Size, colour &amp; preferences
                  </h2>
                  <p className="mt-1 text-sm font-medium text-[#0F3D2E]">
                    {assignedGift.preferences}
                  </p>
                </div>
              )}

              {(assignedGift.productUrl || assignedGift.imageUrl) && (
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  {assignedGift.productUrl && (
                    <a
                      href={assignedGift.productUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="azza-btn-3d inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#B52B27] px-5 text-sm font-bold text-[#FFFDF9] hover:bg-[#921F1C]"
                    >
                      <span>Open Product Link</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                  {assignedGift.imageUrl && (
                    <a
                      href={assignedGift.imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="azza-lift inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full border border-[#0F3D2E]/25 px-5 text-sm font-semibold text-[#0F3D2E] hover:bg-[#FBF7F0]"
                    >
                      <span>View Reference Image</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}

              {/* Group Reminder Badges */}
              {(budgetLabel || dateLabel) && (
                <div className="flex flex-wrap gap-2.5 border-t border-[#E4DAC9] pt-4">
                  {budgetLabel && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF7F0] px-3 py-1 text-xs font-medium text-[#4B5E56]">
                      <Wallet className="h-3.5 w-3.5 text-[#D4A338]" aria-hidden="true" />
                      <span>Group guide: {budgetLabel}</span>
                    </span>
                  )}
                  {dateLabel && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF7F0] px-3 py-1 text-xs font-medium text-[#4B5E56]">
                      <Calendar className="h-3.5 w-3.5 text-[#B52B27]" aria-hidden="true" />
                      <span>Exchange day: {dateLabel}</span>
                    </span>
                  )}
                </div>
              )}

              <div className="rounded-2xl bg-[#0F3D2E]/5 p-4 text-xs leading-relaxed text-[#4B5E56]">
                <strong className="text-[#0F3D2E]">Keep the secret:</strong> Azza does not reveal
                who asked for this gift. Bring it wrapped to your exchange and let them guess!
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
