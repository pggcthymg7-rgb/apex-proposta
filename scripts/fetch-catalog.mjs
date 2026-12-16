// Baixa o catálogo real da Apex (API pública da loja) e as fotos, gerando src/data/products.json.
// Tags de espécie/ambiente são PROPOSTA nossa — a validar com o cliente.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const API = 'https://api.apexfishing.com.br/produtos?categoria=todos';
const TAGS = {
  'carretilha-bates-hundo-100-esquerda-8-1-1': { species: ['tucunare', 'black-bass', 'traira'], env: ['represa', 'rio'] },
  'carretilha-bates-edc-100-esquerda-8-1-1': { species: ['tucunare', 'traira', 'black-bass'], env: ['represa', 'rio'] },
  'carretilha-bates-salty-150-direita-8-1-1': { species: ['robalo', 'tucunare'], env: ['mar', 'rio'] },
  'carretilha-bates-salty-hundo-100-esquerda-7-1-1': { species: ['robalo'], env: ['mar', 'rio'] },
  'carretilha-kastking-royale-legend-ii-esquerda': { species: ['traira', 'black-bass', 'tucunare'], env: ['represa', 'rio'] },
};
const BADGE = { Oferta: 'oferta', 'Lançamento': 'lancamento' };

const items = await (await fetch(API)).json();
await mkdir('public/img/products', { recursive: true });

async function save(url, name) {
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
  const path = `img/products/${name}.webp`;
  await sharp(buf).resize(900, 900, { fit: 'inside' }).webp({ quality: 80 }).toFile(`public/${path}`);
  return path;
}

const out = [];
for (const p of items.filter((p) => p.ativo)) {
  const imgs = [...p.imagens].sort((a, b) => a.posicao - b.posicao);
  const gallery = [];
  for (const [i, im] of imgs.entries()) gallery.push(await save(im.url, `${p.slug}-${i}`));
  out.push({
    id: p.slug,
    name: p.nome,
    category: p.categoria_slug,
    price: p.preco_centavos / 100,
    oldPrice: p.preco_antigo_centavos ? p.preco_antigo_centavos / 100 : null,
    inStock: p.estoque > 0,
    badge: BADGE[p.etiqueta] ?? null,
    image: gallery[0],
    gallery,
    hand: /esquerda/i.test(p.nome) ? 'esquerda' : /direita/i.test(p.nome) ? 'direita' : null,
    ratio: p.nome.match(/(\d+\.\d+:1)/)?.[1] ?? null,
    weightKg: p.peso_kg,
    description: p.descricao,
    tags: TAGS[p.slug] ?? { species: [], env: [] },
  });
}
await writeFile('src/data/products.json', JSON.stringify(out, null, 2));
console.log(`ok: ${out.length} produtos`);
