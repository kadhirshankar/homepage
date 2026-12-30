// Sample the painted outline once per layout, including the counters in a and d.
export function outline(pixels, width, height) {
  const points = [];
  const solid = i => pixels[i * 4 + 3] >= 128;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      if (solid(i) && !(solid(i - 1) && solid(i + 1) &&
          solid(i - width) && solid(i + width))) points.push({ x, y });
    }
  }
  return points;
}

function trace(canvas, rect) {
  const mask = document.createElement("canvas");
  mask.width = Math.ceil(rect.width);
  mask.height = Math.ceil(rect.height);
  const ctx = mask.getContext("2d");
  if (!ctx) return null;
  ctx.textAlign = "center";
  for (const word of canvas.parentElement.querySelectorAll("h1 span")) {
    const box = word.getBoundingClientRect();
    const style = getComputedStyle(word);
    ctx.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
    ctx.letterSpacing = style.letterSpacing;
    const metrics = ctx.measureText(word.textContent);
    const baseline = (metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
    ctx.fillText(word.textContent, box.left - rect.left + box.width / 2,
      box.top - rect.top + box.height / 2 + (baseline || parseFloat(style.fontSize) * .35));
  }
  const data = ctx.getImageData(0, 0, mask.width, mask.height).data;
  const edge = outline(data, mask.width, mask.height);
  const dots = [];
  const step = Math.max(2, Math.round(rect.width / 304));
  let state = 839;
  const random = () => ((state = (Math.imul(state,1664525)+1013904223) >>> 0) / 4294967296);
  for (let y = 1; y < mask.height; y += step) {
    for (let x = 1; x < mask.width; x += step) {
      const u = x + Math.floor(random()*step), v = y + Math.floor(random()*step);
      if (u >= mask.width || v >= mask.height || data[(v * mask.width + u) * 4 + 3] < 145) continue;
      const seed = Math.floor(random()*311);
      dots.push({ x:u, y:v, dx:0, dy:0, vx:0, vy:0, seed });
    }
  }
  return { edge, dots, left: rect.left, top: rect.top };
}

function ray(ctx, x, y, dx, dy, width, color) {
  const line = ctx.createLinearGradient(x, y, x + dx, y + dy);
  line.addColorStop(0, color);
  line.addColorStop(1, "transparent");
  ctx.strokeStyle = line;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + dx, y + dy);
  ctx.stroke();
}

function render(ctx, { x, y, t, side, color, angle }) {
  if (t < -.2) return;
  const approach = Math.max(0, -t * 5);
  const dx = side * 98, dy = -74;
  x += dx * approach;
  y += dy * approach;
  const power = t < 0 ? (1 - approach) ** 2 : (1 - t / .65) ** 2;
  ctx.globalAlpha = power;
  if (t < 0) ray(ctx, x, y, dx * .64, dy * .64, 1.6, "#fff");
  const r = t < 0 ? 9 : 29;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
  glow.addColorStop(0, "#fff");
  glow.addColorStop(.22, color + "aa");
  glow.addColorStop(1, color + "00");
  ctx.fillStyle = glow;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  if (t < 0) return;
  for (const sign of [-1, 1]) {
    ray(ctx, x, y, 41 * sign, 0, 1.1, "#fff");
    ray(ctx, x, y, 0, 16 * sign, .9, "#fff");
  }
  for (let i = 0; i < 8; i++) {
    const a = angle + i * 2.4;
    const distance = (24 + i * 6) * (1 - Math.exp(-4 * t));
    const u = Math.cos(a), v = Math.sin(a);
    ray(ctx, x + distance * u, y + distance * v, -7 * u, -7 * v, 1.7, i % 2 ? color : "#fff");
  }
}

// Clamp the simulation independently so suspended frames cannot overshoot.
export function spring(dot, dt, pointer) {
  const step = Math.min(.034, dt);
  const x = dot.x - pointer.x, y = dot.y - pointer.y;
  const distance = Math.hypot(x, y);
  const force = Math.max(0, 1 - distance / 96) ** 2 * 64 / Math.max(1, distance);
  const drag = Math.exp(-16 * step);
  dot.vx = (dot.vx + (x * force - dot.dx) * 220 * step) * drag;
  dot.vy = (dot.vy + (y * force - dot.dy) * 220 * step) * drag;
  dot.dx += dot.vx * step;
  dot.dy += dot.vy * step;
}

// A short arc lifts flecks from the real letter outlines toward the disk.
// Drift vanishes at both endpoints, so the path remains anchored as it tilts.
export function lift(x, y, tilt, phase) {
  const length = Math.max(1, Math.hypot(x, y));
  const reach = Math.min(78, length * .48);
  const travel = reach * phase * phase;
  const bend = reach * phase * (1 - phase) * (.52 + tilt);
  return [(travel * x - bend * y) / length, (travel * y + bend * x) / length];
}

function drawLift(ctx, field, focus, disk) {
  const x = disk[0] - field.left, y = disk[1] - field.top;
  const span = Math.max(82, disk[2] * 3.6);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = "#ffd3a1";
  ctx.fillStyle = "#fff4d8";
  for (let i = 0; i < field.edge.length; i += 19) {
    const origin = field.edge[i];
    const dx = x - origin.x, dy = y - origin.y;
    const strength = 1 - Math.abs(dx) / span;
    if (strength <= 0 || dy >= 0) continue;
    const t = (focus.boost * .26 + i * .618034) % 1;
    const [u,v] = lift(dx,dy,focus.tilt,t);
    const [a,b] = lift(dx,dy,focus.tilt,Math.max(0,t-.06));
    ctx.globalAlpha = strength * focus.energy * Math.sin(t * Math.PI);
    ctx.beginPath();
    ctx.moveTo(origin.x+a, origin.y+b);
    ctx.lineTo(origin.x+u, origin.y+v);
    ctx.stroke();
    ctx.fillRect(origin.x+u, origin.y+v, 1.4, 1.4);
  }
  ctx.restore();
}

export function signature(stage, on, enabled) {
  const select = stage.querySelector("#name-mode");
  let canvas, ctx, text, field, mode, age = 0, flights = [], last = 0;
  let pointer = { x:-500, y:-500 }, idle = 0, introduced = false;
  const leave = () => { if (pointer.x >= 0) idle = 0; pointer = { x:-500, y:-500 }; };
  const invalidate = () => { field = null; idle = 0; };
  on(window, "resize", invalidate);
  on(window, "blur", leave);
  if (document.fonts) on(document.fonts, "loadingdone", invalidate);
  on(stage, "pointerleave", leave);
  on(stage, "pointercancel", leave);
  on(stage, "pointerup", e => { if (e.pointerType !== "mouse") leave(); });
  function move(event, burst) {
    if (!field || !enabled() || event.target.closest?.("button, a, select, header, dialog")) {
      leave();
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    if (x < 0 || x > rect.width || y < 0 || y > rect.height) return leave();
    const side = pointer.x > x ? 1 : -1;
    pointer = { x, y };
    idle = 0;
    if (burst && event.pointerType !== "mouse") leave();
    if (!burst && event.timeStamp - last < 65) return;
    last = event.timeStamp;
    for (const offset of burst ? [0, -1, 1] : [0]) {
      let nearest, min = 76 ** 2;
      for (const point of field.edge) {
        const d = (point.x - x - offset * 36) ** 2 + (point.y - y) ** 2;
        if (d < min) { nearest = point; min = d; }
      }
      if (nearest) flights.push({ ...nearest, t: -.2 - Math.abs(offset) * .09,
        side: Math.sign(offset) || side, angle: Math.random() * 6.28,
        color: offset ? "#ffce89" : "#93d6ff" });
      if (flights.length > 14) flights.shift();
    }
  }
  on(stage, "pointermove", e => move(e, false), { passive:true });
  on(stage, "click", e => {
    if (e.detail && !window.getSelection()?.toString()) move(e, true);
  });
  let lifting = false;
  return (dt, focus, disk) => {
    const open = enabled() && stage.classList.contains("home");
    if (select.hidden === open) select.hidden = !open;
    const next = open && select.value !== "type" && stage.querySelector("#stardust");
    if (canvas !== next || mode !== select.value) {
      if (text) text.style.removeProperty("opacity");
      if (canvas) canvas.width = 0;
      canvas = next;
      mode = select.value;
      ctx = canvas && canvas.getContext("2d");
      text = canvas && canvas.parentElement.querySelector("h1");
      invalidate();
      leave();
      flights = [];
      age = introduced ? 2 : 0;
    }
    const active = !!disk && (focus?.energy ?? 0) > .01;
    if (!ctx || !text || (!active && !lifting && idle > 1.4 && age > 1.5 && !flights.length)) return;
    lifting = active;
    if (!field) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const scale = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.ceil(rect.width * scale);
      canvas.height = Math.ceil(rect.height * scale);
      ctx.scale(scale, scale);
      field = trace(canvas, rect);
      if (!field?.dots.length) {
        text.style.removeProperty("opacity");
        ctx = null;
        return;
      }
      introduced = true;
    }
    age += Math.min(dt, .06);
    idle += dt;
    const net = mode === "constellation";
    const gather = Math.max(0, 1 - age / 1.18) ** 3;
    text.style.opacity = String((net ? .72 : .97) - gather * .23);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#edf8ff";
    ctx.strokeStyle = "#c5e5ff";
    ctx.lineWidth = .8;
    let prev;
    for (const dot of field.dots) {
      spring(dot, dt, pointer);
      const {x,y,seed} = dot;
      const px = x + dot.dx + Math.cos(seed) * gather * (seed % 110);
      const py = y + dot.dy + Math.sin(seed) * gather * (seed % 84);
      const hot = Math.abs(dot.dx) + Math.abs(dot.dy) > 1;
      if (net && seed % 7 && !hot) continue;
      const size = seed % 7 === 0 ? 1.8 : 1;
      ctx.globalAlpha = hot || net ? .94 : .27 + .54 * gather;
      ctx.fillRect(px, py, size, size);
      if (seed % 7 === 0 && (hot || net)) {
        ctx.globalAlpha = .36;
        ctx.beginPath();
        ctx.moveTo(px, py);
        if (hot && Math.hypot(pointer.x-px,pointer.y-py) < 104)
          ctx.lineTo(pointer.x,pointer.y);
        if (prev && Math.hypot(px-prev[0], py-prev[1]) < 29)
          ctx.lineTo(prev[0],prev[1]);
        ctx.stroke();
        prev = [px,py];
      }
    }
    if (active) drawLift(ctx, field, focus, disk);
    ctx.globalCompositeOperation = "lighter";
    flights = flights.filter(f => (f.t += dt) < .65);
    for (const flight of flights) render(ctx, flight);
    ctx.globalCompositeOperation = "source-over";
  };
}
