// Camera IDs are stable across articles, chapter order and Telescope shortcuts.
// Slots 0–5 are the pickable objects in the opening. Slot 6 is the sky camera.
export const views = {
  arrival: -1, earth: 0, saturn: 1, mars: 2, stars: 3,
  neptune: 12, eclipse: 13, iceScope: 14, contact: -1,
};
export const slots = { earth: 0, saturn: 1, mars: 2, sky: 6, neptune: 7, eclipse: 8 };
export const sections = [
  { id: "earth", label: "About", href: "/about" },
  { id: "saturn", label: "Work", href: "/work" },
  { id: "neptune", label: "Research", href: "/research" },
  { id: "mars", label: "Thoughts", href: "/thoughts" },
  { id: "eclipse", label: "Philosophy", href: "/philosophy" },
].map((s) => ({ ...s, view: views[s.id] }));
export const chapters = ["arrival", ...sections.map((s) => s.id), "contact"];
export const chapterViews = chapters.map((id) => views[id]);

export function telescopeView(view, progress) {
  const selected = view === views.arrival ? chapterViews[Math.round(progress)] : view;
  if (selected === views.neptune) return 5;
  if (selected === views.eclipse) return 0;
  return Math.min(4, selected + 1);
}
