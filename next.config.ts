import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.NODE_ENV === "development"
    ? { pageExtensions: ["dev.tsx", "tsx", "ts", "jsx", "js"] } : {}),
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  devIndicators: false,
  poweredByHeader: false,
  ...(process.env.STATIC_EXPORT === "1"
    ? { output: "export" as const, trailingSlash: true }
    : {}),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
