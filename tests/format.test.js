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
