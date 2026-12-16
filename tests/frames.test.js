import { expect, test } from 'vitest';
import { frameForProgress, nearestLoaded, loadOrder, focusAt } from '../src/lib/frames.js';

test('progresso → quadro, com limites', () => {
  expect(frameForProgress(0, 120)).toBe(0);
  expect(frameForProgress(1, 120)).toBe(119);
  expect(frameForProgress(0.5, 3)).toBe(1);
  expect(frameForProgress(1.4, 120)).toBe(119);
  expect(frameForProgress(-0.2, 120)).toBe(0);
});

test('quadro carregado mais próximo (scroll rápido nunca deixa em branco)', () => {
  expect(nearestLoaded(5, [true, false, false, false, false, false, false, true])).toBe(7);
  expect(nearestLoaded(4, [true, false, false, false, false, false, false, false, true])).toBe(0);
  expect(nearestLoaded(2, [false, false, true])).toBe(2);
  expect(nearestLoaded(3, [false, false])).toBe(-1);
});

test('ordem de carga: primeiro, último, depois subdivide; cobre todos sem repetir', () => {
  const o = loadOrder(9);
  expect(o.slice(0, 3)).toEqual([0, 8, 4]);
  expect([...o].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
});

test('foco interpola entre chaves e satura nas pontas', () => {
  const keys = [[0, 0.3], [0.5, 0.7], [1, 0.5]];
  expect(focusAt(0, keys)).toBe(0.3);
  expect(focusAt(0.25, keys)).toBeCloseTo(0.5);
  expect(focusAt(0.75, keys)).toBeCloseTo(0.6);
  expect(focusAt(2, keys)).toBe(0.5);
});

import { needsRedraw } from '../src/lib/frames.js';
test('redesenha quando chega um quadro mais próximo do atual (não só ±3)', () => {
  const loaded = [true, false, false, false, false, false, false, false, false, false, true];
  // mostrando o 10 (mais próximo de 6); chega o 7 → deve redesenhar
  const after = [...loaded]; after[7] = true;
  expect(needsRedraw(6, after, 10)).toBe(true);
  expect(needsRedraw(6, loaded, 10)).toBe(false);
});
