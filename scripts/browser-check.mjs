import {strict as assert} from "node:assert";
import {createRequire} from "node:module";
const playwright = createRequire(import.meta.url)("playwright-core");
const home = "http://127.0.0.1:4173/homepage/";
for (const engine of process.argv.slice(2).length ? process.argv.slice(2) : ["webkit","firefox"]) {
  const browser = await playwright[engine].launch();
  try {
    const p = await browser.newPage({
      viewport:{width:390,height:844}, hasTouch:true, reducedMotion:"reduce",
    });
    p.setDefaultTimeout(10000);
    const errors = [];
    p.on("pageerror", e => errors.push(e.message));
    await p.goto(home);
    await p.waitForSelector("#stage[data-ready]");
    await p.locator("#view-work").tap();
    await p.waitForURL(home+"work/");
    await p.locator(".invitation").tap();
    await p.waitForURL(home+"work/groundtruth/");
    for (const name of ["Place hold","Refund buyer","Check transaction history"])
      await p.getByRole("button",{name,exact:true}).tap();
    await p.getByText(/Receipt recovered/).waitFor();
    assert.deepEqual(await p.locator(".balances dd").allTextContents(),["25","0","0"]);
    await p.setViewportSize({width:844,height:390});
    await p.getByText("Run again",{exact:true}).tap();
    assert.deepEqual(await p.locator(".balances dd").allTextContents(),["0","25","0"]);
    assert(await p.evaluate(()=>document.body.scrollWidth <= innerWidth));
    await p.goBack();
    await p.waitForURL(home+"work/");
    assert.deepEqual(errors,[]);
    console.log("Touch, rotation and refund recovery passed",engine,browser.version());
  } finally {
    await browser.close();
  }
}
