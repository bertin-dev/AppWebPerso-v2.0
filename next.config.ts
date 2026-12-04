import type { NextConfig } from "next";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : null;

// Anciennes URL PHP (?id_page=N) → nouvelles routes, pour conserver le référencement
const LEGACY_PAGES: Record<string, string> = {
  "1": "/",
  "2": "/portfolio",
  "3": "/competences",
  "4": "/culture",
  "5": "/contact",
  "6": "/a-propos",
  "7": "/blog",
  "9": "/services",
  "10": "/services/mobile",
  "11": "/services/web",
  "12": "/services/windows",
};

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: supabaseHost ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }] : [],
  },
  outputFileTracingIncludes: {
    "/a-propos": ["./src/content/about.md"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    const legacy = Object.entries(LEGACY_PAGES).flatMap(([id, destination]) =>
      ["/Public/index.php", "/Public/Portfolio", "/index.php"].map((source) => ({
        source,
        has: [{ type: "query" as const, key: "id_page", value: id }],
        destination,
        permanent: true,
      })),
    );
    // Anciens articles : ?id_page=7&article=N (doit précéder la règle générique id_page=7)
    const articles = ["/Public/index.php", "/Public/Portfolio", "/index.php"].map((source) => ({
      source,
      has: [
        { type: "query" as const, key: "id_page", value: "7" },
        { type: "query" as const, key: "article", value: "(?<id>[0-9]+)" },
      ],
      destination: "/blog/id/:id",
      permanent: true,
    }));
    return [
      ...articles,
      ...legacy,
      { source: "/Public", destination: "/", permanent: true },
      { source: "/Public/index.php", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
