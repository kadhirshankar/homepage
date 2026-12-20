// The entire sky runs on the scene's active clock. There are no callbacks
// to catch up when a tab becomes visible or motion is switched back on.
export function scintillation(time, phase, rate) {
  const t = time * rate + phase;
  const slow = 0.5 + 0.5 * Math.sin(t);
  const glint = Math.max(0, Math.cos(1.81 * t + phase)) ** 6;
  return 0.11 + slow * 0.51 + glint * (0.21 + 0.17 * slow);
}

// One meteor per window. Vary the entry, heading and duration separately.
// Draw in sky coordinates before the planets so the streak can pass behind them.
export function meteorAt(time, w, h) {
  if (time < 1.85) return null;
  const index = Math.floor((time - 1.85) / 11);
  const vary = (n) => (index * n) % 1;
  const elapsed = time - 1.85 - index * 11 - 3.7 * vary(0.618034);
  const duration = 1.24 + vary(0.376) * 0.52;
  if (elapsed <= 0 || elapsed >= duration) return null;
  const u = elapsed / duration;
  const portrait = w < h;
  const left = index % 3 !== 1;
  const angle = 0.33 + vary(0.341) * 0.39 + (portrait ? 0.22 : 0);
  const heading = left ? Math.PI - angle : angle;
  const x = (left ? 0.93 - 0.16 * vary(0.127) : 0.44) * w;
  const y = ((portrait ? 0.305 : 0.132) + vary(0.447) * 0.31) * h;
  const span = Math.min(
    w * (portrait ? 0.74 : 0.39),
    h * 0.82,
    ((left ? x : w - x) - 0.04 * w) / Math.abs(Math.cos(heading)),
    (h * 0.93 - y) / Math.sin(heading),
  );
  const distance = span * (1.15 * u - 0.15 * u * u);
  return {
    x: x + Math.cos(heading) * distance,
    y: y + Math.sin(heading) * distance,
    heading,
    length: span * Math.min(u, 0.39) * (1 - u ** 3),
    intensity: Math.sin(Math.PI * u ** 0.82) ** 1.65,
  };
}

export function drawMeteor(ctx, meteor, halo) {
  if (!meteor) return;
  const { x, y, heading, length, intensity } = meteor;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading);
  ctx.globalCompositeOperation = "lighter";
  const trail = ctx.createLinearGradient(-length, 0, 0, 0);
  trail.addColorStop(0, "#6796ff00");
  trail.addColorStop(0.53, "#90c0ff46");
  trail.addColorStop(0.94, "#cde5ffd4");
  trail.addColorStop(1, "#fffdf5");
  ctx.fillStyle = trail;
  for (const width of [4.6, 1.5, 0.65]) {
    ctx.globalAlpha = intensity * (width > 2 ? 0.07 : width > 1 ? 0.24 : 1);
    ctx.beginPath();
    ctx.moveTo(-length, 0);
    ctx.lineTo(0, width);
    ctx.lineTo(0, -width);
    ctx.fill();
  }
  halo(ctx, -6, 0, 17, "#82bdff", 0.42, 0.32);
  halo(ctx, 0, 0, 9, "#add5ff", 0.63);
  halo(ctx, 0, 0, 3.5, "#fffcf0", 1);
  ctx.restore();
}
