import { getPublicBaseUrl } from "./env";

export function buildAwardShareUrl(shareSlug: string, baseUrl?: string): string {
  const base = (baseUrl || getPublicBaseUrl()).replace(/\/+$/, "");
  return `${base}/a/${encodeURIComponent(shareSlug)}`;
}

export function buildAwardImageUrl(
  shareSlug: string,
  format: "4x5" | "9x16" = "4x5",
  baseUrl?: string
): string {
  const base = (baseUrl || getPublicBaseUrl()).replace(/\/+$/, "");
  return `${base}/api/v1/awards/${encodeURIComponent(shareSlug)}/image?format=${format}`;
}

export function buildWhatsAppAwardShareText(
  recipientName: string,
  awardTitle: string,
  shareUrl?: string,
  baseUrl?: string
): string {
  const publicBase = (baseUrl || getPublicBaseUrl()).replace(/\/+$/, "");
  const lines = [
    `🏆 ${recipientName} just won the ${awardTitle}!`,
    "This award was clearly made for them. ✨",
    "",
  ];
  if (shareUrl) {
    lines.push(`See the card: ${shareUrl}`);
  }
  lines.push(`Give your friends the awards they deserve: ${publicBase}`);
  return lines.join("\n");
}

export function buildWhatsAppShareHref(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildXAwardShareText(recipientName: string, awardTitle: string): string {
  return `🏆 ${recipientName} just won the ${awardTitle} on Azza! Give your friends the awards they deserve at useazza.tech`;
}

export function buildXShareHref(text: string, url: string): string {
  const params = new URLSearchParams({ text, url });
  return `https://x.com/intent/tweet?${params.toString()}`;
}

export function buildGroupInviteUrl(inviteCode: string, baseUrl?: string): string {
  const base = (baseUrl || getPublicBaseUrl()).replace(/\/+$/, "");
  return `${base}/g/${encodeURIComponent(inviteCode)}`;
}

export function buildWhatsAppGroupInviteText(groupName: string, inviteUrl: string): string {
  return [
    `🎄 You're invited to "${groupName}" on Azza!`,
    "Join our Secret Gift Exchange, drop the one gift you want, and keep it a mystery until exchange day.",
    "",
    `Join here: ${inviteUrl}`,
  ].join("\n");
}
