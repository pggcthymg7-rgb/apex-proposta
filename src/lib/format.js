const fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const brl = (n) => fmt.format(n).replace(/ /g, ' ');
export const pix = (n) => Math.round(n * 0.95 * 100) / 100;
export const discountPct = (price, old) => (old && old > price ? Math.round((1 - price / old) * 100) : 0);
