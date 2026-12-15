"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Check,
  Copy,
  Gift,
  Lock,
  MessageCircle,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { ConfettiBurst } from "@/components/ConfettiBurst";
import { SUPPORTED_CURRENCIES } from "@/lib/validation";
import { playCelebrate, playError, playSuccess } from "@/lib/sound";

interface CreatedGroupResponse {
  groupId: string;
  groupName: string;
  inviteCode: string;
  inviteUrl: string;
  whatsappText: string;
  currency: string;
  budgetMin: number | null;
  budgetMax: number | null;
  exchangeAt: string | null;
}

export default function NewGiftExchangePage() {
  const [name, setName] = useState("");
  const [creatorDisplayName, setCreatorDisplayName] = useState("");
  const [currency, setCurrency] = useState<(typeof SUPPORTED_CURRENCIES)[number]>("NGN");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [exchangeDate, setExchangeDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedGroupResponse | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/v1/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          creatorDisplayName,
          currency,
          budgetMin: budgetMin.trim() ? Number(budgetMin) : null,
          budgetMax: budgetMax.trim() ? Number(budgetMax) : null,
          exchangeAt: exchangeDate.trim() ? new Date(exchangeDate).toISOString() : null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        playError();
        setError(data.message || "Could not create your gift exchange.");
        return;
      }

      try {
        sessionStorage.setItem(
          `azza_invite_${data.groupId}`,
          JSON.stringify({
            inviteUrl: data.inviteUrl,
            whatsappText: data.whatsappText,
          })
        );
      } catch {
        // Ignore storage errors in private browsing
      }

      setCreated(data);
      playCelebrate();
    } catch {
      playError();
      setError("Network error while creating group. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyInvite() {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.inviteUrl);
      playSuccess();
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard API fallback
      const input = document.getElementById("invite-url-field") as HTMLInputElement | null;
      input?.select();
      document.execCommand("copy");
      playSuccess();
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  if (created) {
    const whatsappHref = `https://wa.me/?text=${encodeURIComponent(created.whatsappText)}`;

    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
        <ConfettiBurst trigger={true} />
        <div className="rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-6 shadow-sm sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#0F3D2E]/10 px-3.5 py-1.5 text-xs font-semibold text-[#0F3D2E]">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Group Created · You are Participant #1</span>
          </div>

          <h1 className="mt-4 font-serif text-3xl font-bold text-[#0F3D2E] sm:text-4xl">
            {created.groupName} is ready.
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#4B5E56] sm:text-base">
            Share this private invite link in your WhatsApp group. You need at least{" "}
            <strong className="text-[#0F3D2E]">3 participants</strong> before starting the
            exchange.
          </p>

          {/* Invite Link Box */}
          <div className="mt-6 rounded-2xl border border-[#E4DAC9] bg-[#FBF7F0] p-4">
            <label
              htmlFor="invite-url-field"
              className="block text-xs font-semibold uppercase tracking-wider text-[#4B5E56]"
            >
              Private Invitation Link
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                id="invite-url-field"
                type="text"
                readOnly
                value={created.inviteUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="min-h-[44px] flex-1 rounded-xl border border-[#E4DAC9] bg-[#FFFDF9] px-3.5 text-sm text-[#15221D]"
              />
              <button
                type="button"
                onClick={handleCopyInvite}
                className="azza-lift inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F3D2E] px-5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#16523E]"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? "Copied" : "Copy Link"}</span>
              </button>
            </div>
          </div>

          {/* Primary Share & Next Step Actions */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="azza-lift inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#16523E] px-6 text-sm font-bold text-[#FFFDF9] hover:bg-[#0F3D2E]"
            >
              <MessageCircle className="h-4 w-4 text-[#E7BE5E]" aria-hidden="true" />
              <span>Share on WhatsApp</span>
            </a>

            <Link
              href={`/g/${created.groupId}/request`}
              className="azza-lift inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#B52B27] px-6 text-sm font-bold text-[#FFFDF9] hover:bg-[#921F1C]"
            >
              <Gift className="h-4 w-4" aria-hidden="true" />
              <span>Submit Your Gift Request</span>
            </Link>
          </div>

          <div className="mt-5 text-center">
            <Link
              href={`/g/${created.groupId}/dashboard`}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#0F3D2E] underline decoration-[#D4A338] underline-offset-4"
            >
              <span>Open Group Dashboard</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#0F3D2E]/10 px-3.5 py-1.5 text-xs font-semibold text-[#0F3D2E]">
          <Gift className="h-3.5 w-3.5 text-[#B52B27]" aria-hidden="true" />
          <span>New Secret Gift Exchange</span>
        </span>
        <h1 className="mt-3 font-serif text-3xl font-bold text-[#0F3D2E] sm:text-4xl">
          Start a Christmas group.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#4B5E56] sm:text-base">
          You&apos;re automatically participant #1. Once at least 3 friends join and drop their
          secret wish, you can draw the matches.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-6 shadow-sm sm:p-8"
      >
        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-[#B52B27]/30 bg-[#FCEDEC] px-4 py-3 text-sm font-medium text-[#921F1C]"
          >
            {error}
          </div>
        )}

        <div>
          <label htmlFor="group-name" className="block text-sm font-semibold text-[#0F3D2E]">
            Group name <span className="text-[#B52B27]">*</span>
          </label>
          <p className="mt-0.5 text-xs text-[#4B5E56]">
            Something your friends will recognise on WhatsApp (2–60 characters).
          </p>
          <input
            id="group-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Lagos Detty December Crew"
            className="mt-2 min-h-[48px] w-full rounded-xl border border-[#E4DAC9] bg-[#FBF7F0] px-4 text-base text-[#15221D] placeholder:text-[#4B5E56]/55 focus:border-[#0F3D2E] focus:bg-[#FFFDF9]"
          />
        </div>

        <div>
          <label htmlFor="creator-name" className="block text-sm font-semibold text-[#0F3D2E]">
            Your display name <span className="text-[#B52B27]">*</span>
          </label>
          <p className="mt-0.5 text-xs text-[#4B5E56]">
            Visible in the group readiness list so friends know you&apos;re hosting.
          </p>
          <input
            id="creator-name"
            name="creatorDisplayName"
            type="text"
            required
            minLength={1}
            maxLength={40}
            value={creatorDisplayName}
            onChange={(e) => setCreatorDisplayName(e.target.value)}
            placeholder="e.g. Tolu"
            className="mt-2 min-h-[48px] w-full rounded-xl border border-[#E4DAC9] bg-[#FBF7F0] px-4 text-base text-[#15221D] placeholder:text-[#4B5E56]/55 focus:border-[#0F3D2E] focus:bg-[#FFFDF9]"
          />
        </div>

        {/* Optional Budget Guidance */}
        <div className="rounded-2xl border border-[#E4DAC9] bg-[#FBF7F0]/70 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F3D2E]">
            <Wallet className="h-4 w-4 text-[#D4A338]" aria-hidden="true" />
            <span>Spending guidance (optional)</span>
          </div>
          <p className="mt-1 text-xs text-[#4B5E56]">
            Helps everyone request gifts in a fair price range. Informational only—no payments
            happen inside Azza.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="currency" className="block text-xs font-medium text-[#4B5E56]">
                Currency
              </label>
              <select
                id="currency"
                value={currency}
                onChange={(e) =>
                  setCurrency(e.target.value as (typeof SUPPORTED_CURRENCIES)[number])
                }
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4DAC9] bg-[#FFFDF9] px-3 text-sm font-medium text-[#15221D]"
              >
                {SUPPORTED_CURRENCIES.map((cur) => (
                  <option key={cur} value={cur}>
                    {cur}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="budget-min" className="block text-xs font-medium text-[#4B5E56]">
                Min budget
              </label>
              <input
                id="budget-min"
                type="number"
                min={0}
                step={500}
                value={budgetMin}
                onChange={(e) => setBudgetMin(e.target.value)}
                placeholder="e.g. 15000"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4DAC9] bg-[#FFFDF9] px-3 text-sm text-[#15221D]"
              />
            </div>

            <div>
              <label htmlFor="budget-max" className="block text-xs font-medium text-[#4B5E56]">
                Max budget
              </label>
              <input
                id="budget-max"
                type="number"
                min={0}
                step={500}
                value={budgetMax}
                onChange={(e) => setBudgetMax(e.target.value)}
                placeholder="e.g. 30000"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#E4DAC9] bg-[#FFFDF9] px-3 text-sm text-[#15221D]"
              />
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="exchange-date"
            className="flex items-center gap-2 text-sm font-semibold text-[#0F3D2E]"
          >
            <Calendar className="h-4 w-4 text-[#D4A338]" aria-hidden="true" />
            <span>Gift exchange date (optional)</span>
          </label>
          <input
            id="exchange-date"
            type="date"
            value={exchangeDate}
            onChange={(e) => setExchangeDate(e.target.value)}
            className="mt-2 min-h-[48px] w-full rounded-xl border border-[#E4DAC9] bg-[#FBF7F0] px-4 text-base text-[#15221D]"
          />
        </div>

        {/* Privacy note */}
        <div className="flex items-start gap-3 rounded-2xl bg-[#0F3D2E]/5 p-4 text-xs leading-relaxed text-[#4B5E56]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3D2E]" aria-hidden="true" />
          <span>
            <strong className="text-[#0F3D2E]">Host privacy guarantee:</strong> Even as the
            host, you will only see who has submitted a request—never what anyone asked for or
            who is buying for whom.
          </span>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="azza-btn-3d inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-7 text-base font-bold text-[#FFFDF9] hover:bg-[#16523E] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Lock className="h-4 w-4 text-[#E7BE5E]" aria-hidden="true" />
          <span>{submitting ? "Creating your group..." : "Create Gift Exchange & Get Link"}</span>
        </button>
      </form>
    </div>
  );
}
