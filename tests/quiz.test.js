import { expect, test } from 'vitest';
import { recommend } from '../src/lib/quiz.js';

const P = (id, hand, env, species, price, inStock = true) =>
  ({ id, category: 'carretilhas', hand, price, inStock, tags: { env, species } });
const cat = [
  P('a', 'esquerda', ['represa', 'rio'], ['tucunare'], 3000),
  P('b', 'esquerda', ['mar'], ['robalo'], 4000, false),
  P('c', 'direita', ['mar', 'rio'], ['robalo'], 3200),
  P('d', 'esquerda', ['represa'], ['traira'], 500),
  { id: 'x', category: 'acessorios', hand: null, price: 30, inStock: true, tags: { env: [], species: [] } },
];

test('só carretilhas da mão escolhida quando existem', () => {
  const r = recommend({ species: 'tucunare', env: 'represa', hand: 'esquerda' }, cat);
  expect(r.every((x) => x.product.hand === 'esquerda')).toBe(true);
  expect(r.some((x) => x.product.category !== 'carretilhas')).toBe(false);
});

test('casamento exato vem primeiro', () => {
  const r = recommend({ species: 'tucunare', env: 'represa', hand: 'esquerda' }, cat);
  expect(r[0].product.id).toBe('a');
  expect(r[0].exact).toBe(true);
});

test('esgotado nunca é a primeira recomendação', () => {
  const r = recommend({ species: 'robalo', env: 'mar', hand: 'esquerda' }, cat);
  expect(r[0].product.inStock).toBe(true);
  expect(r.at(-1).product.id).toBe('b');
});

test('sem casamento exato não fica vazio e marca como aproximado', () => {
  const r = recommend({ species: 'robalo', env: 'mar', hand: 'esquerda' }, cat);
  expect(r.length).toBeGreaterThan(0);
  expect(r[0].exact).toBe(false);
});

test('máximo 3 resultados', () => {
  const many = Array.from({ length: 6 }, (_, i) => P(`m${i}`, 'esquerda', ['rio'], ['traira'], 100 + i));
  expect(recommend({ species: 'traira', env: 'rio', hand: 'esquerda' }, many)).toHaveLength(3);
});

test('mão sem nenhum produto cai para a outra mão', () => {
  const onlyLeft = cat.filter((p) => p.hand !== 'direita');
  const r = recommend({ species: 'robalo', env: 'mar', hand: 'direita' }, onlyLeft);
  expect(r.length).toBeGreaterThan(0);
});
