import { createLens, accretion } from "./corona.mjs";
import { slots } from "./destinations.mjs";

const tau = Math.PI * 2;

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

export function deepSpace(makeLayer, halo, images) {
  const bendSky = createLens(makeLayer);
  let disk;
  function drawEclipse(c, pose, t, lens) {
    const [x, y, radius, , opacity] = pose[slots.eclipse];
    if (opacity < 0.001) return;
    const extent = 3.68;
    if (!disk) {
      disk = makeLayer();
      disk.width = 1728;
      disk.height = 1008;
      const g = disk.getContext("2d");
      const density = disk.width / (extent * 2);
      g.translate(disk.width / 2, disk.height / 2);
      g.scale(density, density);
      eclipse(g, halo);
    }
    const dx = radius * extent, dy = dx * disk.height / disk.width;
    c.save();
    c.globalAlpha = opacity;
    const { sky, box, tilt: [yaw, pitch], light, vivid } = lens;
    if (radius > 14 && opacity > .1)
      bendSky(c, sky, box, x, y, radius, light, t);
    c.translate(x, y);
    c.rotate(yaw);
    c.scale(1, 1 + pitch * .32);
    c.drawImage(disk, -dx, -dy, 2 * dx, 2 * dy);
    c.rotate(-.16);
    c.scale(radius, radius);
    accretion(c, t, vivid ? 1 : .32, light);
    c.restore();
  }
  function iceMoon(c, pose, t) {
    const [x, y, r, , opacity] = pose[slots.neptune];
    if (opacity < 0.001) return;
    c.save();
    c.translate(x, y);
    c.globalAlpha = opacity;
    const phase = 2.04 + 0.082 * t;
    const major = 1.61 * Math.cos(phase), minor = 0.44 * Math.sin(phase);
    const mx = r * (0.866 * major - 0.5 * minor);
    const my = r * (0.5 * major + 0.866 * minor);
    const mr = r * 0.086;
    const moon = () => c.drawImage(images.moon, mx - mr, my - mr, mr * 2, mr * 2);
    if (Math.sin(phase) < 0) moon();
    halo(c, -r * 0.64, -r * 0.48, r * 0.91, "#488edd", 0.22);
    const d = r * 1.15;
    c.drawImage(images.ice, -d, -d, d * 2, d * 2);
    // Thin jets of frost catch the grazing light just above the limb.
    c.save();
    c.rotate(-0.74);
    for (let i = 0; i < 4; i++) {
      c.rotate(0.064 + 0.013 * Math.cos(2.4 * i));
      const strength = 0.54 + 0.33 * Math.sin(t * 0.41 + 2.3 * i);
      const height = (0.074 + 0.13 * strength) * r;
      c.save();
      c.translate(0, -r);
      c.rotate(0.15 * Math.sin(i * 5.3 + 0.25 * t));
      const plume = c.createLinearGradient(0, 0, 0, -height);
      plume.addColorStop(0, "#dbffff");
      plume.addColorStop(0.23, "#9de0ff5a");
      plume.addColorStop(1, "#73bbff00");
      c.globalAlpha *= 0.36 * strength;
      c.fillStyle = plume;
      for (let ray = 0; ray < 3; ray++) {
        const width = height * (0.09 + 0.16 * ray);
        c.beginPath();
        c.moveTo(-r * 0.004, 0);
        c.lineTo(-width, -height);
        c.lineTo(width, -height);
        c.lineTo(r * 0.004, 0);
        c.fill();
      }
      c.restore();
    }
    c.restore();
    if (Math.sin(phase) >= 0) moon();
    c.restore();
  }

  return (ctx, pose, t, lens) => {
    iceMoon(ctx, pose, t);
    drawEclipse(ctx, pose, t, lens);
  };
}
