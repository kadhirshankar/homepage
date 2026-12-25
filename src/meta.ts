import { base } from "./paths.mjs";
import type { Metadata } from "next";
import { profile } from "@/content";

function origin(raw?: string) {
  if (!raw?.trim()) return;
  const url = new URL(raw);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/"
  )
    throw Error("SITE_URL must be the HTTPS origin of the public site.");
  return url.origin + base;
}

// Vercel also exposes the production hostname to preview builds.
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const production = process.env.VERCEL_ENV === "production";
export const siteUrl = process.env.VERCEL_ENV && !production
  ? undefined
  : origin(process.env.SITE_URL ||
      (production && productionHost ? "https://" + productionHost : undefined));

export function pagePath(path: string) {
  return process.env.STATIC_EXPORT === "1" && path !== "/" ? path + "/" : path;
}

export function pageMeta(
  path: string,
  title: string,
  description: string,
): Metadata {
  const full = path === "/" ? profile.name : title + " · " + profile.name;
  return {
    title,
    description,
    ...(siteUrl && {
      alternates: { canonical: siteUrl + pagePath(path) },
      openGraph: {
        type: path.startsWith("/thoughts/") ? "article" : "website",
        siteName: profile.name,
        title: full,
        description,
        url: siteUrl + pagePath(path),
        images: [
          {
            url: siteUrl + "/space/share.jpg",
            width: 1200,
            height: 630,
            alt: profile.name + " under a sky of stars and planets",
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: full,
        description,
        images: [siteUrl + "/space/share.jpg"],
      },
    }),
  };
}
