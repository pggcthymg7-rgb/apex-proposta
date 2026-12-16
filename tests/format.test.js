import { describe, expect, test } from 'vitest';
import { brl, pix, discountPct } from '../src/lib/format.js';

describe('format', () => {
  test('brl formata em real com milhar', () => expect(brl(3450)).toBe('R$ 3.450,00'));
  test('brl centavos', () => expect(brl(29.99)).toBe('R$ 29,99'));
  test('pix aplica 5%', () => expect(pix(3450)).toBe(3277.5));
  test('pix arredonda a centavos', () => expect(pix(29.99)).toBe(28.49));
  test('desconto inteiro', () => expect(discountPct(3450, 3599)).toBe(4));
  test('sem preço antigo = 0', () => expect(discountPct(3450, null)).toBe(0));
});

import { splitName } from '../src/lib/format.js';
test('separa marca e modelo do nome do produto', () => {
  expect(splitName('Carretilha Bates Hundo 100 Esquerda 8.1:1')).toEqual({ brand: 'Bates', model: 'Hundo 100' });
  expect(splitName('Carretilha bates salty hundo 100 esquerda 7.1:1')).toEqual({ brand: 'Bates', model: 'Salty Hundo 100' });
  expect(splitName('Carretilha KastKing Royale Legend II Esquerda')).toEqual({ brand: 'KastKing', model: 'Royale Legend II' });
});
