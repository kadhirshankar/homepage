import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { page } from "./html.mjs";
import { notes } from "../src/content.ts";

test("only essays preload the additional typeface", () => {
  for (const route of ["", "work", "about", "thoughts", "stars"]) {
    assert.doesNotMatch(page(route), /newsreader[^"]*\.woff2/i);
  }
  for (const route of ["research", "philosophy", ...notes.map(n => "thoughts/" + n.slug)]) {
    const html = page(route);
    assert.match(html, /<article[^>]*data-essay/);
    assert.match(html, /<link (?=[^>]*rel="preload")(?=[^>]*as="font")[^>]*newsreader[^>]*>/i);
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
