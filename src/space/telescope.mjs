import { glyph } from "./events.mjs";
// Camera math shared by the homepage and the optional transparent embed.
export function cameraLimits(cam, width, height) {
  const x = ((cam.scale - 1) * width) / 2;
  const y = ((cam.scale - 1) * height) / 2;
  cam.px = Math.max(-x, Math.min(x, cam.px));
  cam.py = Math.max(-y, Math.min(y, cam.py));
}
export function magnify(cam, next, x, y, width, height) {
  const scale = Math.min(3, Math.max(1, next));
  const k = scale / cam.scale;
  cam.px = (cam.px - x + width / 2) * k + x - width / 2;
  cam.py = (cam.py - y + height / 2) * k + y - height / 2;
  cam.scale = scale;
  cameraLimits(cam, width, height);
}
export function pickObject(items, x, y) {
  for (let i = 5; i >= 0; i--) {
    if (!items[i] || items[i][4] < 0.45) continue;
    const [u, v, r, angle] = items[i],
      dx = x - u,
      dy = y - v;
    if (Math.hypot(dx, dy) < (i >= 3 ? 24 : Math.max(23, r))) return i;
    if (i === 1) {
      const X = dx * Math.cos(angle) + dy * Math.sin(angle);
      const Y = -dx * Math.sin(angle) + dy * Math.cos(angle);
      if (Math.hypot(X, Y / 0.269) <= r * 2.3) return i;
    }
  }
  return -1;
}

export function Telescope(options) {
  const { on } = options;
  const $ = (id) => options.stage.querySelector("#" + id);
  const panel = $("scope"),
    canvas = options.canvas,
    lens = $("reset");
  const buttons = Array.from(panel.querySelectorAll(".view"));
  const cam = { scale: 1, px: 0, py: 0, turn: 0 };
  const routes = ["stars", "about", "work", "thoughts", "stars"];
  const labels = ["Star map", "About", "Work", "Thoughts", "Star map"];
  const pointers = new Map();
  let index = 0,
    visible = false,
    quiet = false,
    previous = [],
    spots = [],
    moved = false,
    start = null,
    rotating = false;
  let clock = 0,
    demo = false,
    step = 0,
    timer = 0,
    pending = 0;
  const autoplay = [9, 10, 8, 11, 7];
  const dims = () => [canvas.clientWidth, canvas.clientHeight];
  const paint = () => options.paint();
  const hover = (id) => options.hover(id);

  function hint() {
    let text = "Select a planet or zoom in";
    if (index === 1 || index === 2) text = "Zoom in to inspect the details";
    if (index === 3) text = "Drag to rotate the planet";
    if (index === 4)
      text = options.read
        ? "Select a star to read a question"
        : "Select a star to zoom in";
    if (cam.scale > 1.001)
      text = "Drag to pan · Select the zoom level to reset";
    if (demo) text = "Tour · " + (step + 1) + " / " + autoplay.length;
    if ($("navigation-hint").textContent !== text)
      $("navigation-hint").textContent = text;
    canvas.dataset.action = cam.scale > 1.001 || index === 3 ? "pan" : "";
  }
  function zoomUI() {
    lens.textContent = Number(cam.scale.toFixed(1)) + "×";
    lens.title = "Reset camera (R)";
    lens.setAttribute(
      "aria-label",
      "Reset camera, zoom " + cam.scale.toFixed(1) + " times",
    );
    $("minus").disabled = cam.scale <= 1.001;
    $("plus").disabled = cam.scale >= 2.999;
    hint();
  }
  function zoom(k, x, y) {
    const [w, h] = dims();
    magnify(cam, k, x ?? w / 2, y ?? h / 2, w, h);
    zoomUI();
    paint();
  }
  function reset() {
    Object.assign(cam, { px: 0, py: 0, scale: 1, turn: 0 });
    zoomUI();
  }
  function setQuiet(value, focus = true) {
    quiet = value;
    panel.classList.toggle("quiet", quiet);
    $("reveal").hidden = !quiet;
    if (focus) $(quiet ? "reveal" : "quiet").focus({ preventScroll: true });
  }
  function choose(n, instant = false) {
    index = ((n % 5) + 5) % 5;
    reset();
    hover(-1);
    buttons.forEach((b, i) =>
      b.setAttribute("aria-pressed", String(index === i)),
    );
    $("subject").textContent = buttons[index].getAttribute("aria-label");
    $("read").href = "/" + routes[index];
    $("read").firstElementChild.textContent = labels[index];
    options.choose(7 + index, instant);
    paint();
  }
  function endTour() {
    clearTimeout(timer);
    if (!demo) return;
    demo = false;
    $("tour").innerHTML = glyph("Play") + " <span>Tour</span>";
    $("tour").title = "Start guided tour";
    $("tour").setAttribute("aria-label", "Start guided tour");
    $("tour").classList.remove("active");
    hint();
  }
  function advance() {
    if (!demo || !visible || document.hidden) return;
    if (step === autoplay.length) {
      endTour();
      return;
    }
    choose(autoplay[step] - 7);
    timer = setTimeout(
      () => {
        step++;
        advance();
      },
      step === autoplay.length - 1 ? 2350 : 5050,
    );
  }
  $("tour").onclick = () => {
    if (demo) {
      endTour();
      return;
    }
    if (options.paused()) return;
    demo = true;
    step = 0;
    $("tour").classList.add("active");
    $("tour").innerHTML = glyph("Pause") + " <span>Stop</span>";
    $("tour").title = "Stop tour";
    $("tour").setAttribute("aria-label", "Stop tour");
    advance();
  };
  function sync() {
    const paused = options.paused();
    if (paused) endTour();
    const label = paused ? "Play motion" : "Pause motion";
    $("scope-play").title = label;
    $("scope-play").setAttribute("aria-label", label);
    $("scope-play").innerHTML = paused ? glyph("Play") : glyph("Pause");
    $("tour").disabled = paused;
    if (!demo)
      $("tour").title = paused
        ? "Play motion to start a tour"
        : "Start guided tour";
  }
  function manual(n) {
    endTour();
    choose(n);
  }
  function exit() {
    if (options.exit) options.exit();
    else if (index || cam.scale > 1.001) manual(0);
    else setQuiet(!quiet);
  }
  buttons.forEach((b, i) => (b.onclick = () => manual(i)));
  $("prior").onclick = () => manual(index - 1);
  $("next").onclick = () => manual(index + 1);
  let ownedFullscreen = false;
  const root = document.documentElement;
  $("full").hidden = !(document.fullscreenEnabled && root.requestFullscreen);
  on(document, "fullscreenchange", () => {
    const expanded = document.fullscreenElement === root;
    if (!expanded) ownedFullscreen = false;
    const action = expanded ? "Exit fullscreen" : "Enter fullscreen";
    $("full").title = action + " (F)";
    $("full").setAttribute("aria-label", action);
    $("full").innerHTML = expanded ? glyph("Minimize") : glyph("Maximize");
  });
  $("full").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        await root.requestFullscreen();
        ownedFullscreen = true;
      }
    } catch {
      $("full").hidden = true;
    }
  };
  $("scope-play").onclick = options.toggle;
  $("scope-sound").hidden = !options.sound;
  $("scope-sound").onclick = options.sound || null;
  $("read").hidden = !options.read;
  $("leave").hidden = !options.exit;
  $("leave").onclick = exit;
  $("quiet").onclick = () => setQuiet(true);
  $("reveal").onclick = () => setQuiet(false);
  $("minus").onclick = () => {
    endTour();
    zoom(cam.scale - 0.5);
  };
  $("plus").onclick = () => {
    endTour();
    zoom(cam.scale + 0.5);
  };
  lens.onclick = () => {
    endTour();
    reset();
    paint();
  };

  function find(x, y) {
    const [w, h] = dims();
    return pickObject(
      spots,
      (x - w / 2 - cam.px) / cam.scale + w / 2,
      (y - h / 2 - cam.py) / cam.scale + h / 2,
    );
  }
  function tap(x, y) {
    if (quiet) {
      setQuiet(false);
      return;
    }
    const i = find(x, y);
    if (index === 0 && i >= 0) {
      manual(i >= 3 ? 4 : i + 1);
      return;
    }
    if (index === 4 && i >= 3 && options.read) {
      options.read(i - 3);
      return;
    }
    if (cam.scale > 1.001) {
      reset();
      paint();
      return;
    }
    if (index > 0 || i >= 0) zoom(1.65, x, y);
    else zoom(1.5, x, y);
  }
  function gesture() {
    const a = Array.from(pointers.values());
    if (a.length < 2) return a[0] || [];
    return [
      (a[0][0] + a[1][0]) / 2,
      (a[0][1] + a[1][1]) / 2,
      Math.max(1, Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1])),
    ];
  }
  on(canvas, "pointerdown", (e) => {
    if (!visible || e.button !== 0) return;
    endTour();
    hover(-1);
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    previous = gesture();
    if (pointers.size === 1) {
      start = previous;
      moved = false;
      clock = performance.now();
      rotating = index === 3 && cam.scale <= 1.001;
    } else {
      moved = true;
      rotating = false;
    }
  });
  on(canvas, "pointermove", (e) => {
    if (!visible) return;
    if (!pointers.has(e.pointerId)) {
      if (e.pointerType === "mouse" && (index === 0 || index === 4)) {
        const hit = find(e.clientX, e.clientY);
        hover(hit);
        canvas.dataset.action =
          hit >= 0 ? "target" : cam.scale > 1 ? "pan" : "";
      }
      return;
    }
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    const g = gesture(),
      [x, y, dist] = g;
    if (!moved && start && Math.hypot(x - start[0], y - start[1]) < 5) return;
    moved = true;
    canvas.classList.add("dragging");
    const [w, h] = dims();
    if (dist && previous[2]) {
      magnify(
        cam,
        (cam.scale * dist) / previous[2],
        previous[0],
        previous[1],
        w,
        h,
      );
      zoomUI();
    }
    if (rotating)
      cam.turn -= (x - previous[0]) / Math.max(80, spots[2]?.[2] || w * 0.3);
    else {
      cam.px += x - previous[0];
      cam.py += y - previous[1];
      cameraLimits(cam, w, h);
    }
    previous = g;
    paint();
  });
  function finish(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size) {
      previous = gesture();
      start = null;
      return;
    }
    canvas.classList.remove("dragging");
    if (e.type === "pointerup" && start) {
      const dx = e.clientX - start[0],
        dy = e.clientY - start[1];
      if (!moved && Math.hypot(dx, dy) < 8) tap(e.clientX, e.clientY);
      else if (
        !rotating &&
        cam.scale <= 1.001 &&
        Math.abs(dx) > 55 &&
        Math.abs(dx) > Math.abs(dy) * 1.8 &&
        performance.now() - clock < 920
      )
        manual(index + (dx < 0 ? 1 : -1));
    }
    start = null;
    rotating = false;
  }
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    on(canvas, type, finish);
  on(canvas, "pointerleave", () => {
    if (visible) hover(-1);
  });
  on(
    canvas,
    "wheel",
    (e) => {
      if (!visible || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      endTour();
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      zoom(
        cam.scale * Math.exp(-Math.max(-180, Math.min(delta, 180)) * 0.0028),
        e.clientX,
        e.clientY,
      );
    },
    { passive: false },
  );

  on(window, "keydown", (e) => {
    if (!visible || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented)
      return;
    const key = e.key.toLowerCase();
    if (key === "escape") {
      if (document.fullscreenElement) return;
      if (quiet) setQuiet(false);
      else if (demo) endTour();
      else exit();
    } else if (key === "h") setQuiet(!quiet);
    else if (key === "f" && !$("full").hidden && $("full").offsetWidth)
      $("full").click();
    else if (key === "r") lens.click();
    else if (key === "+" || key === "=") $("plus").click();
    else if (key === "-") $("minus").click();
    else if (key === " " && !e.target.closest("a,button")) options.toggle();
    else if (key === "home") manual(0);
    else if (/^[0-4]$/.test(key)) manual(Number(key));
    else if (key.startsWith("arrow")) {
      endTour();
      const dx = key === "arrowleft" ? -1 : key === "arrowright" ? 1 : 0;
      const dy = key === "arrowup" ? -1 : key === "arrowdown" ? 1 : 0;
      if (e.shiftKey && cam.scale > 1.001) {
        cam.px -= 60 * dx;
        cam.py -= 60 * dy;
        cameraLimits(cam, ...dims());
        paint();
      } else if (e.shiftKey && index === 3) {
        cam.turn += dx * 0.15;
        paint();
      } else if (dx) manual(index + dx);
      else zoom(cam.scale - 0.5 * dy);
    } else return;
    e.preventDefault();
  });
  on(document, "visibilitychange", () => {
    if (document.hidden) endTour();
  });
  on(window, "resize", () => {
    cancelAnimationFrame(pending);
    if (visible)
      pending = requestAnimationFrame(() => {
        cameraLimits(cam, ...dims());
        paint();
      });
  });
  return {
    open(n, instant = false, silent = false) {
      visible = true;
      panel.hidden = false;
      sync();
      setQuiet(false, false);
      choose(n, instant);
      if (!silent) $("subject").focus({ preventScroll: true });
    },
    close() {
      endTour();
      visible = false;
      panel.hidden = true;
      pointers.clear();
      if (ownedFullscreen && document.fullscreenElement === root)
        document.exitFullscreen().catch(() => {});
      start = null;
      canvas.classList.remove("dragging");
      canvas.dataset.action = "";
    },
    dispose() {
      this.close();
      cancelAnimationFrame(pending);
      panel.querySelectorAll("button").forEach((b) => {
        b.onclick = null;
      });
    },
    get camera() {
      return visible ? cam : null;
    },
    update(points) {
      spots = points;
    },
    sync,
  };
}
