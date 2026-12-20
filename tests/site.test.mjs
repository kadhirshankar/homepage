import { openingTextures } from "../src/space/textures.mjs";
import { page } from "./html.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { notes, projects, profile } from "../src/content.ts";

const slugs = [
  "",
  "about",
  "stars",
  "work",
  "thoughts",
  ...projects.map((p) => "work/" + p.slug),
  ...notes.map((n) => "thoughts/" + n.slug),
];
const root = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : "";
const exported = process.env.STATIC_EXPORT === "1";
const build = exported ? "out/" : ".next/server/app/";
const publicUrl = (slug) => root + "/" + slug + (slug && exported ? "/" : "");

test("every destination is readable without the canvas and has a unique title", () => {
  const titles = new Set();
  for (const slug of slugs) {
    const html = page(slug);
    const title = html.match(/<title>(.*?)<\/title>/)?.[1];
    assert(title?.includes(profile.name), slug);
    assert(!titles.has(title), title);
    titles.add(title);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, slug);
    assert.match(html, /<meta name="description" content="[^"]{25,}"/);
    if (slug.startsWith("work/") || slug.startsWith("thoughts/")) {
      assert.match(html, /<article[^>]*>.*?<p>[^<]+<\/p>/s);
      assert(html.includes('href="/' + slug.split("/")[0] + '"'));
    }
  }
});

test("internal paths, public links and contact destinations resolve to the intended targets", () => {
  for (const slug of slugs) {
    const html = page(slug);
    for (const [, href] of html.matchAll(/<a\b[^>]*? href="([^"]+)"/g)) {
      if (href.startsWith("/"))
        assert(
          slugs.includes(href.slice(1).split("#")[0]),
          slug + " → " + href,
        );
      else
        assert(
          href.startsWith("https://") || href === "mailto:" + profile.email,
          href,
        );
    }
    assert.doesNotMatch(
      html,
      /github\.com\/kadhirshankar\/(?:homepage|vitalsense-agent|invoicebridge-mini)/,
    );
  }
  for (const link of profile.links) assert(page("about").includes(link.href));
  assert(page("about").includes("mailto:" + profile.email));
  for (const p of projects)
    assert(page("work").includes('href="/work/' + p.slug + '"'));
  assert(page("work/groundtruth").includes("GroundTruth/tree/main/escrow"));
});

test("public builds advertise exactly the published routes and previews stay unindexed", () => {
  const robots = readFileSync(
    build + "robots.txt" + (exported ? "" : ".body"),
    "utf8",
  );
  const map = readFileSync(
    build + "sitemap.xml" + (exported ? "" : ".body"),
    "utf8",
  );
  const urls = Array.from(map.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1]);
  assert.deepEqual(urls.sort(), root ? slugs.map(publicUrl).sort() : []);
  if (root) assert(robots.includes("Sitemap: " + root + "/sitemap.xml"));
  else assert(robots.includes("Disallow: /"));
  for (const slug of slugs) {
    const html = page(slug);
    if (root) {
      const url = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
      assert(url, slug);
      assert.equal(new URL(url).href, publicUrl(slug));
      assert(
        html.includes(
          'property="og:image" content="' + root + '/space/share.jpg"',
        ),
      );
      assert(!html.includes("noindex"));
    } else assert(html.includes('content="noindex, nofollow"'));
  }
});

test("the opening sky uses less than 300 KiB of required textures on both layouts", () => {
  const size = (path) => statSync("public/space/" + path + ".webp").size;
  for (const compact of [true, false]) {
    const textures = Object.values(openingTextures(compact));
    const bytes = textures.reduce((total, src) => total + size(src), 0);
    assert(bytes < 300 * 1024, bytes + " bytes");
  }
  assert(statSync("public/space/share.jpg").size > 10000);
});
