// The focus is local to the visible world. No camera or history changes.
export function horizonControl(button, on, invalidate) {
  let drag, moved = false, hover = 0, turn = 0, focus = false, stop;
  const clamp = n => Math.max(-1, Math.min(1, n));
  function setFocus(next) {
    focus = next;
    button.setAttribute("aria-pressed", String(next));
    invalidate();
  }
  function reset() {
    turn = hover = 0;
    drag = null;
    focus = false;
    button.setAttribute("aria-pressed", "false");
  }
  on(button, "pointerdown", e => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = { x: e.clientX, id: e.pointerId, origin: turn };
    moved = false;
    button.setPointerCapture(e.pointerId);
  });
  on(button, "pointermove", e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) < 6 && !moved) return;
    moved = true;
    turn = clamp(drag.origin + dx / 130);
    invalidate();
  });
  on(button, "lostpointercapture", () => { drag = null; });
  on(button, "pointerenter", e => { if (e.pointerType === "mouse") hover = 1; });
  on(button, "pointerleave", () => { hover = 0; });
  on(window, "blur", () => { hover = 0; drag = null; });
  on(button, "click", e => {
    if (!moved || !e.detail) setFocus(!focus);
  });
  on(button, "keydown", e => {
    if (e.metaKey || e.altKey || e.ctrlKey) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      turn = clamp(turn + (e.key === "ArrowRight" ? .2 : -.2));
      invalidate();
    } else if (e.key === "Escape") {
      reset();
      invalidate();
    }
  });

  let energy = 0, tilt = 0, boost = 0;
  return {
    sample(chapter, dt, animate) {
      if (stop !== chapter) {
        stop = chapter;
        reset();
        if (chapter != null) energy = tilt = 0;
      }
      if (button.hidden !== (chapter == null)) button.hidden = chapter == null;
      if (chapter == null && energy < .001 && Math.abs(tilt) < .001) return null;
      const blend = animate ? 1 - Math.exp(-Math.min(dt, .09) * 8) : 1;
      const target = focus ? 1 : animate ? .32 * hover : 0;
      energy += (target - energy) * blend;
      tilt += (turn - tilt) * blend;
      if (animate) boost += Math.min(dt, .09) * energy * 2.8;
      return { energy, tilt, boost };
    },
    position([x, y, r]) {
      if (button.hidden) return;
      const size = Math.max(48, r * 2.16 * (focus ? 1.24 : 1));
      button.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) translate(-50%,-50%)';
      button.style.width = button.style.height = size.toFixed(2) + "px";
    },
  };
}
