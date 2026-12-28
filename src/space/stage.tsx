"use client";
import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Glass, GlassOptics } from "@/glass";
import { Icon } from "@/components";
import { sections, routes, routeKey } from "../navigation.mjs";
import { cameraForPath, planets } from "./destinations.mjs";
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
export function Stage({ children, name, initials, stars, links }: Props) {
  const path = usePathname().replace(/\/+$/, "") || "/";
  const router = useRouter();
  const stage = useRef<HTMLElement>(null);
  const runtime = useRef<ReturnType<typeof mountSpace> | null>(null);
  const home = path === routes.home.href,
    map = path === routes.stars.href;
  const camera = cameraForPath(path, stars);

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
      data-section={routeKey(path)}
      className={home ? "home" : map ? "map" : "reading"}
      ref={stage}
    >
      <GlassOptics />
      <canvas id="space" aria-hidden="true" />
      <div className="mask" />
      <div className="veil" />
      {home && <a href={"#" + sections[0].id} className="skip">Skip to introduction</a>}
      <header>
        <Link href="/" aria-label={initials + " · " + name + " home"} id="brand">
          {initials}
        </Link>
        <NameMode />
        <button type="button" data-glass="3" id="commands" aria-label="Search and commands" aria-keyshortcuts="Meta+k Control+k" hidden>
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>
          </svg>
          <kbd>⌘ K</kbd>
        </button>
        <button
          type="button"
          data-glass="3" id="menu"
          aria-controls="sections"
          aria-expanded="false"
        >
          Menu
        </button>
        <Glass as="nav" tier={2} id="sections" aria-label="Sections">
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
        </Glass>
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
      <span id="horizon-help" hidden>
        Drag horizontally or use the left and right arrows to tilt the disk. Escape resets the view.
      </span>
      <button
        type="button"
        id="horizon"
        aria-label="Magnify black hole"
        aria-describedby="horizon-help"
        aria-pressed="false"
        title="Magnify black hole · Drag to tilt"
        hidden
      />
      <Controls />
      <Commands />
    </main>
  );
}
