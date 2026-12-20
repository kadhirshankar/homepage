import { deepSpace } from "./worlds.mjs";
import { drawMeteor, meteorAt, scintillation } from "./sky.mjs";
import { createPortal } from "./portal.mjs";
import { cameraPath, SUN_ANGLE } from "./flight.mjs";
export function Cosmos(surface, makeLayer, imgs) {
  const ctx = surface.getContext("2d", { alpha: true }),
    sky = makeLayer(),
    lens = makeLayer();
  let w = 0,
    h = 0,
    ratio = 1,
    hand = false,
    ux = 0,
    uy = 0,
    seed = 521176,
    stars = [],
    lastView,
    trace = 0,
    seconds = 0,
    rotation = 0,
    skyWidth = 0,
    skyHeight = 0;
  const route = cameraPath();
  let followingScroll = false, lastSeek = -1;
  const drawPortal = createPortal(imgs);
  const drawWorlds = deepSpace(makeLayer, halo);
  let fadingPortal,
    remaining = 0;
  const pi = Math.PI,
    sin = Math.sin,
    cos = Math.cos,
    random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
    mix = (a, b, u) => a + (b - a) * u;
  function halo(c, x, y, r, color, opacity = 1, ratio = 1) {
    c.save();
    c.translate(x, y);
    c.scale(1, ratio);
    c.globalAlpha *= opacity;
    c.globalCompositeOperation = "lighter";
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, color);
    g.addColorStop(0.16, color + "8e");
    g.addColorStop(0.44, color + "38");
    g.addColorStop(1, color + "00");
    c.fillStyle = g;
    c.fillRect(-r, -r, 2 * r, 2 * r);
    c.restore();
  }
  function dot(c, x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, 2 * pi);
    c.fillStyle = color;
    c.fill();
  }
  function sparkle(c, x, y, r, amp = 1, col = "#b9d7ff") {
    c.save();
    c.globalAlpha *= amp;
    halo(c, x, y, 12 * r, col, 0.27);
    halo(c, x, y, 4 * r, col, 0.54);
    halo(c, x, y, r * 14, col, 0.8, 0.04);
    halo(c, x, y, r * 0.68, col, 0.74, 13);
    dot(c, x, y, r, "#fff");
    c.restore();
  }
  // Reuse the two stellar glows. Only intensity and scale change each frame.
  const glints = new Map();
  function twinkle(c, x, y, radius, brightness, color) {
    if (!glints.has(color)) {
      const sprite = makeLayer();
      sprite.width = sprite.height = 64;
      sparkle(sprite.getContext("2d"), 32, 32, 2, 1, color);
      glints.set(color, sprite);
    }
    const d = 16 * radius;
    c.globalAlpha = brightness;
    c.drawImage(glints.get(color), x - d, y - d, d * 2, d * 2);
    c.globalAlpha = 1;
  }
  function makeSun() {
    lens.width = 1100;
    lens.height = 700;
    let c = lens.getContext("2d");
    c.translate(550, 350);
    halo(c, 0, 0, 490, "#ee7440", 0.24, 0.63);
    halo(c, 0, 0, 196, "#ff9743", 0.52);
    halo(c, 0, 0, 74, "#ffde87", 0.82);
    c.save();
    c.rotate(0.4);
    for (let i = 0; i < 68; i++) {
      c.rotate(pi / 68);
      halo(
        c,
        0,
        0,
        32 + random() ** 4 * 100,
        "#ffce97",
        0.14,
        random() * 0.023 + 0.011,
      );
    }
    c.restore();
    halo(c, 0, 0, 540, "#ffaf6e", 0.56, 0.006);
    halo(c, 0, 0, 240, "#ffc678", 0.52, 0.036);
    halo(c, 0, 0, 33, "#fff3e2", 1);
    dot(c, 0, 0, 8, "#fffffd");
  }
  function space() {
    skyWidth = w + 90;
    skyHeight = h + 90;
    sky.width = skyWidth * ratio;
    sky.height = skyHeight * ratio;
    const c = sky.getContext("2d");
    c.scale(ratio, ratio);
    c.globalAlpha = hand ? 0.34 : 0.295;
    if (imgs.nebula) c.drawImage(imgs.nebula, 0, 0, skyWidth, skyHeight);
    c.globalAlpha = 1;
    seed = 82402;
    let count = Math.min(79000, Math.round(skyWidth * skyHeight * 0.016));
    for (let i = 0; i < count; i++) {
      const a = random(),
        b = random(),
        x = a * skyWidth,
        y = b * skyHeight,
        d = Math.exp(-Math.abs(b - 0.54 + 0.59 * (a - 0.61)) * 12);
      if (random() > 0.22 + 0.65 * d) continue;
      const m = random() ** 8,
        rad = (0.19 + 0.61 * m) * (hand ? 0.93 : 1),
        clr =
          random() < 0.13 ? "#ffdac1" : random() < 0.4 ? "#a5bcff" : "#e6f6ff";
      c.globalAlpha =
        (0.103 + random() * 0.57) * (0.6 + m * 0.44) * (0.7 + 0.3 * a);
      dot(c, x, y, rad, clr);
      if (m > 0.84) {
        halo(c, x, y, 3.8, clr, 0.28);
        if (m > 0.985) sparkle(c, x, y, rad, 0.67, clr);
      }
    }
    c.globalAlpha = 1;
    const wash = c.createLinearGradient(
      0,
      0,
      hand ? 0 : skyWidth,
      hand ? skyHeight : 0,
    );
    wash.addColorStop(0, "#00000099");
    wash.addColorStop(0.27, "#00000062");
    wash.addColorStop(0.56, "#00000004");
    wash.addColorStop(1, "#00000000");
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = wash;
    c.fillRect(0, 0, skyWidth, skyHeight);
    c.globalCompositeOperation = "source-over";
    for (let i = 0; i < 52000; i++) {
      const x = random(),
        y = random(),
        g = Math.abs(
          y -
            0.54 +
            0.59 * (x - 0.61) +
            0.032 * sin(x * 12) +
            0.017 * cos(x * 22),
        );
      if (random() > 0.73 * Math.exp(-g * 16) * x) continue;
      c.globalAlpha = random() * 0.27;
      dot(c, x * skyWidth, y * skyHeight, random() * 0.47 + 0.12, "#ffe8cd");
    }
    c.globalAlpha = 1;
    stars = [];
    for (let i = 0; i < (hand ? 72 : 172); i++) {
      stars.push([
        random() * w,
        random() * h,
        0.38 + random() ** 2 * 0.79,
        random() * 6.28,
        0.72 + random() * 1.8,
        random() > 0.82 ? "#ffd3a3" : "#afcfff",
      ]);
    }
  }
  // The rust world is a real sphere. Cache the ray/sphere intersections, UVs and
  // lighting. Only the longitude offset changes when the surface turns.
  const globes = new Map();
  let detail = imgs.rust.width > 2000 ? 1000 : 672;
  let approachingRust = false;
  function seek(pose) {
    followingScroll = true;
    if (lastView !== pose[6]) lastSeek = seconds;
    remaining = 0;
    approachingRust = pose[2][4] > 0.02 && pose[2][2] > 0.04 * w;
    route.seek(pose);
  }
  function go(view, instant) {
    followingScroll = false;
    if (!instant && route.portal && route.portal.t < 0.87) {
      fadingPortal = route.portal;
      remaining = 0.14;
    } else if (instant) remaining = 0;
    approachingRust = view === 2 || view === 10;
    route.go(view, instant);
  }
  function globe(res) {
    if (globes.has(res)) return globes.get(res);
    const globe = makeLayer(),
      map = makeLayer();
    const W = Math.min(imgs.rust.width, res <= 224 ? 768 : 3072),
      H = W / 2;
    map.width = W;
    map.height = H;
    const mc = map.getContext("2d", { willReadFrequently: true });
    mc.drawImage(imgs.rust, 0, 0, W, H);
    const texture = mc.getImageData(0, 0, W, H).data;
    map.width = map.height = 1;
    globe.width = globe.height = res;
    const gc = globe.getContext("2d"),
      buf = gc.createImageData(res, res),
      out = buf.data;
    const offset = new Int32Array(res * res),
      shade = new Uint16Array(res * res),
      glow = new Uint8Array(res * res);
    const lim = [],
      tilt = 0.18;
    // Divide the costly latitude and lighting calculations over the approach.
    function prepare(rows) {
      const end = Math.min(res, lim.length + rows);
      for (let y = lim.length; y < end; y++) {
        const v = ((y + 0.5) * 2) / res - 1,
          half = Math.sqrt(1 - v * v),
          lo = Math.max(0, Math.floor(((1 - half) * res) / 2));
        lim.push([y * res + lo, y * res + res - lo]);
        for (let x = lo; x < res - lo; x++) {
          const u = ((x + 0.5) * 2) / res - 1,
            z = Math.sqrt(Math.max(0, 1 - u * u - v * v)),
            i = y * res + x;
          const lon = Math.atan2(u * cos(tilt) + v * sin(tilt), z);
          const lat = Math.asin(
            Math.max(-1, Math.min(1, v * cos(tilt) - u * sin(tilt))),
          );
          const U = Math.floor((0.5 + lon / (2 * pi)) * W),
            V = Math.min(H - 1, Math.floor((0.5 + lat / pi) * H));
          const light = -0.894 * u - 0.417 * v - 0.117 * z,
            haze = Math.max(0, 0.45 + light) * (1 - z) ** 2.42;
          offset[i] = (V * W + U) * 4;
          shade[i] = Math.round(
            (0.042 + 1.036 * Math.max(0, light + 0.024) ** 0.69 + 0.13 * haze) *
              256,
          );
          glow[i] = Math.round(108 * haze);
          out[i * 4 + 3] = Math.min(
            255,
            Math.max(
              0,
              Math.round((0.5 + ((1 - Math.hypot(u, v)) * res) / 2) * 255),
            ),
          );
        }
      }
      return lim.length === res;
    }
    let last = -1;
    function spin(angle) {
      prepare(res);
      const col = ((Math.round((angle * W) / (2 * pi)) % W) + W) % W;
      if (last === col) return globe;
      last = col;
      // Wrap each longitude within its own texture row, including at ±180°.
      let d = col * 4,
        span = W * 4;
      for (const [first, end] of lim)
        for (let i = first; i < end; i++) {
          const ptr = offset[i],
            j = ptr + d - ((ptr % span) + d >= span ? span : 0);
          const gain = shade[i],
            air = glow[i],
            at = i * 4;
          out[at] = ((texture[j] * gain) >> 8) + air + 4;
          out[at + 1] = ((texture[j + 1] * gain) >> 8) + ((air * 139) >> 8) + 6;
          out[at + 2] = ((texture[j + 2] * gain) >> 8) + ((air * 95) >> 8) + 11;
        }
      gc.putImageData(buf, 0, 0);
      return globe;
    }
    spin.prepare = prepare;
    globes.set(res, spin);
    return spin;
  }
  // Several distances share one vanishing point. Distant dust hardly
  // moves while foreground pinpoints sweep past during the approach.
  let drift = [];
  function populateDepth() {
    const count = Math.min(1550, Math.round((w * h) / 970) + 260);
    drift = Array.from({ length: count }, () => [
      random(),
      random(),
      0.24 + random() ** 2 * 1.84,
      random() ** 1.3,
      0.4 + random() * 0.65,
    ]);
  }
  function depthStars(c, pose, previous, dt) {
    const [x, y, , z] = pose;
    const [x0, y0, , z0] = previous;
    const shutter = dt > 0 ? Math.min(1.5, 0.03 / dt) : 0;
    const travel = Math.min(
      1,
      Math.hypot(x - x0, y - y0, z - z0) * shutter * 31,
    );
    c.save();
    c.lineCap = "round";
    c.fillStyle = "#eaf2ff";
    for (const [u, v, range, brightness, width] of drift) {
      const extent = Math.expm1(z * range);
      const factor = z > 0 ? extent / z : range;
      const px = (u + (u - 0.5) * extent + x * factor) * w;
      const py = (v + (v - 0.5) * extent + y * factor) * h;
      if (px < -80 || py < -80 || px > w + 80 || py > h + 80) continue;
      const light = 0.05 + brightness * 0.32 + travel * 0.48;
      if (travel > 0.015) {
        const oldExtent = Math.expm1(z0 * range);
        const oldFactor = z0 > 0 ? oldExtent / z0 : range;
        const dx =
          (px - (u + (u - 0.5) * oldExtent + x0 * oldFactor) * w) * shutter;
        const dy =
          (py - (v + (v - 0.5) * oldExtent + y0 * oldFactor) * h) * shutter;
        const len = Math.hypot(dx, dy);
        if (len > 0.78) {
          const fade = light * travel * width * 0.78;
          c.lineWidth = width;
          c.strokeStyle = brightness > 0.88 ? "#ffddbe" : "#c8dcff";
          for (let part = 0; part < 3; part++) {
            c.globalAlpha = fade * (1 - part * 0.31);
            c.beginPath();
            c.moveTo(px - (dx * part) / 3, py - (dy * part) / 3);
            c.lineTo(px - (dx * (part + 1)) / 3, py - (dy * (part + 1)) / 3);
            c.stroke();
          }
        }
      }
      c.globalAlpha = light;
      const side = width * (0.95 + 0.98 * travel + 0.45 * z);
      c.fillRect(px - side / 2, py - side / 2, side, side);
    }
    c.restore();
  }

  // Grade the radiance map once for each featured star. A single texture
  // contains the granulation and the transparent loops above the surface.
  const discs = new Map();
  function stellarSurface(i) {
    if (i === 4) return imgs.flare;
    if (discs.has(i)) return discs.get(i);
    const layer = makeLayer(),
      n = Math.min(imgs.flare.width, 1320);
    layer.width = layer.height = n;
    const c = layer.getContext("2d", { willReadFrequently: true });
    c.drawImage(imgs.flare, 0, 0, n, n);
    const data = c.getImageData(0, 0, n, n),
      p = data.data;
    for (let j = 0; j < p.length; j += 4) {
      if (!p[j + 3]) continue;
      const r = p[j],
        g = p[j + 1],
        b = p[j + 2];
      if (i === 3) {
        p[j] = 0.62 * b + 0.45 * g;
        p[j + 1] = 0.65 * g + 0.31 * r + 0.09 * b;
        p[j + 2] = r * 1.1;
      } else {
        p[j] = r * 1.13;
        p[j + 1] = 0.56 * g + 0.29 * b;
        p[j + 2] = 0.38 * b + 0.2 * g;
      }
    }
    c.putImageData(data, 0, 0);
    discs.set(i, layer);
    return layer;
  }
  function star(c, body, i, t, hovered) {
    const [x, y, r, , opacity] = body;
    if (opacity <= 0.005) return;
    const tint = ["#8ec4ff", "#ffc48a", "#ff9876"][i - 3];
    const blend = Math.min(1, Math.max(0, (r - 2) / 13));
    c.save();
    c.globalAlpha = opacity;
    if (blend > 0 && imgs.flare) {
      c.save();
      c.translate(x, y);
      c.globalAlpha *= blend;
      halo(c, 0, 0, r * 2.63, tint, 0.27);
      halo(c, 0, 0, r * 1.84, tint, 0.39);
      c.rotate((i - 4) * 1.174 + t * 0.0021);
      c.drawImage(stellarSurface(i), -1.5 * r, -1.5 * r, 3 * r, 3 * r);
      c.globalCompositeOperation = "lighter";
      const intensity = 0.11 + 0.025 * sin(t * 1.18 + i);
      halo(c, 0, 0, r * 1.9, tint, intensity);
      for (let j = 0; j < 5; j++) {
        const a = j * 2.4 + i * 2.2;
        halo(
          c,
          r * cos(a),
          r * sin(a),
          r * 0.382,
          tint,
          0.16 + 0.057 * sin(t * 0.861 + j),
        );
      }
      c.restore();
    }
    if (blend < 1) {
      const s =
        Math.min(3.4, r) *
        (hand ? 1.14 : 1.38) *
        (hovered ? 1.64 : 1) *
        (0.994 + 0.064 * sin(t * 1.6 + i * 2));
      sparkle(c, x, y, s, 1 - blend, tint);
      halo(c, x, y, s * 24, tint, 0.115 * (1 - blend));
    }
    c.restore();
  }
  function size(width, height, dpr, small, preserve = false) {
    w = Math.max(1, width);
    h = Math.max(1, height);
    hand = small;
    ratio = Math.min(dpr, 2, Math.sqrt(3850000 / (w * h)));
    surface.width = Math.round(w * ratio);
    surface.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    space();
    populateDepth();
    makeSun();
    route.size(w, h, hand, preserve);
    lastView = undefined;
  }
  function draw(
    dt,
    moveX = 0,
    moveY = 0,
    active = -1,
    animate = true,
    camera,
    preview = false,
  ) {
    const c = ctx;
    const transitionTime = Math.min(0.22, dt);
    dt = Math.min(0.085, dt);
    if (!animate) {
      moveX = 0;
      moveY = 0;
      ux = 0;
      uy = 0;
    } else {
      seconds += dt;
    }
    const t = seconds;
    ux += (moveX - ux) * (1 - Math.exp(-dt * 4.5));
    uy += (moveY - uy) * (1 - Math.exp(-dt * 4.5));
    const state = route.step(transitionTime, animate);
    const view = state[6];
    const [panX, panY, zoom] = view;
    const sw = skyWidth * zoom,
      sh = skyHeight * zoom;
    c.clearRect(0, 0, w, h);
    c.save();
    if (camera) {
      const { scale, px, py, turn } = camera;
      c.translate(w / 2 + px, h / 2 + py);
      c.scale(scale, scale);
      c.translate(-w / 2, -h / 2);
      rotation = turn || 0;
    } else rotation = 0;
    c.drawImage(
      sky,
      (w - sw) / 2 + w * panX * 0.124 - ux * 4 + sin(t * 0.032) * 13,
      (h - sh) / 2 + h * panY * 0.124 - uy * 4 + cos(t * 0.033) * 8,
      sw,
      sh,
    );
    // Scroll position can jump a full screen in one paint. Keep the depth
    // projection, reserving the shutter trails for deliberate flights.
    depthStars(c, view, lastView ?? view, animate && !followingScroll ? transitionTime : 0);
    lastView = view;
    for (const [x, y, r, f, s, col] of stars) {
      const depth = r * r;
      const xx = (x - w / 2) * zoom + w / 2 + panX * w * 0.167
        - ux * r * 8 + sin(t * 0.064) * (12 + depth * 21);
      const yy = (y - h / 2) * zoom + h / 2 + panY * h * 0.167
        - uy * r * 8 + sin(t * 0.049) * (4 + depth * 10);
      const alpha = scintillation(t, f, s);
      if (r > 1.024) twinkle(c, xx, yy, r * (0.66 + 0.47 * alpha), alpha, col);
      else {
        c.globalAlpha = alpha;
        dot(c, xx, yy, r * (0.82 + 0.36 * alpha), col);
        c.globalAlpha = 1;
      }
    }
    if (!route.moving && t - lastSeek > 0.24)
      drawMeteor(c, meteorAt(t, w, h), halo);
    const portal = route.portal;
    const positions = state.map(([x, y, r, k, op], i) => {
      const drift = portal?.body === i ? portal.drift : 1;
      const d = followingScroll ? 0 : [11, 14, 8, 5, 6, 5, 0, 9, 4][i] * drift;
      return [
        x - ux * d + sin(t * 0.112 + i) * d * 0.155,
        y - uy * d + sin(t * 0.2 + i * 2) * d * 0.26,
        r,
        k,
        op,
      ];
    });
    const goal = preview ? 1 : 0;
    trace += (goal - trace) * (animate ? 1 - Math.exp(-dt * 10) : 1);
    const fade = Math.max(view[4], trace);
    if (fade > 0.005) {
      c.save();
      c.globalAlpha = 0.51 * fade;
      c.strokeStyle = "#bfdbff";
      c.lineWidth = 0.92;
      for (let i = 3; i <= 4; i++) {
        let [x, y] = positions[i],
          [ex, ey] = positions[i + 1];
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(ex, ey);
        c.stroke();
        for (let j = 1; j < 5; j++)
          dot(
            c,
            mix(x, ex, j * 0.2),
            mix(y, ey, j * 0.2),
            j === 2 ? 2 : 1.1,
            "#d1e6ff",
          );
      }
      c.restore();
    }
    drawWorlds(c, positions);
    const [e, a, m] = positions;
    let ready = true;
    if (animate && approachingRust && (route.moving || followingScroll))
      ready = globe(detail).prepare(Math.ceil(detail / (route.moving ? 26 : 15)));
    if (
      m[4] > 0.001 &&
      (camera ||
        (m[1] - m[2] * 1.3 < h &&
          m[1] + m[2] * 1.3 > 0 &&
          m[0] - m[2] * 1.3 < w &&
          m[0] + m[2] * 1.3 > 0))
    ) {
      c.save();
      c.globalAlpha = m[4];
      c.translate(m[0], m[1]);
      const r = m[2];
      if (active === 2) halo(c, 0, 0, r * 1.8, "#ec8650", 0.28);
      halo(c, -r * 0.78, -r * 0.36, r * 0.61, "#ff995b", 0.11);
      const total = r * ratio * 2 * (camera?.scale ?? 1);
      const level =
        total < 269 || !ready || (!approachingRust && !globes.has(detail))
          ? 216
          : detail;
      let time = Math.floor(t * 16) / 16;
      const land = globe(level)(-0.014 * time - 0.115 + rotation);
      c.drawImage(land, -r, -r, r * 2, r * 2);
      c.rotate(0.45);
      const atm = c.createLinearGradient(-r, 0, r, 0);
      atm.addColorStop(0, "#ffe4bdbe");
      atm.addColorStop(0.35, "#ffac6333");
      atm.addColorStop(0.6, "#677aba11");
      atm.addColorStop(1, "#7885ad17");
      c.lineWidth = Math.max(0.5, r * 0.006);
      c.strokeStyle = atm;
      c.beginPath();
      c.arc(0, 0, Math.max(0, r - 0.4), 0, pi * 2);
      c.stroke();
      c.restore();
    }
    if (a[4] > 0.005) {
      c.save();
      c.globalAlpha = a[4];
      c.translate(a[0], a[1]);
      c.rotate(a[3] + 0.014 * sin(t * 0.126) - uy * 0.015);
      let r = a[2];
      halo(
        c,
        -r * 0.53,
        -r * 0.64,
        1.72 * r,
        "#99bfff",
        active === 1 ? 0.34 : 0.17,
      );
      // The two moons cross the front and far sides on separate inclined orbits.
      const tracks = [
        [2.43, 0.057, 1.92, 0.094, 0.242],
        [2.97, 0.025, 5.42, 0.07, 0.33],
      ];
      function moons(front) {
        for (const [radius, scale, phase, rate, tilt] of tracks) {
          const angle = phase + t * rate;
          let near = sin(angle);
          if (near >= 0 !== front) continue;
          const x = cos(angle) * radius * r,
            y = near * radius * r * tilt,
            R = r * scale * (1 + near * 0.043);
          const toLight = -0.58 * x - 0.77 * y - 0.19 * near * radius * r;
          const distance = Math.sqrt(
            Math.max(0, (radius * r) ** 2 - toLight ** 2),
          );
          c.save();
          if (toLight < 0 && distance < r * 1.05)
            c.globalAlpha *=
              0.26 + 0.74 * Math.max(0, (distance / r - 0.95) * 10);
          c.drawImage(imgs.moon, x - R, y - R, 2 * R, 2 * R);
          c.restore();
        }
      }
      moons(false);
      c.drawImage(imgs.gas, -r * 2.35, -r * 1.15, r * 4.7, r * 2.3);
      moons(true);
      c.restore();
    }
    if (e[4] > 0.001 && e[1] - e[2] * 1.2 < h) {
      c.save();
      c.globalAlpha = e[4];
      let r = e[2];
      c.translate(e[0], e[1]);
      halo(
        c,
        0.38 * r,
        -r * 0.87,
        r * 1.13,
        "#58adff",
        active === 0 ? 0.28 : 0.134,
      );
      c.drawImage(imgs.horizon, -r * 1.17, -r * 1.17, 2.34 * r, 2.34 * r);
      let sx = r * sin(SUN_ANGLE),
        sy = -r * cos(SUN_ANGLE),
        b = Math.min(1.47, Math.pow(r / 1240, 0.534));

      if (active === 0) halo(c, sx, sy, 440 * b, "#f19a74", 0.3);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = e[4] * (0.84 + sin(t * 0.26) * 0.044);
      c.drawImage(lens, sx - 550 * b, sy - 350 * b, 1100 * b, 700 * b);
      c.restore();
    }
    for (let i = 3; i <= 5; i++)
      star(c, positions[i], i, t, active === i || preview);
    if (!animate) remaining = 0;
    if (remaining > 0) {
      remaining = Math.max(0, remaining - transitionTime);
      drawPortal(c, fadingPortal, w, h, hand, remaining / 0.14);
    }
    drawPortal(c, portal, w, h, hand);
    c.restore();
    return positions;
  }
  function enhance(name, image) {
    imgs[name] = image;
    if (name === "rust") {
      // The small sphere stays in use during the approach.
      globes.delete(detail);
      detail = image.width > 2000 ? 1000 : 672;
    }
    if (name === "flare") discs.clear();
    if (name === "nebula" && w && h) space();
  }
  return {
    size,
    go,
    seek,
    draw,
    enhance,
    get entering() {
      return route.entering;
    },
    get portalProgress() {
      return route.portal?.t ?? 0;
    },
    get moving() {
      return route.moving;
    },
  };
}
