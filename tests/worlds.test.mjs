import { filament } from "../src/space/corona.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { coordinates, inclination, planet, ringShadow, sunlight } from "../src/space/sphere.mjs";
import { satellite } from "../src/space/weather.mjs";
import { framing } from "../src/space/flight.mjs";
import { slots, views } from "../src/space/destinations.mjs";

test("the near ring crosses the equator and casts shade on sunlit clouds", () => {
  const [u, v] = coordinates(0, inclination, Math.sqrt(1 - inclination ** 2), true);
  assert.equal(u, 0.5);
  assert.equal(v, 0.5);
  assert.equal(ringShadow(0, 0, 1), 1);
  const surface = [-0.64, 0.69, Math.sqrt(1 - 0.64 ** 2 - 0.69 ** 2)];
  assert(sunlight(...surface) > 0);
  assert(ringShadow(...surface) < 0.5);
});

test("moons keep a circular orbit, change depth and move slower farther out", () => {
  for (const radius of [2.49, 3.06]) {
    const period = 2 * Math.PI * radius ** 1.5 / 0.335;
    const near = satellite(period / 4, radius, 0);
    const far = satellite(3 * period / 4, radius, 0);
    assert(near.z > 0 && far.z < 0);
    for (let t = 0; t < period; t++) {
      const { x, y, z, light } = satellite(t, radius, 0.9);
      assert(Math.abs(Math.hypot(x, y, z) - radius) < 1e-10);
      assert(light > 0 && light <= 1);
    }
  }
  assert(satellite(1, 2.49, 0).z > satellite(1, 3.06, 0).z);
});

test("rotating either globe wraps without a seam and a still frame skips the upload", () => {
  const data = new Uint8ClampedArray(8 * 4 * 4);
  for (let i = 0; i < data.length; i += 4) data[i] = 10 * ((i / 4) % 8);
  for (const gas of [true, false]) {
    let pixels, uploads = 0;
    const layer = () => ({
      getContext: () => ({
        drawImage() {},
        getImageData: () => ({ data: data.slice() }),
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData(frame) {
          uploads++;
          pixels = frame.data.slice();
        },
      }),
    });
    const image = { width: 8 };
    const render = planet(layer, image, gas);
    render(image, 0, 90, false);
    const start = pixels;
    render(image, 2 * Math.PI, 90, false);
    assert.equal(uploads, 1);
    render(image, -0.125 * Math.PI, 90, false);
    assert.notDeepEqual(pixels, start);
    render(image, 0, 90, false);
    assert.deepEqual(pixels, start);
    const close = { width: 8 };
    assert.equal(render(close, 0, 104, false).width, 192);
    assert.equal(render(close, 0, 204, false).width, 592);
    const mobile = planet(layer, image, gas, 112);
    assert.equal(mobile(image, 0, 80, true).width, 112);
    assert.equal(mobile(image, 0, 120, true).width, 192);
    assert.equal(mobile(close, 0, 204, false).width, 592);
  }
});

test("the ice view stays centered and clear of the other worlds on either layout", () => {
  for (const [w, h] of [[320, 568], [390, 844], [1440, 900], [844, 390]]) {
    const pose = framing(views.iceScope, w, h, w < h);
    const [x, y, r, , opacity] = pose[slots.neptune];
    assert.equal(x, w / 2);
    assert.equal(opacity, 1);
    assert(y - r > 0 && y + r < h && x - r > 0 && x + r < w);
    assert.deepEqual(pose.slice(0, 6).map((item) => item[4]), [0, 0, 0, 0, 0, 0]);
  }
});

test("cloud motion and thermal variation keep the same silhouette and pause exactly", () => {
  const image = { width: 128 };
  const data = new Uint8ClampedArray(128 * 64 * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 205 + (i % 44);
    data[i + 1] = (i * 3) % 184;
    data[i + 2] = 12;
  }
  for (const gas of [false, true]) {
    let pixels;
    const layer = () => ({
      getContext: () => ({
        drawImage() {},
        getImageData: () => ({ data: data.slice() }),
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData(frame) { pixels = frame.data.slice(); },
      }),
    });
    const draw = planet(layer, image, gas);
    draw(image, 0, 90, true, 0);
    const start = pixels;
    draw(image, 0, 90, true, 8);
    assert.notDeepEqual(pixels, start);
    const moving = pixels;
    for (let i = 3; i < start.length; i += 4) assert.equal(moving[i], start[i]);
    draw(image, 0, 90, false, 8);
    assert.equal(pixels, moving);
  }
});

test("solar loops stay rooted, evolve continuously and freeze on pause", () => {
  for (const strand of [-1, -0.5, 0, 0.5, 1]) {
    for (let phase = 0; phase <= 2 * Math.PI; phase += 0.1) {
      for (const u of [0, 1]) assert(Math.abs(filament(u, strand, phase)[1]) < 1e-8);
      const middle = filament(0.5, strand, phase);
      assert(middle[1] > 0 && middle[1] < 1.3);
      assert.deepEqual(filament(0.5, strand, phase), middle);
      const next = filament(0.5, strand, phase + 0.016);
      assert(Math.hypot(middle[0] - next[0], middle[1] - next[1]) < 0.02);
    }
  }
});
