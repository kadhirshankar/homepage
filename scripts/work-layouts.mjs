// Capture the same entry points on each revision, before opening any disclosure.
import { strict as assert } from "node:assert";
import { mkdirSync, readFileSync } from "node:fs";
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

// Review-only captures. No screenshots, video or tools ship in the static site.
if (process.env.GITHUB_REF === "refs/heads/design/proof-of-work") {
  const review = await chromium.launch({channel:"chrome"});
  function send(id, bytes) {
    console.log("::group::Review frame "+id);
    for (const chunk of bytes.toString("base64").match(/.{1,6000}/g))
      console.log("frame/"+id+" "+chunk);
    console.log("::endgroup::");
  }
  try {
    for (const [width, height] of [[1440,900],[390,844]]) {
      const page = await review.newPage({viewport:{width,height},reducedMotion:"reduce"});
      async function snapshot(name) {
        send("after-"+name+"-"+width,await page.screenshot({type:"jpeg",quality:85}));
      }
      await page.goto(home+"work/", {waitUntil:"networkidle"});
      await page.waitForSelector("#stage[data-ready]");
      await snapshot("work");
      await page.locator(".invitation").click();
      await page.waitForURL(home+"work/groundtruth/");
      await page.getByText("Place hold",{exact:true}).click();
      await page.getByText("Refund buyer",{exact:true}).click();
      await page.evaluate(()=>window.scrollTo(0, document.querySelector("article").offsetTop));
      await snapshot("missing");
      await page.getByText("Check transaction history",{exact:true}).click();
      await snapshot("refund");
      await page.close();
      const start = await review.newPage({viewport:{width,height}});
      await start.goto(home,{waitUntil:"networkidle"});
      await start.waitForSelector("#stage[data-ready]");
      const resources = await start.evaluate(()=>performance.getEntriesByType("resource")
        .filter(e=>e.name.endsWith(".webp")).map(e=>[new URL(e.name).pathname,e.encodedBodySize]));
      console.log("Textures",width,JSON.stringify(resources));
      assert(!resources.some(([path])=>/space\/(mobile\/)?(horizon|rim|flow)\.webp/.test(path)));
      const center = await start.locator("#horizon").boundingBox();
      await start.mouse.click(center.x+center.width/2,center.y+center.height/2);
      await start.waitForTimeout(1200);
      send("after-lens-"+width,await start.screenshot({type:"jpeg",quality:90}));
      await start.locator("#advance").click();
      await start.waitForFunction(()=>performance.getEntriesByType("resource").some(e=>/space\/(mobile\/)?horizon\.webp/.test(e.name)));
      await start.close();
    }
    if (process.env.RECORD_REVIEW) {
      const size={width:1280,height:800};
      const p=await review.newPage({viewport:size,recordVideo:{dir:"build/video",size}});
      const video=p.video();
      await p.goto(home,{waitUntil:"networkidle"});
      await p.waitForSelector("#stage[data-ready]");
      await p.waitForTimeout(1000);
      const box = await p.locator("#horizon").boundingBox();
      await p.mouse.click(box.x+box.width/2,box.y+box.height/2);
      await p.waitForTimeout(1450);
      await p.locator("#view-work").click();
      await p.waitForTimeout(2300);
      await p.locator(".invitation").click();
      await p.waitForTimeout(1700);
      for (const name of ["Place hold","Refund buyer","Check transaction history"]) {
        await p.getByText(name,{exact:true}).click();
        await p.waitForTimeout(name==="Place hold"?1300:2300);
      }
      await p.close();
      send("motion",readFileSync(await video.path()));
    }
    const page = await review.newPage({reducedMotion:"reduce"});
    await page.goto(home+"work/",{waitUntil:"networkidle"});
    await page.locator(".invitation").click();
    await page.waitForURL(home+"work/groundtruth/");
    await page.waitForSelector(".closing");
      await page.goBack();
      await page.waitForURL(home+"work/");
      await page.waitForSelector(".invitation");
      console.log("Back navigation",page.url());
      await page.goForward();
      await page.waitForURL(home+"work/groundtruth/");
      await page.waitForSelector(".closing");
      console.log("Forward navigation",page.url());
      await page.reload();
      await page.waitForSelector(".closing");
      console.log("Direct reload passed");
  } finally {
    await review.close();
  }
}
