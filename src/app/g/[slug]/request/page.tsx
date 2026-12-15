"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, EyeOff, Gift, Link as LinkIcon, Lock } from "lucide-react";
import { playError, playSuccess } from "@/lib/sound";

export default function GiftRequestPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const groupId = params.slug;

  const [loading, setLoading] = useState(true);
  const [groupStatus, setGroupStatus] = useState<string>("open");
  const [groupName, setGroupName] = useState<string>("");
  const [loadError, setLoadError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [productUrl, setProductUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [preferences, setPreferences] = useState("");

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [dashRes, reqRes] = await Promise.all([
          fetch(`/api/v1/groups/${encodeURIComponent(groupId)}/me`, { cache: "no-store" }),
          fetch(`/api/v1/groups/${encodeURIComponent(groupId)}/my-request`, {
            cache: "no-store",
          }),
        ]);

        const dashJson = await dashRes.json();
        const reqJson = await reqRes.json();

        if (!active) return;

        if (!dashRes.ok) {
          setLoadError(dashJson.message || "Unable to access this group.");
          return;
        }

        setGroupName(dashJson.group.name);
        setGroupStatus(dashJson.group.status);

        if (reqRes.ok && reqJson.giftRequest) {
          setTitle(reqJson.giftRequest.title || "");
          setDescription(reqJson.giftRequest.description || "");
          setProductUrl(reqJson.giftRequest.productUrl || "");
          setImageUrl(reqJson.giftRequest.imageUrl || "");
          setPreferences(reqJson.giftRequest.preferences || "");
        }
      } catch {
        if (active) setLoadError("Network error loading your gift request.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [groupId]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaveError(null);
    setSavedSuccess(false);
    setSaving(true);

    try {
      const res = await fetch(`/api/v1/groups/${encodeURIComponent(groupId)}/my-request`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: description.trim() || null,
          productUrl: productUrl.trim() || null,
          imageUrl: imageUrl.trim() || null,
          preferences: preferences.trim() || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        playError();
        setSaveError(json.message || "Could not save your gift request.");
        return;
      }
      playSuccess();
      setSavedSuccess(true);
      setTimeout(() => {
        router.push(`/g/${groupId}/dashboard`);
      }, 600);
    } catch {
      playError();
      setSaveError("Network error while saving your request.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <div className="animate-pulse space-y-4 rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-8">
          <div className="h-5 w-32 rounded-full bg-[#F4ECE0]" />
          <div className="h-9 w-2/3 rounded-xl bg-[#F4ECE0]" />
          <div className="h-44 w-full rounded-2xl bg-[#F4ECE0]" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-8 text-center">
          <h1 className="font-serif text-2xl font-bold text-[#0F3D2E]">
            Could not open request form
          </h1>
          <p className="mt-2 text-sm text-[#4B5E56]">{loadError}</p>
          <Link
            href={`/g/${groupId}/dashboard`}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#0F3D2E] px-6 text-sm font-semibold text-[#FFFDF9]"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const isLocked = groupStatus !== "open";

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href={`/g/${groupId}/dashboard`}
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#0F3D2E] hover:text-[#B52B27]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to {groupName || "Group Dashboard"}</span>
      </Link>

      <div className="mt-4">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#0F3D2E]/10 px-3.5 py-1.5 text-xs font-semibold text-[#0F3D2E]">
          <Gift className="h-3.5 w-3.5 text-[#B52B27]" aria-hidden="true" />
          <span>Your Private Gift Request</span>
        </span>
        <h1 className="mt-3 font-serif text-3xl font-bold text-[#0F3D2E] sm:text-4xl">
          What gift do you actually want?
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#4B5E56]">
          Submit one wish for this exchange. You can edit it anytime before the host starts the
          draw.
        </p>
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-2xl bg-[#0F3D2E]/5 p-4 text-xs leading-relaxed text-[#4B5E56]">
        <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3D2E]" aria-hidden="true" />
        <span>
          <strong className="text-[#0F3D2E]">Strictly private:</strong> Other members and the
          host only see that you&apos;ve submitted—never what you typed. Only your assigned
          Secret Santa will see this gift, with zero mention of your name.
        </span>
      </div>

      {isLocked && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#D4A338] bg-[#FBF3DC] p-4 text-sm text-[#6E4E0A]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            This group is locked ({groupStatus}). Gift requests can no longer be edited.
          </span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="mt-6 space-y-5 rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-6 shadow-sm sm:p-8"
      >
        {saveError && (
          <div
            role="alert"
            className="rounded-xl border border-[#B52B27]/30 bg-[#FCEDEC] px-4 py-3 text-sm font-medium text-[#921F1C]"
          >
            {saveError}
          </div>
        )}
        {savedSuccess && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-[#0F3D2E]/25 bg-[#0F3D2E]/10 px-4 py-3 text-sm font-semibold text-[#0F3D2E]"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Gift request saved privately! Returning to dashboard...</span>
          </div>
        )}

        <div>
          <label htmlFor="gift-title" className="block text-sm font-semibold text-[#0F3D2E]">
            Gift title <span className="text-[#B52B27]">*</span>
          </label>
          <p className="mt-0.5 text-xs text-[#4B5E56]">
            Be specific enough that someone can actually buy it (3–100 characters).
          </p>
          <input
            id="gift-title"
            type="text"
            required
            disabled={isLocked}
            minLength={3}
            maxLength={100}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Stanley Quencher 40oz Tumbler or Zara Oud Perfume"
            className="mt-2 min-h-[48px] w-full rounded-xl border border-[#E4DAC9] bg-[#FBF7F0] px-4 text-base text-[#15221D] disabled:opacity-65"
          />
        </div>

        <div>
          <label htmlFor="gift-desc" className="block text-sm font-semibold text-[#0F3D2E]">
            Helpful details (optional)
          </label>
          <textarea
            id="gift-desc"
            rows={3}
            disabled={isLocked}
            maxLength={500}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Where to find it, scent notes, or why you'd love it (max 500 characters)."
            className="mt-2 w-full rounded-xl border border-[#E4DAC9] bg-[#FBF7F0] px-4 py-3 text-sm text-[#15221D] disabled:opacity-65"
          />
        </div>

        <div>
          <label
            htmlFor="gift-prefs"
            className="block text-sm font-semibold text-[#0F3D2E]"
          >
            Size, colour, or preferences (optional)
          </label>
          <input
            id="gift-prefs"
            type="text"
            disabled={isLocked}
            maxLength={200}
            value={preferences}
            onChange={(e) => setPreferences(e.target.value)}
            placeholder="e.g. Matte cream or sage green, Size M"
            className="mt-2 min-h-[48px] w-full rounded-xl border border-[#E4DAC9] bg-[#FBF7F0] px-4 text-sm text-[#15221D] disabled:opacity-65"
          />
        </div>

        <div>
          <label
            htmlFor="gift-url"
            className="flex items-center gap-1.5 text-sm font-semibold text-[#0F3D2E]"
          >
            <LinkIcon className="h-3.5 w-3.5 text-[#D4A338]" aria-hidden="true" />
            <span>Product link (optional)</span>
          </label>
          <input
            id="gift-url"
            type="url"
            disabled={isLocked}
            maxLength={500}
            value={productUrl}
            onChange={(e) => setProductUrl(e.target.value)}
            placeholder="https://..."
            className="mt-2 min-h-[48px] w-full rounded-xl border border-[#E4DAC9] bg-[#FBF7F0] px-4 text-sm text-[#15221D] disabled:opacity-65"
          />
        </div>

        <div>
          <label
            htmlFor="gift-image-url"
            className="block text-sm font-semibold text-[#0F3D2E]"
          >
            Reference image link (optional)
          </label>
          <input
            id="gift-image-url"
            type="url"
            disabled={isLocked}
            maxLength={500}
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://..."
            className="mt-2 min-h-[48px] w-full rounded-xl border border-[#E4DAC9] bg-[#FBF7F0] px-4 text-sm text-[#15221D] disabled:opacity-65"
          />
        </div>

        {!isLocked && (
          <button
            type="submit"
            disabled={saving}
            className="azza-lift inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-7 text-base font-bold text-[#FFFDF9] hover:bg-[#16523E] disabled:opacity-60"
          >
            <span>{saving ? "Saving privately..." : "Save Secret Gift Request"}</span>
          </button>
        )}
      </form>
    </div>
  );
}
