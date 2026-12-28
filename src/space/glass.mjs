// One delegated listener. Reuse the renderer clock for the performance guard.
export function connectGlass(stage, on, light) {
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const quiet = matchMedia("(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (prefers-contrast: more)");
  const refraction = /Chrome\//.test(navigator.userAgent) &&
    CSS.supports("backdrop-filter", "url(#glass-refraction)");
  let frame = 0, active, x, y;

  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (active) {
      active.style.removeProperty("--mx");
      active.style.removeProperty("--my");
      active.removeAttribute("data-lit");
      active = null;
    }
  }
  function configure() {
    clear();
    stage.toggleAttribute("data-optics", !light && fine.matches && !quiet.matches && refraction);
    stage.toggleAttribute("data-economy", light);
  }
  function paint() {
    frame = 0;
    const rect = active.getBoundingClientRect();
    active.style.setProperty("--mx", (x - rect.left) + "px");
    active.style.setProperty("--my", (y - rect.top) + "px");
    active.toggleAttribute("data-lit", true);
  }
  on(stage, "pointermove", event => {
    if (light || !fine.matches || quiet.matches || event.pointerType === "touch" ||
        !stage.hasAttribute("data-ready") || document.body.classList.contains("stop")) return;
    const panel = event.target.closest('[data-glass="1"], [data-glass="2"]:not(article)');
    if (active !== panel) clear();
    if (!panel) return;
    active = panel;
    x = event.clientX;
    y = event.clientY;
    if (!frame) frame = requestAnimationFrame(paint);
  }, { passive: true });
  on(stage, "pointerleave", clear);
  on(window, "scroll", clear, { passive: true });
  on(fine, "change", configure);
  on(quiet, "change", configure);
  configure();
  return {
    clear,
    reduce() {
      light = true;
      configure();
    },
    dispose() {
      clear();
      delete stage.dataset.optics;
      delete stage.dataset.economy;
    },
  };
}
