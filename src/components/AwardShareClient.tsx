"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Check,
  Copy,
  Download,
  Flag,
  MessageCircle,
  Share2,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import type { AwardDto } from "@/services/awards";
import { buildXAwardShareText, buildXShareHref } from "@/lib/share";
import { AwardCardPreview } from "./AwardCardPreview";
import { ConfettiBurst } from "./ConfettiBurst";
import { BOUNCY_SPRING, DUO_SPRING } from "./MotionPrimitives";

export function AwardShareClient({
  award,
  justCreated,
}: {
  award: AwardDto;
  justCreated: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("harassment_or_bullying");
  const [reportDetails, setReportDetails] = useState("");
  const [reporting, setReporting] = useState(false);
  const [reported, setReported] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  const message = award.customMessage?.trim() || award.defaultCopy;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(award.whatsappText)}`;
  const xShareHref = buildXShareHref(
    buildXAwardShareText(award.recipientName, award.title),
    award.shareUrl
  );

  async function handleCopyLink() {
    setShareNote(null);
    try {
      await navigator.clipboard.writeText(award.shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setShareNote("Copy this link from your address bar to share.");
    }
  }

  async function handleNativeShare() {
    setShareNote(null);
    if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
      await handleCopyLink();
      setShareNote("Native share isn't supported in this browser—link copied instead!");
      return;
    }

    try {
      // Attempt sharing with image file on mobile browsers that support navigator.canShare({ files })
      try {
        const imgRes = await fetch(`/api/v1/awards/${encodeURIComponent(award.shareSlug)}/image?format=4x5`);
        if (imgRes.ok) {
          const blob = await imgRes.blob();
          const file = new File([blob], `azza-award-${award.shareSlug}.png`, {
            type: "image/png",
          });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: `${award.recipientName} — ${award.title}`,
              text: award.whatsappText,
              files: [file],
            });
            return;
          }
        }
      } catch {
        // Fall through to URL share
      }

      await navigator.share({
        title: `${award.recipientName} — ${award.title}`,
        text: award.whatsappText,
        url: award.shareUrl,
      });
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      await handleCopyLink();
      setShareNote("Share sheet couldn't open—link copied to clipboard.");
    }
  }

  async function handleReportSubmit(e: React.FormEvent) {
    e.preventDefault();
    setReporting(true);
    setReportError(null);
    try {
      const res = await fetch(
        `/api/v1/awards/${encodeURIComponent(award.shareSlug)}/report`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reason: reportReason,
            details: reportDetails.trim() || null,
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        setReportError(json.message || "Could not submit report.");
        return;
      }
      setReported(true);
    } catch {
      setReportError("Network error while submitting report.");
    } finally {
      setReporting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <ConfettiBurst trigger={justCreated} />

      {justCreated && (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={DUO_SPRING}
          role="status"
          className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-[#0F3D2E]/20 bg-[#0F3D2E]/10 px-4 py-3 text-sm font-semibold text-[#0F3D2E]"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#B52B27]" aria-hidden="true" />
            <span>Your Friendship Award is ready! Download or share it on WhatsApp or X below.</span>
          </span>
        </motion.div>
      )}

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Card Showcase */}
        <motion.div
          initial={justCreated ? { opacity: 0, scale: 0.9, y: 18 } : { opacity: 1 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={BOUNCY_SPRING}
          className="lg:col-span-6"
        >
          <div className="mx-auto max-w-md">
            <AwardCardPreview
              templateKey={award.templateKey}
              title={award.title}
              badgeLabel={award.badgeLabel}
              recipientName={award.recipientName}
              message={message}
              themeKey={award.themeKey}
              year={new Date(award.createdAt).getFullYear() || 2026}
              stampDrop={justCreated}
            />
          </div>
        </motion.div>

        {/* Share, Download & Viral CTA Column */}
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-6 shadow-sm sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B52B27]/10 px-3 py-1 text-xs font-semibold text-[#B52B27]">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Official Azza Friendship Award</span>
            </span>

            <h1 className="mt-3 font-serif text-3xl font-bold text-[#0F3D2E]">
              {award.recipientName} won {award.title}
            </h1>
            <p className="mt-2 text-sm text-[#4B5E56]">
              Download the high-resolution PNG card for WhatsApp Status or Instagram Stories, or
              send it straight to your group chat.
            </p>

            {shareNote && (
              <p
                role="status"
                className="mt-4 rounded-xl bg-[#FBF3DC] px-3.5 py-2.5 text-xs font-medium text-[#6E4E0A]"
              >
                {shareNote}
              </p>
            )}

            {/* Primary Share Actions */}
            <div className="mt-6 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="azza-lift inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#16523E] px-5 text-sm font-bold text-[#FFFDF9] hover:bg-[#0F3D2E]"
                >
                  <MessageCircle className="h-4 w-4 text-[#E7BE5E]" aria-hidden="true" />
                  <span>Share on WhatsApp</span>
                </a>

                <a
                  href={xShareHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="azza-lift inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#15221D] px-5 text-sm font-bold text-[#FFFDF9] hover:bg-[#0A2B20]"
                >
                  <svg
                    className="h-4 w-4 fill-current"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <span>Share on X</span>
                </a>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="azza-lift inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#0F3D2E]/25 bg-[#FBF7F0] px-4 text-sm font-semibold text-[#0F3D2E] hover:bg-[#F4ECE0]"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  <span>Share</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="azza-lift inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#0F3D2E]/25 bg-[#FBF7F0] px-4 text-sm font-semibold text-[#0F3D2E] hover:bg-[#F4ECE0]"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? "Copied!" : "Copy link"}</span>
                </button>
              </div>
            </div>

            {/* PNG Downloads */}
            <div className="mt-6 border-t border-[#E4DAC9] pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5E56]">
                Download High-Res Image (PNG)
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <a
                  href={`/api/v1/awards/${encodeURIComponent(award.shareSlug)}/image?format=4x5&download=1`}
                  download
                  className="azza-btn-3d inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0F3D2E] px-4 text-xs font-semibold text-[#FFFDF9] hover:bg-[#16523E] sm:text-sm"
                >
                  <Download className="h-4 w-4 shrink-0 text-[#E7BE5E]" aria-hidden="true" />
                  <span>4:5 Feed (1080×1350)</span>
                </a>
                <a
                  href={`/api/v1/awards/${encodeURIComponent(award.shareSlug)}/image?format=9x16&download=1`}
                  download
                  className="azza-lift inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#0F3D2E] bg-[#FFFDF9] px-4 text-xs font-semibold text-[#0F3D2E] hover:bg-[#FBF7F0] sm:text-sm"
                >
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>9:16 Story / Status</span>
                </a>
              </div>
            </div>
          </div>

          {/* Viral CTA Card pointing to Azza */}
          <div className="rounded-3xl bg-[#B52B27] p-6 text-[#FFFDF9] shadow-sm sm:p-7">
            <h2 className="font-serif text-2xl font-bold">
              Your turn to hand out an award.
            </h2>
            <p className="mt-1.5 text-sm text-[#FFFDF9]/90">
              Honour (or respectfully roast) someone in your group chat in 15 seconds—or start
              a Secret Gift Exchange on Azza.
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/awards"
                className="azza-lift inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#FFFDF9] px-5 text-sm font-bold text-[#0F3D2E] hover:bg-[#F4ECE0]"
              >
                <Trophy className="h-4 w-4 text-[#B52B27]" aria-hidden="true" />
                <span>Create your own award</span>
              </Link>
              <Link
                href="/gift-exchange/new"
                className="azza-lift inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#FFFDF9]/45 px-5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#921F1C]"
              >
                <span>Start Gift Exchange</span>
              </Link>
            </div>
          </div>

          {/* Discreet Abuse Report Action */}
          <div className="flex items-center justify-between px-2 text-xs text-[#4B5E56]">
            <span>Azza · useazza.tech</span>
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[#4B5E56] hover:text-[#B52B27]"
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Report this award</span>
            </button>
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {reportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#15221D]/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 id="report-modal-title" className="font-serif text-xl font-bold text-[#0F3D2E]">
                Report award card
              </h2>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                aria-label="Close report dialog"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#F4ECE0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {reported ? (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-[#4B5E56]">
                  Thank you. Your report has been recorded for review against our community
                  guidelines.
                </p>
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="min-h-[44px] w-full rounded-full bg-[#0F3D2E] text-sm font-semibold text-[#FFFDF9]"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="mt-4 space-y-4">
                {reportError && (
                  <p className="rounded-xl bg-[#FCEDEC] px-3 py-2 text-xs font-medium text-[#921F1C]">
                    {reportError}
                  </p>
                )}
                <div>
                  <label htmlFor="report-reason" className="block text-xs font-semibold text-[#0F3D2E]">
                    Reason
                  </label>
                  <select
                    id="report-reason"
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E4DAC9] bg-[#FBF7F0] px-3 text-sm"
                  >
                    <option value="harassment_or_bullying">Targeted harassment or bullying</option>
                    <option value="hate_speech">Hate speech or slurs</option>
                    <option value="impersonation_or_doxxing">Impersonation or personal info</option>
                    <option value="spam">Spam</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="report-details" className="block text-xs font-semibold text-[#0F3D2E]">
                    Extra context (optional)
                  </label>
                  <textarea
                    id="report-details"
                    rows={3}
                    maxLength={500}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#E4DAC9] bg-[#FBF7F0] px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={reporting}
                  className="min-h-[46px] w-full rounded-full bg-[#B52B27] text-sm font-bold text-[#FFFDF9] disabled:opacity-60"
                >
                  {reporting ? "Submitting..." : "Submit Report"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
