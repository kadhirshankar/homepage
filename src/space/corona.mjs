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
    fringe ??= spicules(makeLayer);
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
    for (const speed of [0.036, -0.017]) {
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
