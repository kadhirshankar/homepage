import { route } from "../paths.mjs";
import { chapters as itinerary } from "./destinations.mjs";
import { cameraAt, panelOffset, progressAt, scrollAt } from "./journey.mjs";

function plainClick(event) {
  return !(
    event.button ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    event.shiftKey
  );
}

export function connectScroll(stage, on, invalidate, paused) {
  const query = (selector) => stage.querySelector(selector);
  const menu = query("#menu");
  const header = query("header");
  let path, chapters, advance, bar, stops, observer, pending, focusFrame;
  let progress = 0;
  let position = 0;
  let step = -1;
  let titleRoom = 0;
  let clearance = [];

  function setMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    menu.textContent = open ? "Close" : "Menu";
  }
  const menuOpen = () => menu.getAttribute("aria-expanded") === "true";
  stage.toggleAttribute("data-menu-ready", true);
  on(menu, "click", () => setMenu(!menuOpen()));
  for (const type of ["pointerdown", "focusin"]) {
    on(document, type, (event) => {
      if (menuOpen() && !header.contains(event.target)) setMenu(false);
    });
  }
  on(window, "keydown", (event) => {
    if (event.key === "Escape" && menuOpen()) {
      event.preventDefault();
      setMenu(false);
      menu.focus({ preventScroll: true });
    }
  });

  function measure(preserve) {
    if (!chapters) return;
    const previous = stops;
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    stops = chapters.map((section) => Math.min(max, section.offsetTop));
    const title = chapters[0].querySelector(".hero");
    const top = title.offsetTop - (getComputedStyle(title).transform === "none"
      ? 0 : title.offsetHeight / 2);
    const upper = header.getBoundingClientRect().bottom + 12;
    const lower = advance.getBoundingClientRect().top - 14;
    titleRoom = Math.max(0, top - upper);
    clearance = chapters.map((section) => {
      const panel = section.firstElementChild;
      const above = panel.offsetTop - upper;
      const below = lower - panel.offsetTop - panel.offsetHeight;
      return [above, below];
    });
    // The mobile address bar changes innerHeight without reflowing chapters.
    // Adjust the reachable end, but never fight a swipe by writing scrollY.
    if (preserve && previous && stops[1] !== previous[1]) {
      const target = scrollAt(position, stops);
      if (Math.abs(target - scrollY) > 1) window.scrollTo(0, target);
    }
    update();
  }

  function update() {
    if (!chapters) return;
    position = progressAt(scrollY, stops);
    progress = cameraAt(scrollY, stops);
    const next = Math.min(chapters.length - 1, Math.floor(progress + 0.35));
    if (bar) {
      bar.style.setProperty("--travel", (progress / (chapters.length - 1)).toFixed(4));
      if (step !== next) {
        bar.children[step]?.removeAttribute("aria-current");
        bar.children[next].setAttribute("aria-current", "step");
      }
    }
    if (step !== next) {
      step = next;
      const target = chapters[(step + 1) % chapters.length];
      const heading = target.querySelector("h2");
      advance.setAttribute("href", "#" + target.id);
      advance.setAttribute("aria-label", target.id === "contact" ? "Continue to Contact" : heading ? "Continue to " + heading.textContent : "Back to the opening");
    }
    // Give the name the same amount of breathing room on a short phone
    // and a large monitor. Fade before its first line can meet the header.
    const travel = Math.max(0, Math.min(scrollY, stops[1] * 0.32));
    const rise = travel * Math.min(1, titleRoom / Math.max(1, stops[1] * 0.32));
    const opacity = Math.min(1, Math.max(0, (0.31 - progress) / 0.24));
    chapters[0].toggleAttribute("data-faded", opacity < 0.3);
    chapters[0].style.setProperty("--visibility", opacity.toFixed(3));
    chapters[0].style.setProperty("--rise", (travel - rise).toFixed(1) + "px");
    for (let i = 1; i < chapters.length; i++) {
      const distance = Math.abs(progress - i);
      const fade = Math.min(1, Math.max(0, (0.48 - distance) / 0.24));
      const offset = panelOffset(scrollY, stops[i], stops[1], ...clearance[i]);
      chapters[i].style.setProperty("--offset", offset.toFixed(2) + "px");
      chapters[i].style.setProperty("--visibility", fade.toFixed(3));
      chapters[i].toggleAttribute("data-faded", fade < 0.3);
    }
    invalidate();
  }

  // Add a correction to the current history entry only on departure. The
  // browser and Next still own the history stack and normal restoration.
  function remember(link) {
    const item = link?.closest("nav") && menu.offsetWidth ? menu : link;
    const marker = {
      path,
      scroll: scrollY,
      position: chapters ? progressAt(scrollY, stops) : null,
      tail: chapters ? Math.max(0, scrollY - stops.at(-1)) : 0,
      id: item?.id,
      href: item?.getAttribute("href"),
    };
    try {
      history.replaceState({ ...history.state, orbit: marker }, "");
    } catch {
      // Native restoration is still available if state writes are restricted.
    }
  }

  function follow(event) {
    const link = event.target.closest("a");
    if (!link || !plainClick(event) || link.origin !== location.origin) return;
    if (chapters && (link === advance || link.matches(".skip, #brand, #route-bar a"))) {
      event.preventDefault();
      const index =
        link === advance ? (step + 1) % chapters.length :
          link.id === "brand" ? 0 : itinerary.indexOf(link.hash.slice(1));
      if (index === -1) return;
      const focus = !event.detail || link.matches(".skip");
      if (focus)
        chapters[index].querySelector("h1, h2").focus({ preventScroll: true });
      window.scrollTo({
        top: stops[index],
        behavior: paused() || focus ? "instant" : "smooth",
      });
    } else {
      remember(query("#scope:not([hidden])") ? query("#view") : link);
    }
    setMenu(false);
  }
  on(stage, "click", follow, { capture: true });

  function historyChange(event) {
    const next = route(location.pathname);
    if (path !== next) pending = event.state?.orbit ?? {};
  }
  on(window, "popstate", historyChange, { capture: true });
  on(window, "scroll", update, { passive: true });
  on(window, "pageshow", () => measure(false));
  on(window, "resize", () => measure(true));
  for (const type of ["pointerdown", "wheel", "keydown"]) {
    on(window, type, () => cancelAnimationFrame(focusFrame), { passive: true });
  }

  function restore(saved) {
    const y = chapters && saved.position != null
      ? scrollAt(saved.position, stops) + saved.tail
      : saved.scroll;
    if (Math.abs(scrollY - y) > 1) window.scrollTo(0, y);
    focusFrame = requestAnimationFrame(() => {
      const element = saved.id
        ? document.getElementById(saved.id)
        : Array.from(stage.querySelectorAll("a")).find(
            (a) =>
              a.getAttribute("href") === saved.href && a.getClientRects().length,
          );
      if (element?.getClientRects().length && !element.inert)
        element.focus({ preventScroll: true });
    });
  }

  function navigate(nextPath) {
    if (path === nextPath) return false;
    const initial = !path;
    path = nextPath;
    const returning = pending !== undefined;
    const saved = pending?.path === path ? pending : null;
    pending = undefined;
    cancelAnimationFrame(focusFrame);
    observer?.disconnect();
    setMenu(false);
    step = -1;
    progress = position = 0;
    stops = null;
    chapters = path === "/"
      ? Array.from(stage.querySelectorAll("#journey > .chapter"))
      : null;
    advance = query("#advance");
    bar = query("#route-bar");
    if (chapters?.length === itinerary.length && advance) {
      measure(false);
      const destination = itinerary.indexOf(location.hash.slice(1));
      if (destination >= 0 && !returning) {
        const heading = chapters[destination].querySelector("h1, h2");
        focusFrame = requestAnimationFrame(() => {
          if (!heading.isConnected || !stops) return;
          window.scrollTo(0, stops[destination]);
          heading.focus({ preventScroll: true });
        });
      }
      if (window.ResizeObserver) {
        observer = new ResizeObserver(() => measure(true));
        chapters.forEach((section) => observer.observe(section));
      }
    } else chapters = null;
    if (saved) restore(saved);
    else if (!initial && !returning && scrollY && !itinerary.includes(location.hash.slice(1))) window.scrollTo(0, 0);
    update();
    return returning;
  }

  return {
    navigate,
    remember,
    get progress() {
      return progress;
    },
    dispose() {
      observer?.disconnect();
      cancelAnimationFrame(focusFrame);
      delete stage.dataset.menuReady;
    },
  };
}
