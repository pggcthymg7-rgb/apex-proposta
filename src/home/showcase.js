import products from '../data/products.json';
import { brl, pix, discountPct, splitName } from '../lib/format.js';
import { gsap, prefersReducedMotion } from '../ui/scroll.js';
import { photosFor } from '../lib/photos.js';
import { viewerMarkup, initViewer } from '../ui/depth-viewer.js';
import { angleForProgress } from '../lib/viewer.js';

export const PDP_ID = 'carretilha-bates-hundo-100-esquerda-8-1-1';

export function reelCard(p, i, total, base) {
  const { brand, model } = splitName(p.name);
  const off = discountPct(p.price, p.oldPrice);
  const isPdp = p.id === PDP_ID;
  const specs = [p.hand && `Manivela ${p.hand}`, p.ratio].filter(Boolean).join(' · ');
  return `
  <article class="reel${p.inStock ? '' : ' is-out'}">
    <div class="reel-media">
      <span class="reel-ghost display" aria-hidden="true">${model}</span>
      ${viewerMarkup(photosFor(p), base, p.name)}
      <span class="reel-index mono">${String(i + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</span>
      ${!p.inStock ? '<span class="reel-tag mono">Esgotado</span>' : off ? `<span class="reel-tag reel-tag--amber mono">−${off}%</span>` : ''}
    </div>
    <div class="reel-body">
      <p class="mono mute">${brand} · ${specs}</p>
      <h3 class="display reel-name">${model}</h3>
      <div class="reel-price">
        ${p.oldPrice ? `<s class="mute">${brl(p.oldPrice)}</s>` : ''}
        <strong>${brl(p.price)}</strong>
        <span class="mono amber">Pix ${brl(pix(p.price))}</span>
      </div>
      ${isPdp
        ? `<a class="btn" href="${base}produto.html">Conhecer a ${model}</a>`
        : p.inStock
          ? '<button class="btn btn--ghost" data-demo="checkout">Adicionar ao carrinho</button>'
          : '<button class="btn btn--ghost" data-demo="whatsapp">Avise-me quando chegar</button>'}
    </div>
  </article>`;
}

export function showcaseMarkup(base) {
  const reels = products.filter((p) => p.category === 'carretilhas').sort((a, b) => b.inStock - a.inStock);
  return `
  <section class="showcase" id="vitrine" aria-labelledby="vitrine-title">
    <div class="showcase-pin">
      <div class="showcase-track">
        <header class="showcase-intro">
          <h2 class="display" id="vitrine-title">Carretilhas<br>que decidem<br>a pescaria.</h2>
          <p class="mute">Bates e KastKing selecionadas por quem pesca. Envio em até 24h úteis.</p>
          <p class="mono showcase-swipe mute" aria-hidden="true">Continue rolando <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></p>
        </header>
        ${reels.map((p, i) => reelCard(p, i, reels.length, base)).join('')}
      </div>
    </div>
  </section>`;
}

export function initShowcase(el) {
  const cards = [...el.querySelectorAll('.reel')].map((card) => ({
    card, ghost: card.querySelector('.reel-ghost'), viewer: initViewer(card.querySelector('.dv')),
  }));
  if (prefersReducedMotion()) { el.classList.add('is-native'); return; }
  const track = el.querySelector('.showcase-track');
  const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
  // Cada carretilha "gira" (troca de ângulo real) enquanto atravessa a tela; o nome ao fundo anda em sentido contrário.
  const update = () => {
    const vw = window.innerWidth;
    for (const { card, ghost, viewer } of cards) {
      const r = card.getBoundingClientRect();
      const t = 1 - (r.left + r.width / 2) / vw; // 0 entrando pela direita → 1 saindo pela esquerda
      viewer.setAngle(angleForProgress(t * 0.9 + 0.05, viewer.count));
      ghost.style.transform = `translate3d(${(t - 0.5) * 60}%, 0, 0)`;
    }
  };
  gsap.to(track, {
    x: () => -dist(),
    ease: 'none',
    scrollTrigger: {
      trigger: el.querySelector('.showcase-pin'),
      start: 'top top',
      end: () => `+=${dist()}`,
      pin: true,
      scrub: 0.6,
      invalidateOnRefresh: true,
    },
    onUpdate: update,
  });
  update();
}
