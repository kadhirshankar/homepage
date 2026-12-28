type Note = {
  slug: string;
  title: string;
  topic: string;
  body: string[];
  star?: { slot: 1 | 2 | 3; label: string };
  draft?: boolean;
};

export const entries: Note[] = [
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
