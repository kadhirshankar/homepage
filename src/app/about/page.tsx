import { Article, Icon } from "@/components";
import { profile } from "@/content";
export const metadata = { title: "About" };
export default function About() {
  return (
    <Article title="About">
      {profile.about.map((line) => (
        <p key={line}>{line}</p>
      ))}
      {profile.links.slice(1).map(({ label, href }) => (
        <a className="topic" href={href} key={href}>
          {label}
          <Icon name="ArrowUpRight" />
        </a>
      ))}
    </Article>
  );
}
