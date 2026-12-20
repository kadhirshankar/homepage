import { Icon } from "@/components";
import { sections } from "@/space/destinations.mjs";
import Link from "next/link";
import { profile } from "@/content";
import { pageMeta } from "@/meta";

export const metadata = pageMeta(
  "/",
  profile.name,
  "Software, AI and economics at Ohio State. Selected engineering work and notes on technology, markets and everyday life.",
);

const previews: Record<string, [string, string]> = {
  earth: [
    "My dad got me into software. I study computer science at Ohio State. I’ll drive a long way for good food.",
    "More about me",
  ],
  saturn: [
    "I’ve built tools to flag documents for review and to make sense of my own sleep and recovery data.",
    "View work",
  ],
  neptune: [
    "If getting to orbit gets cheaper, who benefits most? I’d start with a farmer and a field that’s turning brown.",
    "Read the research",
  ],
  mars: [
    "Why take the long way home? I have an idea for a map that gives you ten extra minutes to get lost.",
    "Browse thoughts",
  ],
  eclipse: [
    "If I had complete control of my time, what would I do on an ordinary Tuesday?",
    "Read the reflection",
  ],
};

export default function Home() {
  const [first, ...rest] = profile.name.split(" ");
  return (
    <>
      <div id="journey">
        <div className="chapter" id="arrival">
          <div className="hero">
            <h1 tabIndex={-1}>
              <span>{first}</span> <span>{rest.join(" ")}</span>
            </h1>
          </div>
        </div>
        {sections.map(({ id, label, href }) => (
          <section
            key={id}
            className="chapter"
            id={id}
            aria-labelledby={id + "-title"}
          >
            <div className="introduction">
              <h2 tabIndex={-1} id={id + "-title"}>
                {label}
              </h2>
              <p>{previews[id][0]}</p>
              <Link href={href} id={id + "-link"}>
                {previews[id][1]}
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="m6 3.5 4.5 4.5L6 12.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            </div>
          </section>
        ))}
        <section className="chapter" id="contact" aria-labelledby="contact-title">
          <div className="introduction">
            <h2 tabIndex={-1} id="contact-title">Let’s talk.</h2>
            <p>Have an idea, a question, or something you want to build together?</p>
            <div className="outbound">
              {[{ label: "Email", href: "mailto:" + profile.email }, ...profile.links].map(
                ({ label, href }) => (
                  <a key={href} href={href}>
                    {label} <Icon name="ArrowUpRight" />
                  </a>
                ),
              )}
            </div>
          </div>
        </section>
      </div>
      <a id="advance" href="#earth" aria-label="Continue to About">
        <svg
          width="22"
          height="22"
          viewBox="0 0 22 22"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="m4 8 7 6 7-6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </a>
      <Link id="trace" href="/stars" aria-label="Star map">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.35"
          aria-hidden="true"
        >
          <path d="m4 16 5-10 7 7 5-9M9 6l2 14 5-7" opacity=".65" />
          {[
            [4, 16],
            [9, 6],
            [16, 13],
            [21, 4],
            [11, 20],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="1.6" fill="#020308" />
          ))}
        </svg>
        <span>Star map</span>
      </Link>
    </>
  );
}
