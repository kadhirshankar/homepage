"use client";
import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "@/components";
import { sections } from "./destinations.mjs";
import { Commands } from "./commands";
import { Controls, NameMode } from "./controls";
import { mountSpace } from "./runtime.mjs";

type Destination = { label: string; href: string };
type Props = {
  children: React.ReactNode;
  name: string;
  initials: string;
  links: Destination[];
  stars: Destination[];
};
const planets = sections.filter((s) => s.view < 3).sort((a, b) => a.view - b.view);

export function Stage({ children, name, initials, stars, links }: Props) {
  const path = usePathname().replace(/\/+$/, "") || "/";
  const router = useRouter();
  const stage = useRef<HTMLElement>(null);
  const runtime = useRef<ReturnType<typeof mountSpace> | null>(null);
  const home = path === "/",
    map = path === "/stars";
  const index = stars.findIndex((s) => s.href === path);
  const planet = sections.find(
    (p) => p.href === path || path.startsWith(p.href + "/"),
  );
  const camera = home
    ? -1
    : map
      ? 3
      : index >= 0
        ? index + 4
        : planet?.view ?? 2;

  useLayoutEffect(() => {
    const instance = mountSpace(stage.current!, stars, (url: string) =>
      router.push(url),
    );
    runtime.current = instance;
    return () => {
      instance.dispose();
      runtime.current = null;
    };
  }, [router, stars]);
  useLayoutEffect(() => {
    runtime.current?.navigate(camera, path);
  }, [camera, path, router, stars]);

  return (
    <main
      id="stage"
      className={home ? "home" : map ? "map" : "reading"}
      ref={stage}
    >
      <canvas id="space" aria-hidden="true" />
      <div className="mask" />
      <div className="veil" />
      {home && <a href="#earth" className="skip">Skip to introduction</a>}
      <header>
        <Link href="/" aria-label={name + " home"} id="brand">
          {initials}
        </Link>
        <NameMode />
        <button type="button" id="commands" aria-label="Search and commands" aria-keyshortcuts="Meta+k Control+k" hidden>
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>
          </svg>
          <kbd>⌘ K</kbd>
        </button>
        <button
          type="button"
          id="menu"
          aria-controls="sections"
          aria-expanded="false"
        >
          Menu
        </button>
        <nav id="sections" aria-label="Sections">
          {sections.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              aria-current={
                p.href === path
                  ? "page"
                  : path.startsWith(p.href + "/")
                    ? "location"
                    : undefined
              }
            >
              {p.label}
            </Link>
          ))}
          {links.map((link) => (
            <a className="external" key={link.href} href={link.href}>
              {link.label}
              <Icon name="ArrowUpRight" />
            </a>
          ))}
        </nav>
      </header>
      {children}
      <div
        id="targets"
        role="group"
        aria-label="Explore by destination"
        hidden={!home && !map}
      >
        {[...planets, ...stars].map(({ label, href }, i) => (
          <Link
            key={href}
            className={i < 3 ? "pin" : "pin star"}
            href={i < 3 ? href : href + "#sky"}
            aria-label={i < 3 ? label : "Read " + label}
            hidden={!home && i < 3}
            prefetch={false}
          >
            {i < 2 && <span className="hit" aria-hidden="true" />}
            <span className="caption">{label}</span>
          </Link>
        ))}
      </div>
      <Controls />
      <Commands />
    </main>
  );
}
