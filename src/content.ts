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
    "My dad got me into software engineering. Now I study computer science and engineering at Ohio State, where I specialize in AI and minor in economics. I graduate in May 2027.",
    "I spent 15 months at Huntington National Bank. I helped rebuild an investment calculator, then built a review queue for documents an AI struggled to classify.",
    "I lead the builders group at Ohio State’s Blockchain Club. I keep coming back to the moment a payment app freezes. How do you know if the money moved?",
    "Outside of that, I lift, play pickup basketball and look for new places to eat with friends. Give me a good chicken spot and a long drive with Drake or Lil Baby on and I’m happy.",
    "If you’re building something in AI or payments, or just want to trade ideas, I’d love to hear from you.",
  ],
};

type Project = {
  slug: string;
  name: string;
  summary: string;
  tools: string;
  role: string;
  outcome: string;
  body: string[];
  links?: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "groundtruth",
    name: "GroundTruth",
    summary: "Try the escrow simulation and see how I prevented a duplicate refund",
    role: "Escrow developer on a hackathon team",
    outcome: "Recovered a missing refund receipt on Solana Devnet. Our 78 tests cover the payment rules, including attempts to settle twice.",
    tools: "Rust · Anchor · Solana Devnet",
    body: [
      "In one of our test closings, the buyer got their deposit back. The script running the closing crashed before it could record the refund.",
      "My team built GroundTruth to help people research vacant land in Ohio. I wrote the escrow program. It holds the buyer’s deposit until reviewers approve the title, survey and septic checks. A hold blocks payment to the seller and lets the buyer request a refund.",
      "We’d hit a rate limit while confirming the refund. The script needed to know whether the payment had already gone through. When I resumed the run, it checked the deal’s transaction history, found the refund and recovered the receipt before starting the next closing.",
      "We verified both outcomes on Solana Devnet with 25 test USDC each. Our 78 integration tests also cover attempts to pay the wrong account or settle twice.",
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
    summary: "How I flagged uncertain AI predictions for a human reviewer",
    role: "Software engineering co-op and intern · May 2025 – August 2026",
    outcome: "Tested the classifier on 200+ documents and built a queue where reviewers could check uncertain results.",
    tools: "React · Java · Python · AWS",
    body: [
      "What should happen when a document classifier can’t tell what it’s looking at? That question shaped the review tool I built during my last summer at Huntington National Bank.",
      "I tested a Python prototype on more than 200 documents. It used Amazon Bedrock to classify the extracted text. I built a Streamlit queue where a reviewer could check uncertain results.",
      "When a reviewer reopened a file, the text hadn’t changed. I cached it so they could go straight back to the document without waiting for another extraction.",
      "I’d spent the previous year on other parts of the bank’s software. I helped rebuild an investment calculator in React and move eight services from SOAP to REST in Java. I compared old and new responses to catch changes that could break a screen downstream.",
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
    summary: "How my iPhone app handles a missing day of health data",
    role: "iOS developer",
    outcome: "I can compare a week of readings with the previous 30 days without counting a missing day as zero.",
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
    summary: "What a customer signature can prove about an invoice",
    role: "Prototype developer",
    outcome: "The program requires customer approval before funding and matches repayments to invoices after a refresh.",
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
    role: "Designer and developer",
    outcome: "One camera follows six chapters. Scroll back and the scene retraces the same path.",
    tools: "Next.js · TypeScript · Canvas",
    body: [
      "I wanted a place for my work and a few things I think about on long drives. I also wanted an excuse to build a telescope.",
      "The camera follows the position of each section on the page. When I first moved the planets to frame my name, the ocean world slipped out of sight before the rings appeared. I changed the path between them and tested the handoff across 312 screen sizes.",
      "Tap an empty patch of sky on the homepage. The light travels through the same dust you see behind the planets. I reuse a small piece of the sky texture and change which parts catch the light as the wave passes.",
      "Zoom in on the sun and watch the loops along its edge. Each one is a bundle of curves whose ends stay at the surface while the middle lifts and twists. I use fewer curves when the sun is small enough to cover with a fingertip.",
      "Try turning the ringed planet in Telescope. The clouds slide under the shadow of the rings. I calculate the lighting once for each point on the sphere, then sample a different longitude as each cloud belt moves.",
      "The opening textures total less than 300 KB. Higher resolution images load on approach, and every project and essay works even if the sky never loads.",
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
