import { chapters } from "../src/space/destinations.mjs";
import { profile } from "../src/content.ts";
import { page } from "./html.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { cameraLimits, magnify, pickObject } from "../src/space/telescope.mjs";

test("homepage keeps projects and biography off the landing view", () => {
  const home = page("index");
  assert.match(home, /<h1[^>]*>.*Kadhir.*Shankar.*<\/h1>/s);
  const [opening, previews] = home.split('id="earth"');
  assert.match(opening, /id="arrival".*<h1/s);
  assert.match(opening, /<a [^>]*href="\/work"[^>]*>View work/);
  assert.doesNotMatch(opening, /<p[ >]|I study computer|My dad|<h2/);
  assert.doesNotMatch(home, /Huntington|VitalSense|GroundTruth|href="\/work\//);
  assert.match(previews, /earth-title.*<p>.*href="\/about".*saturn-title.*<p>.*href="\/work"/s);
  for (const slug of ["stars", "thoughts", "about", "work", "research", "philosophy"]) {
    assert.ok(home.includes('href="/' + slug + '"'));
    assert.ok(page(slug).includes("<h1"));
  }
});
test("three distinct stars lead to readable articles in the archive", () => {
  const list = page("thoughts");
  const map = page("stars");
  const featured = new Set(
    [...map.matchAll(/href="\/thoughts\/([a-z0-9-]+)#sky"/g)].map((m) => m[1]),
  );
  assert.equal(featured.size, 3);
  for (const slug of featured)
    assert.ok(list.includes('href="/thoughts/' + slug + '"'));
  const paths = [...list.matchAll(/href="\/(thoughts\/[a-z0-9-]+)"/g)];
  assert.ok(paths.length >= 3);
  for (const [, path] of paths) {
    const body = page(path);
    assert.match(body, /<article[^>]*>.*<h1[^>]*>[^<]+<\/h1>.*<p>[^<]+/s);
  }
});
test("both texture sets and fallback posters are present", () => {
  for (const folder of ["", "mobile/"]) {
    for (const file of [
      "horizon",
      "moon",
      "rings",
      "ice",
      "rust",
      "nebula",
      "gas",
      "flare",
      "rim",
      "flow",
    ]) {
      const bytes = readFileSync("public/space/" + folder + file + ".webp");
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
      assert.equal(bytes.readUInt32LE(4) + 8, bytes.length);
    }
  }
  for (const name of ["wide", "portrait", "thumbs"])
    assert.ok(existsSync("public/space/" + name + ".webp"));
});
test("zoom preserves the point under the cursor and limits the camera", () => {
  for (const [w, h] of [
    [320, 610],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1920, 1080],
  ]) {
    const cam = { scale: 1, px: 0, py: 0 };
    magnify(cam, 2, w * 0.32, h * 0.71, w, h);
    assert.ok(
      Math.abs((w * 0.32 - w / 2) * cam.scale + cam.px + w / 2 - w * 0.32) <
        0.001,
    );
    assert.ok(
      Math.abs((h * 0.71 - h / 2) * cam.scale + cam.py + h / 2 - h * 0.71) <
        0.001,
    );
    cam.px = -99 * w;
    cam.py = 99 * h;
    cameraLimits(cam, w, h);
    assert.equal(cam.px, -w / 2);
    assert.equal(cam.py, h / 2);
    magnify(cam, 99, 0, 0, w, h);
    assert.equal(cam.scale, 3);
    magnify(cam, 0, 0, 0, w, h);
    assert.equal(cam.scale, 1);
    assert.ok(!cam.px && !cam.py);
  }
});
test("rings and stars can be selected without clicking their centers", () => {
  const objects = [null, [200, 150, 50, 0, 1], null, [400, 100, 1, 0, 1]];
  assert.equal(pickObject(objects, 300, 150), 1);
  assert.equal(pickObject(objects, 418, 100), 3);
  assert.equal(pickObject(objects, 10, 10), -1);
});

test("the sky stays uncluttered and controls have visible icons", () => {
  const icons = readFileSync("public/icons.svg", "utf8");
  for (const path of [
    "index",
    "stars",
    "work",
    "about",
    "thoughts",
    "thoughts/value",
  ]) {
    const html = page(path);
    assert.doesNotMatch(
      html,
      /guided tour|navigation-hint|Explore the stars|Pick a star/i,
    );
    for (const [, name] of html.matchAll(/href="\/icons\.svg#([^"]+)"/g)) {
      assert.ok(
        icons.includes('id="' + name + '"'),
        name + " is missing from the sprite",
      );
    }
  }
});

test("homepage chapters follow the camera order and finish with working contact links", () => {
  const home = page("index");
  const ids = [...home.matchAll(/class="chapter" id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids, chapters);
  const closing = home.split('id="contact"')[1].split("</section>")[0];
  for (const url of ["mailto:" + profile.email, ...profile.links.map((p) => p.href)])
    assert.ok(closing.includes('href="' + url + '"'));
  assert.ok(page("research").includes("https://www.usgs.gov/landsat-missions/landsat-data-access"));
  assert.ok(page("philosophy").includes("free Tuesday"));
});

test("the chapter controls follow the camera and include both endpoints", () => {
  const bar = page("").split('id="route-bar"')[1].split("</div>")[0];
  assert.deepEqual([...bar.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]), chapters);
  assert.equal((bar.match(/<a [^>]*aria-label="[^"]+"/g) ?? []).length, chapters.length);
});

test("the renderer write-up links to both interactive close-ups", () => {
  const article = page("work/homepage");
  const controls = [...page("").matchAll(/<button [^>]*class="view"[^>]+aria-label="([^"]+)"/g)];
  for (const [index, name] of [[2, "Ring system"], [3, "Solar flares"]]) {
    assert.ok(article.includes('data-scope-view="' + index + '"'));
    assert.equal(controls[index]?.[1], name);
  }
});

test("the name remains text and the command picker ships with an accessible label", () => {
  const html = page("");
  assert.match(html, /<span>Kadhir<\/span>.*<span>Shankar<\/span>/s);
  assert.match(html, /aria-label="Name appearance"/);
  assert.match(html, /<dialog[^>]*aria-label="Commands"/);
  assert.match(html, /id="confirmation"[^>]*aria-live="polite"/);
});

test("inline inspection preserves direct reading paths and a source for the research", () => {
  for (const route of ["work", "thoughts", "research"]) {
    const html = page(route);
    assert.match(html, /<details[^>]*>.*?<summary>.*?<\/summary>.*?data-copy=/s);
    if (route !== "research") assert.ok(html.includes("data-permalink"));
    else assert.ok(html.includes('id="evidence"'));
  }
});
