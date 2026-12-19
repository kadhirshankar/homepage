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
      <use href={"/icons.svg#" + name} />
    </svg>
  );
}

export function Article({
  children,
  title,
  note = false,
}: {
  children: ReactNode;
  title: string;
  note?: boolean;
}) {
  return (
    <div id="content">
      <article className={note ? "idea fresh" : "fresh"}>
        {note ? (
          <>
            <Link href="/thoughts" className="return to-index">
              <Icon name="ArrowLeft" />
              Thoughts
            </Link>
            <Link href="/stars" className="return to-map">
              <Icon name="Orbit" />
              Star map
            </Link>
          </>
        ) : (
          <Link className="return" href="/">
            <Icon name="X" />
            Back home
          </Link>
        )}
        <h1 tabIndex={-1}>{title}</h1>
        {children}
      </article>
    </div>
  );
}
