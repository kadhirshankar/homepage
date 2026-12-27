import { RouteBar } from "@/space/route-bar";
import { Icon } from "@/components";
import { sections } from "@/space/destinations.mjs";
import Link from "next/link";
import { profile } from "@/content";
import { pageMeta } from "@/meta";

export const metadata = pageMeta(
  "/",
  profile.name,
  "Kadhir Shankar studies computer science and engineering at Ohio State. Explore his software projects and writing on AI, markets and everyday life.",
);

const previews: Record<string, [string, string]> = {
  earth: [
    "I study computer science and engineering at Ohio State, where I lead our blockchain club’s builders group. I’m usually up for a game of pickup.",
    "More about me",
  ],
  saturn: [
    "I wrote an escrow program for land purchases. During a test, our script crashed right after a refund. I had to recover the receipt without paying the buyer twice.",
    "Explore projects",
  ],
  neptune: [
    "Who benefits when it gets cheaper to reach orbit? I started with a farmer deciding which field to check before dark.",
    "Read the research",
  ],
  mars: [
    "Sometimes I want the drive home to take ten minutes longer. I wish I could tell my maps app that.",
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
            <div className="signature">
              <h1 tabIndex={-1}>
                <span>{first}</span> <span>{rest.join(" ")}</span>
              </h1>
              <canvas aria-hidden="true" id="stardust" />
            </div>
            <div className="identity">I build AI tools and payment systems.</div>
            <Link href="/work" id="view-work" className="view-work">
              View work <Icon name="ArrowUpRight" />
            </Link>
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
            <p>If you’re building something in AI or payments, I’d love to hear what you’re working on. I’m open to projects and software roles.</p>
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
      <RouteBar />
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
