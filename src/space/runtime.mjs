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
    baseScroll = 0,
    observer,
    suspendTimer;
  let soundOn = false,
    audio,
    channel;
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
    mouseY = 0;
  let density = Math.min(2, window.devicePixelRatio || 1),
    sample = 0,
    slow = 0;
  const storageKey = "orbit:motion";
  try {
    if (localStorage.getItem(storageKey) === "pause") paused = true;
  } catch {}
  const telescope = Telescope({
    canvas: $("#space"),
    paused: () => paused,
    choose: (v, instant) => {
      hover = -1;
      scene.go(v, instant || paused);
      if (!instant) chime(v < 8 ? -1 : v - 8);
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
      if (stars[i].href === location.pathname) exitTelescope();
      else push(stars[i].href + "#sky");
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
    let f = [220, 329.628, 293.665, 440, 392, 523.25, 493.88][i] || 196;
    let now = audio.currentTime;
    tone(f, 0.12, 2.9, now);
    tone(1.5 * f, 0.045, 2.6, now + 0.125);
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
  pins.forEach((pin, i) => {
    function set(n) {
      hover = n;
      if (paused) paint(0);
    }
    for (const type of ["pointerenter", "focus"]) on(pin, type, () => set(i));
    for (const type of ["pointerleave", "blur"]) on(pin, type, () => set(-1));
  });
  function position(positions) {
    if (clean || targets.hidden) return;
    positions.slice(0, 6).forEach(([xx, yy, r], i) => {
      const pin = pins[i];
      if (pin.hidden) return;
      let x = xx,
        y = yy,
        sz = 48,
        dx = 0,
        dy = 0,
        sx = 0,
        sy = 0;
      if (i === 0) {
        const p = mobile ? (w < 380 ? 0.213 : 0.172) : 0.176;
        x = xx + r * Math.sin(p);
        y = yy - r * Math.cos(p);
        sz = mobile ? 65 : 112;
        sx = 0;
        sy = 0;
        dx = mobile ? 24 : -14;
        dy = mobile ? -43 : h < 520 ? -36 : -54;
      } else if (i === 1) {
        sz = r * 1.96;
        sx = -r * 0.49;
        sy = -r * 0.54;
        dx = sx - (mobile || h < 520 ? 52 : 68);
        dy = sy - (mobile ? (h <= 730 ? 27 : 35) : h < 520 ? 29 : 44);
      } else if (i === 2) {
        sz = r * 1.98;
        sx = (mobile ? 0.6 : -0.61) * r;
        sy = r * 0.34;
        dx = sx + (mobile ? 60 : -73);
        dy = sy + (mobile ? 20 : h < 570 ? 10 : 30);
      } else {
        dx = 0;
        dy = mobile ? 44 : 50;
        if (mobile && current === 3) {
          dy = 0;
          dx = i === 4 ? -84 : 88;
        }
        if (!mobile && current === 3 && h < 520 && i === 5) {
          dy = 0;
          dx = -80;
        }
      }
      dx = Math.min(w - 57 - x, Math.max(57 - x, dx));
      if (i === 0 && mobile) dx = Math.max(dx, 57 - x);
      const style = pin.style;
      style.transform =
        "translate3d(" +
        x.toFixed(2) +
        "px," +
        y.toFixed(2) +
        "px,0) translate(-50%,-50%)";
      const stamp = [r, sz, dx, dy, sx, sy].map((n) => n.toFixed(2)).join(",");
      if (pin.geometry === stamp) return;
      pin.geometry = stamp;
      style.width = style.height = sz + "px";
      if (i < 2) {
        const area = pin.firstElementChild.style;
        area.width = (i ? 4.44 : 2) * r + "px";
        area.height = (i ? 1.21 : 2) * r + "px";
        area.transform =
          "translate(-50%,-50%) " +
          (i
            ? "rotate(-.36rad)"
            : "translate(" + (xx - x) + "px," + (yy - y) + "px)");
      }
      style.setProperty("--x", dx + "px");
      style.setProperty("--y", dy + "px");
      if (i < 3) {
        style.setProperty("--sx", sx + "px");
        style.setProperty("--sy", sy + "px");
        style.setProperty("--distance", Math.hypot(dx - sx, dy - sy) + "px");
        style.setProperty("--angle", Math.atan2(dy - sy, dx - sx) + "rad");
      }
    });
  }
  function paint(dt) {
    if (!scene || !w || !h) return;
    const pp = scene.draw(
      dt,
      clean ? 0 : mouseX,
      clean ? 0 : mouseY,
      hover,
      !paused,
      telescope.camera,
    );
    if (clean) telescope.update(pp);
    position(pp);
  }
  function run(now) {
    frame = 0;
    if (document.hidden || paused || !scene) return;
    const dt = now - clock;
    if (dt >= (mobile ? 32 : 23)) {
      clock = now;
      paint(dt / 1000);
      // Drop supersampling only after sustained missed frames. Never oscillate.
      if (density > 1 && dt < 400) {
        sample++;
        if (dt > 55) slow++;
        if (sample === 60) {
          if (slow >= 32) {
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
    clock = performance.now();
    paint(0);
    if (!paused && !document.hidden) frame = requestAnimationFrame(run);
    label(
      $("#play"),
      paused ? "Play motion" : "Pause motion",
      paused ? icons.play : icons.pause,
    );
    document.body.classList.toggle("stop", paused);
    telescope.sync();
  }
  function fit() {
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
    scene.size(w, h, density, mobile);
    paint(0);
  }
  function openTelescope() {
    if (!scene || clean) return;
    baseScroll = window.scrollY;
    clean = true;
    hover = -1;
    mouseX = mouseY = 0;
    document.body.classList.add("looking");
    window.scrollTo(0, 0);
    fit();
    telescope.open(Math.min(4, current + 1));
  }
  function exitTelescope(restore = true) {
    if (!clean) return;
    clean = false;
    telescope.close();
    hover = -1;
    document.body.classList.remove("looking");
    fit();
    scene.go(current, paused);
    paint(0);
    if (restore) {
      window.scrollTo(0, baseScroll);
      $("#view").focus({ preventScroll: true });
    }
  }
  function navigate(index, path) {
    const changed = lastPath !== undefined && lastPath !== path;
    lastPath = path;
    current = index;
    hover = -1;
    mouseX = mouseY = 0;
    if (clean) exitTelescope(false);
    stage.dataset.origin = location.hash === "#sky" ? "sky" : "index";
    if (changed) {
      chime(current);
      $("#targets").classList.remove("arriving");
      if (current === -1 || current === 3) {
        void targets.offsetWidth;
        targets.classList.add("arriving");
      }
    }
    if (scene) {
      fit();
      scene.go(index, !changed || paused);
      paint(0);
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
    const url = $("#read").pathname;
    if (url === location.pathname) exitTelescope();
    else push(url);
  });
  on(
    window,
    "pointermove",
    (e) => {
      if (!w || !h || clean || paused || e.pointerType !== "mouse") return;
      mouseX = Math.max(-1, Math.min(1, (2 * e.clientX) / w - 1));
      mouseY = Math.max(-1, Math.min(1, (2 * e.clientY) / h - 1));
    },
    { passive: true },
  );
  on(window, "blur", () => {
    mouseX = mouseY = 0;
  });
  on(document.documentElement, "pointerleave", () => {
    mouseX = mouseY = 0;
  });
  on(window, "keydown", (e) => {
    if (clean || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey)
      return;
    if (e.key.toLowerCase() === "t" && !e.repeat) {
      openTelescope();
      return;
    }
    if (e.key === "Escape" && current >= 0)
      push(
        location.pathname.startsWith("/thoughts/")
          ? stage.dataset.origin === "sky"
            ? "/stars"
            : "/thoughts"
          : "/",
      );
  });
  on($("#sound"), "click", sound);
  on($("#view"), "click", openTelescope);
  on($("#play"), "click", () => {
    paused = !paused;
    try {
      if (paused) localStorage.setItem(storageKey, "pause");
      else localStorage.removeItem(storageKey);
    } catch {}
    refresh();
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
  on(window, "resize", fit);
  if (window.ResizeObserver) {
    observer = new ResizeObserver(fit);
    observer.observe(stage);
  }
  async function load() {
    const connection = navigator.connection;
    if (connection?.saveData) return;
    const prefix =
      compact.matches || navigator.deviceMemory <= 2
        ? "/space/mobile/"
        : "/space/";
    const textures = {};
    await Promise.all(
      ["nebula", "rust", "moon", "gas", "horizon"].map(async (name) => {
        const img = new Image();
        img.src = prefix + name + ".webp";
        await img.decode();
        textures[name] = img;
      }),
    );
    if (disposed) return;
    scene = Cosmos(
      $("#space"),
      () => document.createElement("canvas"),
      textures,
    );
    fit();
    if (!w || !h) scene.size(2, 2, 1, true);
    scene.go(current, true);
    refresh();
    stage.dataset.ready = "true";
    $(".tools").hidden = false;
  }
  load().catch(() => {
    if (disposed) return;
    scene = null;
    delete stage.dataset.ready;
    $(".tools").hidden = true;
  });
  return {
    navigate,
    dispose() {
      disposed = true;
      abort();
      observer?.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(suspendTimer);
      audio?.close().catch(() => {});
      telescope.dispose();
      document.body.classList.remove("looking", "stop");
      delete stage.dataset.ready;
      $(".tools").hidden = true;
    },
  };
}
