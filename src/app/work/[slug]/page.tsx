import Link from "next/link";
import { notFound } from "next/navigation";
import { Article, Icon, NextPage } from "@/components";
import { projects } from "@/content";
import { pageMeta } from "@/meta";
import { Escrow } from "./escrow";
import { Week } from "./week";

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

async function findProject({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  return projects.find((p) => p.slug === slug) ?? notFound();
}

export async function generateMetadata(props: PageProps<"/work/[slug]">) {
  const project = await findProject(props);
  return pageMeta(
    "/work/" + project.slug,
    project.name,
    project.summary,
  );
}

export default async function Project(props: PageProps<"/work/[slug]">) {
  const project = await findProject(props);
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  return (
    <Article title={project.name} section="Work" label={project.tools}>
      <div className="case-role">{project.role}{project.dates && " · " + project.dates}</div>
      <p>{project.body[0]}</p>
      {project.slug === "groundtruth" && <Escrow />}
      {project.body.slice(1).map((line) => (
        <p key={line}>{line}</p>
      ))}
      {project.slug === "vitalsense" && <Week />}
      {project.links && (
        <div className="outbound">
          {project.links.map(({ href, label }) =>
            href.startsWith("/") ? (
              <Link href={href} key={href}>
                {label}
                <Icon name="ChevronRight" />
              </Link>
            ) : (
              <a href={href} key={href}>
                {label}
                <Icon name="ArrowUpRight" />
              </a>
            ),
          )}
          {project.slug === "homepage" && (
            <>
              <button type="button" data-scope-view="2">
                View the rings <Icon name="Telescope" />
              </button>
              <button type="button" data-scope-view="3">
                View the sun <Icon name="Telescope" />
              </button>
            </>
          )}
        </div>
      )}
      <NextPage label={next.name} href={"/work/" + next.slug} />
    </Article>
  );
}
