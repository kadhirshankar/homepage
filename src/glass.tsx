import type { HTMLAttributes } from "react";

type Surface = HTMLAttributes<HTMLElement> & {
  tier: 1 | 2 | 3;
  as?: "div" | "nav" | "article" | "span";
};

export function Glass({ as: Tag = "div", tier, ...props }: Surface) {
  return <Tag data-glass={tier} {...props} />;
}

// Used on an empty, masked edge layer only. Text is never filtered.
export function GlassOptics() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
      <defs>
        <filter id="glass-refraction" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".015 .025" numOctaves="2" seed="11" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}
