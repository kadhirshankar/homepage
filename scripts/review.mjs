// Browser smoke checks against the Pages export and its portable counterpart.
import { strict as assert } from "node:assert";
import { readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const origin = "http://127.0.0.1:4173";
const home = origin + "/homepage/";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
mkdirSync("build/screens", {recursive:true});

async function open(width, height, url = home, reduce = false) {
  const page = await browser.newPage({
    viewport: {width, height}, hasTouch:width < 600,
    reducedMotion:reduce ? "reduce" : "no-preference",
  });
  page.setDefaultTimeout(10000);
  page.on("pageerror", e => { errors.push(e.message); console.error(e.message); });
  page.on("response", r => {
    if (r.status() >= 400 && r.url().startsWith(origin)) errors.push(r.status()+" "+r.url());
  });
  await page.goto(url);
  await page.waitForSelector("#stage[data-ready]");
  await page.evaluate(() => document.fonts.ready);
  return page;
}
async function checkPaletteReopen(p) {
  await p.locator("#commands").focus();
  await p.keyboard.press("Control+k");
  const input = p.locator("#palette input");
  await input.fill("work");
  // Reopen in the same task, before the native close event is delivered.
  await p.locator("#palette").evaluate(async dialog => {
    const closed = new Promise(resolve => dialog.addEventListener("close", resolve, {once:true}));
    dialog.querySelector(".search-row button").click();
    document.getElementById("commands").click();
    await closed;
  });
  await input.fill("refund");
  assert.match(await p.locator("#option-0").innerText(), /GroundTruth/i);
  await input.fill("black hole");
  assert.equal(await input.getAttribute("aria-expanded"), "true");
  assert.equal(await input.getAttribute("aria-activedescendant"), "option-0");
  assert(await p.locator("#option-0").isVisible());
  assert(await input.evaluate(el => el === document.activeElement));
  await p.keyboard.press("Escape");
  await p.locator("#commands:focus").waitFor();
  console.log("Rapid palette reopen and focus return passed");
}

async function checkHorizon(p) {
  const control = p.getByRole("button", {name: "Magnify black hole"});
  await control.focus();
  await p.keyboard.press("Enter");
  assert.equal(await control.getAttribute("aria-pressed"), "true");
  await p.keyboard.press("ArrowLeft");
  await p.keyboard.press("Escape");
  assert.equal(await control.getAttribute("aria-pressed"), "false");
  const {x, y, width, height} = await control.boundingBox();
  const cx = x + width / 2, cy = y + height / 2;
  await p.mouse.move(cx, cy);
  await p.mouse.down();
  await p.mouse.move(cx + 150, cy, {steps: 6});
  await p.mouse.up();
  assert.equal(await control.getAttribute("aria-pressed"), "false", "drag must not toggle");
  await p.keyboard.press("Escape");
  assert.equal(await p.evaluate(() => scrollY), 0);
  console.log("Black hole keyboard, reset and drag passed");
}

async function command(p, query) {
  await p.keyboard.press("Control+k");
  const input = p.locator("#palette input");
  await input.fill(query);
  await p.locator("#option-0").waitFor();
  await input.press("Enter");
  await p.locator("#palette").waitFor({state:"hidden"});
}
// Count actual paints of the main surface, independent of the browser's
// animation callbacks. Headless CI throughput is diagnostic, never a gate.
async function sample(p, name) {
  const rate = await p.locator("#space").evaluate(async canvas => {
    const ctx = canvas.getContext("2d");
    const clear = ctx.clearRect;
    let paints = 0;
    ctx.clearRect = function(...args) {
      paints++;
      return clear.apply(this, args);
    };
    const start = performance.now();
    try {
      await new Promise(done => setTimeout(done, 2200));
      return Math.round(paints * 10000 / (performance.now() - start)) / 10;
    } finally {
      ctx.clearRect = clear;
    }
  });
  console.log(name, rate, "canvas paints/s");
}
async function capture(p, name) {
  await p.screenshot({path:"build/screens/"+name+".png"});
}

try {
  const files = new Set([...readFileSync("out/index.html","utf8")
    .matchAll(/<script[^>]+src="\/homepage\/([^"]+\.js)"/g)].map(m => m[1]));
  assert(files.size);
  const scripts = [...files].map(f => readFileSync("out/"+f));
  console.log("Initial script bytes", scripts.reduce((n,b)=>n+b.length,0),
    "gzip", scripts.reduce((n,b)=>n+gzipSync(b).length,0));
  const p = await open(1440, 900);
  await p.waitForLoadState("networkidle");
  const idle = await p.evaluate(() => performance.getEntriesByType("resource")
    .filter(e => e.name.endsWith(".webp")).map(e => new URL(e.name).pathname));
  assert(idle.some(path => path.endsWith("/sky/horizon.webp")));
  assert(!idle.some(path => /space\/(mobile\/)?(horizon|rim|flow)\.webp/.test(path)));
  console.log("Idle opening uses only small textures");
  await checkPaletteReopen(p);
  await checkHorizon(p);
  await p.context().grantPermissions(["clipboard-read","clipboard-write"], {origin});
  await p.locator("#name-mode").selectOption("constellation");
  await p.locator("h1").hover();
  await p.locator("#name-mode").selectOption("type");
  await p.waitForFunction(()=>document.querySelector("#stardust").width===0);
  await p.locator("#name-mode").selectOption("particles");
  await p.waitForTimeout(1550);
  await capture(p, "opening");
  await sample(p, "Opening");
  await p.locator("#space").evaluate(el => el.dispatchEvent(new Event("contextlost")));
  await p.locator("#stage:not([data-ready])").waitFor();
  assert(await p.locator("#name-mode").isHidden());
  assert(await p.locator("#view-work").isVisible());
  await p.locator("#space").evaluate(el => el.dispatchEvent(new Event("contextrestored")));
  await p.locator("#stage[data-ready]").waitFor();
  console.log("Canvas loss and recovery signals passed");
  assert(await p.locator("#horizon").isVisible());
  await command(p, "jump philosophy");
  await p.waitForSelector('#route-bar a[aria-current="step"][href="#eclipse"]');
  await capture(p, "horizon");
  await sample(p, "Horizon");
  await command(p,"copy permalink");
  await p.waitForFunction(()=>document.getElementById("confirmation").textContent==="Link copied");
  const deepLink = await p.evaluate(()=>navigator.clipboard.readText());
  assert.equal(deepLink, home+"#eclipse");
  const linked = await open(1280,800,deepLink,true);
  await linked.waitForSelector('#route-bar a[aria-current="step"][href="#eclipse"]');
  await linked.close();
  console.log("Chapter permalink round trip passed");
  await command(p,"black hole");
  assert.equal(await p.locator("#stage").getAttribute("data-hole"),"quiet");
  await command(p,"copy email");
  assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),
    await p.locator('#contact a[href^="mailto:"]').evaluate(a=>a.href.slice(7)));
  await command(p,"reduced motion");
  await p.locator("body.stop").waitFor();
  await sample(p,"Paused");
  await command(p,"work");
  await p.waitForURL(home+"work/");
  await p.locator("#groundtruth summary").click();
  await p.locator("#groundtruth [data-copy]").click();
  await p.waitForFunction(()=>document.getElementById("confirmation").textContent==="Link copied");
  assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),home+"work/groundtruth/");
  await capture(p,"work");
  await command(p,"work escrow");
  await p.waitForURL(home+"work/groundtruth/");
  await p.getByText("Place hold",{exact:true}).click();
  await p.getByText("Refund buyer",{exact:true}).click();
  await p.getByText(/got all 25 test USDC back/).waitFor();
  const balances = () => p.locator(".balances dd").allTextContents();
  assert.deepEqual(await balances(), ["25","0","0"]);
  assert.deepEqual(await p.locator(".receipt dd").allTextContents(), ["Confirmed","Missing"]);
  await p.getByRole("button", {name:"Check transaction history"}).click();
  await p.getByText(/Receipt recovered/).waitFor();
  assert.deepEqual(await balances(), ["25","0","0"]);
  assert.deepEqual(await p.locator(".receipt dd").allTextContents(), ["Confirmed","Recovered"]);
  await p.getByText("Run again",{exact:true}).press("Enter");
  for (const name of ["Title", "Survey", "Septic", "Pay seller"]) {
    assert.equal(await p.locator(".closing button:focus").innerText(), name);
    await p.keyboard.press("Enter");
  }
  assert.deepEqual(await balances(), ["0","0","25"]);
  console.log("Receipt recovery, focus progression and seller settlement passed");
  await command(p,"jump contact");
  await p.waitForSelector('#route-bar a[aria-current="step"][href="#contact"]');
  await p.close();
  console.log("Keyboard, clipboard, case study and cross-route journey passed");

  for (const [w,h] of [[320,568],[390,844],[768,1024],[844,390],[1024,768]]) {
    const mobile = await open(w,h,home,w===320);
    assert(await mobile.evaluate(()=>{
      const children = [...document.querySelector("header").children].filter(el=>el.offsetWidth);
      return document.body.scrollWidth <= innerWidth &&
        children.every(el=>el.getBoundingClientRect().right<=innerWidth) &&
        document.querySelector("#view-work").getBoundingClientRect().bottom <
          document.querySelector("#advance").getBoundingClientRect().top;
    }), "Header and controls at "+w);
    if(w===320) assert(await mobile.locator("#name-mode").isHidden());
    if(w===390) {
      const shadow = mobile.locator("#horizon");
      await shadow.tap();
      assert.equal(await shadow.getAttribute("aria-pressed"), "true");
      await shadow.tap();
      assert.equal(await shadow.getAttribute("aria-pressed"), "false");
      await mobile.locator("h1").tap();
      await mobile.waitForTimeout(1100);
      await capture(mobile,"phone");
      await mobile.locator("#advance").tap();
      await mobile.waitForFunction(()=>scrollY>=innerHeight-2);
      assert(await shadow.isHidden());
      await capture(mobile,"about");
    }
    await mobile.close();
    console.log("Layout passed",w,h);
  }
  const basic = await browser.newPage({javaScriptEnabled:false, viewport:{width:390,height:844}});
  basic.setDefaultTimeout(10000);
  await basic.goto(home, {waitUntil:"networkidle"});
  await basic.locator("#view-work").click();
  await basic.waitForURL(home+"work/", {waitUntil:"networkidle"});
  await basic.locator("#groundtruth summary").click();
  await basic.locator("#groundtruth a[data-permalink]").click();
  await basic.waitForURL(home+"work/groundtruth/");
  await basic.close();
  console.log("No-script reading path passed");
  const file = await open(1280,800,pathToFileURL("build/Horizon.html").href);
  await checkPaletteReopen(file);
  await command(file,"jump philosophy");
  await file.locator('#route-bar a[aria-current="step"][href="#eclipse"]').waitFor();
  await file.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText(text) { document.body.dataset.copied = text; } },
    });
  });
  await command(file,"copy permalink");
  assert.equal(await file.locator("body").getAttribute("data-copied"),
    "https://kadhirshankar.github.io/homepage/#eclipse");
  await command(file,"work escrow");
  await file.locator(".closing").waitFor();
  await file.close();
  assert.deepEqual(errors,[]);
  console.log("Standalone preview passed");
} finally {
  await browser.close();
}
