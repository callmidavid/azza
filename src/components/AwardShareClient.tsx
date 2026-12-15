"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Check,
  Copy,
  Download,
  Flag,
  Image as ImageIcon,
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
import { playCelebrate, playError, playSuccess } from "@/lib/sound";

export function AwardShareClient({
  award,
  justCreated,
}: {
  award: AwardDto;
  justCreated: boolean;
}) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);

  // Preload rectangular certificate PNG blob/file on mount so navigator.share({ files }) executes synchronously inside click gesture
  const [pngBlob, setPngBlob] = useState<Blob | null>(null);
  const [pngFile, setPngFile] = useState<File | null>(null);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("harassment_or_bullying");
  const [reportDetails, setReportDetails] = useState("");
  const [reporting, setReporting] = useState(false);
  const [reported, setReported] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  const message = award.customMessage?.trim() || award.defaultCopy;
  const imageEndpoint = `/api/v1/awards/${encodeURIComponent(award.shareSlug)}/image?format=landscape`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(award.whatsappText)}`;
  const xShareText = buildXAwardShareText(award.recipientName, award.title);
  const xShareHref = buildXShareHref(xShareText, award.shareUrl);

  useEffect(() => {
    if (justCreated) {
      playCelebrate();
    }
  }, [justCreated]);

  useEffect(() => {
    let active = true;
    async function preloadImage() {
      try {
        const res = await fetch(imageEndpoint);
        if (!res.ok || !active) return;
        const blob = await res.blob();
        if (!active) return;
        setPngBlob(blob);
        setPngFile(
          new File([blob], `azza-award-${award.shareSlug}.png`, {
            type: "image/png",
          })
        );
      } catch {
        // Fallback handlers handle missing preloaded blob cleanly
      }
    }
    void preloadImage();
    return () => {
      active = false;
    };
  }, [award.shareSlug, imageEndpoint]);

  async function ensureImageBlob(): Promise<Blob | null> {
    if (pngBlob) return pngBlob;
    try {
      const res = await fetch(imageEndpoint);
      if (!res.ok) return null;
      const blob = await res.blob();
      setPngBlob(blob);
      setPngFile(
        new File([blob], `azza-award-${award.shareSlug}.png`, {
          type: "image/png",
        })
      );
      return blob;
    } catch {
      return null;
    }
  }

  function triggerClientDownload(blob: Blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `azza-award-${award.shareSlug}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  async function copyImageBlobToClipboard(blob: Blob): Promise<boolean> {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.write !== "function" ||
      typeof ClipboardItem === "undefined"
    ) {
      return false;
    }
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      return true;
    } catch {
      return false;
    }
  }

  async function handleCopyLink() {
    setShareNote(null);
    try {
      await navigator.clipboard.writeText(award.shareUrl);
      playSuccess();
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      playError();
      setShareNote("Copy this link from your address bar to share.");
    }
  }

  async function trackShareChannel(channel: "whatsapp" | "x" | "native" | "copy_image") {
    try {
      await fetch(`/api/v1/awards/${encodeURIComponent(award.shareSlug)}/track`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel }),
      });
    } catch {
      // non-blocking telemetry
    }
  }

  async function handleCopyImage() {
    setShareNote(null);
    const blob = await ensureImageBlob();
    if (!blob) {
      setShareNote("Couldn't load the PNG yet—use Download PNG below.");
      return;
    }
    const ok = await copyImageBlobToClipboard(blob);
    void trackShareChannel("copy_image");
    if (ok) {
      playSuccess();
      setCopiedImage(true);
      setShareNote("Certificate image copied! Paste it directly into WhatsApp, X, or any chat.");
      setTimeout(() => setCopiedImage(false), 2500);
    } else {
      playSuccess();
      triggerClientDownload(blob);
      setShareNote("Your browser doesn't allow copying images—downloaded the PNG for you instead!");
    }
  }

  async function handleSocialShare(channel: "whatsapp" | "x" | "native") {
    setShareNote(null);
    void trackShareChannel(channel);

    // 1. Mobile & modern browsers: attach the actual PNG File via Web Share API synchronously
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function" &&
      pngFile &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [pngFile] })
    ) {
      try {
        await navigator.share({
          title: `${award.recipientName} — ${award.title}`,
          text: channel === "x" ? `${xShareText} ${award.shareUrl}` : award.whatsappText,
          files: [pngFile],
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }

    // 2. Desktop / browsers without Web Share file support:
    // Copy image to clipboard (or download it) so the user attaches the actual certificate PNG,
    // and open the WhatsApp / X composer with prefilled caption + link.
    const blob = await ensureImageBlob();
    let imageReadyMsg = "";
    if (blob) {
      const copied = await copyImageBlobToClipboard(blob);
      if (copied) {
        setCopiedImage(true);
        setTimeout(() => setCopiedImage(false), 3000);
        imageReadyMsg =
          "Certificate PNG copied to clipboard — paste it straight into your post!";
      } else {
        triggerClientDownload(blob);
        imageReadyMsg = "Certificate PNG downloaded — attach it to your post!";
      }
    }

    if (channel === "whatsapp") {
      window.open(whatsappHref, "_blank", "noopener,noreferrer");
      setShareNote(imageReadyMsg || "Opened WhatsApp with your award message.");
      return;
    }

    if (channel === "x") {
      window.open(xShareHref, "_blank", "noopener,noreferrer");
      setShareNote(imageReadyMsg || "Opened X composer with your award post.");
      return;
    }

    // Generic native share fallback (URL-only Web Share or copy link + image)
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${award.recipientName} — ${award.title}`,
          text: award.whatsappText,
          url: award.shareUrl,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }

    await handleCopyLink();
    setShareNote(imageReadyMsg || "Certificate link copied!");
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
        playError();
        setReportError(json.message || "Could not submit report.");
        return;
      }
      playSuccess();
      setReported(true);
    } catch {
      playError();
      setReportError("Network error while submitting report.");
    } finally {
      setReporting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl overflow-x-clip px-4 py-8 sm:px-6 sm:py-12">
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
            <Sparkles className="h-4 w-4 shrink-0 text-[#B52B27]" aria-hidden="true" />
            <span>
              Your Friendship Award is ready! Share the certificate image directly to WhatsApp,
              X, or Instagram below.
            </span>
          </span>
        </motion.div>
      )}

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Card Showcase */}
        <motion.div
          initial={justCreated ? { opacity: 0, scale: 0.9, y: 18 } : { opacity: 1 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={BOUNCY_SPRING}
          className="min-w-0 lg:col-span-7"
        >
          <div className="mx-auto max-w-2xl">
            <AwardCardPreview
              templateKey={award.templateKey}
              title={award.title}
              badgeLabel={award.badgeLabel}
              recipientName={award.recipientName}
              message={message}
              themeKey={award.themeKey}
              year={new Date(award.createdAt).getFullYear() || 2026}
              aspect="landscape"
              stampDrop={justCreated}
              previewProtected
            />
            <p className="mt-2.5 text-center text-xs text-[#4B5E56]">
              Preview watermark is removed automatically when you download or share below.
            </p>
          </div>
        </motion.div>

        {/* Share, Download & Viral CTA Column */}
        <div className="min-w-0 space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-5 shadow-sm sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B52B27]/10 px-3 py-1 text-xs font-semibold text-[#B52B27]">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Azza Friendship Award</span>
            </span>

            <h1 className="mt-3 break-words font-serif text-2xl font-bold text-[#0F3D2E] sm:text-3xl">
              {award.recipientName} won {award.title}
            </h1>
            <p className="mt-2 text-sm text-[#4B5E56]">
              Send the certificate image straight to WhatsApp, X, or Instagram Stories—or copy
              the image or link below.
            </p>

            {shareNote && (
              <p
                role="status"
                className="mt-4 rounded-xl border border-[#D4A338]/40 bg-[#FBF3DC] px-3.5 py-2.5 text-xs font-medium text-[#6E4E0A]"
              >
                {shareNote}
              </p>
            )}

            {/* Primary Share Actions (attach PNG via Web Share on mobile, or copy/download PNG + open composer on desktop) */}
            <div className="mt-6 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleSocialShare("whatsapp")}
                  className="azza-btn-3d inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#16523E] px-5 text-sm font-bold text-[#FFFDF9] hover:bg-[#0F3D2E]"
                >
                  <MessageCircle className="h-4 w-4 text-[#E7BE5E]" aria-hidden="true" />
                  <span>Share on WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSocialShare("x")}
                  className="azza-btn-3d inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-[#15221D] px-5 text-sm font-bold text-[#FFFDF9] hover:bg-[#0A2B20]"
                >
                  <svg
                    className="h-4 w-4 fill-current"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <span>Share on X</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleSocialShare("native")}
                className="azza-lift inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#0F3D2E]/25 bg-[#FBF7F0] px-5 text-sm font-semibold text-[#0F3D2E] hover:bg-[#F4ECE0]"
              >
                <Share2 className="h-4 w-4 text-[#B52B27]" aria-hidden="true" />
                <span>Share Image to Instagram, Facebook &amp; More</span>
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleCopyImage}
                  className="azza-lift inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#0F3D2E]/25 bg-[#FFFDF9] px-4 text-xs font-semibold text-[#0F3D2E] hover:bg-[#FBF7F0] sm:text-sm"
                >
                  {copiedImage ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <ImageIcon className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{copiedImage ? "Image Copied!" : "Copy Image"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="azza-lift inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#0F3D2E]/25 bg-[#FFFDF9] px-4 text-xs font-semibold text-[#0F3D2E] hover:bg-[#FBF7F0] sm:text-sm"
                >
                  {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{copiedLink ? "Link Copied!" : "Copy Link"}</span>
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
                  href={`/api/v1/awards/${encodeURIComponent(award.shareSlug)}/image?format=landscape&download=1`}
                  download
                  className="azza-btn-3d inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0F3D2E] px-4 text-xs font-semibold text-[#FFFDF9] hover:bg-[#16523E] sm:text-sm"
                >
                  <Download className="h-4 w-4 shrink-0 text-[#E7BE5E]" aria-hidden="true" />
                  <span>Certificate PNG (1400×1000)</span>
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
                className="azza-btn-3d inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#FFFDF9] px-5 text-sm font-bold text-[#0F3D2E] hover:bg-[#F4ECE0]"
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
            <span>Azza · azza.website</span>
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
