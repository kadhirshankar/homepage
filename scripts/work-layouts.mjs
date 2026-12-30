// Capture the same entry points on each revision, before opening any disclosure.
import { strict as assert } from "node:assert";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const home = "http://127.0.0.1:4173/homepage/";
const browser = await chromium.launch({ channel: "chrome" });
const sizes = [[1440,900],[390,844],[320,568],[375,812],[430,932],
  [768,1024],[1024,768],[1366,768],[1920,1080]];
const dir = "build/screens/projects";
mkdirSync(dir, {recursive:true});
try {
  for (const [width,height] of sizes) {
    const page = await browser.newPage({
      viewport: {width,height}, reducedMotion:"reduce", hasTouch:width < 600,
    });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
    for (const route of ["", "work/", "work/groundtruth/"]) {
      await page.goto(home + route, {waitUntil:"networkidle"});
      await page.waitForSelector("#stage[data-ready]", {timeout:10000});
      await page.evaluate(() => document.fonts.ready);
      const name = route.split("/").filter(Boolean).pop() || "home";
      const overflow = await page.evaluate(() => document.body.scrollWidth - innerWidth);
      assert(overflow <= 0, name + " overflow at " + width);
      if (width === 1440 || width === 390) {
        await page.screenshot({path:dir + "/" + name + "-" + width + ".jpg",quality:90});
      }
    }
    assert.deepEqual(errors,[]);
    console.log("Home, Work and GroundTruth fit",width,height);
    await page.close();
  }
} finally {
  await browser.close();
}

// Optional branch review: compare the published first screen to the candidate.
// Only the public portfolio and the local static build are used.
if (process.env.GITHUB_REF === "refs/heads/design/proof-of-work") {
  const review = await chromium.launch({channel:"chrome"});
  try {
    for (const [width, height] of [[1440,900],[390,844]]) {
      for (const [version, site] of [["before","https://kadhirshankar.github.io/homepage/"],["after",home]]) {
        const page = await review.newPage({viewport:{width,height},reducedMotion:"reduce"});
        async function snapshot(name) {
          const bytes = await page.screenshot({type:"jpeg",quality:85});
          const id = version+"-"+name+"-"+width;
          console.log("::group::Review frame "+id);
          for (const chunk of bytes.toString("base64").match(/.{1,6000}/g))
            console.log("frame/"+id+" "+chunk);
          console.log("::endgroup::");
        }
        await page.goto(site+"work/", {waitUntil:"networkidle"});
        await page.waitForSelector("#stage[data-ready]");
        await snapshot("work");
        await page.goto(site+"work/groundtruth/", {waitUntil:"networkidle"});
        await page.getByText("Place hold",{exact:true}).click();
        await page.getByText("Refund buyer",{exact:true}).click();
        if (version === "after") await page.getByText("Check transaction history",{exact:true}).click();
        await page.locator(".closing").evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
        await snapshot("refund");
        await page.close();
      }
    }
  } finally {
    await review.close();
  }
}
