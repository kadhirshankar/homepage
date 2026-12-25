import { inclination, sunlight, sunDistance } from "./sphere.mjs";

const { sin, cos, PI } = Math;

// A curtain of light, sampled along the polar arc. The foot of each ray
// follows the magnetic oval. Long rays fade with altitude.
function curtain(makeLayer, seed) {
  const layer = makeLayer();
  layer.width = 1440;
  layer.height = 240;
  const c = layer.getContext("2d");
  const frame = c.createImageData(layer.width, layer.height);
  for (let i = 0; i < layer.width; i++) {
    const u = (i / layer.width - 0.5) * 1.22;
    const phase = 21 * u + 1.65 * sin(15 * u + seed) + 0.65 * sin(37 * u);
    const base = 153 + 12 * sin(phase) + 4 * cos(3 * phase + seed) +
      2 * sin(19 * phase) + 1.6 * sin(23 * phase) + 1520 * (1 - cos(u));
    const span = 18 + 17 * (1 + sin(phase - 1)) + 6 * sin(phase * 4);
    const strength = Math.max(0, 1 - (u / 0.609) ** 2) ** 2 *
      (0.74 + 0.21 * sin(phase * 1.17) + 0.13 * cos(phase * 13) +
        0.09 * sin(i * 2.21) + 0.1 * sin(i * 0.637));
    for (let j = 0; j < layer.height; j++) {
      const altitude = base - j;
      const a = Math.exp(-Math.abs(altitude) / (altitude < 0 ? 5 : span)) * strength;
      const top = Math.min(1, Math.max(0, altitude / 83));
      const k = 4 * (j * layer.width + i);
      frame.data[k] = 27 + 86 * top;
      frame.data[k + 1] = 255 - 181 * top;
      frame.data[k + 2] = 157 + 98 * top;
      frame.data[k + 3] = a * 213;
    }
  }
  c.putImageData(frame, 0, 0);
  return layer;
}

export function polarLights(makeLayer) {
  let ribbons;
  return (c, r, t, interactive) => {
    if (!ribbons) ribbons = [curtain(makeLayer, 0), curtain(makeLayer, 1.8)];
    c.save();
    c.scale(r, r);
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 2; i++) {
      c.save();
      c.rotate(0.035 + i * 0.043 + 0.049 * sin(t * 0.147 + i * 2.5));
      c.globalAlpha *= (interactive ? 1 : 0.75) * (0.65 + 0.24 * sin(t * 0.62 + i * 2.8));
      c.drawImage(ribbons[i], -0.57, -1.089 - i * 0.009, 1.14, 0.149);
      c.restore();
    }
    c.restore();
  };
}

// Outer satellites travel more slowly. The sign of depth places each
// moon behind the rings or in front, and the planet can eclipse it.
export function satellite(t, radius, phase, tilt = inclination) {
  const angle = phase + t * 0.335 / radius ** 1.5;
  const x = radius * cos(angle);
  const y = radius * sin(angle) * tilt;
  const z = radius * sin(angle) * Math.sqrt(1 - tilt * tilt);
  const sun = sunlight(x, y, z) / sunDistance;
  const distance = Math.sqrt(Math.max(0, radius * radius - sun * sun));
  const light = sun >= 0 ? 1 : Math.max(0.09, Math.min(1, (distance - 0.89) / 0.22));
  return { x, y, z, light };
}

// The same short storm illuminates the inner cloud, then the surrounding
// haze. Restrict it to a dark longitude and let it drift with the globe.
export function storm(c, r, t, turn, halo) {
  const cycle = (t + 6.4) % 10.7;
  if (cycle > 2.2 || r < 18) return;
  const intensity = 0.46 * Math.sin(PI * cycle / 2.2) ** 2 *
    (0.5 + 0.5 * Math.sin(5.6 * cycle) ** 2);
  const lon = 0.58 + cycle * 0.035 - turn;
  if (cos(lon) < 0.2) return;
  const x = 0.77 * sin(lon) * r;
  const y = r * (0.53 + 0.2 * cos(lon));
  halo(c, x, y, r * 0.15, "#919fff", intensity, 0.64);
  halo(c, x, y, r * 0.046, "#dbeaff", intensity, 0.59);
}

// Two arcs of ice left by a fractured moon. Draw the far pass first so
// shards disappear behind the ocean world as they circle its axis.
export function iceBelt(c, r, time, front, moon, distance) {
  const fade = Math.min(1, Math.max(0, (0.26 - r / distance) * 8));
  if (fade === 0) return;
  c.save();
  c.rotate(0.53);
  const alpha = c.globalAlpha * fade;
  for (let i = 0; i < 310; i++) {
    const scatter = sin(i * 75.13) * cos(i * 13.4);
    const orbit = 1.53 + 0.22 * scatter;
    const phase = i * 2.39996 + 0.35 * sin(i * 2.39996 * 2);
    const theta = phase + time * 0.22 / orbit ** 1.5;
    const z = sin(theta);
    if ((z >= 0) !== front) continue;
    const size = 0.35 + r * (i % 43 === 0 ? 0.049 : 0.018 * (1 - Math.abs(scatter)) ** 3);
    const x = r * orbit * cos(theta);
    const y = r * (orbit * 0.29 * z + scatter * 0.11);
    c.globalAlpha = alpha * (i % 43 ? 0.31 + 0.31 * cos(2 * theta) : 0.92);
    if (size > 2) {
      c.drawImage(moon, x - size, y - size, size * 2, size * 2);
    } else {
      c.fillStyle = i % 3 ? "#b9eaff" : "#609efd";
      c.fillRect(x, y, size, size);
    }
  }
  c.restore();
}
