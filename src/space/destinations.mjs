import { routes, routeKey, stops } from "../navigation.mjs";
import { views } from "./camera.mjs";

export { views, slots } from "./camera.mjs";
export { chapters } from "../navigation.mjs";

// Published links can change order or share a world without renumbering cameras.
const assignments = {
  home: "arrival", about: "earth", work: "saturn", research: "neptune",
  thoughts: "mars", philosophy: "eclipse", stars: "stars", contact: "contact",
};
export const chapterWorlds = stops.map(({ key }) => assignments[key]);
export const chapterViews = chapterWorlds.map(world => views[world]);

// Picking and Telescope follow renderer order, independent of the reading order.
export const planets = [routes.about, routes.work, routes.thoughts];
export const scopeTargets = [routes.stars, ...planets, routes.stars, routes.research];

export function cameraForPath(path, stars) {
  const index = stars.findIndex(star => star.href === path);
  if (index >= 0) return index + 4;
  return views[assignments[routeKey(path)]] ?? views.mars;
}

export function telescopeView(view, progress) {
  const selected = view === views.arrival ? chapterViews[Math.round(progress)] : view;
  if (selected === views.neptune) return 5;
  if (selected === views.eclipse) return 0;
  return Math.min(4, selected + 1);
}

// Load higher-resolution textures ahead of their world, even if stops move.
const detail = {
  saturn: { asset: "gas", lead: 1.62, linger: 0.9 },
  neptune: { asset: "ice", lead: 1.2, linger: 1 },
  mars: { asset: "rust", lead: 1.05, linger: 1 },
};
export const detailWindows = chapterWorlds.flatMap((world, i) => {
  const spec = detail[world];
  return spec ? [{ asset: spec.asset, from: +(i - spec.lead).toFixed(2), to: i + spec.linger }] : [];
});
