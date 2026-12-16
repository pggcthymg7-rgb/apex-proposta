// Gera logo branca com alpha a partir da logo preta em fundo branco.
import sharp from 'sharp';
const src = process.argv[2] ?? 'scripts/logo-source.png';

async function whiteAlpha(input, out) {
  const { data, info } = await sharp(input).greyscale().raw().toBuffer({ resolveWithObject: true });
  const rgba = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < data.length; i++) {
    const a = Math.max(0, Math.min(255, (235 - data[i]) * 1.25)); // preto -> opaco
    rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = 255;
    rgba[i * 4 + 3] = a;
  }
  await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } }).trim().png().toFile(out);
}

const meta = await sharp(src).metadata();
await whiteAlpha(await sharp(src).toBuffer(), 'public/img/logo-white.png');
// Só o símbolo "A" (parte de cima, acima de "APEX")
const markH = Math.round(meta.height * 0.64);
await whiteAlpha(await sharp(src).extract({ left: 0, top: 0, width: meta.width, height: markH }).toBuffer(), 'public/img/mark-white.png');
// Wordmark "APEX FISHING"
await whiteAlpha(await sharp(src).extract({ left: 0, top: markH, width: meta.width, height: meta.height - markH }).toBuffer(), 'public/img/wordmark-white.png');
console.log('ok', meta.width, meta.height);
