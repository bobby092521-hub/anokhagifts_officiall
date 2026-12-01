import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  // Keep Prisma outside the Turbopack/webpack server bundle so Netlify can
  // resolve the real package + query engines at runtime.
  serverExternalPackages: ["@prisma/client", "prisma"],
  // Customer photo uploads (up to 5MB each) go through Server Actions.
  experimental: {
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
  // Ensure Prisma query engines ship with Netlify/serverless bundles.
  outputFileTracingIncludes: {
    "/**": [
      "./node_modules/.prisma/client/**",
      "./node_modules/@prisma/client/**",
      "./data/catalogue.json",
      "./content/cms-pages/**",
    ],
  },
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async headers() {
    const security = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(), payment=()",
      },
      // Block Netlify Free-plan badge injector (/.netlify/scripts/hud) while
      // still allowing Next.js chunks and required embeds.
      {
        key: "Content-Security-Policy",
        value: [
          "default-src 'self'",
          "base-uri 'self'",
          "object-src 'none'",
          "script-src 'unsafe-inline' 'unsafe-eval' https://anokhagifts.netlify.app/_next/",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob: https:",
          "font-src 'self' data: https:",
          "connect-src 'self' https:",
          "media-src 'self' https: blob:",
          "frame-src 'self' https://www.youtube.com https://youtube.com https://www.instagram.com https://instagram.com",
          "form-action 'self'",
        ].join("; "),
      },
    ];
    if (isProd) {
      security.push({
        key: "Strict-Transport-Security",
        value: "max-age=31536000; includeSubDomains",
      });
    }
    return [
      {
        source: "/:path*",
        headers: security,
      },
      {
        source: "/dashadmin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          ...security,
        ],
      },
    ];
  },
};

export default nextConfig;
