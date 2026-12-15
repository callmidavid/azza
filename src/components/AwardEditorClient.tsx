"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Eye, PenLine, Sparkles, Trophy } from "lucide-react";
import { AWARD_THEMES } from "@/db/seed-data";
import { AWARD_THEME_KEYS, type AwardThemeKey } from "@/lib/validation";
import type { AwardTemplateDto } from "@/services/awards";
import { AwardCardPreview } from "./AwardCardPreview";
import { BOUNCY_SPRING } from "./MotionPrimitives";
import { playCelebrate, playError, playPop } from "@/lib/sound";

export function AwardEditorClient({
  templates,
  initialTemplateKey,
}: {
  templates: AwardTemplateDto[];
  initialTemplateKey?: string;
}) {
  const router = useRouter();
  const initialTemplate =
    templates.find((t) => t.key === initialTemplateKey) || templates[0];

  const [templateKey, setTemplateKey] = useState(initialTemplate.key);
  const [recipientName, setRecipientName] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [themeKey, setThemeKey] = useState<AwardThemeKey>(initialTemplate.themeKey);
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.key === templateKey) || templates[0],
    [templates, templateKey]
  );

  function handleTemplateChange(nextKey: string) {
    playPop();
    setTemplateKey(nextKey);
    const found = templates.find((t) => t.key === nextKey);
    if (found) {
      setThemeKey(found.themeKey);
    }
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/v1/awards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateKey,
          recipientName,
          customMessage: customMessage.trim() || null,
          themeKey,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        playError();
        setError(json.message || "Could not create your award card.");
        return;
      }
      playCelebrate();
      router.push(`/a/${encodeURIComponent(json.award.shareSlug)}?created=1`);
    } catch {
      playError();
      setError("Network error while creating your award. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const previewMessage = customMessage.trim() || selectedTemplate.defaultCopy;

  return (
    <div>
      <Link
        href="/awards"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#0F3D2E] hover:text-[#B52B27]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>All Award Templates</span>
      </Link>

      {/* Mobile Edit / Preview Switcher */}
      <div className="mt-3 grid grid-cols-2 gap-2 rounded-full border border-[#E4DAC9] bg-[#F4ECE0] p-1 lg:hidden">
        <button
          type="button"
          data-sound="pop"
          onClick={() => setMobileView("edit")}
          className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-colors ${
            mobileView === "edit"
              ? "bg-[#0F3D2E] text-[#FFFDF9]"
              : "text-[#4B5E56]"
          }`}
        >
          <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Edit Details</span>
        </button>
        <button
          type="button"
          data-sound="pop"
          onClick={() => setMobileView("preview")}
          className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-colors ${
            mobileView === "preview"
              ? "bg-[#0F3D2E] text-[#FFFDF9]"
              : "text-[#4B5E56]"
          }`}
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Live Preview</span>
        </button>
      </div>

      <div className="mt-4 grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Form Column */}
        <form
          onSubmit={handleGenerate}
          className={`${
            mobileView === "preview" ? "hidden lg:block" : "block"
          } space-y-5 rounded-3xl border border-[#E4DAC9] bg-[#FFFDF9] p-5 shadow-sm sm:space-y-6 sm:p-8 lg:col-span-5`}
        >
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B52B27]/10 px-3 py-1 text-xs font-semibold text-[#B52B27]">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Award Studio</span>
            </span>
            <h1 className="mt-3 font-serif text-3xl font-bold text-[#0F3D2E]">
              Personalise your award
            </h1>
            <p className="mt-1 text-sm text-[#4B5E56]">
              Preview updates live. Generate to get a high-res PNG and shareable link.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[#B52B27]/30 bg-[#FCEDEC] px-4 py-3 text-sm font-medium text-[#921F1C]"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="award-template" className="block text-sm font-semibold text-[#0F3D2E]">
              Award category
            </label>
            <select
              id="award-template"
              value={templateKey}
              onChange={(e) => handleTemplateChange(e.target.value)}
              className="mt-2 min-h-[48px] w-full rounded-xl border border-[#E4DAC9] bg-[#FBF7F0] px-4 text-sm font-medium text-[#15221D]"
            >
              <optgroup label="Funny Awards">
                {templates
                  .filter((t) => t.category === "funny")
                  .map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.title}
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Positive Awards">
                {templates
                  .filter((t) => t.category === "positive")
                  .map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.title}
                    </option>
                  ))}
              </optgroup>
            </select>
          </div>

          <div>
            <label htmlFor="recipient-name" className="block text-sm font-semibold text-[#0F3D2E]">
              Friend&apos;s name <span className="text-[#B52B27]">*</span>
            </label>
            <p className="mt-0.5 text-xs text-[#4B5E56]">
              1–50 characters. Emojis work great too.
            </p>
            <input
              id="recipient-name"
              type="text"
              required
              minLength={1}
              maxLength={50}
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="e.g. Damilola"
              className="mt-2 min-h-[48px] w-full rounded-xl border border-[#E4DAC9] bg-[#FBF7F0] px-4 text-base text-[#15221D]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="custom-message" className="block text-sm font-semibold text-[#0F3D2E]">
                Custom message (optional)
              </label>
              <span className="text-xs text-[#4B5E56]">{customMessage.length}/100</span>
            </div>
            <p className="mt-0.5 text-xs text-[#4B5E56]">
              Leave blank to use the template&apos;s built-in line.
            </p>
            <textarea
              id="custom-message"
              rows={3}
              maxLength={100}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              placeholder={selectedTemplate.defaultCopy}
              className="mt-2 w-full rounded-xl border border-[#E4DAC9] bg-[#FBF7F0] px-4 py-3 text-sm text-[#15221D]"
            />
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#0F3D2E]">Card palette</span>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              {AWARD_THEME_KEYS.map((key) => {
                const theme = AWARD_THEMES[key];
                const active = themeKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    data-sound="pop"
                    onClick={() => setThemeKey(key)}
                    aria-pressed={active}
                    className={`flex min-h-[46px] items-center gap-2.5 rounded-xl border px-3.5 text-left text-xs font-semibold transition-all ${
                      active
                        ? "border-[#0F3D2E] bg-[#0F3D2E]/5 text-[#0F3D2E] ring-1 ring-[#0F3D2E]"
                        : "border-[#E4DAC9] bg-[#FFFDF9] text-[#4B5E56] hover:border-[#0F3D2E]/40"
                    }`}
                  >
                    <span
                      className="h-5 w-5 shrink-0 rounded-full border"
                      style={{ backgroundColor: theme.bg, borderColor: theme.accent }}
                    />
                    <span className="truncate">{theme.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="azza-btn-3d inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-7 text-base font-bold text-[#FFFDF9] hover:bg-[#16523E] disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4 text-[#E7BE5E]" aria-hidden="true" />
            <span>{submitting ? "Generating Award Card..." : "Generate Shareable Award"}</span>
          </button>
        </form>

        {/* Live Card Preview Column */}
        <div
          className={`${
            mobileView === "edit" ? "hidden lg:block" : "block"
          } lg:sticky lg:top-24 lg:col-span-7`}
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4B5E56]">
              Live Certificate Preview (7:5)
            </span>
            <span className="text-xs text-[#4B5E56]">Matches PNG export</span>
          </div>
          <motion.div
            key={`${templateKey}-${themeKey}`}
            initial={{ scale: 0.965, opacity: 0.85 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={BOUNCY_SPRING}
            className="mx-auto max-w-2xl"
          >
            <AwardCardPreview
              templateKey={selectedTemplate.key}
              title={selectedTemplate.title}
              badgeLabel={selectedTemplate.badgeLabel}
              recipientName={recipientName}
              message={previewMessage}
              themeKey={themeKey}
              aspect="landscape"
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
