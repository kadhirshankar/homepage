import { createLens, accretion, infall } from "./corona.mjs";
import { slots } from "./camera.mjs";

const tau = Math.PI * 2;

export function deepSpace(makeLayer, halo, images) {
  const bendSky = createLens(makeLayer);
  function drawEclipse(c, pose, t, lens) {
    const [x, y, base, , opacity] = pose[slots.eclipse];
    if (opacity < .001) return;
    const { sky, box, tilt: [yaw, pitch], light, vivid, focus } = lens;
    const energy = focus?.energy ?? 0;
    const opening = pose[slots.sky][3] < .5;
    const radius = base * (1 + .24 * energy);
    const strength = vivid ? 1 : .45;
    c.save();
    c.globalAlpha = opacity;
    if (radius > 14 && opacity > .1)
      bendSky(c, sky, box, x, y, radius, light || opening, t);
    c.translate(x, y);
    // Keep the opening disk clear of the name even at maximum tilt.
    const tilt = focus?.tilt ?? 0;
    const angle = -.19 + yaw + tilt * (opening && tilt < 0 ? .19 : .48);
    c.rotate(opening ? Math.max(-.4, Math.min(.33, angle)) : angle);
    c.scale(radius, radius * (1 + pitch * .32));
    halo(c, -.64, 0, 3.68, "#fe834c", (.23 + energy * .34) * strength, .57);
    c.beginPath();
    c.arc(0, 0, .994, 0, tau);
    c.fillStyle = "#000004";
    c.fill();
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = opacity * (vivid ? .91 : .57);
    c.drawImage(images.disk, -4, -2, 8, 4);
    const clock = t + (focus?.boost ?? 0);
    if (energy > .01) {
      infall(c, clock, radius, energy * strength, light);
      const a = clock * .99;
      halo(c, Math.cos(a), Math.sin(a), .38, "#ffbc75", .6 * energy * strength);
      halo(c, -.94, .025, 3.4, "#ffdeba", .6 * energy * strength, .018);
    }
    accretion(c, clock, strength * (.72 + energy * .96), light || base < 110);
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
