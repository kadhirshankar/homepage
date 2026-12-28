import { Article } from "@/components";
import { essay } from "@/app/essay";
import { pageMeta } from "@/meta";

export const metadata = pageMeta(
  "/philosophy",
  "Philosophy",
  "What would I do with my time if money were taken care of? A reflection on freedom, ambition and the people I want to be there for.",
);

export default function Philosophy() {
  return (
    <Article essayFont={essay.variable} title="Philosophy">
      <h2>What would I do with a free Tuesday?</h2>
      <p>
        When I picture financial freedom, the first thing I think about is
        having control of my time. Then I try to picture an ordinary Tuesday.
      </p>
      <p>
        I’d still train hard. I’d still want to build a company. I’d probably
        spend a few hours trying to understand something I can’t quite explain,
        like why a good conversation can change what I want to do with my life.
      </p>
      <p>
        But if my dad called and wanted to grab lunch, I’d want to be able to
        go.
      </p>
      <p>
        He’s a big part of why I got into software in the first place.
        It would be strange to spend years building a life around that interest
        and never have an afternoon free for him.
      </p>
      <p>
        The question I keep coming back to is how much of that Tuesday I could
        have right now.
      </p>
    </Article>
  );
}
