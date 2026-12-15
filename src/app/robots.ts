import type { MetadataRoute } from "next";
import { getPublicBaseUrl } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getPublicBaseUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/awards", "/awards/create", "/a/", "/privacy", "/terms"],
        disallow: ["/g/", "/api/", "/gift-exchange/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
