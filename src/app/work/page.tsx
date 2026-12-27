import Link from "next/link";
import { Article, Icon, Inspection } from "@/components";
import { projects } from "@/content";
import { pageMeta } from "@/meta";

export const metadata = pageMeta(
  "/work",
  "Work",
  "Selected work in banking, escrow, wearable data and interactive graphics by Kadhir Shankar.",
);

export default function Work() {
  return (
    <Article title="Work">
      {projects.map(({ slug, name, summary, tools, links, role, outcome }, i) => (
        <div className="record" key={slug}>
          <span className="index-no" aria-hidden="true">0{i + 1}</span>
          <Link href={"/work/" + slug} className="topic project">
            <span>
              {name}
              <small>{summary}</small>
            </span>
            <Icon name="ChevronRight" />
          </Link>
          <Inspection id={slug} label={"Details for " + name}>
            <dl>
              <dt>Role</dt><dd>{role}</dd>
              <dt>Stack</dt><dd>{tools}</dd>
              <dt>Outcome</dt><dd>{outcome}</dd>
            </dl>
            <Link data-permalink="" href={"/work/" + slug}>
              Read case study <Icon name="ChevronRight" />
            </Link>
            {links?.map(({label,href}) => href.startsWith("/") ?
              <Link key={href} href={href}>{label}</Link> :
              <a key={href} href={href}>{label}<Icon name="ArrowUpRight" /></a>)}
          </Inspection>
        </div>
      ))}
    </Article>
  );
}
