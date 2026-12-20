"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "@/components";
import { Controls } from "./controls";
import { mountSpace } from "./runtime.mjs";

type Destination = { label: string; href: string };
type Props = {
  children: React.ReactNode;
  name: string;
  initials: string;
  links: Destination[];
  stars: Destination[];
};
const planets = [
  { label: "About", href: "/about" },
  { label: "Work", href: "/work" },
  { label: "Thoughts", href: "/thoughts" },
];

export function Stage({ children, name, initials, stars, links }: Props) {
  const path = usePathname().replace(/\/+$/, "") || "/";
  const router = useRouter();
  const stage = useRef<HTMLElement>(null);
  const runtime = useRef<ReturnType<typeof mountSpace> | null>(null);
  const home = path === "/",
    map = path === "/stars";
  const index = stars.findIndex((s) => s.href === path);
  const planet = planets.findIndex(
    (p) => p.href === path || path.startsWith(p.href + "/"),
  );
  const camera = home
    ? -1
    : map
      ? 3
      : index >= 0
        ? index + 4
        : planet >= 0
          ? planet
          : 2;

  useEffect(() => {
    const instance = mountSpace(stage.current!, stars, (url: string) =>
      router.push(url),
    );
    runtime.current = instance;
    return () => {
      instance.dispose();
      runtime.current = null;
    };
  }, [router, stars]);
  useEffect(() => {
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
      <header>
        <Link href="/" aria-label={name + " home"} id="brand">
          {initials}
        </Link>
        <nav aria-label="Sections">
          {planets.map((p) => (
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
    </main>
  );
}
