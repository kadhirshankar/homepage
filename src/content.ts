// Keep the published collections and validation available to both Next and Node.
import { projects } from "./content/projects.ts";
import { entries } from "./content/thoughts.ts";

export { profile } from "./content/profile.ts";
export { projects };

for (const collection of [projects, entries]) {
  const slugs = new Set<string>();
  for (const item of collection) {
    const title = "name" in item ? item.name : item.title;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.slug) || slugs.has(item.slug))
      throw Error("Invalid or duplicate slug: " + item.slug);
    if (
      !title.trim() ||
      !item.body.length ||
      item.body.some((text) => !text.trim())
    )
      throw Error("Incomplete page: " + item.slug);
    slugs.add(item.slug);
  }
}
export const notes = entries.filter((n) => !n.draft);
export const stars = [1, 2, 3].map((slot) => {
  const matches = notes.filter((note) => note.star?.slot === slot);
  const label = matches[0]?.star?.label;
  if (matches.length !== 1 || !label?.trim())
    throw Error("Assign one published thought to star " + slot);
  return { label, href: "/thoughts/" + matches[0].slug };
});
