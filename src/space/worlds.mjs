import { slots } from "./destinations.mjs";

const tau = Math.PI * 2;

// A thin scattering layer over bands of methane clouds. Draw the bands in
// latitudes on the disc so they curve around the limb.
function neptune(c, halo) {
  c.rotate(-0.29);
  halo(c, -0.24, -0.34, 1.5, "#337bff", 0.39);
  halo(c, -0.43, -0.54, 0.59, "#77ceff", 0.25);
  const rim = c.createRadialGradient(0, 0, 0.997, 0, 0, 1.068);
  rim.addColorStop(0, "#78c0ff87");
  rim.addColorStop(0.17, "#448cef27");
  rim.addColorStop(1, "#337bff00");
  c.fillStyle = rim;
  c.fillRect(-1.1, -1.1, 2.2, 2.2);
  c.beginPath();
  c.arc(0, 0, 1, 0, tau);
  c.clip();
  const ocean = c.createLinearGradient(-0.61, -0.82, 0.59, 0.48);
  ocean.addColorStop(0, "#bcfaff");
  ocean.addColorStop(0.23, "#609dea");
  ocean.addColorStop(0.7, "#2759af");
  ocean.addColorStop(1, "#132e79");
  c.fillStyle = ocean;
  c.fillRect(-1, -1, 2, 2);
  for (let i = 0; i < 560; i++) {
    const lat = i * Math.PI / 560 - Math.PI / 2;
    const r = Math.cos(lat), y = 0.985 * Math.sin(lat);
    const band = Math.sin(14 * lat) + Math.sin(35 * lat) * 0.7
      + Math.sin(93 * lat + 1) * 0.4 + Math.sin(426.2 * lat) * 0.32;
    c.globalAlpha = 0.046 * Math.abs(band);
    c.strokeStyle = band > 0 ? "#e3faff" : "#001855";
    c.lineWidth = 0.008 * r + 0.001;
    c.beginPath();
    c.ellipse(0, y, r, 0.173 * r, 0, 0, Math.PI);
    c.stroke();
  }
  c.globalAlpha = 1;
  for (const [x, y, length] of [[-0.4, -0.208, 0.27], [-0.64, -0.24, 0.09],
    [-0.38, -0.233, 0.23], [-0.63, 0.302, 0.25], [-0.19, -0.64, 0.18]]) {
    c.save();
    c.translate(x, y);
    c.rotate(-x * 0.24);
    halo(c, 0, 0, length, "#efffff", 0.35, 0.031);
    halo(c, 0, 0, length * 0.91, "#baebff", 0.21, 0.092);
    c.restore();
  }
  const shadow = c.createRadialGradient(0.51, 0.83, 0.27, 0.51, 0.83, 1.93);
  shadow.addColorStop(0, "#01040b");
  shadow.addColorStop(0.41, "#01061afc");
  shadow.addColorStop(0.567, "#020d2bea");
  shadow.addColorStop(0.68, "#05174389");
  shadow.addColorStop(0.85, "#012c6819");
  shadow.addColorStop(1, "#1848af00");
  c.fillStyle = shadow;
  c.fillRect(-1, -1, 2, 2);
  const atmosphere = c.createRadialGradient(0, 0, 0.8, 0, 0, 1);
  atmosphere.addColorStop(0, "#499eff00");
  atmosphere.addColorStop(0.88, "#53aaff24");
  atmosphere.addColorStop(1, "#cfedffdd");
  c.fillStyle = atmosphere;
  c.globalCompositeOperation = "screen";
  c.fillRect(-1, -1, 2, 2);
  const night = c.createLinearGradient(-0.7, -0.8, 0.7, 0.8);
  night.addColorStop(0.17, "#00020a00");
  night.addColorStop(0.55, "#01040b32");
  night.addColorStop(1, "#01040bf9");
  c.globalCompositeOperation = "source-over";
  c.fillStyle = night;
  c.fillRect(-1, -1, 2, 2);
}

// The far side of the disk appears above and below the shadow, while the
// foreground filaments cross it. Paint the light once at full resolution.
function eclipse(c, halo) {
  c.rotate(-0.16);
  halo(c, -0.19, 0, 2.27, "#ff8054", 0.44);
  halo(c, 0, 0, 3.32, "#fc7c32", 0.38, 0.167);
  halo(c, -0.54, 0, 2.41, "#ffd986", 0.3, 0.09);
  c.beginPath();
  c.arc(0, 0, 0.986, 0, tau);
  c.fillStyle = "#01020a";
  c.fill();
  const light = c.createLinearGradient(-3.3, 0, 3.3, 0);
  for (const [stop, color] of [[0, "#cb603300"], [0.22, "#ffb97f87"],
    [0.33, "#ffe0aa"], [0.58, "#ffa45b98"], [0.76, "#f6733948"], [1, "#e34b1000"]])
    light.addColorStop(stop, color);
  c.globalCompositeOperation = "lighter";
  c.strokeStyle = light;
  for (let i = 0; i < 148; i++) {
    const f = (i + 0.5) / 148;
    const r = 0.989 + 0.63 * f ** 2;
    const glow = (1 - f) ** 1.8 * (0.69 + 0.27 * Math.cos(1.7 * i));
    c.lineWidth = 0.004 + f * 0.011;
    c.globalAlpha = glow * 0.31;
    c.beginPath();
    c.ellipse(0, 0, r, r, 0, Math.PI, tau);
    c.stroke();
    c.globalAlpha = glow * 0.16;
    c.beginPath();
    c.ellipse(0, 0, r, 0.976 + f * 0.12, 0, 0, Math.PI);
    c.stroke();
    const width = 1.29 + f * 2.1;
    c.globalAlpha = glow * 0.22;
    c.beginPath();
    c.ellipse(0, 0, width, (0.05 + 0.19 * f) * width, 0, 0, Math.PI);
    c.stroke();
  }
  c.globalAlpha = 1;
  halo(c, -1, 0, 0.48, "#ffaa55", 0.56);
  halo(c, 0, 0.061, 3.28, "#ffdf9c", 0.92, 0.015);
  halo(c, -0.5, 0.072, 2.69, "#fff1bd", 0.77, 0.006);
}

export function deepSpace(makeLayer, halo) {
  const textures = new Map();
  function paint(c, pose, slot, extent, create) {
    const [x, y, radius, , opacity] = pose[slot];
    if (opacity < 0.001) return;
    if (!textures.has(slot)) {
      const layer = makeLayer();
      layer.width = slot === slots.eclipse ? 1728 : 1536;
      layer.height = slot === slots.eclipse ? 1008 : 1536;
      const g = layer.getContext("2d");
      const density = layer.width / (extent * 2);
      g.translate(layer.width / 2, layer.height / 2);
      g.scale(density, density);
      create(g, halo);
      textures.set(slot, layer);
    }
    const layer = textures.get(slot);
    const dx = radius * extent, dy = dx * layer.height / layer.width;
    c.save();
    c.globalAlpha = opacity;
    c.drawImage(layer, x - dx, y - dy, 2 * dx, 2 * dy);
    c.restore();
  }
  return (ctx, pose) => {
    paint(ctx, pose, slots.neptune, 1.89, neptune);
    paint(ctx, pose, slots.eclipse, 3.68, eclipse);
  };
}
