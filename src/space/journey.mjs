import { chapterWorlds } from "./destinations.mjs";
import { slots, views } from "./camera.mjs";
import { framing, project } from "./flight.mjs";

const unit = (n) => Math.min(1, Math.max(0, n));

// Section starts are measured in document coordinates. Keep the last section
// reachable even when mobile browser chrome takes up part of the screen.
function interval(y, stops) {
  let i = 0;
  while (i < stops.length - 2 && y > stops[i + 1]) i++;
  return i;
}

export function progressAt(y, stops) {
  const i = interval(y, stops);
  return i + unit((y - stops[i]) / Math.max(1, stops[i + 1] - stops[i]));
}

export function scrollAt(progress, stops) {
  const i = Math.max(0, Math.min(stops.length - 2, Math.floor(progress)));
  return stops[i] + (stops[i + 1] - stops[i]) * unit(progress - i);
}

// Hold tall chapters until the final screen of copy.
export function cameraAt(y, stops) {
  const i = interval(y, stops);
  const end = stops[i + 1];
  const hold = Math.max(stops[i], end - (stops[1] - stops[0]));
  return i + unit((y - hold) / Math.max(1, end - hold));
}

// The document continues moving at full speed. Keep the visible card within
// the space between the fixed header and controls as its chapter fades.
export function panelOffset(y, stop, screen, above, below) {
  const distance = stop - y;
  const extra = Math.max(0, Math.abs(distance) - screen * 0.48);
  const travel = distance - Math.sign(distance) * extra;
  const room = Math.max(0, distance > 0 ? below : above);
  const scale = Math.min(1, room / Math.max(1, screen * 0.48));
  return travel * (scale - 1);
}

// All sampling is reversible. The camera holds at the ends of each leg
// while the copy settles. project() already handles easing and scale.
export function journeyPath(width, height, compact, worlds = chapterWorlds) {
  const poses = worlds.map((world) => framing(views[world], width, height, compact));
  // Contact reuses the wide camera without repeating the opening eclipse.
  if (worlds.at(-1) === "contact") poses.at(-1)[slots.eclipse][4] = 0;
  // Gather the small worlds above the final card on a phone.
  if (compact) {
    const wide = poses.at(-1);
    const rest = [0.31, 0.20, 0.346, 0.176, 0.268, 0.378];
    rest.forEach((fraction, i) => { wide[i][1] = fraction * height; });
  } else {
    // Keep the left side free for contact links at the end of the flight.
    const wide = poses.at(-1);
    wide[slots.earth][0] = width * 0.556;
    wide[3][0] = width * 0.51;
  }
  const legs = poses.slice(1).map((target, i) => {
    const start = poses[i].slice();
    const end = target.slice();
    const out = slots[worlds[i]], incoming = slots[worlds[i + 1]];
    if (worlds[i] === worlds[i + 1]) return [start, end];
    if (worlds[i] === "arrival" && incoming !== slots.eclipse) {
      const [x, , r] = start[slots.eclipse];
      end[slots.eclipse] = [x + width * .08, -height * .26, r * 1.32, 0, 0];
    } else if (out === slots.earth && incoming === slots.saturn) {
      // Use the visible horizon as the outgoing reference. The planets'
      // bearings in the overview can be far apart on an ultrawide screen.
      const [, , radius, tilt] = target[slots.saturn];
      start[slots.saturn] = [
        width * 0.91, height * (compact ? 0.15 : 0.24), radius * 0.24, tilt, 0,
      ];
      end[slots.earth] = [
        width * 0.12, height * 1.28, Math.min(width, height) * 0.145, 0, 0,
      ];
    } else if (out !== undefined) {
      // Separate the silhouettes during the pass. Both trajectories are
      // functions of the same position, so reversing a swipe retraces it.
      const [x, y, r, tilt] = start[out];
      end[out] = [x + width * 0.38, y - height * 0.52, r * 0.58, tilt, 0];
      if (incoming !== undefined) {
        const [nx, ny, nr] = end[incoming];
        start[incoming] = [nx - width * 0.20, ny + height * 0.30, nr * 0.135, 0, 0];
      }
    }
    return [start, end];
  });
  return (progress) => {
    const p = Math.max(0, Math.min(legs.length, progress));
    const i = Math.floor(p);
    if (p <= i + 0.1 || worlds[i] === worlds[i + 1]) return poses[i];
    if (p >= i + 0.9) return poses[i + 1];
    return project(...legs[i], (p - i - 0.1) / 0.8);
  };
}
