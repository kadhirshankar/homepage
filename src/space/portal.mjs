const tau = Math.PI * 2;
const ramp = (t, a, b) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

function glow(c, x, y, r, tint, opacity, aspect = 1) {
  c.save();
  c.translate(x, y);
  c.scale(1, aspect);
  c.globalAlpha *= opacity;
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.08, tint + "a0");
  g.addColorStop(0.34, tint + "3e");
  g.addColorStop(1, tint + "00");
  c.fillStyle = g;
  c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
}

// The wall is sampled at different depths along a bending tunnel. Slices
// advance in log space, so a ring doubles in size in a fixed time.
function wall(c, img, radius, travel, twist, alpha) {
  const front = Math.floor(travel);
  for (let i = front - 2; i <= front; i++) {
    const z = travel - i;
    const gain = ramp(z, 0, 1) * (1 - ramp(z, 1.56, 2.72));
    if (gain < 0.004) continue;
    const size = radius * 2.45 * Math.pow(2.62, z);
    c.save();
    c.globalAlpha = alpha * gain;
    c.rotate(twist + i * 0.85 + 0.37 * z);
    c.translate(0.036 * size * Math.sin(i * 3.71), -0.024 * size);
    c.drawImage(img, -size, -size, 2 * size, 2 * size);
    c.restore();
  }
}

// Perspective projection through a cylindrical particle field. The tail
// samples an earlier depth along the same trajectory as the leading point.
function streaks(c, field, radius, travel, turn, speed, reach, small) {
  c.lineCap = "round";
  for (let i = 0; i < (small ? 280 : field.length); i++) {
    const [offset, angle, rate, width, power] = field[i];
    const phase = (offset + travel * rate) % 1;
    const z = 1.028 - phase;
    const r = radius / z;
    if (r > reach * 1.55 || phase < 0.018) continue;
    const tail = Math.min(phase, (0.012 + 0.076 * power) * speed * rate);
    const R = radius / (z + tail);
    const a = angle + turn - 0.25 * Math.log(z);
    const b = a - 0.25 * Math.log(1 + tail / z);
    const x = r * Math.cos(a),
      y = r * Math.sin(a);
    const X = R * Math.cos(b),
      Y = R * Math.sin(b);
    const shine = power * ramp(phase, 0, 0.18) * speed;
    const warm = Math.cos(2 * angle - 0.28) > 0.72;
    c.strokeStyle = warm ? "#ffbe8b" : i % 3 ? "#a4dfff" : "#9aabff";
    const size = (0.32 + width * 0.85) * Math.min(2, 0.54 + 0.285 / z);
    c.lineWidth = size;
    c.globalAlpha = shine * 0.65;
    const dx = x - X,
      dy = y - Y;
    const k = (tail / (z + tail)) * 0.069;
    c.beginPath();
    c.moveTo(X, Y);
    c.quadraticCurveTo((x + X) * 0.5 + dy * k, (y + Y) * 0.5 - dx * k, x, y);
    c.stroke();
    if (power > 0.56) {
      c.globalAlpha = shine * 0.65;
      c.strokeStyle = "#fff5e9";
      c.lineWidth = 0.68 * size;
      c.beginPath();
      c.moveTo(x - dx * 0.24 + 0.365 * dy * k, y - dy * 0.24 - 0.365 * dx * k);
      c.lineTo(x, y);
      c.stroke();
    }
  }
}

export function createPortal(images) {
  // Seed once per scene. No per-frame randomness or separate animation clock.
  let seed = 631;
  const next = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const field = Array.from({ length: 560 }, () => [
    next(),
    next() * tau,
    0.57 + 0.7 * next(),
    next(),
    0.12 + 0.86 * next() ** 2,
  ]);
  return function drawPortal(c, portal, width, height, small, opacity = 1) {
    if (!portal) return;
    const { t, body, x, y, radius: r } = portal;
    const intensity =
      opacity * ramp(t, 0.018, 0.176) * (1 - ramp(t, 0.708, 0.9));
    if (intensity < 0.001) return;
    const warp = opacity * ramp(t, 0.112, 0.335) * (1 - ramp(t, 0.605, 0.818));
    const travel = ramp(t, 0.025, 0.855);
    const twist = body * 0.53 + travel * 1.62;
    const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
    if (r * 0.47 > reach) return;
    c.save();
    c.translate(x, y);
    // Cross the near lip before entering the tunnel. Keep the original
    // sky visible outside the opening until it sweeps past the camera.
    const lip = r * Math.pow((1.48 * reach) / r, ramp(t, 0.115, 0.387));
    c.save();
    if (lip < reach) {
      c.beginPath();
      c.arc(0, 0, lip, 0, tau);
      c.clip();
    }
    const shadow = c.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.52);
    shadow.addColorStop(0, "#02051a00");
    shadow.addColorStop(0.43, "#060516b0");
    shadow.addColorStop(1, "#010411");
    c.fillStyle = shadow;
    c.globalAlpha = intensity * (0.2 + warp * 0.75);
    c.fillRect(-x, -y, width, height);
    c.globalCompositeOperation = "lighter";

    if (images.flow && warp > 0.001 && r * 0.82 < reach) {
      c.save();
      c.beginPath();
      c.rect(-x, -y, width, height);
      c.arc(0, 0, r * 0.82, 0, tau);
      c.clip("evenodd");
      wall(c, images.flow, r, travel * 3.85, twist, warp * 0.86);
      c.restore();
    }
    c.restore();
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = intensity;
    if (images.rim) {
      if (t > 0.12 && t < 0.387) {
        c.save();
        c.globalAlpha *=
          0.69 * ramp(t, 0.12, 0.205) * (1 - ramp(t, 0.27, 0.387));
        c.rotate(twist - 0.24);
        const size = lip * 2.4;
        c.drawImage(images.rim, -size, -size, 2 * size, 2 * size);
        c.restore();
      }
      c.save();
      c.rotate(twist);
      const size = r * 2.4;
      c.drawImage(images.rim, -size, -size, 2 * size, 2 * size);
      c.rotate(-0.83 * travel - 0.08);
      c.globalAlpha *= 0.38;
      c.scale(1.037, 0.987);
      c.drawImage(images.rim, -size, -size, 2 * size, 2 * size);
      c.restore();
    } else {
      c.strokeStyle = "#b0dfff";
      c.lineWidth = Math.max(1, r * 0.017);
      c.beginPath();
      c.arc(0, 0, r, 0, tau);
      c.stroke();
    }
    // Light escaping the throat produces horizontal sensor flares.
    const beacon = twist - 0.39;
    for (let j = 0; j < 2; j++) {
      const theta = beacon + j * Math.PI;
      const px = Math.cos(theta) * r,
        py = Math.sin(theta) * r;
      const tint = j ? "#6ebfff" : "#ffa15d";
      const light = (j ? 0.78 : 0.52) * (0.62 + 0.38 * Math.cos(7 * t + 2 * j));
      glow(c, px, py, r * 0.53, tint, light);
      glow(c, px, py, r * 1.85, tint, light, 0.012);
    }
    if (warp > 0.01)
      streaks(c, field, r, travel * 1.68, twist, warp, reach, small);
    c.restore();
  };
}
