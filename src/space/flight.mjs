import { slots, views } from "./camera.mjs";
// Bodies use screen-space [x, y, radius, inclination, visibility].
// The sky tuple describes the view into the star field, including the
// vanishing point multiplied by depth so redirects stay continuous.
export const horizonTilt = (x, y) => [
  .12 * Math.max(-1, Math.min(1, x)),
  .10 * Math.max(-1, Math.min(1, y)),
];
export const SUN_ANGLE = 0.394;
const sx = Math.sin(SUN_ANGLE);
const sy = -Math.cos(SUN_ANGLE);
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);

export function overview(w, h, portrait, telescope = false) {
  const unit = Math.min(w, h * (portrait ? (telescope ? 0.55 : 0.46) : 1.55));
  // Leave the optical center clear for the name and the direct work link.
  const layout = portrait
    ? [
        [0.15, 0.739, 0.069],
        [0.815, 0.258, 0.058],
        [0.85, 0.745, 0.049],
        [0.105, 0.284],
        [0.661, 0.158],
        [0.47, 0.808],
      ]
    : [
        [0.142, 0.751, 0.032],
        [0.85, 0.272, 0.031],
        [0.798, 0.721, 0.024],
        [0.124, 0.28],
        [0.676, 0.202],
        [0.585, 0.793],
      ];
  if (telescope) {
    const wide = portrait
      ? [
          [0.251, 0.49, 0.104],
          [0.615, 0.304, 0.148],
          [0.698, 0.639, 0.083],
          [0.121, 0.27],
          [0.863, 0.45],
          [0.354, 0.676],
        ]
      : [
          [0.259, 0.59, 0.064],
          [0.617, 0.345, 0.092],
          [0.767, 0.681, 0.051],
          [0.265, 0.263],
          [0.875, 0.408],
          [0.5, 0.705],
        ];
    layout.splice(0, layout.length, ...wide);
  }
  const bodies = layout.map(([x, y, r], i) => [
    w * x,
    h * y,
    r ? unit * r : 1,
    i === 1 ? -0.365 : 0,
    1,
  ]);
  // Distant origins for the two deep-space chapters. These are outside
  // the six Telescope hit targets and stay dark in the wide view.
  const pose = [...bodies, [0, 0, 1, 0, 0]];
  pose[slots.neptune] = [w * 0.69, h * 0.53, unit * 0.023, 0, 0];
  pose[slots.eclipse] = [w * 0.57, h * 0.37, unit * 0.012, 0, 0];
  return pose;
}

export function framing(view, w, h, portrait) {
  if (view === views.iceScope) {
    const pose = framing(views.neptune, w, h, portrait);
    pose[slots.neptune] = [w * 0.5, h * 0.455, Math.min(0.32 * w, 0.336 * h), 0, 1];
    return pose;
  }
  if (view === views.neptune || view === views.eclipse) {
    const eclipse = view === views.eclipse;
    const pose = framing(views.mars, w, h, portrait);
    pose[slots.mars][4] = 0;
    const slot = eclipse ? slots.eclipse : slots.neptune;
    const radius = portrait ? Math.min(0.28 * w, 0.125 * h) : Math.min(0.242 * w, 0.369 * h);
    pose[slot] = [
      w * (portrait ? 0.56 : eclipse ? 0.74 : 0.79),
      h * (portrait ? 0.234 : 0.51),
      radius * (eclipse ? 0.70 : 1), 0, 1,
    ];
    pose[slots.sky] = eclipse ? [0.14, -0.24, 1.24, 1.15, 0] : [-0.18, 0.22, 1.2, 1.06, 0];
    return pose;
  }
  const scope = view >= 7;
  const pose = overview(w, h, portrait, scope);
  if (view === views.arrival) {
    // Reserve the center for selectable type. Telescope retains its six
    // independent landmarks, with no extra target in the picking array.
    const short = h <= 525;
    const r = portrait ? Math.min(w * .116, h * .058)
      : Math.min(w * .086, h * (short ? .061 : h < 730 ? .079 : .09));
    const x = portrait ? .37 : short ? .223 : .393;
    pose[slots.eclipse] = [w * x, h * (portrait || short ? .221 : .228), r, 0, 1];
    return pose;
  }
  if (view === 7) return pose;
  const id = scope ? view - 8 : view;
  const constellation = id === 3;
  const selected = id < 3 ? id : id - 1;
  const [px, py] = constellation ? [w * 0.62, h * 0.52] : pose[selected];
  const depth = constellation ? 0.37 : id > 3 ? 1.24 : 1;
  pose[6] = [
    (0.5 - px / w) * depth,
    (0.5 - py / h) * depth,
    1 + 0.159 * depth,
    depth,
    Number(constellation),
  ];

  // Move the other bodies past the camera on their original bearings.
  for (let i = 0; i < 6; i++) {
    const p = pose[i];
    const outward = i < 3 ? 3.9 : 2.4;
    p[0] += (p[0] - px) * outward;
    p[1] += (p[1] - py) * outward;
    if (i < 3) p[2] *= 2.8;
    p[4] = 0;
  }
  if (constellation) {
    const points = scope
      ? portrait
        ? [
            [0.216, 0.24],
            [0.757, 0.417],
            [0.296, 0.666],
          ]
        : [
            [0.322, 0.29],
            [0.7, 0.43],
            [0.44, 0.707],
          ]
      : portrait
        ? [
            [0.258, 0.353],
            [0.724, 0.545],
            [0.288, 0.757],
          ]
        : [
            [0.481, 0.286],
            [0.79, 0.48],
            [0.582, 0.725],
          ];
    for (let i = 0; i < 3; i++)
      pose[3 + i] = [points[i][0] * w, points[i][1] * h, 1.62, 0, 1];
  } else if (id === 0) {
    const radius = scope
      ? Math.max(w * 1.04, h * 1.25)
      : portrait
        ? w * 1.31
        : Math.max(w * 0.97, h * 1.19);
    const x = scope ? 0.53 : portrait ? 0.66 : 0.774;
    const y = scope ? 0.429 : portrait ? 0.214 : 0.403;
    pose[0] = [x * w - sx * radius, y * h - sy * radius, radius, 0, 1];
  } else if (id === 1) {
    pose[1] = scope
      ? [
          w * 0.5,
          h * 0.458,
          Math.min(
            w * (portrait ? 0.29 : 0.208),
            h * (h < 510 ? 0.263 : 0.316),
          ),
          -0.401,
          1,
        ]
      : portrait
        ? [w * 0.608, h * 0.215, Math.min(w * 0.292, h * 0.122), -0.411, 1]
        : [w * 0.827, h * 0.52, Math.min(w * 0.282, h * 0.404), -0.424, 1];
  } else if (id === 2) {
    pose[2] = scope
      ? [w * 0.5, h * 0.46, Math.min(w * 0.347, h * 0.338), 0, 1]
      : portrait
        ? [w * 0.636, h * 0.215, Math.min(w * 0.3, h * 0.126), 0, 1]
        : [w * 0.811, h * 0.544, Math.min(w * 0.248, h * 0.377), 0, 1];
  } else {
    pose[selected] = portrait
      ? [w * 0.632, h * 0.211, Math.min(w * 0.24, h * 0.115), 0, 1]
      : [w * 0.865, h * 0.531, Math.min(w * 0.238, h * 0.35), 0, 1];
  }
  return pose;
}

// Track the sunrise on the moving limb rather than pointing the camera at
// the invisible center of a large globe. Multiplicative scale keeps detail
// changing right up to arrival, especially on a 200x approach to a star.
export function project(start, end, progress) {
  if (progress <= 0) return start;
  if (progress >= 1) return end;
  const t = ease(progress);
  return start.map((a, i) => {
    const b = end[i];
    if (i === 6) return a.map((v, k) => mix(v, b[k], t));
    const r = a[2] * Math.pow(b[2] / a[2], t);
    const parallax = i === 0 ? mix(a[2], b[2], t) - r : 0;
    return [
      mix(a[0], b[0], t) + sx * parallax,
      mix(a[1], b[1], t) + sy * parallax,
      r,
      mix(a[3], b[3], t),
      mix(a[4], b[4], t),
    ];
  });
}

const ramp = (t, a, b) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));

// The camera lines up with the selected object before crossing the throat.
// Keep the arrival point on the sunlit limb when the blue world fills the frame.
function passage(pose, start, end, body, t, width, height) {
  const [ex, ey, final] = end[body];
  const unit = Math.min(width, height);
  // Planets are parked offscreen in the constellation view. Give a hidden
  // destination a visible point of entry when selected from the header.
  const from = start[body];
  const hidden =
    from[4] < 0.01 ||
    from[0] < 0 ||
    from[0] > width ||
    from[1] < 0 ||
    from[1] > height;
  const [ox, oy, initial] = hidden
    ? [width / 2, height / 2, body >= 3 ? 1 : 0.032 * unit]
    : from;
  if (hidden) pose[body][4] = ramp(t, 0.02, 0.285);
  const enter = ramp(t, 0, 0.41);
  const exit = ramp(t, 0.54, 1);
  // Settle on the subject at the midpoint, with one slight arc into view.
  const bend = unit * 0.022 * Math.sin(enter * Math.PI);
  const x =
    mix(mix(ox, width / 2, enter), ex + (body === 0 ? sx * final : 0), exit) +
    (oy / height - 0.5) * bend;
  const y =
    mix(mix(oy, height / 2, enter), ey + (body === 0 ? sy * final : 0), exit) -
    (ox / width - 0.5) * bend;
  const distant = body >= 3 ? 1.95 : unit * (body === 1 ? 0.045 : 0.049);
  const r = mix(initial, distant, enter) * Math.pow(final / distant, exit);
  pose[body][0] = x - (body === 0 ? sx * r * exit : 0);
  pose[body][1] = y - (body === 0 ? sy * r * exit : 0);
  pose[body][2] = r;
  const mouth = Math.min(
    0.25 * unit,
    Math.max(0.061 * unit, initial * (body === 1 ? 2.36 : 1.52)),
  );
  const throat = mix(
    mouth * (0.84 + 0.46 * ramp(t, 0, 0.19)),
    unit * 0.122,
    ramp(t, 0.18, 0.46),
  );
  const radius = throat * Math.exp(2.77 * ramp(t, 0.565, 0.915));
  // Fade out the selected body's pointer parallax as it enters the ring.
  const drift = 1 - enter * (1 - exit);
  return { t, body, x, y, radius, drift };
}

export function cameraPath() {
  let width,
    height,
    portrait,
    view = -1,
    current,
    origin,
    target,
    via,
    destination = -1,
    portal = null;
  let elapsed = 0,
    duration = 0;
  function size(w, h, small, preserve = false) {
    // A scrollbar, address bar or delayed article layout can resize the
    // canvas during a flight. Retarget it without skipping the remaining path.
    const inFlight = elapsed < duration && Math.abs(width - w) <= 32;
    width = w;
    height = h;
    portrait = small;
    if (inFlight && !preserve) {
      target = framing(view, w, h, small);
      if (via) via = overview(w, h, small, true);
      return;
    }
    // A section may be taller than the opening sky on a small phone.
    // Keep the departure in screen coordinates when the route changes.
    if (!preserve || !current) current = framing(view, w, h, small);
    portal = null;
    destination = -1;
    elapsed = duration = 0;
  }
  function go(next, instant = false) {
    origin = current;
    target = framing(next, width, height, portrait);
    const wasNear = origin[6][3] > 0.55;
    const near = target[6][3] > 0.55;
    const active = (pose) => pose.findIndex((v, i) => i !== slots.sky && v[4] > 0.55);
    const change = near && wasNear && active(origin) !== active(target);
    via = change ? overview(width, height, portrait, true) : null;
    // Only actual inward journeys use the portal. A close-up that is
    // reframed in Telescope, a history return to the map or a deep link
    // keeps its normal navigation behavior.
    destination =
      !instant && near && (!wasNear || change) && active(target) < slots.sky
        ? active(target) : -1;
    portal = null;
    duration = instant
      ? 0
      : change
        ? 2.2
        : wasNear && near
          ? 0.85
          : near
            ? 1.8
            : wasNear
              ? 1.36
              : 1.04;
    elapsed = 0;
    view = next;
    if (instant) current = target;
  }
  function step(delta, animate) {
    if (elapsed >= duration) return current;
    elapsed = animate ? elapsed + delta : duration;
    // A floating-point remainder must not keep the controls locked for another frame.
    if (duration - elapsed < 1e-6) elapsed = duration;
    const t = elapsed / duration;
    const turn = via ? 0.235 : 0;
    portal = null;
    if (via && t < turn) {
      current = project(origin, via, t / turn);
    } else if (t >= 1) {
      current = target;
    } else {
      const u = (t - turn) / (1 - turn);
      const start = via ?? origin;
      current = project(start, target, u);
      if (destination >= 0 && u > 0) {
        portal = passage(current, start, target, destination, u, width, height);
      }
    }
    return current;
  }
  return {
    size,
    go,
    step,
    seek(pose) {
      current = pose;
      view = destination = -1;
      elapsed = duration = 0;
      portal = null;
    },
    get portal() {
      return portal;
    },
    get entering() {
      return (
        elapsed < duration && destination >= 0 && (!portal || portal.t < 0.72)
      );
    },
    get moving() {
      return elapsed < duration;
    },
  };
}
