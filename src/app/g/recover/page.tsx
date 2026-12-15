"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, KeyRound } from "lucide-react";

function RecoverSessionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [groupId, setGroupId] = useState(searchParams.get("groupId") || "");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const cleanGroupId = groupId.trim();
      const res = await fetch(`/api/v1/groups/${encodeURIComponent(cleanGroupId)}/recover`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recoveryCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Could not recover your group session.");
        return;
      }
      router.push(`/g/${data.groupId}/dashboard`);
    } catch {
      setError("Network error while recovering session.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 space-y-5 rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-6 shadow-sm sm:p-8"
    >
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#B52B27]/30 bg-[#FCEDEC] px-4 py-3 text-sm font-medium text-[#921F1C]"
        >
          {error}
        </div>
      )}

      <div>
        <label htmlFor="recover-group-id" className="block text-sm font-semibold text-[#0F3D2E]">
          Group ID
        </label>
        <p className="mt-0.5 text-xs text-[#4B5E56]">
          Found in your dashboard URL (e.g. from /g/&lt;group-id&gt;/dashboard).
        </p>
        <input
          id="recover-group-id"
          type="text"
          required
          value={groupId}
          onChange={(e) => setGroupId(e.target.value)}
          placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
          className="mt-2 min-h-[48px] w-full rounded-xl border border-[#E4DAC9] bg-[#FBF7F0] px-4 font-mono text-sm text-[#15221D]"
        />
      </div>

      <div>
        <label htmlFor="recover-code" className="block text-sm font-semibold text-[#0F3D2E]">
          8-character recovery code
        </label>
        <input
          id="recover-code"
          type="text"
          required
          maxLength={12}
          value={recoveryCode}
          onChange={(e) => setRecoveryCode(e.target.value.toUpperCase())}
          placeholder="ABCD2345"
          className="mt-2 min-h-[48px] w-full rounded-xl border border-[#E4DAC9] bg-[#FBF7F0] px-4 font-mono text-lg font-bold tracking-[0.2em] text-[#0F3D2E] uppercase"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="azza-lift inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-6 text-base font-bold text-[#FFFDF9] hover:bg-[#16523E] disabled:opacity-60"
      >
        <span>{submitting ? "Restoring session..." : "Restore Group Session"}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  );
}

export default function RecoverPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-14">
      <span className="inline-flex items-center gap-2 rounded-full bg-[#0F3D2E]/10 px-3.5 py-1.5 text-xs font-semibold text-[#0F3D2E]">
        <KeyRound className="h-3.5 w-3.5 text-[#D4A338]" aria-hidden="true" />
        <span>Session Recovery</span>
      </span>
      <h1 className="mt-3 font-serif text-3xl font-bold text-[#0F3D2E]">
        Restore your group access.
      </h1>
      <p className="mt-2 text-sm text-[#4B5E56]">
        Enter your Group ID and the one-time 8-character recovery code you saved earlier.
      </p>

      <Suspense
        fallback={
          <div className="mt-6 h-64 animate-pulse rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9]" />
        }
      >
        <RecoverSessionForm />
      </Suspense>

      <p className="mt-6 text-center text-xs text-[#4B5E56]">
        Don&apos;t have a recovery code? Ask your group host for a new join if the group hasn&apos;t
        started yet, or{" "}
        <Link href="/gift-exchange/new" className="font-semibold text-[#0F3D2E] underline">
          create a new exchange
        </Link>
        .
      </p>
    </div>
  );
}
