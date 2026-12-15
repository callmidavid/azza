import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import "./globals.css";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { MotionProvider } from "@/components/MotionProvider";
import { VisitorBeacon } from "@/components/VisitorBeacon";
import { getOriginFromHeaders } from "@/lib/request-origin";

const inter = localFont({
  src: [
    { path: "../assets/fonts/Inter-Regular.otf", weight: "400", style: "normal" },
    { path: "../assets/fonts/Inter-Medium.otf", weight: "500", style: "normal" },
    { path: "../assets/fonts/Inter-Bold.otf", weight: "700", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

const notoSerif = localFont({
  src: [
    { path: "../assets/fonts/NotoSerif-Regular.ttf", weight: "400", style: "normal" },
    { path: "../assets/fonts/NotoSerif-Italic.ttf", weight: "400", style: "italic" },
    { path: "../assets/fonts/NotoSerif-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-noto-serif",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const reqHeaders = await headers();
  const baseUrl = getOriginFromHeaders(reqHeaders);

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: "Azza — Your friends. Your secrets. Your Christmas.",
      template: "%s · Azza",
    },
    description:
      "Secretly exchange the gifts your friends actually want, then give them the awards they probably deserve.",
    applicationName: "Azza",
    alternates: {
      canonical: baseUrl,
    },
    openGraph: {
      type: "website",
      siteName: "Azza",
      title: "Azza — Christmas is better with your people.",
      description:
        "Secretly exchange the gifts your friends actually want, then give them the awards they probably deserve.",
      url: baseUrl,
      images: [
        {
          url: `${baseUrl}/og-image.png`,
          secureUrl: `${baseUrl}/og-image.png`,
          width: 1200,
          height: 630,
          type: "image/png",
          alt: "Azza — Anonymous Secret Gift Exchange and Shareable Friendship Awards",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Azza — Christmas is better with your people.",
      description:
        "Anonymous Secret Gift Exchange and shareable Friendship Awards for your favourite people.",
      images: [`${baseUrl}/og-image.png`],
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0F3D2E",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${notoSerif.variable}`}
    >
      <body className="flex min-h-dvh flex-col antialiased selection:bg-[#D4A338]/30 selection:text-[#0F3D2E]">
        <MotionProvider>
          <VisitorBeacon />
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
