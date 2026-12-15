import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@resvg/resvg-js", "@electric-sql/pglite", "pg"],
  outputFileTracingIncludes: {
    "/api/**": ["./src/assets/fonts/**/*", "./src/db/migrations/**/*"],
    "/a/**": ["./src/assets/fonts/**/*", "./src/db/migrations/**/*"],
    "/awards/**": ["./src/db/migrations/**/*"],
    "/": ["./src/db/migrations/**/*"],
  },
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/g/(.*)",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
    ];
  },
};

export default nextConfig;
