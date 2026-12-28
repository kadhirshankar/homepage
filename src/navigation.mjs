// Keys identify content. IDs preserve published fragments independently of camera assignments.
export const routes = {
  home: { key: "home", id: "arrival", label: "Home", href: "/" },
  about: { key: "about", id: "earth", label: "About", href: "/about" },
  work: { key: "work", id: "saturn", label: "Work", href: "/work" },
  research: { key: "research", id: "neptune", label: "Research", href: "/research" },
  philosophy: { key: "philosophy", id: "eclipse", label: "Philosophy", href: "/philosophy" },
  thoughts: { key: "thoughts", id: "mars", label: "Thoughts", href: "/thoughts" },
  stars: { key: "stars", label: "Star map", href: "/stars" },
};

export const sections = [routes.about, routes.work, routes.research, routes.thoughts, routes.philosophy];
export const contact = { key: "contact", id: "contact", label: "Contact" };
export const stops = [routes.home, ...sections, contact];
export const chapters = stops.map(stop => stop.id);
export const pages = [routes.home, ...sections, routes.stars];

export function bearing(position) {
  const number = value => String(value).padStart(2, "0");
  return number(position) + " / " + number(stops.length - 1);
}

export function routeKey(path) {
  return Object.values(routes).find(({href}) =>
    path === href || (href !== "/" && path.startsWith(href + "/"))
  )?.key;
}
