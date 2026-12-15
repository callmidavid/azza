import type { Metadata } from "next";
import { ensureDbReady } from "@/db";
import { listActiveAwardTemplates } from "@/services/awards";
import { AwardEditorClient } from "@/components/AwardEditorClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create an Award",
  description:
    "Personalise a Friendship Award card with live preview and download high-res images for WhatsApp and Instagram.",
  openGraph: {
    title: "Create a Friendship Award · Azza",
    description:
      "Personalise a Friendship Award card with live preview and download high-res images for WhatsApp, X, and Instagram.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Create a Friendship Award · Azza",
    description:
      "Personalise a Friendship Award card and download crisp cards for WhatsApp, X, and Instagram.",
    images: ["/og-image.png"],
  },
};

export default async function CreateAwardPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const { template } = await searchParams;
  const db = await ensureDbReady();
  const templates = await listActiveAwardTemplates(db);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <AwardEditorClient templates={templates} initialTemplateKey={template} />
    </div>
  );
}
