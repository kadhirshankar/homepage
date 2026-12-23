import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cameraPath,
  framing,
  project,
  SUN_ANGLE,
} from "../src/space/flight.mjs";
import { pickObject } from "../src/space/telescope.mjs";

const sizes = [
  [320, 500, true],
  [568, 320, false],
  [390, 844, true],
  [768, 1024, true],
  [667, 375, false],
  [1366, 768, false],
  [1728, 948, false],
  [3440, 1440, false],
];
test("wide views leave room around each selectable object", () => {
  for (const size of sizes) {
    const [w, h] = size;
    for (const view of [-1, 7]) {
      const sky = framing(view, ...size);
      for (const [i, [x, y, r]] of sky.slice(0, 6).entries()) {
        assert.equal(pickObject(sky, x, y), i);
        assert(x >= 24 && x <= w - 24 && y >= 24 && y <= h - 24);
        if (view === -1) assert(r < 0.09 * h);
      }
    }
  }
});
test("the title and work link have a clear center on wide and compact screens", () => {
  for (const size of [...sizes, [320, 320, true], [320, 375, true], [320, 390, true]]) {
    const [w, h, compact] = size;
    const sky = framing(-1, ...size);
    const font = compact ? Math.min(w * 0.168, h * 0.094)
      : Math.min(w * 0.0875, h * 0.13, 160);
    const title = (compact ? 2.02 : 1.04) * font;
    const gap = compact ? Math.min(28, Math.max(16, h * 0.0275))
      : Math.min(38, Math.max(18, h * 0.036));
    const top = (h - title - gap - 46) / 2;
    for (const [i, [x, y, r]] of sky.slice(0, 6).entries()) {
      const clearance = i === 1 ? r * 1.06 : r;
      assert(y + clearance < top - 3 || y - clearance > top + title + 3);
      const dx = Math.max(0, Math.abs(x - w / 2) - 80);
      const dy = Math.max(0, Math.abs(y - (h - top - 23)) - 23);
      assert(Math.hypot(dx, dy) >= Math.max(26, r) + 4);
    }
  }
});

test("the camera moves through a geometric midpoint and tracks the sunrise", () => {
  for (const size of sizes) {
    const start = framing(-1, ...size);
    for (const id of [0, 1, 2, 4, 5, 6]) {
      const end = framing(id, ...size);
      const body = id > 3 ? id - 1 : id;
      const r = start[body][2],
        R = end[body][2];
      assert(R / r > (id === 0 ? 14 : id >= 4 ? 45 : 2.8));
      const middle = project(start, end, 0.5);
      assert(Math.abs(middle[body][2] - Math.sqrt(r * R)) < 1e-6);
      if (id === 0)
        for (const [axis, offset] of [
          Math.sin(SUN_ANGLE),
          -Math.cos(SUN_ANGLE),
        ].entries()) {
          const limb = (p) => p[0][axis] + p[0][2] * offset;
          assert(Math.abs(limb(middle) - (limb(start) + limb(end)) / 2) < 1e-6);
        }
    }
  }
});
test("reversing a flight starts at the visible frame, including between destinations", () => {
  const camera = cameraPath(),
    size = [1440, 900, false];
  camera.size(...size);
  for (const from of [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]) {
    for (const to of [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]) {
      camera.go(from, true);
      camera.go(to);
      const frame = camera.step(0.71, true);
      assert(frame.flat().every(Number.isFinite));
      camera.go(from);
      assert.deepEqual(camera.step(0, true), frame);
      assert.deepEqual(camera.step(3, true), framing(from, ...size));
      assert(!camera.moving);
    }
  }
});
test("motion off, interrupted visits and viewport changes always land exactly", () => {
  const camera = cameraPath();
  camera.size(1440, 900, false);
  camera.go(1);
  camera.step(0.6, true);
  assert(camera.moving);
  assert.deepEqual(camera.step(0, false), framing(1, 1440, 900, false));
  assert(!camera.moving);
  camera.go(0);
  camera.step(0.97, true);
  camera.size(390, 844, true);
  assert.deepEqual(camera.step(0.05, true), framing(0, 390, 844, true));
  camera.go(3, true);
  assert.deepEqual(camera.step(0, true), framing(3, 390, 844, true));
  assert(!camera.moving);
});

test("short screens keep the target in place when the reading layout grows", () => {
  const path = cameraPath();
  path.size(667, 375, false);
  const opening = path.step(0, true);
  path.size(652, 680, true, true);
  path.go(1);
  assert.deepEqual(path.step(0, true), opening);
  const close = path.step(2, true);
  assert.deepEqual(close, framing(1, 652, 680, true));
  assert(close[1][1] - close[1][2] > 60);
  path.size(667, 375, false, true);
  path.go(-1);
  assert.deepEqual(path.step(0, true), close);
  assert.deepEqual(path.step(2, true), opening);
});

test("a scrollbar appearing after navigation does not skip the flight", () => {
  const path = cameraPath();
  path.size(320, 568, true);
  path.go(1);
  const start = path.step(0.19, true);
  path.size(305, 680, true);
  const next = path.step(0.01, true);
  assert(path.moving);
  assert(Math.abs(next[1][2] - start[1][2]) < 1);
  assert.deepEqual(path.step(2, true), framing(1, 305, 680, true));
  assert(!path.moving);
});

test("each inward flight centers the target inside a widening portal", () => {
  for (const size of sizes) {
    const [w, h] = size;
    const path = cameraPath();
    path.size(...size);
    for (const view of [0, 1, 2, 4, 5, 6, 8, 9, 10]) {
      const body = view >= 8 ? view - 8 : view > 3 ? view - 1 : view;
      path.go(view >= 8 ? 7 : -1, true);
      path.go(view);
      assert(path.entering);
      const pose = path.step(0.9, true);
      const { x, y, radius } = path.portal;
      assert.equal(path.portal.body, body);
      assert.equal(path.portal.drift, 0);
      assert(Math.abs(x - w / 2) < 0.01 && Math.abs(y - h / 2) < 0.01);
      assert.equal(pose[body][0], x);
      assert.equal(pose[body][1], y);
      assert(pose[body][2] * (body === 1 ? 2.3 : 1) < radius);
      path.step(0.54, true);
      assert(path.portal.radius > radius * 4);
      assert(path.portal.drift > 0 && path.portal.drift < 1);
      assert(!path.entering);
      assert.deepEqual(path.step(0.36, true), framing(view, ...size));
      assert.equal(path.portal, null);
      assert(!path.moving);
    }
  }
});

test("a planet opens inside the viewport even from the constellation", () => {
  for (const size of sizes) {
    const [w, h] = size,
      path = cameraPath();
    path.size(...size);
    for (const view of [0, 1, 2, 8, 9, 10]) {
      path.go(view >= 8 ? 11 : 3, true);
      path.go(view);
      path.step(0.34, true);
      assert(path.portal.x > 0 && path.portal.x < w);
      assert(path.portal.y > 0 && path.portal.y < h);
    }
  }
});

test("switching destinations clears the old flight before entering the next", () => {
  const path = cameraPath(),
    size = [1440, 900, false];
  path.size(...size);
  path.go(1, true);
  path.go(0);
  path.step(0.3, true);
  assert.equal(path.portal, null);
  assert(path.entering);
  path.step(0.9, true);
  assert.equal(path.portal.body, 0);
  path.go(-1);
  assert.equal(path.portal, null);
  assert(!path.entering);
  assert.deepEqual(path.step(2, true), framing(-1, ...size));
});

test("direct links, wide views, reframing and pausing skip the portal", () => {
  const size = [390, 844, true],
    path = cameraPath();
  path.size(...size);
  for (const [from, to] of [
    [-1, 7],
    [7, 11],
    [3, -1],
    [0, 8],
    [9, 1],
    [2, 2],
    [4, 3],
    [5, -1],
  ]) {
    path.go(from, true);
    assert.equal(path.portal, null);
    path.go(to);
    path.step(0.48, true);
    assert(!path.entering);
    assert.equal(path.portal, null);
  }
  path.go(-1, true);
  path.go(6);
  path.step(0.85, true);
  assert(path.portal);
  assert.deepEqual(path.step(0, false), framing(6, ...size));
  assert(!path.moving && !path.entering);
  assert.equal(path.portal, null);
});
