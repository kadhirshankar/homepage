import test from "node:test";
import assert from "node:assert/strict";
import { notes, stars } from "../src/content.ts";
import { previews } from "../src/content/home.ts";
import { bearing, chapters, pages, sections } from "../src/navigation.mjs";
import { cameraForPath, chapterViews, detailWindows, planets, scopeTargets } from "../src/space/destinations.mjs";
import { journeyPath } from "../src/space/journey.mjs";

test("published links and reading order stay independent of picking order", () => {
  assert.deepEqual(chapters, ["arrival", "earth", "saturn", "neptune", "mars", "eclipse", "contact"]);
  assert.deepEqual(pages.map(p => p.href), ["/", "/about", "/work", "/research", "/thoughts", "/philosophy", "/stars"]);
  assert.deepEqual(sections.map(s => s.key).sort(), Object.keys(previews).sort());
  assert.equal(bearing(chapters.length - 1), "06 / 06");
  assert.deepEqual(planets.map(p => p.key), ["about", "work", "thoughts"]);
  assert.deepEqual(scopeTargets.map(p => p.key), ["stars", "about", "work", "thoughts", "stars", "research"]);
});

test("direct routes, featured writing and texture loading preserve camera assignments", () => {
  assert.deepEqual(chapterViews, [-1, 0, 1, 12, 2, 13, -1]);
  assert.deepEqual(pages.map(p => cameraForPath(p.href, stars)), [-1, 0, 1, 12, 2, 13, 3]);
  assert.equal(cameraForPath("/work/groundtruth", stars), 1);
  assert.equal(cameraForPath("/workshop", stars), 2);
  for (const note of notes) {
    assert.equal(cameraForPath("/thoughts/" + note.slug, stars), note.star ? 3 + note.star.slot : 2);
  }
  assert.deepEqual(detailWindows, [
    { asset: "gas", from: 0.38, to: 2.9 },
    { asset: "ice", from: 1.8, to: 4 },
    { asset: "rust", from: 2.95, to: 5 },
  ]);
});

test("successive chapters sharing a world hold the camera throughout the leg", () => {
  const sample = journeyPath(1440, 900, false, ["arrival", "earth", "saturn", "saturn", "neptune", "contact"]);
  for (const p of [2.2, 2.5, 2.8, 3]) assert.deepEqual(sample(p), sample(2));
});
