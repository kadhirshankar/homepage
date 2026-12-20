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
