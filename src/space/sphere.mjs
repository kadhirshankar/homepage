// The ring plane is tilted toward the viewer. Its projected minor axis
// also determines the bend of the cloud bands and the shadow on the globe.
export const inclination = 0.269;
const cosine = Math.sqrt(1 - inclination ** 2);
const tau = 2 * Math.PI;
// In planet-local coordinates, matching the light baked into the ring dust.
const sunX = -0.78, sunY = -0.49, sunZ = 0.285;
export function sunlight(x, y, z) {
  return sunX * x + sunY * y + sunZ * z;
}
export const sunDistance = Math.hypot(sunX, sunY, sunZ);

export function ringShadow(x, y, z) {
  // Intersect the ray to the sun with the equatorial plane.
  const distance = (y * cosine - z * inclination) / (-sunY * cosine + sunZ * inclination);
  if (distance <= 0) return 1;
  const r = Math.hypot(x + sunX * distance, (z + sunZ * distance) / cosine);
  if (r < 1.17 || r > 2.25) return 1;
  const opacity = Math.min(1, (r - 1.17) * 1.9, (2.25 - r) * 3.2);
  const gap = Math.exp(-(((r - 1.905) / 0.05) ** 2));
  return 1 - opacity * (1 - gap) * 0.65;
}

export function coordinates(x, y, z, gas) {
  const tilt = 0.18;
  const east = gas ? x : x * Math.cos(tilt) + y * Math.sin(tilt);
  const south = gas ? y * cosine - z * inclination : y * Math.cos(tilt) - x * Math.sin(tilt);
  const front = gas ? z * cosine + y * inclination : z;
  return [
    0.5 + Math.atan2(east, front) / tau,
    0.5 + Math.asin(Math.max(-1, Math.min(1, south))) / Math.PI,
  ];
}

// Cache ray intersections and diffuse lighting. Each subsequent frame only
// changes the longitude sampled beneath that stationary light.
function surface(makeLayer, image, gas, res) {
  const map = makeLayer();
  const width = Math.min(image.width, res < 224 ? 640 : 3072);
  const height = width / 2;
  map.width = width;
  map.height = height;
  const source = map.getContext("2d", { willReadFrequently: true });
  source.drawImage(image, 0, 0, width, height);
  const tex = source.getImageData(0, 0, width, height).data;
  map.width = map.height = 1;
  // Store thermal emission separately. Only exposed, incandescent rock
  // stays visible in the night hemisphere.
  if (!gas) {
    for (let j = 0; j < tex.length; j += 4) {
      const heat = Math.min(1, Math.max(0, (tex[j] - 1.35 * tex[j + 2] - 51) / 126));
      tex[j + 3] = Math.round(heat * heat * 235);
    }
  }

  const disc = makeLayer();
  disc.width = disc.height = res;
  const ctx = disc.getContext("2d");
  const frame = ctx.createImageData(res, res), out = frame.data;
  const offsets = new Uint32Array(res * res);
  const shade = new Uint16Array(res * res);
  const air = new Uint8Array(res * res);
  const spans = [];
  function prepare(rows) {
    const end = Math.min(res, spans.length + rows);
    for (let row = spans.length; row < end; row++) {
      const y = (row + 0.5) * 2 / res - 1;
      const lo = Math.max(0, Math.floor((1 - Math.sqrt(1 - y * y)) * res / 2));
      spans.push([row * res + lo, (row + 1) * res - lo]);
      for (let col = lo; col < res - lo; col++) {
        const x = (col + 0.5) * 2 / res - 1;
        const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
        const [u, v] = coordinates(x, y, z, gas);
        const i = row * res + col;
        // The lower 12 bits contain the longitude, which wraps in its own row.
        offsets[i] = (Math.min(height - 1, Math.floor(v * height)) << 12)
          | (Math.floor(u * width) % width);
        const light = gas
          ? sunlight(x, y, z)
          : -0.87 * x - 0.435 * y - 0.076 * z;
        const rim = Math.max(0, 0.32 + light) * (1 - z) ** 2.4;
        const transmission = gas ? ringShadow(x, y, z) : 1;
        const diffuse = Math.max(0, light + 0.048) ** (gas ? 0.58 : 0.73);
        shade[i] = Math.round((0.037 + 1.035 * diffuse * transmission) * 256);
        air[i] = Math.round((gas ? 102 : 124) * rim);
        out[i * 4 + 3] = Math.round(255 * (0.5 + (1 - Math.hypot(x, y)) * res * 0.5));
      }
    }
    return spans.length === res;
  }
  // Resolve the moving belts once per latitude, outside the pixel loop.
  // Adjacent jets slip past one another without winding up the map.
  const phaseByRow = new Uint32Array(height);
  const emission = new Float32Array(height);
  let last = -1, lastTime = -1;
  function render(angle, time) {
    const step = Math.floor(((angle / tau) % 1 + 1) % 1 * width * 32);
    if (last === step && lastTime === time) return disc;
    last = step;
    lastTime = time;
    for (let row = 0; row < height; row++) {
      const lat = row / height - 0.5;
      const shear = gas
        ? 0.005 * Math.sin(31 * lat) * Math.sin(time * 0.106)
          + 0.0015 * Math.sin(85 * lat) * Math.sin(time * 0.27)
        : 0;
      phaseByRow[row] = (step + Math.round(shear * width * 32) + width * 32) % (width * 32);
      if (!gas) {
        emission[row] = 1.07 + 0.13 * Math.sin(time * 0.65 + 22 * lat)
          + 0.06 * Math.sin(time * 1.4 - 42 * lat);
      }
    }
    for (const [first, end] of spans) {
      for (let i = first; i < end; i++) {
        const uv = offsets[i];
        const row = uv >>> 12;
        const phase = phaseByRow[row];
        const fraction = phase & 31;
        const x = (uv & 4095) + (phase >>> 5);
        const col = x >= width ? x - width : x;
        const j = (row * width + col) * 4;
        const next = col + 1 === width ? j - (width - 1) * 4 : j + 4;
        const edge = air[i], k = i * 4;
        // Blend across the longitude seam, including the thermal mask.
        const heat = gas ? 0 : ((32 - fraction) * tex[j + 3] + fraction * tex[next + 3]) >> 5;
        const gain = heat ? Math.max(shade[i], Math.round(heat * emission[row])) : shade[i];
        const a = (32 - fraction) * gain, b = fraction * gain;
        out[k] = ((tex[j] * a + tex[next] * b) >> 13) + (gas ? edge * 0.71 : edge) + 3;
        out[k + 1] = ((tex[j + 1] * a + tex[next + 1] * b) >> 13) + (gas ? edge : edge * 0.47) + 6;
        out[k + 2] = ((tex[j + 2] * a + tex[next + 2] * b) >> 13) + (gas ? edge * 1.19 : edge * 0.26) + 11;
      }
    }
    ctx.putImageData(frame, 0, 0);
    return disc;
  }
  return { prepare, render };
}

export function planet(makeLayer, thumbnail, gas) {
  const small = surface(makeLayer, thumbnail, gas, 192);
  small.prepare(192);
  let large, source;
  return (image, angle, pixels, animate, time = 0) => {
    // At 1× a phone close-up may only span 170–215 pixels. Switch before
    // the disc fills its column, keeping the wide map on the small projection.
    const compact = image.width <= 2000;
    if (image === thumbnail || pixels < (compact ? 160 : 226))
      return small.render(angle, time);
    if (source !== image) {
      source = image;
      large = surface(makeLayer, image, gas, compact ? 592 : 960);
    }
    // Spread the first close-up across the approach. A paused frame needs
    // its full surface immediately since there won't be a next paint.
    return large.prepare(animate ? 72 : Infinity)
      ? large.render(angle, time) : small.render(angle, time);
  };
}
