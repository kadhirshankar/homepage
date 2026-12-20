import { chapterViews, telescopeView } from "../src/space/destinations.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { cameraPath, framing } from "../src/space/flight.mjs";
import { cameraAt, journeyPath, panelOffset, progressAt, scrollAt } from "../src/space/journey.mjs";

test("scroll progress survives reflow and clamps rubber-band overscroll", () => {
  const phone = [0, 844, 1688], wide = [0, 900, 1766];
  for (const p of [0, 0.01, 0.5, 1, 1.5, 1.98, 2]) {
    const onPhone = progressAt(scrollAt(p, phone), phone);
    const rotated = progressAt(scrollAt(onPhone, wide), wide);
    assert.ok(Math.abs(p - rotated) < 1e-6);
  }
  assert.equal(progressAt(-99, phone), 0);
  assert.equal(progressAt(2000, phone), 2);
  assert.equal(progressAt(0, [0, 0, 0]), 0);
});

test("oversized chapters keep their text visible while readers scroll", () => {
  const stops = [0, 568, 1600];
  assert.equal(cameraAt(0, stops), 0);
  for (const y of [568, 840, 1032]) {
    assert.equal(cameraAt(y, stops), 1);
    assert.equal(scrollAt(progressAt(y, stops), stops), y);
  }
  assert.equal(cameraAt(1316, stops), 1.5);
  assert.equal(cameraAt(1670, stops), 2);
});

test("glass stays clear of the header and dock through each fade", () => {
  for (const [height, above, below] of [
    [800, 168, 156],
    [844, 420, 34],
    [568, 140, 8],
    [390, 13, 3],
  ]) {
    const stop = height;
    for (let i = -48; i <= 48; i++) {
      const y = stop + height * i / 100;
      const offset = panelOffset(y, stop, height, above, below);
      const shift = stop - y + offset;
      assert.ok(shift >= -above - 0.001 && shift <= below + 0.001);
      if (i === 0) assert.ok(offset === 0);
    }
  }
});

test("both directions land on the original frames without drift", () => {
  const size = [1440, 900, false];
  const sample = journeyPath(...size);
  const frames = Array.from({ length: 201 }, (_, i) => sample(i / 100));
  for (let i = 200; i >= 0; i--) assert.deepEqual(sample(i / 100), frames[i]);
  for (const i of [0, 1, 2]) assert.deepEqual(sample(i), framing(i - 1, ...size));
  assert.deepEqual(sample(0.1), sample(0));
  assert.deepEqual(sample(0.9), sample(1.1));
  assert.deepEqual(sample(1.9), sample(2));
});

test("a visible disc stays in the frame from Earth to Saturn", () => {
  const widths = [320, 360, 375, 390, 412, 430, 540, 667, 740, 760, 761,
    768, 820, 844, 1024, 1280, 1366, 1440, 1512, 1920, 2560, 3440];
  const heights = [320, 375, 390, 480, 520, 521, 568, 667, 720, 768, 800,
    844, 900, 915, 960, 1024, 1133, 1366, 1440];
  let checked = 0;
  for (const w of widths) for (const h of heights) {
    if (w / h < 0.4 || w / h > 2.45) continue;
    const compact = (w <= 760 || w <= h) && !(h <= 520 && w / h >= 1.5);
    const sample = journeyPath(w, h, compact);
    const visible = ([x, y, radius, , opacity]) =>
      opacity >= 0.35 &&
      Math.hypot(Math.max(0, -x, x - w), Math.max(0, -y, y - h)) < radius;
    for (let i = 0; i <= 1000; i++) {
      const [earth, saturn] = sample(1.1 + 0.8 * (i / 1000));
      if (!visible(earth) && !visible(saturn))
        assert.fail(`No disc in frame at ${w} × ${h} on step ${i}`);
    }
    checked++;
  }
  assert.equal(checked, 312);
});

test("scroll takes control immediately after a flight or Telescope", () => {
  const camera = cameraPath();
  camera.size(390, 844, true);
  const sample = journeyPath(390, 844, true);
  const half = sample(1.5);
  for (const id of [0, 1, 2, 7, 8, 9, 10, 11]) {
    camera.seek(half);
    camera.go(id);
    assert.deepEqual(camera.step(0, true), half);
    camera.step(0.44, true);
    camera.seek(half);
    assert.equal(camera.moving, false);
    assert.equal(camera.portal, null);
    assert.deepEqual(camera.step(3, true), half);
    camera.seek(sample(1.49));
    assert.deepEqual(camera.step(0, false), sample(1.49));
  }
});

test("each stop has a reversible path and a valid Telescope shortcut", () => {
  const stops = [0, 568, 1460, 2028, 2596, 3800, 4368];
  assert.deepEqual(chapterViews.map((_, i) => telescopeView(-1, i)), [0, 1, 2, 0, 3, 0, 0]);
  for (const size of [[1440, 900, false], [320, 568, true]]) {
    const sample = journeyPath(...size);
    for (let i = 0; i < stops.length; i++) {
      assert.equal(cameraAt(stops[i], stops), i);
      assert.equal(scrollAt(i, stops), stops[i]);
      if (i < stops.length - 1)
        assert.deepEqual(sample(i), framing(chapterViews[i], ...size));
      assert.deepEqual(sample(i - 0.09), sample(i + 0.09));
    }
    const frames = Array.from({ length: 601 }, (_, i) => sample(i / 100));
    for (let i = 600; i >= 0; i--) {
      assert.ok(frames[i].flat().every(Number.isFinite));
      assert.deepEqual(sample(i / 100), frames[i]);
    }
  }
});
