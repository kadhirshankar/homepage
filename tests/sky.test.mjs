import { test } from "node:test";
import assert from "node:assert/strict";
import { meteorAt, scintillation } from "../src/space/sky.mjs";

test("stars brighten independently and without sudden flashes", () => {
  const curve = (phase, rate) => Array.from({ length: 901 }, (_, i) =>
    scintillation(i / 60, phase, rate));
  const bright = curve(0, 2.52);
  assert.notDeepEqual(bright, curve(2, 1.5));
  assert.ok(Math.min(...bright) > 0 && Math.max(...bright) <= 1);
  assert.ok(Math.max(...bright) - Math.min(...bright) > 0.55);
  for (let i = 1; i < bright.length; i++)
    assert.ok(Math.abs(bright[i] - bright[i - 1]) < 0.09);
});

test("meteors have a quiet opening, varied paths and smooth fades", () => {
  for (const [w, h] of [[320, 568], [390, 844], [768, 900], [1440, 900], [3440, 1440]]) {
    const entries = [], directions = new Set();
    let previous = null;
    for (let i = 0; i < 60 * 110; i++) {
      const t = i / 60;
      const m = meteorAt(t, w, h);
      assert.ok(Math.abs((m?.intensity ?? 0) - (previous?.intensity ?? 0)) < 0.1);
      if (m) {
        if (!previous) entries.push(t);
        directions.add(Math.sign(Math.cos(m.heading)));
        assert.ok(m.length > 0 && m.intensity > 0 && m.intensity <= 1);
        assert.ok(m.x > 0 && m.x < w && m.y > 0 && m.y < h);
        if (previous) assert.ok(m.y > previous.y);
      }
      previous = m;
    }
    assert.equal(entries.length, 10);
    assert.ok(entries[0] > 1.8 && entries[0] < 2);
    assert.equal(directions.size, 2);
    assert.deepEqual(meteorAt(2.4, w, h), meteorAt(2.4, w, h));
  }
});

import { wave, echoField } from "../src/space/echo.mjs";

test("light echoes expand, fade and stop", () => {
  assert.equal(wave(-1, 400), null);
  assert.equal(wave(0, 400).power, 0);
  let last = 0;
  for (let i = 1; i < 260; ++i) {
    const { radius, power } = wave(i / 100, 400);
    assert(radius > last && radius <= 400);
    assert(power >= 0 && power <= 1);
    last = radius;
  }
  assert(wave(2.59, 400).power < 0.001);
  assert.equal(wave(2.6, 400), null);
});

test("a quiet sky allocates no extra canvas", () => {
  const field = echoField(() => assert.fail("unexpected canvas"));
  for (const input of [null, { hover: null, trigger: null }])
    field.draw(null, null, null, input, 0.04, 800, 500);
  assert.equal(field.light(0, 0), 0);
});

test("star impacts trace the letter edge and leave solid interiors alone", async () => {
  const { outline } = await import("../src/space/signature.mjs");
  const rgba = new Uint8ClampedArray(7 * 7 * 4);
  for (let y = 1; y <= 5; y++)
    for (let x = 1; x <= 5; x++) rgba[(7 * y + x) * 4 + 3] = 255;
  assert.equal(outline(rgba, 7, 7).length, 16);
  rgba[(7 * 3 + 3) * 4 + 3] = 0;
  assert.equal(outline(rgba, 7, 7).length, 20);
});

test("letter particles repel, then settle after a delayed frame", async () => {
  const { spring } = await import("../src/space/signature.mjs");
  const dot = { x:50, y:45, dx:0, dy:0, vx:0, vy:0 };
  spring(dot, 1, {x:42, y:45});
  assert.ok(dot.dx > 0);
  for (let i = 0; i < 75; i++) spring(dot, .017, {x:-500, y:-500});
  assert.ok(Math.abs(dot.dx) < .01);
  assert.equal(dot.dy, 0);
});

test("a tilted disk bends the letter trails without moving their endpoints", async () => {
  const { lift } = await import("../src/space/signature.mjs");
  for (const tilt of [-1, 0, 1]) {
    const [x,y] = lift(20,-200,tilt,0);
    assert.equal(Math.hypot(x,y),0);
    assert.deepEqual(lift(20,-200,tilt,1),lift(20,-200,0,1));
    for (let t = 0; t <= 1; t += .01)
      assert(Math.hypot(...lift(20,-200,tilt,t)) < 88);
  }
  assert(lift(0,-300,-1,.5)[0] < 0);
  assert(lift(0,-300,1,.5)[0] > 0);
});
