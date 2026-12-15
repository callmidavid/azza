import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ensureDbReady } from "@/db";
import { ApiError } from "@/lib/logger";
import { getOriginFromHeaders } from "@/lib/request-origin";
import { getAwardBySlug } from "@/services/awards";
import { AwardShareClient } from "@/components/AwardShareClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ shareSlug: string }>;
}): Promise<Metadata> {
  const { shareSlug } = await params;
  const reqHeaders = await headers();
  const origin = getOriginFromHeaders(reqHeaders);
  const db = await ensureDbReady();

  try {
    const award = await getAwardBySlug(db, shareSlug, origin);
    const title = `${award.recipientName} won the ${award.title}`;
    const description = `${award.customMessage || award.defaultCopy} — Made with Azza`;

    return {
      title,
      description,
      alternates: {
        canonical: award.shareUrl,
      },
      openGraph: {
        title,
        description,
        url: award.shareUrl,
        siteName: "Azza",
        type: "article",
        images: [
          {
            url: award.imageUrl4x5,
            secureUrl: award.imageUrl4x5,
            width: 1080,
            height: 1350,
            type: "image/png",
            alt: `${award.recipientName} — ${award.title}`,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [
          {
            url: award.imageUrl4x5,
            alt: `${award.recipientName} — ${award.title}`,
          },
        ],
      },
    };
  } catch {
    return {
      title: "Award Not Found",
    };
  }
}

export default async function AwardSharePage({
  params,
  searchParams,
}: {
  params: Promise<{ shareSlug: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const { shareSlug } = await params;
  const { created } = await searchParams;
  const reqHeaders = await headers();
  const origin = getOriginFromHeaders(reqHeaders);
  const db = await ensureDbReady();

  let award;
  try {
    award = await getAwardBySlug(db, shareSlug, origin);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    throw err;
  }

  return <AwardShareClient award={award} justCreated={created === "1"} />;
}
