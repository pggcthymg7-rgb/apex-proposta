import { expect, test } from 'vitest';
import { angleForProgress, angleForDrag } from '../src/lib/viewer.js';

test('progresso escolhe o ângulo, com limites', () => {
  expect(angleForProgress(0, 5)).toBe(0);
  expect(angleForProgress(0.99, 5)).toBe(4);
  expect(angleForProgress(1, 5)).toBe(4);
  expect(angleForProgress(0.5, 4)).toBe(2);
  expect(angleForProgress(-1, 4)).toBe(0);
});

test('arrastar gira e dá a volta nos dois sentidos', () => {
  // cada 60px de arraste = 1 ângulo
  expect(angleForDrag(0, 0, 5)).toBe(0);
  expect(angleForDrag(1, 60, 5)).toBe(2);
  expect(angleForDrag(4, 60, 5)).toBe(0);
  expect(angleForDrag(0, -60, 5)).toBe(4);
  expect(angleForDrag(2, -310, 5)).toBe(2);
});
