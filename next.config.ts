import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self)" },
];

const nextConfig: NextConfig = {
  // Docker / PM2 use the standalone server; on Netlify its Next.js runtime packages the app itself.
  output: process.env.NETLIFY ? undefined : "standalone",
  // Lesson Markdown (English + Hindi) and Hindi topic/interview texts are read at runtime by pages
  // and API routes (lessons, deep, cards, flashcards); include them in the standalone output.
  outputFileTracingIncludes: {
    "/**/*": ["./src/content/deep/**/*", "./src/content/deep-hi/**/*", "./src/content/hi/**/*", "./node_modules/.prisma/client/**/*"],
  },
  // Separate build folder for verification runs so a running `next dev` is never disturbed.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
