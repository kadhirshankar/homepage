type Project = {
  slug: string;
  name: string;
  summary: string;
  tools: string;
  role: string;
  invitation?: string;
  dates?: string;
  outcome: string;
  body: string[];
  links?: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "groundtruth",
    name: "GroundTruth",
    summary: "I built an escrow program for land sales. Our 78 integration tests cover risks like paying twice.",
    invitation: "Try the refund demo",
    role: "Escrow developer · Hackathon team",
    outcome: "The recovery script found the original refund on Solana Devnet and saved its receipt.",
    tools: "Rust · Anchor · Solana Devnet",
    body: [
      "In a test closing, the buyer got their deposit back. The script crashed before saving the receipt. How could I confirm the refund without paying twice?",
      "My team built GroundTruth to help people research vacant land in Ohio. I wrote the escrow program. It holds the buyer’s deposit until reviewers approve the title, survey and septic checks. A hold blocks payment to the seller and lets the buyer request a refund.",
      "A rate limit interrupted confirmation. When I resumed the run, the script checked the deal’s transaction history and recovered the original receipt.",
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
    summary: "I tested an AI classifier on 200+ documents and built a queue for human review of uncertain results.",
    role: "Software engineering · Intern and co-op",
    dates: "May 2025 – August 2026",
    outcome: "Reviewers could reopen a file without waiting for text extraction to run again.",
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
    summary: "My iPhone app compares a week of readings with a 30-day baseline. A missing day stays blank so it can’t skew the average.",
    role: "iOS developer",
    outcome: "In the sample week, the six recorded days average 9,400 steps. Treating the blank day as zero would lower that to 8,057.",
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
    summary: "I linked repayments to invoices so a refresh wouldn’t erase the match. Then I added a customer signature before funding.",
    role: "Prototype developer",
    outcome: "The prototype verifies who acknowledged the invoice. It can’t verify whether the business completed the job.",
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
    summary: "I mapped six chapters to a single camera path. Scroll backward and the planets retrace their steps.",
    role: "Designer and developer",
    outcome: "I tested the transition from the ocean planet to the rings at 312 screen sizes.",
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
