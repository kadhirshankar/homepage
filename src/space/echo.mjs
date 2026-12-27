// Light travels across the existing dust lanes. Only the small illuminated
// patch is composited, independent of the viewport and device pixel ratio.
export function wave(age, reach) {
  if (age < 0 || age >= 2.6) return null;
  const u = age / 2.6;
  return {
    radius: reach * (1 - (1 - u) ** 2),
    power: Math.min(1, age * 8) * (1 - u * u) ** 2,
  };
}

export function echoField(makeLayer) {
  let tile, focus, pulse;
  function expose(c, sky, box, x, y, radius, intensity, edge) {
    if (intensity < 0.005) return;
    if (!tile) {
      tile = makeLayer();
      tile.width = tile.height = 512;
    }
    const g = tile.getContext("2d");
    const [left, top, width, height] = box;
    const scale = 256 / radius;
    g.clearRect(0, 0, 512, 512);
    g.drawImage(sky, 256 + (left - x) * scale, 256 + (top - y) * scale,
      width * scale, height * scale);
    g.globalCompositeOperation = "destination-in";
    const mask = g.createRadialGradient(256, 256, 0, 256, 256, 256);
    if (edge > 0) {
      mask.addColorStop(Math.max(0, edge - 0.38), "#0000");
      mask.addColorStop(edge, "#000");
    } else {
      mask.addColorStop(0, "#000");
      mask.addColorStop(0.54, "#0006");
    }
    mask.addColorStop(1, "#0000");
    g.fillStyle = mask;
    g.fillRect(0, 0, 512, 512);
    g.globalCompositeOperation = "source-over";
    c.save();
    c.globalCompositeOperation = "screen";
    c.globalAlpha = intensity;
    c.drawImage(tile, x - radius, y - radius, 2 * radius, 2 * radius);
    c.restore();
  }
  function draw(c, sky, box, input, dt, w, h, twinkle) {
    if (!input) {
      pulse = focus = undefined;
      return;
    }
    const reach = Math.min(420, Math.min(w, h) * 0.61);
    if (input.trigger && input.trigger !== pulse?.origin)
      pulse = { origin: input.trigger, age: 0 };
    if (input.hover && !focus) focus = { ...input.hover, power: 0 };
    if (focus) {
      const easing = 1 - Math.exp(-dt * 13);
      if (input.hover) {
        focus.x += easing * (input.hover.x - focus.x);
        focus.y += easing * (input.hover.y - focus.y);
      }
      focus.power += (Number(!!input.hover) - focus.power) * easing * 0.52;
      expose(c, sky, box, focus.x, focus.y, reach * 0.53, focus.power * 0.58, 0);
      if (!input.hover && focus.power < 0.01) focus = undefined;
    }
    if (!pulse) return;
    pulse.age += dt;
    const ring = wave(pulse.age, reach);
    if (!ring) {
      if (input.trigger === pulse.origin) input.trigger = null;
      pulse = undefined;
      return;
    }
    const { x, y } = pulse.origin;
    const { radius, power } = ring;
    const extent = radius + 42;
    expose(c, sky, box, x, y, extent, power, radius / extent);
    twinkle(c, x, y, 2.7, power * Math.exp(-pulse.age * 2.8), "#ffe2bf");
    // Fixed stellar positions, briefly resolved by the advancing wave.
    for (let i = 1; i <= 260; i++) {
      const d = reach * Math.sqrt(i / 260);
      const offset = (d - radius) / 38;
      if (Math.abs(offset) >= 1) continue;
      const a = i * 2.39996 + Math.sin(i * 91) * 0.64;
      const strength = power * (1 - offset * offset) ** 2;
      twinkle(c, x + d * Math.cos(a), y + d * Math.sin(a),
        i % 9 ? 0.56 : 1.27, strength, i % 7 ? "#afcfff" : "#ffd3a3");
    }
  }
  function light(x, y) {
    if (!focus) return 0;
    const d = ((x - focus.x) ** 2 + (y - focus.y) ** 2) / 19600;
    return focus.power * Math.max(0, 1 - d) ** 2;
  }
  return { draw, light };
}
