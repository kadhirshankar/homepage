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
    state,
    from,
    target,
    elapsed = 1.45,
    seconds = 0,
    rotation = 0,
    skyWidth = 0,
    skyHeight = 0,
    focus = -1;
  const pi = Math.PI,
    sin = Math.sin,
    cos = Math.cos,
    random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
    mix = (a, b, u) => a + (b - a) * u;
  const lerpView = (a, b, v) =>
    a.map((s, i) => s.map((n, j) => mix(n, b[i][j], v)));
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
    c.globalAlpha = 0.98;
    if (imgs.nebula) c.drawImage(imgs.nebula, 0, 0, skyWidth, skyHeight);
    c.globalAlpha = 1;
    seed = 82402;
    let count = Math.min(79000, Math.round(skyWidth * skyHeight * 0.034));
    for (let i = 0; i < count; i++) {
      const a = random(),
        b = random(),
        x = a * skyWidth,
        y = b * skyHeight,
        d = Math.exp(-Math.abs(b - 0.54 + 0.59 * (a - 0.61)) * 12);
      if (random() > 0.26 + 0.72 * d) continue;
      const m = random() ** 8,
        rad = (0.17 + 0.78 * m) * (hand ? 0.82 : 1),
        clr =
          random() < 0.13 ? "#ffdac1" : random() < 0.4 ? "#a5bcff" : "#e6f6ff";
      c.globalAlpha =
        (0.12 + random() * 0.62) * (0.6 + m * 0.44) * (0.7 + 0.3 * a);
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
      if (random() > 0.86 * Math.exp(-g * 12) * x) continue;
      c.globalAlpha = random() * 0.37;
      dot(c, x * skyWidth, y * skyHeight, random() * 0.47 + 0.12, "#ffe8cd");
    }
    c.globalAlpha = 1;
    stars = [];
    for (let i = 0; i < (hand ? 44 : 102); i++) {
      stars.push([
        random() * w,
        random() * h,
        0.32 + random() ** 2 * 0.98,
        random() * 6.28,
        0.4 + random() * 1.1,
        random() > 0.82 ? "#ffd3a3" : "#afcfff",
      ]);
    }
  }
  // The rust world is a real sphere. Cache the ray/sphere intersections, UVs and
  // lighting. Only the longitude offset changes when the surface turns.
  const globes = new Map();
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
    for (let y = 0; y < res; y++) {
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
    let last = -1;
    function spin(angle) {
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
    globes.set(res, spin);
    return spin;
  }
  function frame(which) {
    const r = hand
      ? Math.min(w * 0.187, h * 0.104)
      : Math.min(w * 0.122, h * 0.192);
    let er = hand ? w * 1.19 : Math.min(w * 0.87, h * 1.62),
      e = [
        -er * (hand ? (w < 380 ? 0.118 : 0.072) : 0.046),
        h * (hand ? 0.868 : 0.785) + er,
        er,
        0,
        1,
      ];
    let a = hand
        ? [w * 0.633, h * (h <= 730 ? 0.513 : 0.494), r, -0.36, 1]
        : [w * 0.724, h * 0.425, r, -0.355, 1],
      m = hand
        ? [w * 0.223, h * 0.685, r * 0.37, 0, 1]
        : [
            w * 0.846,
            h * (h < 435 ? 0.696 : h < 570 ? 0.734 : 0.763),
            r * 0.377,
            0,
            1,
          ];
    let pts = hand
      ? [
          [0.87, 0.273],
          [0.115, 0.491],
          [0.78, 0.729],
        ]
      : [
          [0.47, 0.258],
          [0.57, 0.702],
          [0.905, h < 435 ? 0.545 : 0.59],
        ];
    let base = [
      e,
      a,
      m,
      ...pts.map(([x, y]) => [w * x, h * y, 1, 0, 1]),
      [0, 0, 1, 0, 1],
    ];
    if (which >= 7) {
      if (which === 7) {
        // Frame the sunrise above the instrument tray, even when it wraps.
        if (hand) {
          const small = h < 720;
          base[0][1] = h * (small ? 0.6 : 0.682) + er;
          base[1][0] = w * 0.558;
          base[1][1] = h * (small ? 0.31 : 0.345);
          base[2][0] = w * 0.23;
          base[2][1] = h * (small ? 0.514 : 0.568);
          base[3][0] = w * 0.79;
          base[3][1] = h * 0.2;
          base[4][0] = w * 0.108;
          base[4][1] = h * 0.361;
          base[5][0] = w * 0.774;
          base[5][1] = h * 0.563;
        } else {
          base[0][0] = -er * 0.19;
          base[0][1] = h * 0.697 + er;
          base[1][0] = w * 0.639;
          base[1][2] = r * 1.18;
          base[2][1] = h * 0.704;
          base[3][0] = w * 0.304;
          base[3][1] = h * 0.293;
          base[4][0] = w * 0.47;
          base[4][1] = h * 0.742;
          base[5][0] = w * 0.915;
          base[5][1] = h * 0.498;
        }
        return base;
      }
      for (let i = 0; i < 6; i++) base[i][4] = 0;
      base[0][1] += h * 0.52;
      base[6][2] = 1.14;
      if (which === 8) {
        let reach = Math.max(w * 1.07, h * 1.36);
        base[0] = [
          w * 0.59 - reach * sin(0.394),
          h * 0.46 + reach * cos(0.394),
          reach,
          0,
          1,
        ];
      } else if (which === 9) {
        base[1] = [
          w * 0.5,
          h * 0.475,
          Math.min(w * (hand ? 0.292 : 0.218), h * (h < 510 ? 0.287 : 0.337)),
          -0.397,
          1,
        ];
        base[2][0] += w * 0.32;
      } else if (which === 10) {
        base[2] = [w * 0.5, h * 0.468, Math.min(w * 0.344, h * 0.342), 0, 1];
        base[1][0] -= w * 0.59;
        base[1][1] -= 0.26 * h;
      } else {
        let points = hand
          ? [
              [0.24, 0.247],
              [0.75, 0.424],
              [0.285, 0.635],
            ]
          : [
              [0.322, 0.29],
              [0.7, 0.43],
              [0.44, 0.707],
            ];
        for (let i = 0; i < 3; i++)
          base[3 + i] = [w * points[i][0], h * points[i][1], 1.62, 0, 1];
      }
      return base;
    }
    if (which === -1) return base;
    if (which >= 3) {
      let selected = which - 4;
      base[0][1] += h * 0.135;
      base[1] = [w * 1.08, h * 0.14, r * 0.82, -0.47, 0.36];
      base[2] = [w * 0.78, h * 1.13, r * 0.62, 0, 0.65];
      let points = hand
        ? [
            [0.28, 0.394],
            [0.66, 0.556],
            [0.26, 0.746],
          ]
        : [
            [0.47, 0.284],
            [0.78, 0.457],
            [0.56, 0.744],
          ];
      if (selected >= 0)
        points = hand
          ? [
              [0.18, 0.184],
              [0.5, 0.214],
              [0.815, 0.142],
            ]
          : [
              [0.63, 0.282],
              [0.83, 0.56],
              [0.63, 0.77],
            ];
      for (let i = 0; i < 3; i++)
        base[3 + i] = [
          w * points[i][0],
          h * points[i][1],
          selected === i ? 2.6 : 1.35,
          0,
          1,
        ];
      base[6] = [0, 0, 1.155, 0, 1];
      return base;
    }
    base[6] = [0, 0, 1.21, 0, 1];
    base[0][1] += h * 0.34;
    base[1][0] += w * 0.35;
    base[1][1] -= h * 0.32;
    base[2][1] += h * 0.47;
    if (which === 0)
      base[0] = hand
        ? [-w * 0.07, h * 0.179 + w * 1.43, w * 1.43, 0, 1]
        : [w * 0.265, h * 0.395 + w * 1.25, w * 1.25, 0, 1];
    if (which === 1)
      base[1] = hand
        ? [w * 0.63, h * 0.19, w * 0.285, -0.4, 1]
        : [w * 0.82, h * 0.526, Math.min(w * 0.268, h * 0.409), -0.455, 1];
    if (which === 2) base[1][4] = 0;
    if (which === 2)
      base[2] = hand
        ? [w * 0.59, h * 0.216, w * 0.29, 0, 1]
        : [w * 0.822, h * 0.55, Math.min(w * 0.278, h * 0.435), 0, 1];
    if (which === 1) base[2][4] = 0;
    if (which === 0) {
      base[1][4] = 0;
      base[2][4] = 0;
    }
    for (let i = 0; i < 3; i++) base[3 + i][4] = 0;
    return base;
  }
  function size(width, height, dpr, small) {
    w = width;
    h = height;
    hand = small;
    ratio = Math.min(dpr, 2, Math.sqrt(3850000 / (w * h)));
    surface.width = Math.round(w * ratio);
    surface.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    space();
    makeSun();
    elapsed = 2;
    target = from = state = frame(focus);
  }
  function go(index, instant = false) {
    focus = index;
    from = state;
    target = frame(index);
    elapsed = instant ? 2 : 0;
    if (instant) state = target;
  }
  function draw(dt, moveX = 0, moveY = 0, active = -1, animate = true, camera) {
    const c = ctx;
    const transitionTime = Math.min(0.22, dt);
    dt = Math.min(0.085, dt);
    if (!animate) {
      elapsed = 2;
      moveX = 0;
      moveY = 0;
      ux = 0;
      uy = 0;
    } else {
      seconds += dt;
      elapsed += transitionTime;
    }
    const t = seconds;
    ux += (moveX - ux) * (1 - Math.exp(-dt * 4.5));
    uy += (moveY - uy) * (1 - Math.exp(-dt * 4.5));
    const travel = Math.min(1, elapsed / 1.18),
      p = travel * travel * travel * (10 + travel * (-15 + 6 * travel));
    state = travel >= 1 ? target : lerpView(from, target, p);
    const zoom = state[6][2],
      sw = skyWidth * zoom,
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
      (w - sw) / 2 - ux * 6 + sin(t * 0.029) * 4,
      (h - sh) / 2 - uy * 6 + cos(t * 0.033) * 3,
      sw,
      sh,
    );
    for (const [x, y, r, f, s, col] of stars) {
      let xx =
          (x - w / 2) * zoom + w / 2 - ux * r * 13 + sin(t * 0.07 + f) * r * 2,
        yy = (y - h / 2) * zoom + h / 2 - uy * r * 13;
      const alpha = 0.52 + 0.36 * sin(t * s + f);
      if (r > 1.05) sparkle(c, xx, yy, r * 0.94, alpha, col);
      else {
        c.globalAlpha = alpha;
        dot(c, xx, yy, r, col);
        c.globalAlpha = 1;
      }
    }
    const meteor = (t + 4.2) % 15;
    if (meteor < 1.55 && animate) {
      let xx = w * (0.68 - 0.4 * meteor),
        yy = h * (0.07 + 0.28 * meteor);
      let g = c.createLinearGradient(xx, yy, xx + w * 0.1, yy - h * 0.07);
      g.addColorStop(0, "#f7faff");
      g.addColorStop(1, "#a9cbff00");
      c.globalAlpha = 0.86 * sin((meteor * pi) / 1.55) ** 2;
      c.strokeStyle = g;
      c.lineWidth = 1.25;
      c.beginPath();
      c.moveTo(xx, yy);
      c.lineTo(xx + w * 0.1, yy - h * 0.07);
      c.stroke();
      halo(c, xx, yy, 7, "#afccff", 0.85);
      c.globalAlpha = 1;
    }
    let positions = state.map(([x, y, r, k, op], i) => {
      const d = [18, 13, 9, 7, 9, 8, 0][i];
      return [
        x - ux * d + sin(t * 0.112 + i) * d * 0.155,
        y - uy * d + sin(t * 0.2 + i * 2) * d * 0.26,
        r,
        k,
        op,
      ];
    });
    const [e, a, m] = positions;
    if (m[4] > 0.001 && m[1] - m[2] * 1.3 < h) {
      c.save();
      c.globalAlpha = m[4];
      c.translate(m[0], m[1]);
      const r = m[2];
      if (active === 2) halo(c, 0, 0, r * 1.8, "#ec8650", 0.28);
      halo(c, -r * 0.78, -r * 0.36, r * 0.61, "#ff995b", 0.11);
      const total = r * ratio * 2;
      const level =
        total < 269 || (target[2][4] === 0 && from[2][2] < 160)
          ? 216
          : imgs.rust.width > 2000
            ? 1000
            : 672;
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
      c.drawImage(imgs.horizon, -r * 1.08, -r * 1.2, r * 2.16, r * 1.21);
      let sx = r * sin(0.394),
        sy = -r * cos(0.394),
        b = Math.min(1.22, Math.max(0.33, r / 1340));

      if (active === 0) halo(c, sx, sy, 440 * b, "#f19a74", 0.3);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = e[4] * (0.84 + sin(t * 0.26) * 0.044);
      c.drawImage(lens, sx - 550 * b, sy - 350 * b, 1100 * b, 700 * b);
      c.restore();
    }
    const fade = Math.max(0, Math.min(1, (zoom - 1) * 6.45));
    if (((focus >= 3 && focus <= 6) || focus === 11) && fade > 0) {
      c.save();
      c.globalAlpha = 0.64 * fade;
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
    for (let i = 3; i <= 5; i++) {
      let [x, y, r, , alpha] = positions[i];
      if (alpha < 0.01) continue;
      let s =
        r *
        (hand ? 1.9 : 2.32) *
        (active === i ? 1.42 : 1) *
        (0.97 + 0.09 * sin(t * 1.6 + i * 2));
      sparkle(c, x, y, s, alpha, i === 4 ? "#ffc99a" : "#b4d5ff");
    }
    c.restore();
    return positions;
  }
  return { size, go, draw };
}
