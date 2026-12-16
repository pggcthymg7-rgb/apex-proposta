const clamp01 = (p) => Math.min(1, Math.max(0, p));

export const frameForProgress = (p, count) => Math.round(clamp01(p) * (count - 1));

export function nearestLoaded(i, loaded) {
  for (let d = 0; d < loaded.length; d++) {
    if (loaded[i - d]) return i - d;
    if (loaded[i + d]) return i + d;
  }
  return -1;
}

// 0, último, meio, depois quartos... — qualquer ponto do scroll ganha um quadro próximo cedo.
export function loadOrder(count) {
  const order = [0, count - 1];
  const seen = new Set(order);
  let step = count - 1;
  while (step > 1) {
    const half = step / 2;
    for (let s = 0; s < count - 1; s += step) {
      const m = Math.round(s + half);
      if (!seen.has(m)) { seen.add(m); order.push(m); }
    }
    step = half;
  }
  for (let i = 0; i < count; i++) if (!seen.has(i)) order.push(i);
  return order;
}

// keys: [[progresso, valor], ...] ordenadas.
export function focusAt(p, keys) {
  if (p <= keys[0][0]) return keys[0][1];
  for (let k = 1; k < keys.length; k++) {
    const [p1, v1] = keys[k];
    if (p <= p1) {
      const [p0, v0] = keys[k - 1];
      return v0 + ((p - p0) / (p1 - p0)) * (v1 - v0);
    }
  }
  return keys[keys.length - 1][1];
}

export function drawCover(ctx, img, w, h) {
  const s = Math.max(w / img.width, h / img.height);
  const dw = img.width * s, dh = img.height * s;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

// Um quadro mais próximo do atual chegou? (o mostrado deixou de ser o melhor)
export function needsRedraw(current, loaded, shown) {
  return nearestLoaded(current, loaded) !== shown;
}
