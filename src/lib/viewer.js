export const STEP_PX = 60;
const mod = (n, m) => ((n % m) + m) % m;

export const angleForProgress = (p, count) => Math.min(count - 1, Math.max(0, Math.floor(p * count)));
export const angleForDrag = (start, dx, count) => mod(start + Math.trunc(dx / STEP_PX), count);
