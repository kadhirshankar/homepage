// Keep published slugs stable. The first profile link also appears in the header.
export const profile = {
  name: "Kadhir Shankar",
  initials: "KS",
  links: [
    { label: "GitHub", href: "https://github.com/kadhirshankar" },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/kadhir-shankar-53684b274/",
    },
  ],
  email: "kadhirsh@gmail.com",
  about: [
    "I’m Kadhir. I study computer science and engineering at Ohio State, where I specialize in AI and minor in economics.",
    "I like building software for decisions people have to make. At Huntington, that meant figuring out which documents needed a second look. At Ohio State, I lead the Blockchain Club’s builders group.",
    "Away from a screen, I lift, play basketball and drive farther than I need to for good food.",
  ],
};

type Project = {
  slug: string;
  name: string;
  summary: string;
  tools: string;
  body: string[];
  links?: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "groundtruth",
    name: "GroundTruth",
    summary: "Escrow for a land purchase",
    tools: "Rust · Anchor · Solana Devnet",
    body: [
      "A buyer is ready to close on a piece of land. The title is clear, but the survey reveals a boundary dispute. What should happen to the money?",
      "My team built GroundTruth to help people research vacant land in Ohio. I built the escrow program. It holds test USDC until the assigned reviewers approve the title, survey and septic checks.",
      "A reviewer can put the deal on hold. That blocks payment to the seller and lets only the buyer request a refund. The 78 integration tests cover both outcomes, including attempts to pay the wrong account or settle twice.",
    ],
    links: [
      {
        label: "Escrow code",
        href: "https://github.com/hudakjoseph28/GroundTruth/tree/main/escrow",
      },
      {
        label: "Test suite",
        href: "https://github.com/hudakjoseph28/GroundTruth/blob/main/escrow/tests/groundtruth_escrow.ts",
      },
      {
        label: "Devnet results",
        href: "https://github.com/hudakjoseph28/GroundTruth/blob/main/escrow/demo-results/README.md",
      },
    ],
  },
  {
    slug: "huntington",
    name: "Huntington",
    summary: "Banking software and document review",
    tools: "React · Java · Python · AWS",
    body: [
      "At Huntington National Bank, I helped build a React investment calculator that became an onboarding exercise for new engineers.",
      "During my co-op, I moved banking services from SOAP to REST in Java. I compared responses from the old and new APIs to check that the applications using them would still see the same results.",
      "I came back to work on document classification. I built a Python prototype with Amazon Bedrock, tested it on more than 200 documents and added a review queue for uncertain results. Caching previous extractions let reviewers revisit a file without running Textract again.",
    ],
    links: [
      {
        label: "When should software ask for help?",
        href: "/thoughts/judgment",
      },
    ],
  },
  {
    slug: "vitalsense",
    name: "VitalSense",
    summary: "A personal baseline for wearable data",
    tools: "SwiftUI · Swift Charts · Python",
    body: [
      "A resting heart rate of 60 means very little to me on its own. I want to know how it compares with my last few weeks, and whether anything else changed at the same time.",
      "I built an iPhone app that brings sleep, steps, resting heart rate and heart rate variability into one daily view. It shows a seven-day average alongside a baseline from the preceding 30 days.",
      "The tricky part was keeping the history trustworthy. A day with zero steps and a day with no reading tell different stories. I separated missing readings from measurements, isolated cached records by account and tested how the app recovers after a Google Health session expires.",
    ],
  },
  {
    slug: "homepage",
    name: "This site",
    summary: "A sky you can navigate",
    tools: "Next.js · TypeScript · Canvas",
    body: [
      "I wanted a homepage that felt a little like looking up at the night sky. Someone looking for my work should also be able to find it in one click.",
      "Each planet has a matching link in the header. The three brightest stars open essays. A single canvas stays alive between pages so the camera can fly from one to the next.",
      "The first version loaded every planet in full detail, even when it was barely a speck. I now load close-ups on approach. The textures for the opening view take less than 300 KB.",
      "Try turning the ringed planet in Telescope. The storm moves with the clouds while the rings cast a shadow in the same place. I calculate the lighting once for each point on the sphere and change which longitude falls under it.",
      "Every destination has its own URL and readable HTML. The articles still work if the scene fails to load, and visitors who prefer reduced motion can skip the flights.",
    ],
    links: [{ label: "Star map", href: "/stars" }],
  },
];

type Note = {
  slug: string;
  title: string;
  topic: string;
  body: string[];
  star?: { slot: 1 | 2 | 3; label: string };
  draft?: boolean;
};

const entries: Note[] = [
  {
    slug: "judgment",
    star: { slot: 1, label: "Judgment" },
    title: "When should software ask for help?",
    topic: "Software",
    body: [
      "Imagine a system reading a form. It’s equally confident about the spelling of a street name and the last digit of an account number. Should it ask a person to check both?",
      "I’d want to know what happens next. A misspelled street in a draft is easy to fix. A payment sent to the wrong account could take days to unwind.",
      "That changes what I want from a review queue. Show me where a mistake would be expensive, the line the software read and the action my answer will trigger. I’d let the reviewer see the original before showing the model’s guess.",
      "The question I’d measure is how many costly mistakes people catch in an hour of review. A shorter queue alone can’t tell me that.",
    ],
  },
  {
    slug: "value",
    star: { slot: 2, label: "Value" },
    title: "Who keeps the value?",
    topic: "Markets",
    body: [
      "Two firms each charge $1,000 for a report that costs $600 to produce. One finds a tool that cuts the cost to $300. For a while, it keeps an extra $300 on every sale.",
      "Then the other firm gets the tool. If customers see the reports as interchangeable, one firm can win business by charging less. At a price of $700, both firms earn the same $400 per report they started with. The customer keeps the entire saving.",
      "Now change one detail. Suppose one firm has ten years of records that let it answer a question its competitor can’t. The tool saves both firms time, but the customer has a reason to stick with one.",
      "That’s the question I come back to when a company announces a productivity gain. Once everyone has the tool, what will customers still pay that particular company for?",
    ],
  },
  {
    slug: "detours",
    star: { slot: 3, label: "Detours" },
    title: "Why take the long way home?",
    topic: "Life",
    body: [
      "I like driving around and finding places to eat. The trouble with always taking the fastest route home is that I keep passing the same handful of restaurants.",
      "I’d like a map with a ten-minute detour setting. Give it a destination and a little extra time. It picks a road I rarely take and lets me find out what’s there.",
      "I’d leave the restaurant ratings off the screen. Half the fun is spotting a crowded parking lot, wondering what everyone ordered and deciding to pull in.",
    ],
  },
];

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
