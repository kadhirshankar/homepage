import type { MetadataRoute } from "next";
import { notes, projects } from "@/content";
import { pagePath, siteUrl } from "@/meta";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteUrl) return [];
  return [
    "/",
    "/about",
    "/work",
    "/research",
    "/philosophy",
    "/thoughts",
    "/stars",
    ...projects.map((p) => "/work/" + p.slug),
    ...notes.map((n) => "/thoughts/" + n.slug),
  ].map((path) => ({ url: siteUrl + pagePath(path) }));
}
