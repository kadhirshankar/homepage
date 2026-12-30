import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, advance, reviewers } from "../src/app/work/[slug]/closing.ts";

test("every reviewer is required and each approval counts once", () => {
  for (const last of reviewers) {
    const partial = reviewers
      .filter((r) => r !== last)
      .reduce(advance, initial);
    assert.equal(advance(partial, "release"), partial);
    assert.equal(advance(partial, "refund"), partial);
    const ready = advance(partial, last);
    assert.equal(advance(ready, last), ready);
    assert.equal(advance(ready, "release").phase, "released");
  }
});

test("a hold stops release even after the final approval", () => {
  for (let count = 0; count <= reviewers.length; count++) {
    const held = advance(
      reviewers.slice(0, count).reduce(advance, initial),
      "hold",
    );
    for (const action of [...reviewers, "release", "hold"])
      assert.equal(advance(held, action), held);
    assert.equal(advance(held, "refund").phase, "refunded");
  }
});
test("a closed deal cannot settle a second time", () => {
  const paid = advance(reviewers.reduce(advance, initial), "release");
  const refunded = advance(advance(initial, "hold"), "refund");
  for (const end of [paid, refunded]) {
    for (const action of [...reviewers, "hold", "release", "refund"])
      assert.equal(advance(end, action), end);
    assert.equal(advance(end, "reset"), initial);
  }
});

test("checking history only restores the missing receipt, even on repeated actions", () => {
  const paid = advance(reviewers.reduce(advance, initial), "release");
  const held = advance(initial, "hold");
  for (const state of [initial, held, paid])
    assert.equal(advance(state, "check"), state);

  const refunded = advance(held, "refund");
  assert.equal(refunded.receipt, "missing");
  assert.equal(advance(refunded, "refund"), refunded);
  const recovered = advance(refunded, "check");
  assert.deepEqual(recovered, { ...refunded, receipt: "recovered" });
  for (const action of ["check", "refund", "release", "hold", ...reviewers])
    assert.equal(advance(recovered, action), recovered);
  assert.equal(advance(recovered, "reset"), initial);
});

test("roles and results are readable before expanding a project", async () => {
  const { page } = await import("./html.mjs");
  const { projects } = await import("../src/content.ts");
  const visible = page("work").replace(/<details.*?<\/details>/gs, "");
  for (const project of projects) {
    assert(visible.includes(project.role));
    assert(visible.includes(project.summary));
    assert(page("work/" + project.slug).includes(project.role));
  }
  assert.match(visible, /78 integration tests/);
  assert.match(visible, /200\+ documents/);
});
