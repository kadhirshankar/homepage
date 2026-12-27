import { Article, Icon } from "@/components";
import { profile } from "@/content";
import { pageMeta } from "@/meta";

export const metadata = pageMeta(
  "/about",
  "About",
  "Kadhir Shankar studies computer science and engineering at Ohio State, specializing in AI with a minor in economics.",
);

export default function About() {
  return (
    <Article title="About" label="Ohio State · Class of 2027">
      {profile.about.map((line) => (
        <p key={line}>{line}</p>
      ))}
      <div
        className="outbound contact"
        role="group"
        aria-label="Contact Kadhir"
      >
        <a href={"mailto:" + profile.email}>
          {profile.email}
          <Icon name="ArrowUpRight" />
        </a>
        {profile.links.map(({ label, href }) => (
          <a key={href} href={href}>
            {label}
            <Icon name="ArrowUpRight" />
          </a>
        ))}
      </div>
    </Article>
  );
}
