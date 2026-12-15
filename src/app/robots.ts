import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { getOriginFromHeaders } from "@/lib/request-origin";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const reqHeaders = await headers();
  const baseUrl = getOriginFromHeaders(reqHeaders);

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/awards",
          "/awards/create",
          "/a/",
          "/privacy",
          "/terms",
          "/og-image.png",
          "/api/v1/awards/",
        ],
        disallow: ["/g/", "/api/v1/groups/", "/api/v1/stats/", "/gift-exchange/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
