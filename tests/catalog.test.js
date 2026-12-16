import { expect, test } from 'vitest';
import { existsSync } from 'node:fs';
import products from '../src/data/products.json';

test('catálogo tem os produtos reais com imagens locais', () => {
  expect(products.length).toBeGreaterThanOrEqual(6);
  for (const p of products) {
    expect(p.price).toBeGreaterThan(0);
    expect(existsSync(`public/${p.image}`)).toBe(true);
    for (const g of p.gallery) expect(existsSync(`public/${g}`)).toBe(true);
  }
});

test('Hundo 100 Esquerda custa R$ 3.450', () => {
  const h = products.find((p) => /Hundo 100 Esquerda/.test(p.name));
  expect(h.price).toBe(3450);
  expect(h.hand).toBe('esquerda');
  expect(h.ratio).toBe('8.1:1');
});

test('carretilhas têm tags de espécie e ambiente', () => {
  for (const p of products.filter((p) => p.category === 'carretilhas')) {
    expect(p.tags.species.length).toBeGreaterThan(0);
    expect(p.tags.env.length).toBeGreaterThan(0);
  }
});
