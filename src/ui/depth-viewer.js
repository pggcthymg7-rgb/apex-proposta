import { angleForDrag } from '../lib/viewer.js';

// Visualizador "com profundidade": ângulos reais empilhados, troca por scroll/arraste, inclinação 3D.
export function viewerMarkup(images, base, alt, { eager = false } = {}) {
  return `
  <div class="dv" data-count="${images.length}" aria-label="${alt} — arraste para girar" role="img">
    <div class="dv-shadow" aria-hidden="true"></div>
    <div class="dv-stage">
      ${images.map((src, i) => `<img src="${base}${src}" alt="" draggable="false" class="${i === 0 ? 'is-on' : ''}" ${eager && i === 0 ? '' : 'loading="lazy"'} decoding="async" width="1000" height="1000">`).join('')}
    </div>
    <div class="dv-dots" aria-hidden="true">${images.map((_, i) => `<i class="${i === 0 ? 'is-on' : ''}"></i>`).join('')}</div>
  </div>`;
}

export function initViewer(el, { tilt = true } = {}) {
  const imgs = [...el.querySelectorAll('.dv-stage img')];
  const dots = [...el.querySelectorAll('.dv-dots i')];
  const count = imgs.length;
  let current = 0, dragging = false, startX = 0, startAngle = 0, manual = false;

  const setAngle = (i, { fromUser = false } = {}) => {
    if (manual && !fromUser) return;
    if (i === current) return;
    imgs[current].classList.remove('is-on'); dots[current]?.classList.remove('is-on');
    current = i;
    imgs[current].classList.add('is-on'); dots[current]?.classList.add('is-on');
  };

  el.addEventListener('pointerdown', (e) => {
    dragging = true; startX = e.clientX; startAngle = current;
    el.setPointerCapture(e.pointerId); el.classList.add('is-drag');
  });
  el.addEventListener('pointermove', (e) => {
    if (dragging) {
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 8) { manual = true; setAngle(angleForDrag(startAngle, -dx, count), { fromUser: true }); }
    }
    if (tilt && e.pointerType === 'mouse') {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`);
    }
  });
  const end = () => { dragging = false; el.classList.remove('is-drag'); setTimeout(() => { manual = false; }, 2500); };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  return { setAngle, count, get current() { return current; } };
}
