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
    "My dad is the reason I got into software. I can’t point to the day it clicked. I just grew up wanting to understand what he could do with a computer.",
    "I’m studying computer science and engineering at Ohio State, specializing in AI and minoring in economics. I expect to graduate in May 2027.",
    "I spent 15 months at Huntington National Bank, going from building interfaces to teaching software to read documents. The part I still think about is how a system should behave when it’s unsure.",
    "I also lead the builders group at Ohio State’s Blockchain Club. I like seeing an idea go from a conversation with friends to something we can actually try.",
    "A good day outside of work involves a hard lift, pickup basketball and a long drive with Drake or Lil Baby on. I’ll go a few extra miles for good chicken.",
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
    summary: "An escrow program for buying land in Ohio",
    tools: "Rust · Anchor · Solana Devnet",
    body: [
      "In one of our test closings, the buyer got their deposit back. The script running the closing crashed before it could record the refund.",
      "My team built GroundTruth to help people research vacant land in Ohio. I wrote the escrow program. It holds the buyer’s deposit until reviewers approve the title, survey and septic checks. A hold blocks payment to the seller and lets the buyer request a refund.",
      "When our connection hit a rate limit, retrying the transfer would have been a bad guess. I resumed the run by reading the deal’s transaction history. The refund was there. The script recovered the receipt and moved on to the second closing.",
      "We verified both outcomes on Solana Devnet with 25 test USDC each. The 78 integration tests also cover attempts to pay the wrong account or settle twice.",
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
    summary: "From a React calculator to AI document review",
    tools: "May 2025 – August 2026 · React · Java · Python · AWS",
    body: [
      "I started at Huntington National Bank as a front-end intern. I helped rebuild an investment calculator in React that new engineers could use to learn the bank’s design system.",
      "During my software engineering co-op, I migrated at least eight banking services from SOAP to REST. For each one I compared the old and new responses to catch changes that could break a screen downstream.",
      "My last summer focused on document classification. I built a Python prototype with Amazon Textract and Bedrock and tested it on more than 200 documents. The question that took the most thought was what to do with the ones the model couldn’t confidently classify.",
      "I built a Streamlit review queue so someone could check those files. I also cached the extracted text. Reopening a file no longer meant waiting for Textract to read it again.",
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
    summary: "The iPhone app I use to track sleep and recovery",
    tools: "SwiftUI · Swift Charts · Google Health",
    body: [
      "I like training hard. The morning after a workout, I want to know how I slept and whether my resting heart rate looks unusual for me. I built VitalSense so I could check both on one screen.",
      "My iPhone app brings together sleep, resting heart rate, heart rate variability and steps. I compare the last seven days with the previous 30 to put a single morning in context.",
      "A blank day turned out to be one of the most important things to get right. If I forget to wear a tracker, counting that day as zero can make an ordinary week look like a drop in activity. I keep missing readings separate so the average only includes days I actually recorded.",
    ],
  },
  {
    slug: "invoicebridge",
    name: "InvoiceBridge",
    summary: "A prototype for getting paid before an invoice is due",
    tools: "React · TypeScript · Rust · Solana Devnet",
    body: [
      "A small business can finish a job today and wait a month for payment. At an Ohio State hackathon, I built a demo of what it would take for someone else to advance the money.",
      "I kept the numbers small. A funder advances 8 test USDC to the business and receives 10 when the customer pays. I attached the invoice ID to each transfer so the app could match the payments to the right invoice after a refresh.",
      "That left a bigger question. How does the funder know the customer agrees they owe the money? In the second version, I moved the rules into a Solana program and required the customer to acknowledge the invoice before anyone could fund it.",
      "The prototype runs on a test network. It can check who signed and what they agreed to. Verifying that the underlying job was actually completed is a separate problem.",
    ],
  },
  {
    slug: "homepage",
    name: "This site",
    summary: "A sky you can navigate",
    tools: "Next.js · TypeScript · Canvas",
    body: [
      "I wanted to make a site you could spend a few minutes exploring, even if you only came for one link. That gave me two ways to design the same trip. You can scroll from world to world or go straight to the page you came for.",
      "The camera follows the position of each section on the page. When I first moved the planets to frame my name, the ocean world slipped out of sight before the rings appeared. I changed the path between them and tested the handoff across 312 screen sizes.",
      "I load small textures for the opening view and bring in the detailed ones on approach. That keeps the first set under 300 KB.",
      "Try turning the ringed planet in Telescope. The clouds slide under the shadow of the rings. I calculate the lighting once for each point on the sphere, then sample a different longitude as each cloud belt moves.",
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
