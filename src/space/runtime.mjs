import { horizonControl } from "./horizon.mjs";
import { slots } from "./camera.mjs";
import { connectGlass } from "./glass.mjs";
import { signature } from "./signature.mjs";
import { base, route } from "../paths.mjs";
import { chapterViews, detailWindows, telescopeView, views } from "./destinations.mjs";
import { loadSky, openingTextures, textureBudget } from "./textures.mjs";
import { journeyPath } from "./journey.mjs";
import { connectScroll } from "./scroll.mjs";
import { Cosmos } from "./scene.mjs";
import { Telescope } from "./telescope.mjs";
import { listeners, glyph } from "./events.mjs";

export function mountSpace(stage, stars, push) {
  const { on, abort } = listeners();
  const $ = (selector) => stage.querySelector(selector);
  const targets = $("#targets"),
    pins = Array.from(targets.children);
  const motion = matchMedia("(prefers-reduced-motion: reduce)"),
    compact = matchMedia("(max-width:760px), (max-aspect-ratio:1/1)");
  const icons = {
    play: glyph("Play"),
    pause: glyph("Pause"),
    off: glyph("VolumeX"),
    on: glyph("Volume2"),
  };
  let disposed = false,
    lastPath,
    sampleJourney,
    dirty = true,
    heldProgress,
    observer,
    suspendTimer,
    telescopeTrigger;
  let soundOn = false,
    audio,
    channel,
    noise,
    rush;
  let paused = motion.matches,
    clean = false,
    hover = -1,
    scene,
    w,
    h,
    mobile,
    current = -1,
    clock = 0,
    frame = 0,
    mouseX = 0,
    mouseY = 0,
    lastPointer = -Infinity;
  const skyInput = { hover: null, trigger: null };
  const skyOpen = () => !!scene && !clean && !paused && current === -1 && journey.progress < 0.2;
  const drawSignature = signature(stage, on, skyOpen);
  const budget = textureBudget({
    deviceMemory: navigator.deviceMemory, hardwareConcurrency: navigator.hardwareConcurrency,
    dpr: window.devicePixelRatio,
  });
  const glass = connectGlass(stage, on, budget.light);
  let visible = true, visibility;
  let density = budget.dpr,
    sample = 0,
    slow = 0;
  const storageKey = "orbit:motion";
  try {
    if (localStorage.getItem(storageKey) === "pause") paused = true;
  } catch {}
  const journey = connectScroll(
    stage,
    on,
    () => {
      dirty = true;
      if (paused && scene && !clean && !frame)
        frame = requestAnimationFrame(run);
    },
    () => paused,
  );
  const horizon = horizonControl($("#horizon"), on, () => {
    if (paused) {
      dirty = true;
      if (!frame) frame = requestAnimationFrame(run);
    }
  });
  const telescope = Telescope({
    canvas: $("#space"),
    paused: () => paused,
    choose: (v, instant) => {
      hover = -1;
      const subject = v === views.iceScope ? views.neptune : v - 8;
      detail(subject);
      scene.go(v, instant || paused);
      if (!instant) chime(subject);
    },
    paint: () => paint(0),
    hover: (i) => {
      if (hover === i) return;
      hover = i;
      if (paused) paint(0);
    },
    toggle: () => $("#play").click(),
    sound: () => $("#sound").click(),

    stage,
    on,
    read: (i) => {
      // Selecting the current article doesn't change the Next.js pathname.
      if (stars[i].href === route(location.pathname))
        exitTelescope();
      else {
        journey.remember($("#view"));
        push(stars[i].href + "#sky");
      }
    },
    exit: exitTelescope,
  });
  function label(el, title, icon) {
    el.title = title;
    el.setAttribute("aria-label", title);
    el.innerHTML = icon;
  }
  function tone(freq, volume, duration, at) {
    if (!audio || !soundOn) return;
    const voice = audio.createOscillator(),
      gain = audio.createGain();
    voice.frequency.value = freq;
    voice.type = "sine";
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.059);
    gain.gain.exponentialRampToValueAtTime(0.00005, at + duration);
    voice.connect(gain).connect(channel);
    voice.start(at);
    voice.stop(at + duration + 0.04);
  }
  function chime(i) {
    if (!soundOn) return;
    const f = i === views.neptune ? 246.942 : i === views.eclipse ? 164.814
      : [220, 329.628, 293.665, 440, 392, 523.25, 493.88][i] || 196;
    let now = audio.currentTime;
    tone(f, 0.12, 2.9, now);
    tone(1.5 * f, 0.045, 2.6, now + 0.125);
  }
  // Follow the rendered frame so a redirect, a pause or a slow frame
  // never leaves a second animation clock running in the audio graph.
  function wind(t) {
    if (!soundOn || t <= 0.045 || t >= 0.88) {
      if (rush) {
        rush.level.gain.setTargetAtTime(0, audio.currentTime, 0.018);
        rush.source.stop(audio.currentTime + 0.1);
        rush = null;
      }
      return;
    }
    if (!rush) {
      if (!noise) {
        noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      const source = audio.createBufferSource(),
        filter = audio.createBiquadFilter(),
        level = audio.createGain();
      source.buffer = noise;
      source.loop = true;
      filter.type = "bandpass";
      filter.Q.value = 0.65;
      level.gain.value = 0;
      source.connect(filter).connect(level).connect(channel);
      source.start();
      rush = { source, filter, level };
    }
    const peak = Math.exp(-(((t - 0.64) / 0.148) ** 2));
    const swell = Math.sin((Math.PI * (t - 0.045)) / 0.835);
    rush.filter.frequency.setTargetAtTime(
      105 + 360 * swell + 1230 * peak,
      audio.currentTime,
      0.042,
    );
    rush.level.gain.setTargetAtTime(0.15 * swell, audio.currentTime, 0.032);
  }
  async function sound() {
    try {
      if (!audio) {
        audio = new (window.AudioContext || window.webkitAudioContext)();
        channel = audio.createGain();
        channel.gain.value = 0;
        channel.connect(audio.destination);
        [73.416, 110, 146.832, 220.31, 293.665, 369.994].forEach((f, i) => {
          const src = audio.createOscillator(),
            g = audio.createGain(),
            mod = audio.createOscillator(),
            depth = audio.createGain();
          src.frequency.value = f;
          g.gain.value = 0.042 / (1 + i * 0.55);
          mod.frequency.value = 0.044 + i * 0.017;
          depth.gain.value = g.gain.value * 0.78;
          mod.connect(depth).connect(g.gain);
          src.connect(g).connect(channel);
          src.start();
          mod.start();
        });
      }
      await audio.resume();
      if (disposed) return;
      clearTimeout(suspendTimer);
      soundOn = !soundOn;
      channel.gain.cancelScheduledValues(audio.currentTime);
      channel.gain.setTargetAtTime(
        soundOn ? 0.48 : 0,
        audio.currentTime,
        0.115,
      );
      for (const el of [$("#sound"), $("#scope-sound")])
        label(
          el,
          soundOn ? "Mute sound" : "Enable sound",
          soundOn ? icons.on : icons.off,
        );
      if (!soundOn)
        suspendTimer = setTimeout(() => {
          if (!soundOn && audio) audio.suspend().catch(() => {});
        }, 680);
      chime(current);
    } catch {
      $("#sound").hidden = true;
      $("#scope-sound").hidden = true;
    }
  }
  // The ordinary navigation and the objects in the sky share one highlight.
  function light(index) {
    const next = clean || targets.hidden || scene?.moving ? -1 : index;
    if (hover === next) return;
    pins[hover]?.classList.remove("lit");
    hover = next;
    pins[hover]?.classList.add("lit");
    if (paused) paint(0);
  }
  const pinLinks = pins.map((pin) => Array.from($("nav").children).find((a) => a.href === pin.href));
  pins.forEach((pin, i) => {
    const link = pinLinks[i];
    for (const el of [pin, link]) {
      if (!el) continue;
      on(el, "pointerenter", (e) => {
        if (e.pointerType !== "touch") light(i);
      });
      on(el, "pointerleave", () => light(-1));
      on(el, "focus", () => {
        if (el.matches(":focus-visible")) light(i);
      });
      on(el, "blur", () => light(-1));
    }
  });
  // Let native pan and pinch win even when a gesture starts on a planet.
  // Keyboard clicks do not carry pointer movement.
  let press;
  on(document, "pointerdown", (event) => {
    press = event.isPrimary && targets.contains(event.target)
      ? { x: event.clientX, y: event.clientY, canceled: false }
      : null;
  });
  on(document, "pointercancel", () => { press = null; });
  on(document, "pointermove", (event) => {
    if (!press || !event.buttons) return;
    if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > 8)
      press.canceled = true;
  }, { passive: true });
  on(targets, "click", (event) => {
    if (event.detail && (!press || press.canceled)) event.preventDefault();
    press = null;
  });

  // The map link mounts only on the home route. Delegate to the persistent stage.
  function preview(event) {
    const link = event.target.closest("#trace");
    if (
      !link ||
      link.contains(event.relatedTarget) ||
      event.pointerType === "touch"
    )
      return;
    const show = event.type === "pointerover" || event.type === "focusin";
    targets.toggleAttribute("data-trace", show);
    if (paused) paint(0);
  }
  for (const type of ["pointerover", "pointerout", "focusin", "focusout"])
    on(stage, type, preview);
  function position(positions) {
    if (clean || targets.hidden || scene.moving) return;
    pins.forEach((pin, i) => {
      if (pin.hidden) return;
      const [x, y, r, angle, opacity] = positions[i];
      // A departing body can be much larger than the viewport. Its preview
      // link takes over before the invisible hit box can cover the page.
      const gone =
        current === -1 &&
        (journey.progress > 0.5 || opacity < 0.45 ||
          r > Math.min(w, h) * 0.17 ||
          x < 22 || x > w - 22 ||
          y < 22 || y > h - 22);
      if (gone !== pin.inert) {
        if (gone && document.activeElement === pin) {
          const link = i >= 3
            ? $("#trace")
            : $("#menu").offsetWidth ? $("#menu") : pinLinks[i];
          link?.focus({ preventScroll: true });
        }
        pin.inert = gone;
      }
      if (gone) return;
      const span = i < 3 ? Math.max(52, 2 * r) : 48;
      const dx = Math.min(w - 61 - x, Math.max(61 - x, 0));
      const dy = i < 3 ? Math.max(23, r) + 29 : 37;
      const style = pin.style;
      style.transform =
        "translate3d(" +
        x.toFixed(2) +
        "px," +
        y.toFixed(2) +
        "px,0) translate(-50%,-50%)";
      const stamp = [r, angle, dx].join(",");
      if (pin.geometry === stamp) return;
      pin.geometry = stamp;
      style.width = style.height = span + "px";
      style.setProperty("--x", dx + "px");
      style.setProperty("--y", dy + "px");
      if (i < 2) {
        const area = pin.firstElementChild.style;
        area.width = (i ? 4.52 : 2) * r + "px";
        area.height = (i ? 1.23 : 2) * r + "px";
        area.transform = "translate(-50%,-50%) rotate(" + angle + "rad)";
      }
    });
  }
  function paint(dt) {
    if (!scene || !w || !h || document.hidden || !visible) return;
    const home = !clean && current === -1;
    if (home && dirty) {
      const p = journey.progress;
      // The opening uses a small planet. Fetch its close-up on approach.
      if (p > 0 && p < 1.9) enhance("horizon");
      // Pause freezes the current frame. Further navigation in this mode
      // uses stills instead of interpolating a camera flight.
      if (heldProgress != null && Math.round(heldProgress) !== Math.round(p))
        heldProgress = undefined;
      const still = heldProgress ?? Math.round(p);
      scene.seek(sampleJourney(paused ? still : p));
      if (chapterViews[Math.round(p)] === views.eclipse) enhance("disk");
      for (const { asset, from, to } of detailWindows) {
        if (p > from && p < to) enhance(asset);
      }
    }
    dirty = false;
    if (!skyOpen()) skyInput.hover = skyInput.trigger = null;
    const step = Math.round(journey.progress);
    const focusable = home && Math.abs(step - journey.progress) <= .1 &&
      (step === 0 || chapterViews[step] === views.eclipse);
    const focus = horizon.sample(focusable ? step : null, dt, !paused);
    const pp = scene.draw(
      dt,
      clean ? 0 : mouseX,
      clean ? 0 : mouseY,
      hover,
      !paused,
      telescope.camera,
      home && journey.progress < 0.2 && targets.hasAttribute("data-trace"),
      skyOpen() ? skyInput : null,
      stage.dataset.hole !== "quiet", budget.light || stage.hasAttribute("data-economy"), focus,
    );
    drawSignature(dt, focus, pp[slots.eclipse]);
    stage.toggleAttribute("data-flying", scene.moving);
    stage.toggleAttribute("data-portal", scene.entering);
    if (soundOn || rush) wind(scene.portalProgress);
    if (clean) telescope.update(pp);
    position(pp);
    if (focusable) horizon.position(pp[slots.eclipse]);
  }
  function run(now) {
    frame = 0;
    if (document.hidden || !visible || !scene) return;
    if (paused) {
      if (dirty) paint(0);
      return;
    }
    const dt = now - clock;
    // A distant backdrop needs less frequent updates behind a reading
    // surface. Keep full cadence for pointer input, flights and Telescope.
    const reading = !clean && current >= 0 && current !== views.stars &&
      !scene.moving && now - lastPointer > 700;
    const interval = scene.moving ? 12 : reading ? 61 : mobile ? 32 : 23;
    if (dirty || dt >= interval) {
      clock = now;
      paint(dt / 1000);
      // Drop supersampling only after sustained missed frames. Never oscillate.
      if ((density > 1 || !stage.hasAttribute("data-economy")) && dt < 400) {
        sample++;
        if (dt > Math.max(55, interval + 20)) slow++;
        if (sample === 60) {
          if (slow >= 32) glass.reduce();
          if (slow >= 32 && density > 1) {
            density = Math.max(1, density * 0.72);
            w = 0;
            fit();
          }
          sample = slow = 0;
        }
      }
    }
    frame = requestAnimationFrame(run);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    frame = 0;
    clock = performance.now();
    dirty = true;
    paint(0);
    if (!paused && !document.hidden && visible) frame = requestAnimationFrame(run);
    label(
      $("#play"),
      paused ? "Play motion" : "Pause motion",
      paused ? icons.play : icons.pause,
    );
    glass.clear();
    document.body.classList.toggle("stop", paused);
    telescope.sync();
  }
  function fit(preserve = false) {
    const nw = $("#space").clientWidth,
      nh = $("#space").clientHeight,
      sm =
        compact.matches &&
        (!matchMedia("(max-height:520px) and (min-aspect-ratio:3/2)").matches ||
          (!clean && stage.classList.contains("reading")));
    if (!scene || nw < 2 || nh < 2 || (nw === w && nh === h && sm === mobile))
      return;
    w = nw;
    h = nh;
    mobile = sm;
    scene.size(w, h, density, mobile, preserve);
    sampleJourney = journeyPath(w, h, mobile);
    dirty = true;
    if (!stage.hasAttribute("data-ready")) {
      // Wait for a real layout box. A hidden frame can start at zero size.
      scene.go(current, true);
      refresh();
      stage.dataset.ready = "true";
      $(".tools").hidden = false;
    } else {
      paint(0);
    }
  }
  function openTelescope(
    view = telescopeView(current, journey.progress),
    trigger = $("#view"),
  ) {
    if (!scene || !w || !h || clean) return;
    // Stop any native smooth scroll before the scope takes over.
    window.scrollTo({ top: scrollY, behavior: "instant" });
    targets.removeAttribute("data-trace");
    light(-1);
    clean = true;
    hover = -1;
    skyInput.hover = null;
    mouseX = mouseY = 0;
    document.body.classList.add("looking");
    fit(true);
    telescopeTrigger = trigger;
    enhance("nebula");
    telescope.open(view);
  }
  function exitTelescope(restore = true) {
    if (!clean) return;
    clean = false;
    telescope.close();
    hover = -1;
    document.body.classList.remove("looking");
    fit(true);
    if (current === -1) dirty = true;
    else scene.go(current, paused);
    paint(0);
    if (restore) {
      const trigger = telescopeTrigger?.getClientRects().length
        ? telescopeTrigger
        : $("#view");
      trigger.focus({ preventScroll: true });
    }
  }
  function navigate(index, path) {
    glass.clear();
    const changed = lastPath !== undefined && lastPath !== path;
    const preview =
      current === -1 &&
      index >= 0 &&
      chapterViews[Math.round(journey.progress)] === index;
    const returning = journey.navigate(path);
    const moved = changed && current !== index && !returning && !preview;
    lastPath = path;
    current = index;
    targets.removeAttribute("data-trace");
    light(-1);
    skyInput.hover = null;
    mouseX = mouseY = 0;
    if (clean) exitTelescope(false);
    stage.dataset.origin = location.hash === "#sky" ? "sky" : "index";
    if (moved && !paused) chime(current);
    if (scene) {
      if (moved && !paused) loadPortal();
      detail(index);
      fit(changed);
      if (w && h) {
        if (index === -1) dirty = true;
        else scene.go(index, !moved || paused);
        paint(0);
      }
    }
  }
  on(window, "popstate", () => {
    if (clean) exitTelescope(false);
  });
  on(window, "hashchange", () => {
    stage.dataset.origin = location.hash === "#sky" ? "sky" : "index";
  });
  on($("#read"), "click", (e) => {
    if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const url = route($("#read").pathname);
    if (url === route(location.pathname)) exitTelescope();
    else push(url);
  });
  on(
    window,
    "pointermove",
    (e) => {
      if (!w || !h || clean || paused || e.pointerType !== "mouse") return;
      lastPointer = performance.now();
      skyInput.hover = skyOpen() && !e.target.closest?.("a, button, header")
        ? { x: e.clientX, y: e.clientY } : null;
      mouseX = Math.max(-1, Math.min(1, (2 * e.clientX) / w - 1));
      mouseY = Math.max(-1, Math.min(1, (2 * e.clientY) / h - 1));
    },
    { passive: true },
  );
  // A click follows a completed tap. Scrolling and pinch gestures stay native.
  on(window, "click", (e) => {
    if (!skyOpen() || e.defaultPrevented || !e.detail || e.button ||
      e.target.closest?.("a, button, header, input, select, textarea") ||
      window.getSelection()?.toString()) return;
    skyInput.trigger = { x: e.clientX, y: e.clientY };
  });
  on(window, "blur", () => {
    skyInput.hover = null;
    mouseX = mouseY = 0;
  });
  on(document.documentElement, "pointerleave", () => {
    skyInput.hover = null;
    mouseX = mouseY = 0;
  });
  on(window, "keydown", (e) => {
    if (clean || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey)
      return;
    if (e.target.closest?.("input, textarea, select, [contenteditable]"))
      return;
    if (e.key.toLowerCase() === "t" && !e.repeat) {
      const trigger = e.target.closest?.("button, a, [tabindex]");
      openTelescope(undefined, trigger ?? $("#view"));
      return;
    }
    if (e.key === "Escape" && current >= 0) {
      journey.remember(null);
      push(
        lastPath?.startsWith("/thoughts/")
          ? stage.dataset.origin === "sky"
            ? "/stars"
            : "/thoughts"
          : lastPath?.startsWith("/work/") && current === 1
            ? "/work"
            : "/",
      );
    }
  });
  on($("#sound"), "click", sound);
  on($("#view"), "click", () => openTelescope());
  on(stage, "click", (event) => {
    const trigger = event.target.closest("[data-scope-view]");
    if (trigger) openTelescope(Number(trigger.dataset.scopeView), trigger);
  });
  on($("#play"), "click", () => {
    paused = !paused;
    heldProgress = paused && current === -1 ? journey.progress : undefined;
    try {
      if (paused) localStorage.setItem(storageKey, "pause");
      else localStorage.removeItem(storageKey);
    } catch {}
    refresh();
  });
  on(window, "orbit-setting", e => {
    const announce = detail => window.dispatchEvent(new CustomEvent("orbit-status", {detail}));
    if (!scene) return announce("Scene controls need the live sky.");
    const mode = $("#name-mode");
    if (e.detail === "motion") $("#play").click();
    if (e.detail === "hole") {
      stage.dataset.hole = stage.dataset.hole === "quiet" ? "vivid" : "quiet";
      paint(0);
    }
    if (e.detail === "name") {
      mode.value = mode.value === "constellation" ? "particles" : "constellation";
      paint(0);
    }
    announce(e.detail === "motion" ? (paused ? "Motion paused" : "Motion on")
      : e.detail === "hole" ? "Black hole · " + stage.dataset.hole
      : mode.selectedOptions[0].textContent + " on Home" + (paused ? " when motion resumes" : ""));
  });
  on(motion, "change", () => {
    paused = motion.matches;
    try {
      paused = paused || localStorage.getItem(storageKey) === "pause";
    } catch {}
    refresh();
  });
  on(document, "visibilitychange", () => {
    if (audio && soundOn) {
      if (document.hidden) audio.suspend().catch(() => {});
      else audio.resume().catch(() => {});
    }
    refresh();
  });
  if (window.IntersectionObserver) {
    visibility = new IntersectionObserver(([entry]) => {
      if (disposed || visible === entry.isIntersecting) return;
      visible = entry.isIntersecting;
      if (scene) refresh();
    });
    visibility.observe($("#space"));
  }
  on(window, "resize", () => fit());
  if (window.ResizeObserver) {
    observer = new ResizeObserver(() => fit());
    observer.observe($("#space"));
  }

  // Wide views need only small silhouettes. Fetch the full texture on approach,
  // keeping the small one if the network drops during a flight.
  const downloaded = new Set();
  const lightImages = compact.matches || budget.light;
  const prefix = lightImages ? "/space/mobile/" : "/space/";
  async function image(url, priority = "auto") {
    const img = new Image();
    img.fetchPriority = priority;
    img.src = base + url + ".webp";
    await img.decode();
    return img;
  }
  function enhance(name) {
    if (!scene || downloaded.has(name)) return;
    if (name === "gas") enhance("rings");
    downloaded.add(name);
    const priority = ["rim", "flow", "nebula"].includes(name) ? "low" : "high";
    image(prefix + name, priority)
      .then((img) => {
        if (disposed || !scene) return;
        scene.enhance(name, img);
        if (paused) paint(0);
      })
      .catch(() => downloaded.delete(name));
  }
  function loadPortal() {
    enhance("rim");
    enhance("flow");
  }
  // Warm only on navigation intent. A deep link or an idle visit needs neither
  // portal texture. Direct route changes also call loadPortal() above.
  function anticipate(event) {
    if (!scene || paused || clean) return;
    const link = event.target.closest?.('a[href]');
    if (link && link.origin === location.origin && link.pathname !== location.pathname)
      loadPortal();
  }
  for (const type of ["pointerover", "pointerdown", "focusin"])
    on(stage, type, anticipate);
  function detail(index) {
    if (index === views.eclipse) enhance("disk");
    if (index === views.neptune) enhance("ice");
    if (index >= 0 && index <= 6 && index !== 3)
      enhance(["horizon", "gas", "rust"][index] ?? "flare");
  }
  async function load() {
    if (navigator.connection?.saveData) return;
    const layers = openingTextures(compact.matches, lightImages);
    const textures = await loadSky(layers, (path) => image("/space/" + path));
    if (disposed) return;
    const opening = Cosmos(
      $("#space"),
      () => document.createElement("canvas"),
      textures,
    );
    const yieldTask = () => globalThis.scheduler?.yield?.() ??
      new Promise(resolve => setTimeout(resolve, 0));
    await opening.prepare(compact.matches, yieldTask, () => disposed);
    if (disposed) return;
    scene = opening;
    detail(current);
    fit();
  }
  // The main surface is 2D. Its backing store can still be evicted on
  // memory pressure. Leave the chapter DOM and its scroll position intact.
  let suspended;
  function poster() {
    if (disposed) return;
    if (clean) exitTelescope(false);
    if (soundOn) void sound();
    cancelAnimationFrame(frame);
    frame = 0;
    scene = null;
    w = h = 0;
    glass.clear();
    drawSignature(0);
    delete stage.dataset.ready;
    delete stage.dataset.flying;
    delete stage.dataset.portal;
    $("#horizon").hidden = true;
    $(".tools").hidden = true;
  }
  on($("#space"), "contextlost", () => {
    if (!scene) return;
    suspended = scene;
    poster();
  });
  on($("#space"), "contextrestored", () => {
    if (!suspended) return;
    scene = suspended;
    suspended = null;
    try {
      fit();
      detail(current);
    } catch {
      poster();
    }
  });
  load().catch(poster);
  return {
    navigate,
    dispose() {
      disposed = true;
      abort();
      observer?.disconnect();
      visibility?.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(suspendTimer);
      audio?.close().catch(() => {});
      glass.dispose();
      journey.dispose();
      telescope.dispose();
      document.body.classList.remove("looking", "stop");
      delete stage.dataset.ready;
      delete stage.dataset.flying;
      delete stage.dataset.portal;
      $(".tools").hidden = true;
    },
  };
}
