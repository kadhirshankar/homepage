"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { notes, profile, projects } from "@/content";
import { sections } from "./destinations.mjs";

type Command = { label: string; category: string; keywords?: string; run: () => void };
const pages = [
  {label:"Home", href:"/"},
  ...sections,
  {label:"Star map", href:"/stars"},
];
const chapters = [...sections, {id:"contact", label:"Contact"}];

function dismiss() {
  document.querySelector<HTMLDialogElement>("#palette")?.close();
}

function announce(message: string) {
  window.dispatchEvent(new CustomEvent("orbit-status", {detail: message}));
}

// The rail tracks scrolling without creating a new browser history entry.
function permalink(href = location.href, anchor?: string) {
  const url = new URL(href);
  const step = document.querySelector<HTMLAnchorElement>('#route-bar a[aria-current="step"]');
  url.search = "";
  if (anchor) url.hash = anchor;
  else if (step) url.hash = step.hash === "#arrival" ? "" : step.hash;
  return url.href;
}

async function copy(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    announce(value === profile.email ? "Email copied" : "Link copied");
  } catch {
    window.prompt("Copy manually", value);
  }
}

function change(setting: string) {
  window.dispatchEvent(new CustomEvent("orbit-setting", {detail: setting}));
}

export function Commands() {
  const box = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, search] = useState("");
  const [selected, choose] = useState(0);
  const [open, show] = useState(false);
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    function reveal() {
      if (location.hash === "#evidence") {
        const evidence = document.querySelector<HTMLDetailsElement>("details#evidence");
        if (evidence) evidence.open = true;
      }
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [path]);

  useEffect(() => {
    const dialog = box.current!;
    const trigger = document.getElementById("commands")!;
    const status = document.getElementById("confirmation")!;
    trigger.hidden = false;
    let timer: ReturnType<typeof setTimeout>;
    function confirm(event: Event) {
      clearTimeout(timer);
      status.textContent = (event as CustomEvent<string>).detail;
      timer = setTimeout(() => {status.textContent = "";}, 3000);
    }
    function toggle() {
      if (dialog.open) return dialog.close();
      search("");
      choose(0);
      show(true);
      dialog.showModal();
      input.current?.focus();
      document.getElementById("choices")?.scrollTo(0,0);
    }
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!e.repeat) toggle();
      } else if (!dialog.open) return;
      // Keep Escape and arrow keys out of the telescope while searching.
      e.stopPropagation();
    }
    function anchor(e: MouseEvent) {
      const item = (e.target as Element).closest<HTMLElement>("[data-copy]");
      if (!item) return;
      const link = item.closest("details")?.querySelector<HTMLAnchorElement>("a[data-permalink]");
      void copy(link ? permalink(link.href) : permalink(location.href, item.dataset.copy));
    }
    document.addEventListener("keydown", shortcut);
    document.addEventListener("click", anchor);
    trigger.addEventListener("click", toggle);
    window.addEventListener("orbit-status", confirm);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", shortcut);
      document.removeEventListener("click", anchor);
      trigger.removeEventListener("click", toggle);
      window.removeEventListener("orbit-status", confirm);
    };
  }, []);

  function go(href: string) {
    if (document.body.classList.contains("looking")) document.getElementById("leave")?.click();
    if (href.startsWith("/#") || href === "/") {
      const hash = href.slice(1) || "#arrival";
      const link = document.querySelector<HTMLAnchorElement>('#route-bar a[href="'+hash+'"]');
      if (link) return link.click();
    }
    router.push(href);
  }
  const commands: Command[] = [
    ...pages.map(d => ({label:d.label, category:"Page", run:()=>go(d.href)})),
    ...projects.map(p => ({label:p.name, category:"Work", keywords:p.tools+" "+p.summary,
      run:()=>go("/work/"+p.slug)})),
    ...notes.map(n => ({label:n.title, category:"Thoughts", keywords:n.topic,
      run:()=>go("/thoughts/"+n.slug)})),
    ...chapters.map(c => ({label:"Jump to "+c.label, category:"Chapter",
      run:()=>go("/#"+c.id)})),
    {label:"Copy email", category:"Share", run:()=>copy(profile.email)},
    {label:"Copy permalink", category:"Share", run:()=>copy(permalink())},
    {label:"Toggle black hole intensity", category:"Scene", run:()=>change("hole")},
    {label:"Toggle constellation mode", category:"Name", run:()=>change("name")},
    {label:"Toggle reduced motion", category:"Scene", run:()=>change("motion")},
  ];
  const words = query.toLowerCase().trim().split(/\s+/);
  const matches = commands.filter(c => words.every(word =>
    [c.category, c.label, c.keywords].join(" ").toLowerCase().includes(word)));
  function invoke(item: Command) {
    dismiss();
    item.run();
  }
  function highlight(index: number) {
    const i = (index + matches.length) % matches.length;
    choose(i);
    document.getElementById("option-"+i)?.scrollIntoView({block:"nearest"});
  }
  return (
    <>
      <dialog id="palette" ref={box} aria-label="Commands"
        onClose={event => {
          // A queued close event can arrive after the palette reopens.
          if (!event.currentTarget.open) show(false);
        }}
        onClick={e=>{if (e.target === box.current) dismiss();}}>
        <div>
          <div className="search-row">
            <input ref={input} aria-label="Search pages and commands" role="combobox"
              autoComplete="off" aria-expanded={open} aria-controls="choices"
              aria-activedescendant={open && matches.length ? "option-"+selected : undefined}
              placeholder="Search work, writing, commands…" value={query}
              onChange={e=>{
                search(e.target.value);
                choose(0);
                document.getElementById("choices")?.scrollTo(0,0);
              }}
              onKeyDown={e=>{
                if (e.nativeEvent.isComposing || !matches.length) return;
                if (e.key === "Enter") { e.preventDefault(); invoke(matches[selected]); }
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  highlight(selected+(e.key === "ArrowDown" ? 1 : -1));
                }
              }}/>
            <button type="button" onClick={dismiss}>Close</button>
          </div>
          <div id="choices" role="listbox" aria-label="Results">
            {open && matches.map((item,i)=>(
              <button key={item.category+item.label} tabIndex={-1} type="button"
                role="option" aria-selected={i===selected} id={"option-"+i}
                onClick={()=>invoke(item)}>
                {item.label}<small>{item.category}</small>
              </button>
            ))}
          </div>
          {!matches.length && <div role="status">No results. Try “work” or “motion”.</div>}
        </div>
      </dialog>
      <div id="confirmation" role="status" aria-live="polite" />
    </>
  );
}
