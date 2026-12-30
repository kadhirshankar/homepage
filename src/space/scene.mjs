import { echoField } from "./echo.mjs";
import { corona } from "./corona.mjs";
import { inclination, planet } from "./sphere.mjs";
import { iceBelt, polarLights, satellite, storm } from "./weather.mjs";
import { deepSpace } from "./worlds.mjs";
import { drawMeteor, meteorAt, scintillation } from "./sky.mjs";
import { createPortal } from "./portal.mjs";
import { cameraPath, horizonTilt, SUN_ANGLE } from "./flight.mjs";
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
  const echoes = echoField(makeLayer);
  const route = cameraPath();
  let followingScroll = false, lastSeek = -1;
  const drawPortal = createPortal(imgs);
  const drawWorlds = deepSpace(makeLayer, halo, imgs);
  const aurora = polarLights(makeLayer);
  const cloudsPreview = imgs.gas, sunPreview = imgs.rust;
  let gas, sun;
  const plasma = corona(makeLayer, halo);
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
    // Frame the dust lanes below the lettering. Grade the sky once, before
    // adding the pinpoints so the darkest parts keep their stellar detail.
    c.save();
    c.translate(0, skyHeight);
    c.scale(1, -1);
    if (imgs.nebula) {
      c.globalAlpha = hand ? .5 : .48;
      c.drawImage(imgs.nebula, -skyWidth * .1, -skyHeight * .19, skyWidth * 1.28, skyHeight * 1.22);
    }
    c.restore();
    const shade = c.createLinearGradient(0, 0, 0, skyHeight);
    shade.addColorStop(0, "#0101056b");
    shade.addColorStop(.33, "#01010525");
    shade.addColorStop(.5, "#01010598");
    shade.addColorStop(.79, "#0101050d");
    shade.addColorStop(1, "#01010575");
    c.fillStyle = shade;
    c.fillRect(0, 0, skyWidth, skyHeight);
    seed = 82402;
    let count = Math.min(79000, Math.round(skyWidth * skyHeight * 0.022));
    for (let i = 0; i < count; i++) {
      const a = random(),
        b = random(),
        x = a * skyWidth,
        y = b * skyHeight,
        d = Math.exp(-Math.abs(b - 0.4 - 0.56 * a) * 12);
      if (random() > 0.28 + 0.56 * d) continue;
      const m = random() ** 8,
        rad = (0.19 + 0.61 * m) * (hand ? 0.93 : 1),
        clr =
          random() < 0.13 ? "#ffdac1" : random() < 0.4 ? "#a5bcff" : "#e6f6ff";
      c.globalAlpha =
        (0.14 + random() * 0.83) * (0.6 + m * 0.44) * (0.88 + 0.12 * a);
      dot(c, x, y, rad, clr);
      if (m > 0.84) {
        halo(c, x, y, 3.8, clr, 0.28);
        if (m > 0.985) sparkle(c, x, y, rad, 0.67, clr);
      }
    }
    c.globalAlpha = 1;
    const wash = c.createRadialGradient(
      skyWidth * 0.5, skyHeight * 0.5, 0,
      skyWidth * 0.5, skyHeight * 0.5, Math.max(skyWidth, skyHeight) * 0.45,
    );
    wash.addColorStop(0, "#000000a8");
    wash.addColorStop(0.43, "#00000042");
    wash.addColorStop(1, "#00000000");
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = wash;
    c.fillRect(0, 0, skyWidth, skyHeight);
    c.globalCompositeOperation = "destination-over";
    c.fillStyle = "#020308";
    c.fillRect(0, 0, skyWidth, skyHeight);
    c.globalCompositeOperation = "source-over";
    for (let i = 0; i < 52000; i++) {
      const x = random(),
        y = random(),
        g = Math.abs(
          y -
            0.4 -
            0.56 * x +
            0.032 * sin(x * 12) +
            0.017 * cos(x * 22),
        );
      if (random() > 0.55 * Math.exp(-g * 18)) continue;
      c.globalAlpha = random() * 0.27;
      dot(c, x * skyWidth, y * skyHeight, random() * 0.47 + 0.12, "#ffe8cd");
    }
    c.globalAlpha = 1;
    stars = [];
    for (let i = 0; i < (hand ? 88 : 205); i++) {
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
  function seek(pose) {
    followingScroll = true;
    if (lastView !== pose[6]) lastSeek = seconds;
    remaining = 0;
    route.seek(pose);
  }
  function go(view, instant) {
    followingScroll = false;
    if (!instant && route.portal && route.portal.t < 0.87) {
      fadingPortal = route.portal;
      remaining = 0.14;
    } else if (instant) remaining = 0;
    route.go(view, instant);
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
    input,
    vivid = true,
    light = false,
    focus = null,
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
    const skyBox = [
      (w - sw) / 2 + w * panX * 0.124 - ux * 4 + sin(t * 0.032) * 13,
      (h - sh) / 2 + h * panY * 0.124 - uy * 4 + cos(t * 0.033) * 8,
      sw,
      sh,
    ];
    c.drawImage(sky, ...skyBox);
    echoes.draw(c, sky, skyBox, animate ? input : null, dt, w, h, twinkle);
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
      const glow = echoes.light(xx, yy);
      const alpha = Math.min(1, scintillation(t, f, s) + glow * 0.75);
      if (glow > 0.08) twinkle(c, xx, yy, r + glow * 0.85, glow, col);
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
      const d = [11, 14, 8, 5, 6, 5, 0, 9, 4][i] * drift * (followingScroll ? 0.48 : 1);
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
    drawWorlds(c, positions, t, {
      sky, box: skyBox, tilt: horizonTilt(ux, uy), light: light || hand, vivid, focus,
    });
    const [e, a, m] = positions;
    const pixels = ratio * 2 * (camera?.scale ?? 1);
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
      plasma(c, r, t, active === 2);
      sun ??= planet(makeLayer, sunPreview, false);
      const photosphere = sun(imgs.rust, -0.029 * t + rotation, r * pixels, animate, t);
      c.drawImage(photosphere, -r, -r, r * 2, r * 2);
      c.globalCompositeOperation = "lighter";
      const rim = c.createRadialGradient(0, 0, r * 0.86, 0, 0, r * 1.02);
      rim.addColorStop(0, "#ff3b0000");
      rim.addColorStop(0.76, "#ff580624");
      rim.addColorStop(0.9, "#ffcb53cc");
      rim.addColorStop(1, "#ffa21e00");
      c.fillStyle = rim;
      c.fillRect(-1.02 * r, -1.02 * r, 2.04 * r, 2.04 * r);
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
      const moons = [
        { ...satellite(t, 2.49, 1.96), radius: 0.061 },
        { ...satellite(t, 3.06, 5.12, 0.37), radius: 0.034 },
      ];
      function drawMoons(front) {
        for (const moon of moons) {
          if ((moon.z >= 0) !== front) continue;
          const size = r * moon.radius * (1 + 0.018 * moon.z);
          c.save();
          c.globalAlpha *= moon.light;
          c.translate(moon.x * r, moon.y * r);
          c.rotate(0.53);
          c.drawImage(imgs.moon, -size, -size, size * 2, size * 2);
          c.restore();
        }
      }
      drawMoons(false);
      gas ??= planet(makeLayer, cloudsPreview, true);
      const clouds = gas(imgs.gas, -0.027 * t + rotation, r * pixels, animate, t);
      c.drawImage(clouds, -r, -r, 2 * r, 2 * r);
      // The lit limb sits beneath the front half of the rings.
      c.save();
      const rim = c.createLinearGradient(-0.81 * r, -0.58 * r, r * 0.46, r * 0.21);
      rim.addColorStop(0, "#d7faffce");
      rim.addColorStop(0.42, "#59cbfc54");
      rim.addColorStop(0.82, "#409cff00");
      c.strokeStyle = rim;
      c.lineWidth = Math.max(0.8, r * 0.008);
      c.beginPath();
      c.arc(0, 0, r, 0, 2 * pi);
      c.stroke();
      c.restore();
      storm(c, r, t, rotation, halo);
      c.drawImage(imgs.rings, -r * 2.35, -r * 0.68, r * 4.7, r * 1.36);
      // Small flecks on the near side catch the light at different times.
      if (r > 22) {
        for (let j = 0; j < 38; j++) {
          const distance = 1.39 + 0.79 * ((j * 0.618) % 1);
          const angle = j * 3.88 + t * 0.335 / distance ** 1.5;
          const front = sin(angle);
          if (front < 0) continue;
          const brightness = (0.5 + 0.5 * sin(j * 11 + t * 0.94)) ** 8;
          if (brightness < 0.035) continue;
          const x = distance * cos(angle) * r;
          const y = distance * front * inclination * r;
          halo(c, x, y, Math.max(1.35, r * 0.014), "#fff2d9", brightness * front * 0.78);
        }
      }
      drawMoons(true);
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
      iceBelt(c, r, t, false, imgs.moon, Math.min(w, h));
      c.drawImage(imgs.horizon, -r * 1.17, -r * 1.17, 2.34 * r, 2.34 * r);
      // Do not build two 1440px light curtains for a thumbnail.
      if (r > 48) aurora(c, r, t, active === 0);
      iceBelt(c, r, t, true, imgs.moon, Math.min(w, h));
      let sx = r * sin(SUN_ANGLE),
        sy = -r * cos(SUN_ANGLE),
        b = Math.min(1.47, Math.pow(r / 1240, 0.534));

      if (active === 0) halo(c, sx, sy, 440 * b, "#f19a74", 0.3);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = e[4] * (0.84 + sin(t * 0.26) * 0.044);
      if (lens.width !== 1100) makeSun();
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
  // Keep the poster and normal links available while the two projection
  // tables are built in separate tasks, ahead of the first full sky paint.
  async function prepare(compact, yieldTask, cancelled) {
    const size = compact ? 112 : 192;
    sun = planet(makeLayer, sunPreview, false, size);
    await yieldTask();
    if (cancelled()) return;
    gas = planet(makeLayer, cloudsPreview, true, size);
    await yieldTask();
  }
  function enhance(name, image) {
    imgs[name] = image;
    if (name === "flare") discs.clear();
    if (name === "nebula" && w && h) space();
  }
  return {
    prepare,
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
