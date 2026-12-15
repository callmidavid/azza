"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Gift,
  KeyRound,
  Lock,
  MessageCircle,
  Sparkles,
  Trash2,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { formatBudgetRange, formatExchangeDate } from "@/lib/format";
import { playCelebrate, playError, playSuccess } from "@/lib/sound";
import type { SafeGroupDashboardDto } from "@/services/groups";

export default function GroupDashboardPage() {
  const params = useParams<{ slug: string }>();
  const groupId = params.slug;

  const [data, setData] = useState<SafeGroupDashboardDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [confirmStart, setConfirmStart] = useState(false);

  const [savedInvite, setSavedInvite] = useState<{
    inviteUrl: string;
    whatsappText: string;
  } | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const [generatingCode, setGeneratingCode] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch(`/api/v1/groups/${encodeURIComponent(groupId)}/me`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.message || "Unable to load this group.");
        return;
      }
      setData(json);
      setError(null);
    } catch {
      setError("Network error while loading group dashboard.");
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    let active = true;
    void (async () => {
      await loadDashboard();
      if (!active) return;
      try {
        const raw = sessionStorage.getItem(`azza_invite_${groupId}`);
        if (raw) {
          setSavedInvite(JSON.parse(raw));
        }
      } catch {
        // ignore storage errors
      }
    })();
    return () => {
      active = false;
    };
  }, [groupId, loadDashboard]);

  async function handleStartExchange() {
    setActionError(null);
    setStarting(true);
    try {
      const res = await fetch(`/api/v1/groups/${encodeURIComponent(groupId)}/start`, {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) {
        playError();
        setActionError(json.message || "Could not start the exchange yet.");
        return;
      }
      playCelebrate();
      setConfirmStart(false);
      await loadDashboard();
    } catch {
      playError();
      setActionError("Network error while starting the exchange.");
    } finally {
      setStarting(false);
    }
  }

  async function handleRemoveMember(memberId: string, name: string) {
    if (!window.confirm(`Remove ${name} from this group? Their gift request will also be removed.`)) {
      return;
    }
    setActionError(null);
    setRemovingId(memberId);
    try {
      const res = await fetch(
        `/api/v1/groups/${encodeURIComponent(groupId)}/members/${encodeURIComponent(memberId)}`,
        { method: "DELETE" }
      );
      const json = await res.json();
      if (!res.ok) {
        setActionError(json.message || "Could not remove participant.");
        return;
      }
      await loadDashboard();
    } catch {
      setActionError("Network error while removing participant.");
    } finally {
      setRemovingId(null);
    }
  }

  async function handleCancelGroup() {
    if (!window.confirm("Cancel this gift exchange? Members will no longer be able to submit or start.")) {
      return;
    }
    setActionError(null);
    setCancelling(true);
    try {
      const res = await fetch(`/api/v1/groups/${encodeURIComponent(groupId)}/cancel`, {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) {
        setActionError(json.message || "Could not cancel group.");
        return;
      }
      await loadDashboard();
    } catch {
      setActionError("Network error while cancelling group.");
    } finally {
      setCancelling(false);
    }
  }

  async function handleCopyInvite() {
    if (!savedInvite) return;
    try {
      await navigator.clipboard.writeText(savedInvite.inviteUrl);
      playSuccess();
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2400);
    } catch {
      // ignore
    }
  }

  async function handleGenerateRecoveryCode() {
    setGeneratingCode(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/v1/groups/${encodeURIComponent(groupId)}/recovery-code`, {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) {
        playError();
        setActionError(json.message || "Could not generate recovery code.");
        return;
      }
      playSuccess();
      setRecoveryCode(json.recoveryCode);
    } catch {
      setActionError("Network error generating recovery code.");
    } finally {
      setGeneratingCode(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="animate-pulse space-y-5 rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-8">
          <div className="h-6 w-40 rounded-full bg-[#F4ECE0]" />
          <div className="h-10 w-2/3 rounded-xl bg-[#F4ECE0]" />
          <div className="h-24 w-full rounded-2xl bg-[#F4ECE0]" />
          <div className="h-44 w-full rounded-2xl bg-[#F4ECE0]" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-7 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FCEDEC] text-[#B52B27]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-bold text-[#0F3D2E]">
            Access requires your group session
          </h1>
          <p className="mt-2 text-sm text-[#4B5E56]">
            {error || "Please open your group invitation link or recover your session."}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href={`/g/recover?groupId=${encodeURIComponent(groupId)}`}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-6 text-sm font-semibold text-[#FFFDF9]"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              <span>Recover Session with Code</span>
            </Link>
            <Link
              href="/gift-exchange/new"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#E4DAC9] px-6 text-sm font-semibold text-[#0F3D2E]"
            >
              Create a New Group
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { group, me, readiness, members } = data;
  const budgetLabel = formatBudgetRange(group.currency, group.budgetMin, group.budgetMax);
  const dateLabel = formatExchangeDate(group.exchangeAt);
  const progressPct =
    readiness.activeMemberCount > 0
      ? Math.round((readiness.submittedRequestCount / readiness.activeMemberCount) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Top Status & Group Summary Card */}
      <div className="rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              group.status === "assigned" || group.status === "completed"
                ? "bg-[#0F3D2E] text-[#E7BE5E]"
                : group.status === "cancelled"
                  ? "bg-[#FCEDEC] text-[#921F1C]"
                  : "bg-[#FBF3DC] text-[#8F6510]"
            }`}
          >
            {group.status === "assigned" || group.status === "completed" ? (
              <>
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Gifts Assigned</span>
              </>
            ) : group.status === "cancelled" ? (
              <>
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cancelled</span>
              </>
            ) : (
              <>
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open for Requests</span>
              </>
            )}
          </span>

          <span className="text-xs font-medium text-[#4B5E56]">
            Signed in as <strong className="text-[#0F3D2E]">{me.displayName}</strong>
            {me.isHost ? " (Host)" : ""}
          </span>
        </div>

        <h1 className="mt-4 font-serif text-3xl font-bold text-[#0F3D2E] sm:text-4xl">
          {group.name}
        </h1>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DAC9] bg-[#FBF7F0] px-3 py-1 text-xs font-medium text-[#15221D]">
            <Users className="h-3.5 w-3.5 text-[#0F3D2E]" aria-hidden="true" />
            <span>{readiness.activeMemberCount} participants</span>
          </span>
          {budgetLabel && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DAC9] bg-[#FBF7F0] px-3 py-1 text-xs font-medium text-[#15221D]">
              <Wallet className="h-3.5 w-3.5 text-[#D4A338]" aria-hidden="true" />
              <span>Budget: {budgetLabel}</span>
            </span>
          )}
          {dateLabel && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DAC9] bg-[#FBF7F0] px-3 py-1 text-xs font-medium text-[#15221D]">
              <Calendar className="h-3.5 w-3.5 text-[#B52B27]" aria-hidden="true" />
              <span>{dateLabel}</span>
            </span>
          )}
        </div>

        {actionError && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-[#B52B27]/30 bg-[#FCEDEC] px-4 py-3 text-sm font-medium text-[#921F1C]"
          >
            {actionError}
          </div>
        )}

        {/* Primary Action Banner depending on state */}
        {group.status === "open" && (
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/g/${group.id}/request`}
              className={`azza-lift inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold shadow-sm ${
                me.hasSubmittedRequest
                  ? "border border-[#0F3D2E] bg-[#FFFDF9] text-[#0F3D2E] hover:bg-[#0F3D2E]/5"
                  : "bg-[#B52B27] text-[#FFFDF9] hover:bg-[#921F1C]"
              }`}
            >
              <Gift className="h-4 w-4" aria-hidden="true" />
              <span>
                {me.hasSubmittedRequest ? "Edit Your Gift Request" : "Submit Your Gift Request"}
              </span>
            </Link>
          </div>
        )}

        {(group.status === "assigned" || group.status === "completed") && (
          <div className="mt-6 rounded-2xl bg-[#0F3D2E] p-5 text-[#FBF7F0] sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E7BE5E]">
              The draw is complete
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold">
              Your secret gift assignment is ready.
            </h2>
            <p className="mt-1.5 text-sm text-[#C8DCD3]">
              Open your private card to see what to buy. Who requested it stays hidden.
            </p>
            <Link
              href={`/g/${group.id}/my-gift`}
              className="azza-lift mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#E3B64B] px-6 text-sm font-bold text-[#0F3D2E] hover:bg-[#E7BE5E] sm:w-auto"
            >
              <Gift className="h-4 w-4" aria-hidden="true" />
              <span>View My Assigned Gift</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}

        {group.status === "cancelled" && (
          <div className="mt-6 rounded-2xl border border-[#B52B27]/25 bg-[#FCEDEC] p-5 text-sm text-[#921F1C]">
            This group was cancelled by the host before assignments were made.
          </div>
        )}
      </div>

      {/* Host Invite Sharing Card (if available in sessionStorage & group open) */}
      {group.status === "open" && me.isHost && savedInvite && (
        <div className="mt-6 rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-6">
          <h2 className="font-serif text-xl font-bold text-[#0F3D2E]">
            Invite more friends
          </h2>
          <p className="mt-1 text-xs text-[#4B5E56]">
            Need at least {readiness.minimumMembers} participants total to start the exchange.
          </p>
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={handleCopyInvite}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-[#0F3D2E]/25 bg-[#FBF7F0] px-5 text-sm font-semibold text-[#0F3D2E] hover:bg-[#F4ECE0]"
            >
              {copiedInvite ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copiedInvite ? "Invite Link Copied" : "Copy Invite Link"}</span>
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(savedInvite.whatsappText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#16523E] px-5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#0F3D2E]"
            >
              <MessageCircle className="h-4 w-4 text-[#E7BE5E]" aria-hidden="true" />
              <span>Share on WhatsApp</span>
            </a>
          </div>
        </div>
      )}

      {/* Group Readiness & Member List (Zero gift content or mapping) */}
      <div className="mt-6 rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#0F3D2E]">
              Group readiness
            </h2>
            <p className="mt-0.5 text-sm text-[#4B5E56]">
              {readiness.submittedRequestCount} of {readiness.activeMemberCount} gift requests
              submitted
            </p>
          </div>
          <span className="text-sm font-bold text-[#0F3D2E]">{progressPct}%</span>
        </div>

        <div
          className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#F4ECE0]"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ease-out ${
              readiness.allRequestsSubmitted ? "azza-progress-shimmer" : "bg-[#0F3D2E]"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <ul className="mt-6 divide-y divide-[#E4DAC9]">
          {members.map((member) => (
            <li
              key={member.memberId}
              className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4ECE0] font-serif text-sm font-bold text-[#0F3D2E]">
                  {member.displayName.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#15221D]">
                    {member.displayName}
                    {member.isYou && (
                      <span className="ml-1.5 text-xs font-normal text-[#4B5E56]">(You)</span>
                    )}
                  </p>
                  <p className="text-xs text-[#4B5E56]">
                    {member.isHost ? "Group Host" : "Participant"}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {member.hasSubmittedRequest ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#0F3D2E]/10 px-3 py-1 text-xs font-semibold text-[#0F3D2E]">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ready</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF3DC] px-3 py-1 text-xs font-medium text-[#8F6510]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Waiting</span>
                  </span>
                )}

                {me.isHost && group.status === "open" && !member.isHost && (
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(member.memberId, member.displayName)}
                    disabled={removingId === member.memberId}
                    aria-label={`Remove ${member.displayName}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#4B5E56] hover:bg-[#FCEDEC] hover:text-[#B52B27]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>

        {/* Host Start Exchange Controls */}
        {me.isHost && group.status === "open" && (
          <div className="mt-7 border-t border-[#E4DAC9] pt-6">
            {!readiness.canStart ? (
              <div className="rounded-2xl bg-[#FBF7F0] p-4 text-xs leading-relaxed text-[#4B5E56]">
                {readiness.activeMemberCount < readiness.minimumMembers ? (
                  <p>
                    <strong className="text-[#0F3D2E]">Waiting for more friends:</strong> At
                    least {readiness.minimumMembers} participants are required (currently{" "}
                    {readiness.activeMemberCount}).
                  </p>
                ) : (
                  <p>
                    <strong className="text-[#0F3D2E]">Almost there:</strong> Every active
                    participant must submit their 1 gift request before you can start the
                    exchange.
                  </p>
                )}
              </div>
            ) : !confirmStart ? (
              <button
                type="button"
                onClick={() => setConfirmStart(true)}
                className="azza-btn-3d inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-7 text-base font-bold text-[#FFFDF9] hover:bg-[#16523E]"
              >
                <Sparkles className="h-4 w-4 text-[#E7BE5E]" aria-hidden="true" />
                <span>Start Secret Gift Exchange</span>
              </button>
            ) : (
              <div className="rounded-2xl border border-[#D4A338] bg-[#FBF3DC]/60 p-5">
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#8F6510]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#0F3D2E]">
                      Lock group and assign gifts?
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#4B5E56]">
                      Once started, no new friends can join, gift requests are locked, and
                      assignments cannot be reshuffled.
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    disabled={starting}
                    onClick={handleStartExchange}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-full bg-[#0F3D2E] px-5 text-sm font-bold text-[#FFFDF9] disabled:opacity-60"
                  >
                    {starting ? "Assigning gifts..." : "Confirm & Draw Matches"}
                  </button>
                  <button
                    type="button"
                    disabled={starting}
                    onClick={() => setConfirmStart(false)}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#E4DAC9] bg-[#FFFDF9] px-5 text-sm font-semibold text-[#4B5E56]"
                  >
                    Not yet
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelGroup}
                className="min-h-[40px] px-3 text-xs font-medium text-[#B52B27] hover:underline"
              >
                {cancelling ? "Cancelling..." : "Cancel this group"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Optional Cross-Device Session Recovery Code */}
      <div className="mt-6 rounded-3xl border border-[#E4DAC9] bg-[#F4ECE0]/60 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#0F3D2E]">
              <KeyRound className="h-4 w-4 text-[#D4A338]" aria-hidden="true" />
              <span>Keep access if you switch phones</span>
            </h3>
            <p className="mt-1 text-xs text-[#4B5E56]">
              Generate a one-time recovery code to restore your membership on another browser.
            </p>
          </div>
          <button
            type="button"
            disabled={generatingCode}
            onClick={handleGenerateRecoveryCode}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-full border border-[#0F3D2E]/25 bg-[#FFFDF9] px-4 text-xs font-semibold text-[#0F3D2E] hover:bg-[#FBF7F0]"
          >
            {generatingCode ? "Generating..." : "Get Recovery Code"}
          </button>
        </div>
        {recoveryCode && (
          <div className="mt-4 rounded-xl border border-[#0F3D2E]/20 bg-[#FFFDF9] p-3.5 text-center">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#4B5E56]">
              Save this 8-character one-time code (do not share it)
            </p>
            <p className="mt-1 break-all font-mono text-lg font-bold tracking-[0.14em] text-[#0F3D2E] sm:text-xl sm:tracking-[0.22em]">
              {recoveryCode}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
