import { gsap, ScrollTrigger, prefersReducedMotion } from '../ui/scroll.js';
import { frameForProgress, nearestLoaded, needsRedraw, loadOrder, drawCover } from '../lib/frames.js';

const pad = (n) => String(n).padStart(4, '0');

export function heroMarkup() {
  return `
  <section class="hero" id="topo" aria-label="Onde tem água, tem Apex">
    <div class="hero-stage">
      <canvas class="hero-canvas" aria-hidden="true"></canvas>
      <div class="hero-shade" aria-hidden="true"></div>
      <div class="hero-act hero-act--1">
        <p class="mono amber">01 — O arremesso</p>
        <h1 class="display hero-title">Onde tem água,<br><span class="amber">tem Apex.</span></h1>
      </div>
      <div class="hero-act hero-act--2"><p class="mono amber">02 — O voo</p><p class="display hero-line">Precisão em<br>cada arremesso.</p></div>
      <div class="hero-act hero-act--3"><p class="mono amber">03 — O ponto</p><p class="display hero-line">Exatamente<br>onde você quer.</p></div>
      <div class="hero-act hero-act--4">
        <p class="mono amber">04 — O fundo</p>
        <p class="display hero-line">Equipamento de alta performance para cada pescaria.</p>
        <a class="btn" href="#vitrine">Ver carretilhas</a>
      </div>
      <div class="hero-hud mono" aria-hidden="true">
        <span class="hero-hint">Role para lançar <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
        <span class="hero-time"><b>00:00</b> / 00:16</span>
      </div>
      <div class="hero-bar" aria-hidden="true"><i></i></div>
    </div>
  </section>`;
}

export async function initHero(root, base) {
  const stage = root.querySelector('.hero-stage');
  const canvas = root.querySelector('.hero-canvas');
  const ctx = canvas.getContext('2d');
  const { count } = await fetch(`${base}frames/manifest.json`).then((r) => r.json());
  const kind = window.matchMedia('(max-aspect-ratio: 1/1)').matches ? 'mobile' : 'desktop';
  const imgs = new Array(count);
  const loaded = new Array(count).fill(false);
  let current = 0;

  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    draw(current);
  };
  let shown = -1;
  function draw(i) {
    const j = nearestLoaded(i, loaded);
    if (j < 0) return;
    shown = j;
    drawCover(ctx, imgs[j], canvas.width, canvas.height);
  }
  const load = (i) => new Promise((res) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => { imgs[i] = im; loaded[i] = true; if (needsRedraw(current, loaded, shown)) draw(current); res(); };
    im.onerror = res;
    im.src = `${base}frames/${kind}/${pad(i + 1)}.webp`;
  });

  if (prefersReducedMotion()) {
    root.classList.add('is-static');
    current = Math.round(count * 0.72);
    await load(current);
    size();
    window.addEventListener('resize', size);
    return;
  }

  await load(0);
  size();
  window.addEventListener('resize', size);
  // Carrega o resto em lotes de 6, na ordem que cobre o scroll mais rápido.
  const order = loadOrder(count).slice(1);
  (async () => { for (let k = 0; k < order.length; k += 6) await Promise.all(order.slice(k, k + 6).map(load)); })();

  const time = root.querySelector('.hero-time b');
  const bar = root.querySelector('.hero-bar i');
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  tl.to('.hero-act--1', { autoAlpha: 0, y: -40, duration: 0.1 }, 0.1)
    .to('.hero-hint', { autoAlpha: 0, duration: 0.05 }, 0.02)
    .fromTo('.hero-act--2', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.06 }, 0.2)
    .to('.hero-act--2', { autoAlpha: 0, y: -40, duration: 0.06 }, 0.34)
    .fromTo('.hero-act--3', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.06 }, 0.44)
    .to('.hero-act--3', { autoAlpha: 0, y: -40, duration: 0.06 }, 0.56)
    .fromTo('.hero-act--4', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.7)
    .to('.hero-shade', { '--end': 1, duration: 0.12 }, 0.88)
    .set({}, {}, 1);

  ScrollTrigger.create({
    trigger: root,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    animation: tl,
    onUpdate(self) {
      const i = frameForProgress(self.progress, count);
      if (i !== current) { current = i; draw(i); }
      const s = Math.floor(self.progress * 16);
      time.textContent = `00:${String(s).padStart(2, '0')}`;
      bar.style.transform = `scaleX(${self.progress})`;
    },
  });
  root.classList.add('is-ready');
}
