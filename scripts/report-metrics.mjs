// Mobile lab results are diagnostics. Keep raw values visible across runs.
import { readFileSync } from "node:fs";

const { categories, audits } = JSON.parse(readFileSync("build/metrics.json", "utf8"));
for (const [key, category] of Object.entries(categories))
  console.log("Score", key, category.score);
for (const key of [
  "largest-contentful-paint", "cumulative-layout-shift", "total-blocking-time",
  "first-contentful-paint", "mainthread-work-breakdown",
]) console.log("Measure", key, audits[key]?.numericValue);
for (const item of audits["long-tasks"]?.details?.items?.slice(0, 5) ?? [])
  console.log("Long task", item.startTime, item.duration, item.url);
