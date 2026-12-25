import { base } from "../paths.mjs";
// Scope every browser listener to a single mount, including in development Strict Mode.
export function listeners() {
  const controller = new AbortController();
  function on(target, type, fn, options = {}) {
    target.addEventListener(type, fn, {
      ...options,
      signal: controller.signal,
    });
  }
  return { on, abort: () => controller.abort() };
}
export function glyph(name) {
  return (
    '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><use href="' + base + '/icons.svg#' +
    name +
    '"></use></svg>'
  );
}
