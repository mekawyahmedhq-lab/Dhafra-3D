// Scatters props over the terrain texture: groves and towns on land, dhows near the coast.
export function sceneryItems(image, width, height, elevation, toWorld, avoid) {
  const sw = 512, sh = Math.round(512 * height / width), k = width / sw;
  const ctx = Object.assign(document.createElement('canvas'), { width: sw, height: sh }).getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, sw, sh);
  const px = ctx.getImageData(0, 0, sw, sh).data;
  const at = (x, y) => {
    const i = (Math.min(sh - 1, Math.max(0, Math.floor(y / k))) * sw + Math.min(sw - 1, Math.max(0, Math.floor(x / k)))) * 4;
    return [px[i], px[i + 1], px[i + 2]];
  };
  const water = (x, y) => { const [r, , b] = at(x, y); return b - r > 6; };
  const land = (x, y) => x > 20 && y > 20 && x < width - 20 && y < height - 20 && !water(x, y);
  const clear = (x, y, gap = 75) => avoid.every(p => Math.hypot(p.x - x, p.y - y) > gap);
  let seed = 7;
  const rand = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const items = [];
  const put = (kind, x, y, s, lift = 0) => items.push({ kind, x, y, z: elevation(x, y) + lift, s, a: rand() * Math.PI * 2 });
  const scatter = (cx, cy, radius, count, test, fn) => {
    for (let n = 0, tries = 0; n < count && tries < count * 12; tries++) {
      const a = rand() * Math.PI * 2, r = radius * Math.sqrt(rand()), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (test(x, y) && clear(x, y)) { fn(x, y); n++; }
    }
  };
  // Liwa's crescent of date gardens bows north between Hameem and the eastern villages.
  for (let i = 0; i <= 15; i++) {
    const t = i / 15, c = toWorld(53.38 + .8 * t, 23.02 + .13 * Math.sin(Math.PI * t));
    scatter(c.x, c.y, 26, 6, land, (x, y) => put('palm', x, y, .8 + .45 * rand()));
    if (i % 3 === 1) scatter(c.x, c.y, 20, 3, land, (x, y) => put('house', x, y, .9));
  }
  const towns = [[52.809, 23.84], [53.704, 23.652], [52.728, 24.09], [53.44, 24.10], [52.61, 24.18], [51.76, 24.05], [53.78, 23.14]];
  for (const [lon, lat] of towns) {
    const c = toWorld(lon, lat);
    scatter(c.x, c.y, 34, 12, land, (x, y) => put('house', x, y, 1));
    scatter(c.x, c.y, 44, 5, land, (x, y) => put('palm', x, y, .75 + .3 * rand()));
  }
  scatter(width / 2, height / 2, Math.hypot(width, height) / 2, 150, land, (x, y) => put('ghaf', x, y, .9 + .6 * rand()));
  for (let herd = 0; herd < 6; herd++) {
    let c = null;
    for (let t = 0; t < 40 && !c; t++) {
      const x = 300 + rand() * (width - 600), y = height * (.45 + .45 * rand());
      if (land(x, y) && clear(x, y, 120)) c = { x, y };
    }
    if (c) scatter(c.x, c.y, 16, 3 + Math.floor(rand() * 3), land, (x, y) => put('camel', x, y, .9 + .2 * rand()));
  }
  const coastal = (x, y) => water(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !water(x + dx * 60, y + dy * 60));
  scatter(width / 2, height * .25, width * .55, 16, coastal, (x, y) => put('dhow', x, y, 1.1, .4));
  return items;
}
