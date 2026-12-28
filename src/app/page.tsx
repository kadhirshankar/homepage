import { RouteBar } from "@/space/route-bar";
import { Glass } from "@/glass";
import { Icon } from "@/components";
import { bearing, sections, stops } from "@/navigation.mjs";
import { availability, contactTitle, identity, previews } from "@/content/home";
import Link from "next/link";
import { profile } from "@/content";
import { pageMeta } from "@/meta";

export const metadata = pageMeta(
  "/",
  profile.name,
  "Kadhir Shankar studies computer science and engineering at Ohio State. Explore his software projects and writing on AI, markets and everyday life.",
);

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
            <div className="identity">{identity}</div>
            <Link href="/work" data-glass="3" id="view-work" className="view-work">
              View work <Icon name="ArrowUpRight" />
            </Link>
          </div>
        </div>
        {sections.map(({ id, key, label, href }, index) => (
          <section
            key={id}
            className="chapter"
            id={id}
            aria-labelledby={id + "-title"}
          >
            <Glass tier={1} className="introduction">
              <div className="bearing" aria-hidden="true">{bearing(index + 1)}</div>
              <h2 tabIndex={-1} id={id + "-title"}>
                {label}
              </h2>
              <p>{previews[key][0]}</p>
              <Link href={href} id={id + "-link"}>
                {previews[key][1]}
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
            </Glass>
          </section>
        ))}
        <section className="chapter" id="contact" aria-labelledby="contact-title">
          <Glass tier={1} className="introduction">
            <div className="bearing" aria-hidden="true">{bearing(stops.length - 1)}</div>
            <h2 tabIndex={-1} id="contact-title">{contactTitle}</h2>
            <p>{availability}</p>
            <div className="outbound">
              {[{ label: "Email", href: "mailto:" + profile.email }, ...profile.links].map(
                ({ label, href }) => (
                  <a key={href} href={href}>
                    {label} <Icon name="ArrowUpRight" />
                  </a>
                ),
              )}
            </div>
          </Glass>
        </section>
      </div>
      <RouteBar />
      <a id="advance" href={"#" + sections[0].id} aria-label={"Continue to " + sections[0].label}>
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
