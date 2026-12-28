import { base } from "../paths.mjs";
import { Icon } from "@/components";
export function Controls() {
  return (
    <>
      <div data-glass="2" className="tools" role="group" aria-label="Scene controls" hidden>
        <button
          id="sound"
          type="button"
          aria-label="Enable sound"
          title="Enable sound"
        >
          <Icon name="VolumeX" />
        </button>
        <button
          id="play"
          type="button"
          aria-label="Pause motion"
          title="Pause motion"
        >
          <Icon name="Pause" />
        </button>
        <button
          id="view"
          type="button"
          aria-label="Open telescope"
          title="Open telescope (T)"
        >
          <Icon name="Telescope" />
          <span>Telescope</span>
        </button>
      </div>
      <section id="scope" aria-label="Telescope" hidden>
        <div className="scope-head">
          <div className="scope-subject">
            <span id="subject" tabIndex={-1} aria-live="polite">
              Wide view
            </span>
            <a id="read" href={base + "/stars"}>
              <span>Star map</span> <Icon name="ArrowUpRight" />
            </a>
          </div>
          <div className="scope-group scope-options">
            <button
              id="scope-sound"
              aria-label="Enable sound"
              title="Enable sound"
            >
              <Icon name="VolumeX" />
            </button>
            <button
              id="scope-play"
              aria-label="Pause motion"
              title="Pause motion"
            >
              <Icon name="Pause" />
            </button>
            <button
              id="full"
              aria-label="Enter fullscreen"
              title="Enter fullscreen (F)"
              hidden
            >
              <Icon name="Maximize" />
            </button>
            <button
              id="quiet"
              aria-label="Hide controls"
              title="Hide controls (H)"
            >
              <Icon name="EyeOff" />
            </button>
            <button
              id="leave"
              aria-label="Exit telescope"
              title="Exit telescope (Esc)"
            >
              <Icon name="X" />
            </button>
          </div>
        </div>
        <div id="scope-tray">
          <div className="scope-dock">
            <div
              className="scope-group views"
              aria-label="Telescope views"
              role="group"
            >
              <button
                id="prior"
                aria-label="Previous view"
                title="Previous view (←)"
              >
                <Icon name="ChevronLeft" />
              </button>
              <button
                className="view"
                aria-label="Wide view"
                title="Wide view (0)"
              >
                <span></span>
              </button>
              <button className="view" aria-label="Sunrise" title="Sunrise (1)">
                <span></span>
              </button>
              <button
                className="view"
                aria-label="Ring system"
                title="Ring system (2)"
              >
                <span></span>
              </button>
              <button
                className="view"
                aria-label="Solar flares"
                title="Solar flares (3)"
              >
                <span></span>
              </button>
              <button
                className="view"
                aria-label="Constellation"
                title="Constellation (4)"
              >
                <span></span>
              </button>
              <button className="view" aria-label="Ice world" title="Ice world (5)">
                <span></span>
              </button>
              <button id="next" aria-label="Next view" title="Next view (→)">
                <Icon name="ChevronRight" />
              </button>
            </div>
            <div
              className="scope-group zoom-part"
              aria-label="Magnification"
              role="group"
            >
              <button id="minus" aria-label="Zoom out" title="Zoom out (−)">
                <Icon name="Minus" />
              </button>
              <button
                id="reset"
                aria-label="Reset camera"
                title="Reset camera (R)"
              >
                1×
              </button>
              <button id="plus" aria-label="Zoom in" title="Zoom in (+)">
                <Icon name="Plus" />
              </button>
            </div>
          </div>
        </div>
        <button
          id="reveal"
          className="scope-group"
          hidden
          aria-label="Show controls"
          title="Show controls (H)"
        >
          <Icon name="Eye" />
        </button>
      </section>
    </>
  );
}

export function NameMode() {
  return (
    <select id="name-mode" aria-label="Name appearance" defaultValue="particles" hidden>
      <option value="particles">Particles</option>
      <option value="constellation">Constellation</option>
      <option value="type">Crisp Type</option>
    </select>
  );
}
