import { loadSky, openingTextures } from "../src/space/textures.mjs";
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
  "research",
  "philosophy",
  "thoughts",
  ...projects.map((p) => "work/" + p.slug),
  ...notes.map((n) => "thoughts/" + n.slug),
];
const { SITE_URL, VERCEL_ENV, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
const root = VERCEL_ENV && VERCEL_ENV !== "production"
  ? ""
  : SITE_URL ? new URL(SITE_URL).origin + (process.env.NEXT_PUBLIC_BASE_PATH || "")
  : VERCEL_ENV && VERCEL_PROJECT_PRODUCTION_URL ? "https://" + VERCEL_PROJECT_PRODUCTION_URL
  : "";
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
      if (href.startsWith("#"))
        assert(html.includes('id="' + href.slice(1) + '"'), "Missing " + href);
      else if (href.startsWith("/"))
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
    assert(html.includes('name="referrer" content="same-origin"'), slug);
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
    } else {
      assert(html.includes('content="noindex, nofollow"'));
      assert.doesNotMatch(html, /rel="canonical"|property="og:url"/);
    }
  }
});

test("the missing page is unindexed and has a route home", () => {
  const file = build + (exported ? "404" : "_not-found") + ".html";
  const missing = readFileSync(file, "utf8");
  assert.match(missing, /<title>Page not found/);
  assert.match(missing, /name="robots" content="noindex/);
  const home = (process.env.NEXT_PUBLIC_BASE_PATH || "") + "/";
  assert([...missing.matchAll(/<a [^>]*href="([^"]+)"/g)].some((m) => m[1] === home));
});

test("the two local fonts are preloaded and stay below 50 KiB combined", () => {
  const fonts = [...page("").matchAll(/<link [^>]*as="font"[^>]*>/g)];
  assert.equal(fonts.length, 2);
  let bytes = 0;
  for (const [tag] of fonts) {
    const path = tag.match(/href="\/_next\/(static\/media\/[^"]+\.woff2)"/)?.[1];
    assert(path, tag);
    const font = readFileSync((exported ? "out/_next/" : ".next/") + path);
    assert.equal(font.toString("ascii", 0, 4), "wOF2");
    bytes += font.length;
  }
  assert(bytes < 50 * 1024, bytes + " bytes");
});

test("the sky retries only the missing texture on either layout", async () => {
  for (const compact of [true, false]) {
    const layers = openingTextures(compact);
    for (const [name, failed] of Object.entries(layers)) {
      const attempts = [];
      const images = await loadSky(layers, (path) => {
        attempts.push(path);
        if (path === failed) throw Error("Failed to decode");
        return readFileSync("public/space/" + path + ".webp");
      });
      assert.equal(attempts.length, Object.keys(layers).length + 1);
      assert.equal(new Set(attempts).size, attempts.length);
      assert.equal(images[name].toString("ascii", 8, 12), "WEBP");
    }
  }
});

test("two failed renditions return control to the static fallback", async () => {
  const paths = [];
  await assert.rejects(
    loadSky({ gas: "sky/gas" }, async (path) => {
      paths.push(path);
      throw Error("Image unavailable");
    }),
    /Image unavailable/,
  );
  assert.deepEqual(paths, ["sky/gas", "mobile/gas"]);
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
