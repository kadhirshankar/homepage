import { test } from "node:test";
import assert from "node:assert/strict";
import { orbitLight, sourceRadius } from "../src/space/corona.mjs";
import { horizonTilt } from "../src/space/flight.mjs";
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
