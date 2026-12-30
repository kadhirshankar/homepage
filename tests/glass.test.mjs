import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { page } from "./html.mjs";
import { notes } from "../src/content.ts";

test("only essays preload the additional typeface", () => {
  const font = readFileSync("src/app/fonts/newsreader.woff2");
  const root = process.env.STATIC_EXPORT === "1" ? "out/_next/" : ".next/";
  const essays = ["research", "philosophy", ...notes.map(n => "thoughts/" + n.slug)];
  // Webpack uses content hashes alone. Check the actual font behind every preload.
  for (const route of ["", "work", "about", "thoughts", "stars", ...essays]) {
    const html = page(route);
    const links = [...html.matchAll(/<link (?=[^>]*rel="preload")(?=[^>]*as="font")[^>]*>/gi)];
    const fonts = links.map(([tag]) => {
      const file = tag.match(/href="\/_next\/(static\/media\/[^"]+\.woff2)"/)?.[1];
      assert(file, tag);
      return readFileSync(root + file);
    });
    const isEssay = essays.includes(route);
    if (isEssay) assert.match(html, /<article[^>]*data-essay/);
    else assert.doesNotMatch(html, /newsreader[^"]*\.woff2/i);
    assert.equal(fonts.filter(f => f.equals(font)).length, isEssay ? 1 : 0, route);
  }
});

test("one shared optics definition, native controls and no public glass lab", () => {
  const html = page("");
  assert.equal(html.match(/id="glass-refraction"/g)?.length, 1);
  assert.match(html, /<nav[^>]+data-glass="2"/);
  assert.match(html, /<dialog[^>]+data-glass="2"/);
  assert.match(html, /<a[^>]+data-glass="3"[^>]+id="view-work"/);
  const path = process.env.STATIC_EXPORT === "1" ? "out/dev/glass/index.html" : ".next/server/app/dev/glass.html";
  assert.equal(existsSync(path), false);
});
