import { Article, Icon, Inspection } from "@/components";
import { essay } from "@/app/essay";
import { pageMeta } from "@/meta";

export const metadata = pageMeta(
  "/research",
  "Research",
  "If getting to orbit gets cheaper, who benefits most? A question about the price of satellite imagery and the decisions it can change.",
);

export default function Research() {
  return (
    <Article essayFont={essay.variable} title="Research" label="Space · December 20, 2026">
      <h2>If getting to orbit gets cheaper, who benefits most?</h2>
      <p>
        I’d start on the ground. Say you manage a thousand acres and have time
        to walk one field before dark. What would you pay for a map that tells
        you which one to check?
      </p>
      <p>
        There’s already a useful test case. In 2008, the US Geological Survey
        started making its Landsat archive free to download. Even at a price
        of zero, an image still leaves you with a question. Is that patch of
        brown a problem worth driving out to see?
      </p>
      <p>
        My guess is that the company that can answer that question stands to
        gain more than the one selling another image. I’d want to see whether
        growers renew after a season and how often the alerts change where
        they go.
      </p>
      <Inspection id="evidence" label="What would change my mind?">
        <p>
          I could be wrong about where the advantage lies. If the image arrives
          a day too late, even a perfect diagnosis might be useless. I’d change
          my mind if growers kept paying for faster passes and switched freely
          between the tools that interpret them.
        </p>
        <div className="outbound">
          <a href="https://www.usgs.gov/landsat-missions/landsat-data-access">
            USGS Landsat archive <Icon name="ArrowUpRight" />
          </a>
        </div>
      </Inspection>
    </Article>
  );
}
