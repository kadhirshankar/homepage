// Project a bundle of magnetic field lines around the limb. Coordinates are
// relative to the radius, so the same arc works from orbit to telescope scale.
const tau = 2 * Math.PI;
const { sin, cos } = Math;
const loops = [
  [3.81, 0.39, 0.27, -0.19],
  [4.23, 0.093, 0.12, 0.04],
  [5.26, 0.18, 0.16, 0.11],
  [0.22, 0.27, 0.14, -0.10],
  [1.39, 0.10, 0.12, 0.06],
  [2.42, 0.19, 0.18, 0.12],
];

export function filament(u, strand, phase) {
  const arc = sin(Math.PI * u);
  const twist = 4 * Math.PI * u + strand * 3.2 + phase;
  const plume = 0.74 + 0.17 * strand + 0.19 * sin(phase + strand * 0.6);
  const kink = 0.038 * sin(3 * twist + phase) + 0.02 * cos(7 * twist);
  const height = arc * (plume + 0.084 * cos(twist) + kink);
  const side = -cos(Math.PI * u) * (0.87 + strand * 0.08) +
    arc * (0.11 * sin(twist) + kink);
  return [side, height];
}

// Bake many faint spicules once, then rotate two layers at different rates.
function spicules(makeLayer) {
  const tile = makeLayer();
  tile.width = tile.height = 1024;
  const c = tile.getContext("2d");
  c.translate(512, 512);
  c.globalCompositeOperation = "lighter";
  const fade = c.createLinearGradient(390, 0, 460, 0);
  fade.addColorStop(0, "#ff8819");
  fade.addColorStop(0.18, "#ff4806a3");
  fade.addColorStop(0.6, "#ff38032b");
  fade.addColorStop(1, "#ff160000");
  c.strokeStyle = fade;
  let seed = 1779;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 9800; i++) {
    const turn = tau * i / 9800;
    const reach = 10 + 23 * (1 + cos(17 * turn + 3 * sin(43 * turn))) * rnd() ** 3;
    c.rotate(tau / 9800);
    c.lineWidth = 0.55 + 1.4 * rnd();
    c.globalAlpha = 0.038 + 0.12 * rnd();
    c.beginPath();
    c.moveTo(397, 0);
    c.quadraticCurveTo(403, 0, 399 + reach, reach * 0.42 * sin(22 * turn));
    c.stroke();
  }
  return tile;
}

export function corona(makeLayer, halo) {
  let fringe;
  return (c, r, t, active) => {
    // Subpixel solar hairs are only resolved on approach.
    const resolved = r > 42;
    if (resolved) fringe ??= spicules(makeLayer);
    c.save();
    const alpha = c.globalAlpha;
    c.globalCompositeOperation = "lighter";
    halo(c, 0, 0, 4.6 * r, "#ff5716", active ? 0.54 : 0.32);
    const light = c.createRadialGradient(0, 0, 0.94 * r, 0, 0, 2.24 * r);
    light.addColorStop(0, "#ffc75c");
    light.addColorStop(0.055, "#ff7213c2");
    light.addColorStop(0.14, "#ff4f0759");
    light.addColorStop(0.41, "#ff33021a");
    light.addColorStop(1, "#ff240000");
    c.fillStyle = light;
    c.fillRect(-2.25 * r, -2.25 * r, 4.5 * r, 4.5 * r);
    if (resolved) for (const speed of [0.036, -0.017]) {
      c.save();
      c.rotate(t * speed);
      const span = 1.28 * r;
      c.drawImage(fringe, -span, -span, span * 2, span * 2);
      c.restore();
    }
    const close = r > 95;
    const steps = close ? 105 : 33;
    for (const [angle, height, width, lean] of loops) {
      const phase = 0.65 * t + 4.7 * angle;
      const base = angle + sin(t * 0.11 + angle) * 0.091;
      const lift = height * (1 + sin(phase * 0.48) * 0.18);
      const strands = close ? 23 : 10;
      for (let j = 0; j < strands; j++) {
        const a = 2 * j / (strands - 1) - 1;
        c.beginPath();
        for (let k = 0; k <= steps; k++) {
          const [side, arc] = filament(k / steps, a, phase);
          const distance = r * (0.985 + lift * arc);
          const bearing = base + width * side + lean * arc;
          c.lineTo(distance * cos(bearing), distance * sin(bearing));
        }
        c.lineWidth = Math.max(0.67, r * (j % 4 ? 0.004 : 0.024));
        c.globalAlpha = alpha * (0.45 + 0.35 * cos(j * 2.4 + phase) ** 2) *
          (j % 4 ? 0.52 : 0.15);
        c.strokeStyle = j % 5 ? "#ff4908" : "#ffbc34";
        c.stroke();
      }
      c.globalAlpha = alpha;
      for (const sign of [-1, 1]) {
        const origin = base + sign * width * 0.87;
        halo(c, r * cos(origin), r * sin(origin), r * 0.27, "#ff630d", 0.74);
      }
    }
    c.restore();
  };
}

// Screen-space approximation in shadow radii. Approaching material appears
// hotter and brighter. Each annulus has its own angular velocity.
export function orbitLight(radius, phase, time) {
  const angle = phase + time * 1.32 / radius ** 1.5;
  const boost = 1 - 0.58 * Math.cos(angle) / Math.sqrt(radius);
  return { angle, light: boost ** 3 / 4 };
}

export function sourceRadius(r) {
  return r - 1.24 / r * Math.max(0, (2.6 - r) / 1.6) ** 2;
}

// Cache an inverse map, not a frozen sky. Re-sample only when the crop
// changes. Keep readback off the main canvas and bound it at every DPR.
export function createLens(makeLayer) {
  let source, result, map, output, last;
  return function bendSky(c, sky, box, x, y, r, light, t) {
    const n = light ? 192 : 416, half = n / 2;
    if (!source || source.canvas.width !== n) {
      const layer = makeLayer(), warp = makeLayer();
      layer.width = layer.height = warp.width = warp.height = n;
      source = layer.getContext("2d", { willReadFrequently: true });
      result = warp.getContext("2d");
      if (!source || !result) return;
      output = result.createImageData(n, n);
      map = new Int32Array(n * n);
      for (let i = 0; i < map.length; i++) {
        const u = i % n - half + .5, v = Math.floor(i / n) - half + .5;
        const distance = Math.hypot(u, v) * 2.6 / half;
        if (distance < .94 || distance >= 2.6) continue;
        const k = sourceRadius(distance) / distance;
        map[i] = (Math.floor(half + k*v) * n + Math.floor(half + k*u)) * 4;
        output.data[i*4+3] = Math.min(1, (2.6-distance)*2.7, (distance-.94)*12) * 255;
      }
      last = null;
    }
    if (!result) return;
    const [left, top, width, height] = box, d = r * 2.6;
    const sx = (x-left-d)*sky.width/width, sy = (y-top-d)*sky.height/height;
    const sw = 2*d*sky.width/width, sh = 2*d*sky.height/height;
    if (!last || Math.abs(sw-last.sw) > 1 || Math.abs(sh-last.sh) > 1 ||
        (t-last.t > .09 && Math.hypot(sx-last.sx, sy-last.sy) > .8)) {
      last = { sx, sy, sw, sh, t };
      source.fillStyle = "#020308";
      source.fillRect(0, 0, n, n);
      source.drawImage(sky, sx, sy, sw, sh, 0, 0, n, n);
      const pixels = source.getImageData(0, 0, n, n).data;
      const data = output.data;
      for (let i = 0; i < map.length; i++) {
        const j = map[i];
        if (j === 0) continue;
        data[i*4] = pixels[j];
        data[i*4+1] = pixels[j+1];
        data[i*4+2] = pixels[j+2];
      }
      result.putImageData(output, 0, 0);
    }
    c.drawImage(result.canvas, x-d, y-d, 2*d, 2*d);
  };
}

// Pinpoints shear into small arcs as they approach the rim. Keep their
// paths outside the shadow and tie their lifetime to the scene clock.
export function infall(c, clock, radius, energy, small) {
  const alpha = c.globalAlpha * energy;
  c.lineCap = "round";
  for (let i = 0; i < (small ? 58 : 124); ++i) {
    const u = (i * .618034 + clock * (.042 + (i % 5) * .008)) % 1;
    const r = 1.008 + 1.47 * (1 - u * u);
    const a = 4.49 * i + u * (1 + 3.4 * u * u);
    const light = Math.sin(u * Math.PI) ** .8;
    c.globalAlpha = alpha * light * (.48 + .37 * Math.sin(9 * i));
    c.strokeStyle = u < .4 ? "#b4caff" : "#ffd6a6";
    c.lineWidth = (.66 + .38 * (i % 3)) / radius;
    c.beginPath();
    c.arc(0, 0, r, a, a + .006 + .092 * u ** 4);
    c.stroke();
  }
}

export function accretion(c, t, strength, small) {
  const tau = 2 * Math.PI;
  const alpha = c.globalAlpha * strength;
  c.globalCompositeOperation = "lighter";
  c.lineCap = "round";
  for (let i = 0; i < (small ? 98 : 240); ++i) {
    const f = (i * .61803399) % 1;
    const r = 1.12 + 2.05 * f ** 2;
    const {angle, light} = orbitLight(r, i * 4.21, t);
    const arc = .045 + .27 * ((i * .413) % 1);
    c.lineWidth = .002 + .005 * (i % 7) / 6;
    c.strokeStyle = light > .42 ? "#fff3cf" : "#ff8648";
    c.globalAlpha = Math.min(1, alpha * (.12 + .5 * light) * (1 - f ** 3));
    c.beginPath();
    for (let j = 0; j <= 10; ++j) {
      const a = angle + j * arc / 10, s = Math.sin(a);
      // Bend the far side into the same arc as the baked emission map.
      const k = Math.max(0, -s);
      const bend = 1 + f * .17;
      c.lineTo(Math.cos(a) * (r - Math.sqrt(k) * (r - bend)),
        s * (.079 * r + k * (bend - .079 * r)));
    }
    c.stroke();
    if (Math.sin(angle) < 0) {
      c.globalAlpha *= .36;
      c.beginPath();
      c.arc(0, 0, 1.01 + f*.12, -angle-arc, -angle);
      c.stroke();
    }
  }
  for (let i = 0; i < 24; i++) {
    const a = i * tau / 24 + t * .28;
    c.globalAlpha = Math.min(1, alpha * (.45 + .24*Math.sin(a*3-t) - .17*Math.cos(a)));
    c.strokeStyle = "#ffe6be";
    c.lineWidth = .009;
    c.beginPath();
    c.arc(0, 0, .997 + .002 * Math.sin(t + a*2), a, a + tau/24);
    c.stroke();
  }
}
