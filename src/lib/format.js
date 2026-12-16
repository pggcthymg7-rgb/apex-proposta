const fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const brl = (n) => fmt.format(n).replace(/ /g, ' ');
export const pix = (n) => Math.round(n * 0.95 * 100) / 100;
export const discountPct = (price, old) => (old && old > price ? Math.round((1 - price / old) * 100) : 0);

const cap = (w) => (w === w.toLowerCase() ? w[0].toUpperCase() + w.slice(1) : w);
export function splitName(name) {
  const words = name.replace(/^carretilha\s+/i, '').replace(/\s+(esquerda|direita)\b.*$/i, '').split(/\s+/).map(cap);
  return { brand: words[0], model: words.slice(1).join(' ') };
}
