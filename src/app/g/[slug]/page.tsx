"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  EyeOff,
  Gift,
  KeyRound,
  Lock,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { formatBudgetRange, formatExchangeDate } from "@/lib/format";
import { playError, playSuccess } from "@/lib/sound";
import type { GroupStatus } from "@/services/groups";

interface InvitePreview {
  groupName: string;
  status: GroupStatus;
  memberCount: number;
  currency: string;
  budgetMin: number | null;
  budgetMax: number | null;
  exchangeAt: string | null;
  alreadyMember: boolean;
  groupId: string | null;
}

export default function JoinByInvitePage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const inviteCode = params.slug;

  const [preview, setPreview] = useState<InvitePreview | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchPreview() {
      setLoading(true);
      setLoadError(null);
      try {
        const res = await fetch(`/api/v1/groups/invite/${encodeURIComponent(inviteCode)}`);
        const data = await res.json();
        if (!active) return;
        if (!res.ok) {
          setLoadError(data.message || "This invite link is invalid or has expired.");
          return;
        }
        setPreview(data);
      } catch {
        if (active) setLoadError("Could not load group invite. Check your connection.");
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchPreview();
    return () => {
      active = false;
    };
  }, [inviteCode]);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    setJoinError(null);
    setJoining(true);
    try {
      const res = await fetch(`/api/v1/groups/invite/${encodeURIComponent(inviteCode)}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName }),
      });
      const data = await res.json();
      if (!res.ok) {
        playError();
        setJoinError(data.message || "Could not join this group.");
        return;
      }
      playSuccess();
      router.push(`/g/${data.groupId}/dashboard`);
    } catch {
      playError();
      setJoinError("Network error while joining. Please try again.");
    } finally {
      setJoining(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        <div className="animate-pulse space-y-4 rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-8">
          <div className="h-5 w-36 rounded-full bg-[#F4ECE0]" />
          <div className="h-9 w-3/4 rounded-xl bg-[#F4ECE0]" />
          <div className="h-20 w-full rounded-2xl bg-[#F4ECE0]" />
          <div className="h-12 w-full rounded-full bg-[#F4ECE0]" />
        </div>
      </div>
    );
  }

  if (loadError || !preview) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-7 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FCEDEC] text-[#B52B27]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-bold text-[#0F3D2E]">
            Invite link unavailable
          </h1>
          <p className="mt-2 text-sm text-[#4B5E56]">
            {loadError || "This invitation link is invalid or has expired."}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/gift-exchange/new"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#0F3D2E] px-6 text-sm font-semibold text-[#FFFDF9]"
            >
              Start a new exchange
            </Link>
            <Link
              href="/awards"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#E4DAC9] px-6 text-sm font-semibold text-[#0F3D2E]"
            >
              Create a Friendship Award
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const budgetLabel = formatBudgetRange(
    preview.currency,
    preview.budgetMin,
    preview.budgetMax
  );
  const dateLabel = formatExchangeDate(preview.exchangeAt);
  const isClosed = preview.status !== "open";

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#B52B27]/10 px-3.5 py-1.5 text-xs font-semibold text-[#B52B27]">
          <Gift className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Secret Gift Exchange Invite</span>
        </span>

        <h1 className="mt-4 font-serif text-3xl font-bold text-[#0F3D2E] sm:text-4xl">
          {preview.groupName}
        </h1>

        {/* Safe group facts */}
        <div className="mt-5 flex flex-wrap gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DAC9] bg-[#FBF7F0] px-3.5 py-1.5 text-xs font-medium text-[#15221D]">
            <Users className="h-3.5 w-3.5 text-[#0F3D2E]" aria-hidden="true" />
            <span>
              {preview.memberCount} {preview.memberCount === 1 ? "member" : "members"} joined
            </span>
          </span>
          {budgetLabel && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DAC9] bg-[#FBF7F0] px-3.5 py-1.5 text-xs font-medium text-[#15221D]">
              <Wallet className="h-3.5 w-3.5 text-[#D4A338]" aria-hidden="true" />
              <span>Budget: {budgetLabel}</span>
            </span>
          )}
          {dateLabel && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DAC9] bg-[#FBF7F0] px-3.5 py-1.5 text-xs font-medium text-[#15221D]">
              <Calendar className="h-3.5 w-3.5 text-[#B52B27]" aria-hidden="true" />
              <span>Exchange: {dateLabel}</span>
            </span>
          )}
        </div>

        {/* Clear privacy explanation */}
        <div className="mt-6 space-y-2.5 rounded-2xl bg-[#0F3D2E]/5 p-4 text-xs leading-relaxed text-[#4B5E56]">
          <div className="flex items-start gap-2.5">
            <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3D2E]" aria-hidden="true" />
            <p>
              <strong className="text-[#0F3D2E]">How anonymity works:</strong> Your assigned
              Secret Santa will see the gift you request, but{" "}
              <strong className="text-[#0F3D2E]">never your name</strong>. Likewise, you
              won&apos;t see who requested the gift you&apos;re buying.
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3D2E]" aria-hidden="true" />
            <p>
              No email, phone number or home address needed. Group members may still try to
              guess based on your wish—that&apos;s part of the fun.
            </p>
          </div>
        </div>

        {preview.alreadyMember && preview.groupId ? (
          <div className="mt-6 rounded-2xl border border-[#0F3D2E]/20 bg-[#FBF7F0] p-5 text-center">
            <p className="text-sm font-semibold text-[#0F3D2E]">
              You&apos;re already in this group!
            </p>
            <Link
              href={`/g/${preview.groupId}/dashboard`}
              className="azza-lift mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-6 text-sm font-bold text-[#FFFDF9]"
            >
              <span>Go to Group Dashboard</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : isClosed ? (
          <div className="mt-6 rounded-2xl border border-[#B52B27]/25 bg-[#FCEDEC] p-5">
            <p className="text-sm font-semibold text-[#921F1C]">
              {preview.status === "cancelled"
                ? "This gift exchange has been cancelled."
                : "This gift exchange has already started."}
            </p>
            <p className="mt-1 text-xs text-[#921F1C]/85">
              New participants can no longer join once assignments begin.
            </p>
          </div>
        ) : (
          <form onSubmit={handleJoin} className="mt-6 space-y-4">
            {joinError && (
              <div
                role="alert"
                className="rounded-xl border border-[#B52B27]/30 bg-[#FCEDEC] px-4 py-3 text-sm font-medium text-[#921F1C]"
              >
                {joinError}
              </div>
            )}

            <div>
              <label htmlFor="display-name" className="block text-sm font-semibold text-[#0F3D2E]">
                Your name in this group <span className="text-[#B52B27]">*</span>
              </label>
              <p className="mt-0.5 text-xs text-[#4B5E56]">
                So your friends see you joined (1–40 characters).
              </p>
              <input
                id="display-name"
                type="text"
                required
                minLength={1}
                maxLength={40}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Chidi"
                className="mt-2 min-h-[48px] w-full rounded-xl border border-[#E4DAC9] bg-[#FBF7F0] px-4 text-base text-[#15221D] focus:border-[#0F3D2E] focus:bg-[#FFFDF9]"
              />
            </div>

            <button
              type="submit"
              disabled={joining}
              className="azza-lift inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-6 text-base font-bold text-[#FFFDF9] hover:bg-[#16523E] disabled:opacity-60"
            >
              <span>{joining ? "Joining group..." : "Join Gift Exchange"}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-[#E4DAC9] pt-4 text-center">
          <Link
            href="/g/recover"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5E56] hover:text-[#0F3D2E]"
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Switched phones? Recover an existing group session</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
