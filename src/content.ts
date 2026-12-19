// Edit the biography, links, work and writing here. Keep published slugs stable.
export const profile = {
  name: "Kadhir Shankar",
  initials: "KS",
  links: [{ label: "GitHub", href: "https://github.com/kadhirshankar" }],
  about: [
    "I’m Kadhir. I study computer science and engineering at Ohio State, with a focus on AI and a minor in economics.",
    "I like finding out how things work, from the software behind a bank to the way people decide what something is worth.",
    "Outside of that, I lift, play basketball and drive farther than I need to for good food.",
  ],
  work: [
    {
      name: "Huntington",
      text: "I started in front-end development, then worked on banking services and document automation. One problem that stuck with me was deciding when software should ask someone to review a document.",
    },
    {
      name: "VitalSense",
      text: "A personal project exploring how to make sense of sleep, activity and recovery data in a single daily view.",
    },
    {
      name: "GroundTruth",
      text: "My team and I built a prototype for vacant land transactions. We brought property research, owner verification and a test escrow flow into one experience.",
    },
  ],
};

type Note = {
  slug: string;
  title: string;
  body: string[];
  star?: { slot: 1 | 2 | 3; label: string };
  draft?: boolean;
};

const entries: Note[] = [
  {
    slug: "judgment",
    star: { slot: 1, label: "Judgment" },
    title: "When should software ask for help?",
    body: [
      "Imagine a system reading two lines on a form. One is a street name. The other is an account number. It’s equally confident about both.",
      "Would you use the same threshold to send each one to a human reviewer? I’d start by asking what happens if it’s wrong and how hard it would be to undo.",
    ],
  },
  {
    slug: "value",
    star: { slot: 2, label: "Value" },
    title: "Who keeps the value?",
    body: [
      "Say a new tool cuts the time it takes to build a product in half. The company gets an early advantage. A year later, every competitor has the same tool.",
      "Where does that saved time end up? In higher margins, lower prices, or a product that does twice as much?",
    ],
  },
  {
    slug: "detours",
    star: { slot: 3, label: "Detours" },
    title: "Why take the long way home?",
    body: [
      "I like driving around and finding places to eat. If I always took the fastest route, I’d keep passing the same few places.",
      "What would a map look like if you could ask it to spend ten extra minutes showing you something new?",
    ],
  },
];

const slugs = new Set<string>();
for (const { slug, title, body } of entries) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slugs.has(slug))
    throw Error("Invalid or duplicate thought slug: " + slug);
  if (!title.trim() || !body.length || body.some((text) => !text.trim()))
    throw Error("Incomplete thought: " + slug);
  slugs.add(slug);
}
export const notes = entries.filter((n) => !n.draft);
export const stars = [1, 2, 3].map((slot) => {
  const matches = notes.filter((note) => note.star?.slot === slot);
  const label = matches[0]?.star?.label;
  if (matches.length !== 1 || !label?.trim())
    throw Error("Assign one published thought to star " + slot);
  return { label, href: "/thoughts/" + matches[0].slug };
});
