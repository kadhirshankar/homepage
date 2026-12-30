import { Glass } from "./glass";
import { base } from "./paths.mjs";
import Link from "next/link";
import type { ReactNode } from "react";

export function Icon({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <use href={base + "/icons.svg#" + name} />
    </svg>
  );
}

export function Article({
  children,
  title,
  section,
  label,
  essayFont,
}: {
  children: ReactNode;
  title: string;
  section?: "Work" | "Thoughts";
  label?: string;
  essayFont?: string;
}) {
  return (
    <div id="content" className={essayFont}>
      <Glass as="article" tier={2} data-essay={essayFont ? "" : undefined} className={section ? "idea fresh" : "fresh"}>
        {section === "Thoughts" ? (
          <>
            <Link href="/thoughts" className="return to-index">
              <Icon name="ArrowLeft" /> Thoughts
            </Link>
            <Link href="/stars" className="return to-map">
              <Icon name="Orbit" /> Star map
            </Link>
          </>
        ) : (
          <Link className="return" href={section ? "/work" : "/"}>
            <Icon name="ArrowLeft" /> {section || "Home"}
          </Link>
        )}
        <h1 tabIndex={-1}>{title}</h1>
        {label && <div className="byline bearing">{label}</div>}
        {children}
      </Glass>
    </div>
  );
}

export function NextPage({ label, href }: { label: string; href: string }) {
  return (
    <Link className="next-page" href={href}>
      <span>Next</span>
      <strong>{label}</strong>
      <Icon name="ChevronRight" />
    </Link>
  );
}

export function Inspection({id, label, children, accessibleLabel}: {
  id: string; label: string; children: ReactNode; accessibleLabel?: string;
}) {
  return (
    <details className="inspection" id={id}>
      <summary aria-label={accessibleLabel}>{label}</summary>
      <div>
        {children}
        <button type="button" data-copy={id}>Copy link</button>
      </div>
    </details>
  );
}
