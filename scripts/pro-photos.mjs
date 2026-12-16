// Fotos oficiais dos fabricantes (Bates / KastKing), vários ângulos, fundo transparente.
// Espelha quando o fabricante só fotografou a outra mão. Saída: public/img/pro/<id>/<n>.webp
import sharp from 'sharp';
import { mkdir, writeFile, readFile } from 'node:fs/promises';

const BATES = 'https://batesfishingco.com/products.json?limit=250';
const KK = 'https://kastking.com/products.json?limit=250&page=2';
// [índice da foto no feed, espelhar?] — a 1ª é a foto principal (frente, manivela do lado certo).
const SETS = {
  'carretilha-bates-hundo-100-esquerda-8-1-1': { feed: BATES, title: 'The Hundo 100', angles: [[2, true], [5, true], [4, true], [0, false], [1, false], [3, true]] },
  'carretilha-bates-edc-100-esquerda-8-1-1': { feed: BATES, title: 'THE E.D.C 100 - Every Day Carry', angles: [[2, false], [4, false], [6, false], [0, false], [1, false]] },
  'carretilha-bates-salty-150-direita-8-1-1': { feed: BATES, title: 'The Salty 150', angles: [[5, false], [2, false], [3, false], [0, false], [1, false]] },
  'carretilha-bates-salty-hundo-100-esquerda-7-1-1': { feed: BATES, title: 'The Salty Hundo 100', angles: [[5, false], [2, false], [3, false], [0, false], [1, false]] },
  'carretilha-kastking-royale-legend-ii-esquerda': { feed: KK, title: 'KastKing Royale Legend II Baitcasting Reel', angles: [[0, false], [10, false], [9, false]] },
};

const feeds = {};
const getFeed = async (u) => (feeds[u] ??= (await (await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' } })).json()).products);

// Remove fundo branco: flood-fill a partir das bordas em pixels quase brancos, com borda suave.
async function cutWhite(buf) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const isBg = (i) => data[i] > 236 && data[i + 1] > 236 && data[i + 2] > 236;
  const seen = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const p = stack.pop();
    if (seen[p] || !isBg(p * 4)) continue;
    seen[p] = 1; data[p * 4 + 3] = 0;
    const x = p % w;
    if (x > 0) stack.push(p - 1);
    if (x < w - 1) stack.push(p + 1);
    if (p >= w) stack.push(p - w);
    if (p < w * (h - 1)) stack.push(p + w);
  }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
}

const manifest = {};
for (const [id, cfg] of Object.entries(SETS)) {
  const p = (await getFeed(cfg.feed)).find((x) => x.title === cfg.title);
  await mkdir(`public/img/pro/${id}`, { recursive: true });
  manifest[id] = [];
  for (const [n, [idx, mirror]] of cfg.angles.entries()) {
    const url = p.images[idx].src.split('?')[0] + '?width=1400';
    let buf = Buffer.from(await (await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })).arrayBuffer());
    buf = await cutWhite(buf);
    let img = sharp(buf).ensureAlpha().trim({ threshold: 1 });
    if (mirror) img = img.flop();
    buf = await img.png().toBuffer();
    const path = `img/pro/${id}/${n}.webp`;
    await sharp(buf).resize(1000, 1000, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 82, alphaQuality: 90 }).toFile(`public/${path}`);
    manifest[id].push(path);
  }
  console.log(id, manifest[id].length);
}
await writeFile('src/data/pro-photos.json', JSON.stringify(manifest, null, 2));
