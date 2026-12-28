// Bake the steady component of the light. The browser adds the shadow,
// sky distortion and orbiting highlights separately. Units are shadow radii.
// Regenerate with node scripts/disk.mjs using Next's local sharp install.
import sharp from "sharp";

const { sin, cos, exp, sqrt, abs, hypot, atan2 } = Math;
const bell = (x) => exp(-x * x);
const clamp = n => Math.min(1, Math.max(0, n));

// Multiscale plasma streaks follow each orbit. Distort the fine strands
// along the thicker ones so they shear instead of looking like solid rings.
function plasma(u, a) {
  const p = u + .009 * sin(u * 41 + a * 3) + .004 * sin(u * 78 - a * 5);
  return (.89 + .21 * cos(25*p - a*2) + .16 * sin(67*p + a*4) +
    .22 * cos(141*p - a) + .23 * sin(283*p + 3*a) +
    .15 * sin(511*p - 6*a) + .18 * sin(805*p + 19*a)) ** 2;
}

function radiance(x, y, data, offset) {
  const r = hypot(x, y), a = atan2(y, x);
  const boost = (1 - .56 * x / Math.max(1, r) ** 1.5) ** 3;
  const shadow = clamp((r - .985) * 155);
  // The far side folds up above the shadow. Its second image is a
  // narrower, dimmer arc below it. The near side cuts across both.
  const u = (r - .985) / (y < 0 ? .16 : .054);
  const arc = shadow * boost * (.98 * exp(-u) * plasma(.14 * u, a) +
    .34 * exp(-u * .48)) * (y < 0 ? 1 : .55);
  const ring = (1.75 * bell((r - .997) / .008) + .26 * bell((r - 1) / .027)) *
    (.56 + .44 * boost);
  const spread = 1 + .24 * x*x;
  const v = (y - .083 * sqrt(spread)) / spread;
  const strand = v + .006*sin(2*x + v*37) + .002*sin(9*x + v*52);
  const disk = boost * bell(x / 2.12) * (
    .72 * bell(strand / .063) * plasma(2 * strand, x) +
    .43 * bell(v / .109) + 1.52 * bell((strand + .039) / .009));
  const dust = .083 * bell(x/2.6) * bell(v/.17) * plasma(strand*2.6, x);
  const haze = .24 * bell((r-1)/.58) * shadow + .31 * bell(x/2.7) * bell(v/.14)
    + .35 * bell((x+1.05)/.44) * bell(y/.29);
  const light = (disk + arc + ring + dust + haze) *
    clamp((4 - abs(x)) * 1.18) * clamp((2 - abs(y)) * 2.6);
  const heat = .78 + .22 * clamp(1 - x);
  data[offset] = 255 * (1 - exp(-1.68 * light));
  data[offset+1] = 255 * (1 - exp(-.95 * heat * light));
  data[offset+2] = 255 * (1 - exp(-.51 * heat * light));
}

const width = 2400, height = width / 2;
const pixels = Buffer.alloc(width * height * 3);
for (let j = 0; j < height; j++) {
  for (let i = 0; i < width; i++)
    radiance((i+.5)*8/width-4, (j+.5)*4/height-2, pixels, (j*width+i)*3);
}
for (const [folder, size, quality] of [["sky/", 920, 89], ["mobile/", 1280, 90], ["", width, 94]]) {
  await sharp(pixels, { raw: {width, height, channels:3} }).resize(size)
    .webp({quality}).toFile("public/space/" + folder + "disk.webp");
}
