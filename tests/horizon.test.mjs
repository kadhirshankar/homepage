import { test } from "node:test";
import assert from "node:assert/strict";
import { orbitLight, sourceRadius } from "../src/space/corona.mjs";
import { framing, horizonTilt } from "../src/space/flight.mjs";
import { textureBudget } from "../src/space/textures.mjs";

test("lens joins the sky continuously and inner material overtakes the outer disk", () => {
  assert.equal(sourceRadius(2.6), 2.6);
  assert.ok(sourceRadius(1.3) < 1);
  assert.ok(orbitLight(1.1, 0, 1).angle > orbitLight(3, 0, 1).angle);
  assert.ok(orbitLight(2, Math.PI, 0).light > orbitLight(2, 0, 0).light);
  assert.deepEqual(orbitLight(1.8, 3, 5), orbitLight(1.8, 3, 5));
});

test("view tilt and device pixel costs stay bounded", () => {
  assert.deepEqual(horizonTilt(-3, 2), [-.12, .10]);
  assert.equal(textureBudget({dpr:3}).dpr, 2);
  assert.equal(textureBudget({dpr:3, deviceMemory:2}).dpr, 1);
});

import { slots, views } from "../src/space/camera.mjs";
import { journeyPath } from "../src/space/journey.mjs";

test("the opening shadow clears each destination and recedes before About", () => {
  for (const [w, h] of [[320, 568], [390, 844], [768, 1024], [844, 390], [1440, 900], [3440, 1440]]) {
    const compact = w < h;
    const sample = journeyPath(w, h, compact);
    const [x, y, r, , opacity] = sample(0)[slots.eclipse];
    assert.equal(opacity, 1);
    const reach = Math.max(24, 1.08 * 1.24 * r);
    for (const [px, py, pr] of sample(0).slice(0, 6))
      assert.ok(Math.hypot(x - px, y - py) > reach + Math.max(26, pr) + 8);
    assert.equal(sample(1)[slots.eclipse][4], 0);
    assert.equal(sample(5)[slots.eclipse][4], 1);
    assert.equal(sample(6)[slots.eclipse][4], 0);
    for (const view of [7, views.stars, views.iceScope])
      assert.equal(framing(view, w, h, compact)[slots.eclipse][4], 0);
  }
});
