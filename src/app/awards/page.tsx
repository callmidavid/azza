import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles, Trophy } from "lucide-react";
import { ensureDbReady } from "@/db";
import { listActiveAwardTemplates } from "@/services/awards";
import { AwardsGalleryClient } from "@/components/AwardsGalleryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Friendship Awards",
  description:
    "Create funny and heartfelt Christmas Friendship Awards for your favourite people—no registration required.",
  openGraph: {
    title: "Friendship Awards · Azza",
    description:
      "Create funny and heartfelt Christmas Friendship Awards for your favourite people—no registration required.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Friendship Awards · Azza",
    description:
      "Give your friends the awards they earned this year—no registration required.",
    images: ["/og-image.png"],
  },
};

export default async function AwardsPage() {
  const db = await ensureDbReady();
  const templates = await listActiveAwardTemplates(db);

  return (
    <div className="mx-auto max-w-6xl overflow-x-clip px-4 py-6 sm:px-6 sm:py-12">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E4DAC9] pb-6 sm:flex-row sm:items-end sm:pb-7">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#B52B27]/10 px-3.5 py-1.5 text-xs font-semibold text-[#B52B27]">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>No account required</span>
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-[#0F3D2E] sm:text-5xl">
            Give your friends the awards they earned this year.
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#4B5E56] sm:text-base">
            Pick a funny or heartfelt template, enter their name, and get an instant
            high-resolution card ready for WhatsApp Status and Instagram Stories.
          </p>
        </div>

        <Link
          href="/awards/create"
          className="azza-btn-3d inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#0F3D2E] px-6 text-sm font-bold text-[#FFFDF9] hover:bg-[#16523E] sm:w-auto"
        >
          <Sparkles className="h-4 w-4 text-[#E7BE5E]" aria-hidden="true" />
          <span>Open Award Studio</span>
        </Link>
      </div>

      <div className="mt-6 sm:mt-8">
        <AwardsGalleryClient templates={templates} />
      </div>
    </div>
  );
}
