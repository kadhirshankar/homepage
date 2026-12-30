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
      <div className="portfolio">
        {projects.map(({ slug, name, summary, tools, links, role, outcome, invitation, dates }) => (
          <section key={slug} aria-labelledby={slug + "-title"}>
            <div className="credit">{role}</div>
            <h2 id={slug + "-title"}>
              <Link href={"/work/" + slug} className="project">
                {name} <Icon name="ArrowLeft" />
              </Link>
            </h2>
            <p>{summary}</p>
            <div className="project-actions">
              {invitation && (
                <Link href={"/work/" + slug} className="invitation" id={slug + "-demo"}>
                  {invitation} <Icon name="ChevronRight" />
                </Link>
              )}
              <Inspection id={slug} label={<>Details<span className="reader-only"> for {name}</span></>}>
                <dl>
                  {dates && <><dt>Dates</dt><dd>{dates}</dd></>}
                  <dt>Stack</dt><dd>{tools}</dd>
                  <dt>Result</dt><dd>{outcome}</dd>
                </dl>
                <Link data-permalink="" href={"/work/" + slug}>
                  Read case study<span className="reader-only"> for {name}</span> <Icon name="ChevronRight" />
                </Link>
                {links?.map(({label,href}) => href.startsWith("/") ?
                  <Link key={href} href={href}>{label}</Link> :
                  <a key={href} href={href}>{label}<Icon name="ArrowUpRight" /></a>)}
              </Inspection>
            </div>
          </section>
        ))}
      </div>
    </Article>
  );
}
