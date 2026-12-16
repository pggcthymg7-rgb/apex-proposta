import '../styles/base.css';
import '../styles/pdp.css';
import products from '../data/products.json';
import { initScroll, gsap, ScrollTrigger, prefersReducedMotion } from '../ui/scroll.js';
import { mountHeader } from '../ui/header.js';
import { bindDemoCtas } from '../ui/demo-cta.js';
import { brl, pix, discountPct, splitName } from '../lib/format.js';
import { photosFor } from '../lib/photos.js';
import { viewerMarkup, initViewer } from '../ui/depth-viewer.js';
import { angleForProgress } from '../lib/viewer.js';

const BASE = import.meta.env.BASE_URL;
const ID = 'carretilha-bates-hundo-100-esquerda-8-1-1';
const p = products.find((x) => x.id === ID);
const acc = products.find((x) => x.category === 'acessorios');
const { brand, model } = splitName(p.name);
const off = discountPct(p.price, p.oldPrice);

// Destaques tirados da descrição real do produto na loja.
const FEATURES = [
  ['Chassi', 'Chassi e laterais em alumínio usinado de alta resistência.'],
  ['Recolhimento', 'Relação 8.1:1 — recolhimento suave e rápido para trabalhar iscas artificiais.'],
  ['Freio', 'Sistema de freio refinado para mais controle durante o arremesso.'],
  ['Drag', 'Drag potente e progressivo.'],
  ['Carretel', 'Carretel de alta performance para arremessos mais precisos.'],
  ['Corpo', 'Corpo compacto e extremamente robusto, com engenharia de precisão.'],
];
const photos = photosFor(p);

document.title = `${brand} ${model} — Apex Fishing`;
document.getElementById('app').innerHTML = `
  <section class="pdp-hero" aria-label="${p.name}">
    <div class="pdp-stage">
      <span class="pdp-ghost display" aria-hidden="true">${model}</span>
      <div class="pdp-viewer">${viewerMarkup(photos, BASE, p.name, { eager: true })}</div>
      <div class="pdp-title">
        <a class="mono pdp-back" href="${BASE}#vitrine">← Carretilhas</a>
        <p class="mono amber">${brand} · Manivela ${p.hand} · ${p.ratio}</p>
        <h1 class="display">${model}</h1>
      </div>
      <ol class="pdp-features" aria-label="Destaques">
        ${FEATURES.map(([t, d], i) => `<li class="${i === 0 ? 'is-on' : ''}"><span class="mono amber">${String(i + 1).padStart(2, '0')} · ${t}</span><p>${d}</p></li>`).join('')}
      </ol>
      <p class="mono pdp-drag mute" aria-hidden="true">Role ou arraste para girar</p>
    </div>
  </section>

  <section class="pdp-buy">
    <div class="pdp-buy-inner">
      <p class="mono amber">${off ? `−${off}% · ` : ''}${p.inStock ? 'Pronta entrega' : 'Esgotado'}</p>
      <h2 class="display">${brand} ${model}<br><span class="mute">${p.hand === 'esquerda' ? 'Esquerda' : 'Direita'} ${p.ratio}</span></h2>
      <p class="pdp-price">${p.oldPrice ? `<s class="mute">${brl(p.oldPrice)}</s>` : ''}<strong>${brl(p.price)}</strong></p>
      <p class="pdp-pix"><span class="mono">Pix</span> ${brl(pix(p.price))} <span class="mute">— 5% de desconto</span></p>
      <div class="pdp-actions">
        <button class="btn" data-demo="checkout">Comprar agora</button>
        <button class="btn btn--ghost" data-demo="whatsapp">Tirar dúvida no WhatsApp</button>
      </div>
      <ul class="pdp-perks">
        <li><span class="mono amber">24h</span> Envio em até 24h úteis</li>
        <li><span class="mono amber">30d</span> Garantia em todos os produtos</li>
        <li><span class="mono amber">R$ 200+</span> Frete grátis</li>
      </ul>
    </div>
  </section>

  <section class="pdp-story">
    <p class="mono amber reveal">Por que a ${model}</p>
    <p class="pdp-lead reveal">A linha Hundo representa o compromisso da Bates com a excelência: componentes usinados com precisão, uma carretilha extremamente rígida, resistente e de funcionamento impecável.</p>
    <dl class="pdp-specs reveal">
      <div><dt class="mono">Marca</dt><dd>${brand}</dd></div>
      <div><dt class="mono">Modelo</dt><dd>${model}</dd></div>
      <div><dt class="mono">Relação</dt><dd>${p.ratio}</dd></div>
      <div><dt class="mono">Manivela</dt><dd>${p.hand === 'esquerda' ? 'Esquerda' : 'Direita'}</dd></div>
      <div><dt class="mono">Chassi</dt><dd>Alumínio usinado</dd></div>
      <div><dt class="mono">Condição</dt><dd>Nova, original</dd></div>
    </dl>
  </section>

  <section class="pdp-combo">
    <p class="mono amber reveal">Combina com</p>
    <article class="combo reveal">
      <img src="${BASE}${acc.image}" alt="${acc.name}" loading="lazy" width="900" height="900">
      <div>
        <h3 class="display">${acc.name.replace(/ Apex Fishing/, '')}</h3>
        <p><strong>${brl(acc.price)}</strong> <span class="mono amber">Pix ${brl(pix(acc.price))}</span></p>
        <button class="btn btn--ghost" data-demo="checkout">Adicionar</button>
      </div>
    </article>
    <a class="btn btn--ghost pdp-more" href="${BASE}#setup">Não sabe se é a sua? Monte seu setup</a>
  </section>

  <div class="buybar" role="region" aria-label="Comprar">
    <div><p class="mono mute">${brand} ${model}</p><p class="buybar-price"><strong>${brl(p.price)}</strong> <span class="mono amber">Pix ${brl(pix(p.price))}</span></p></div>
    <button class="btn" data-demo="checkout">Comprar</button>
  </div>
  <footer class="pdp-foot mono mute">© Apex Fishing · Onde tem água, tem Apex.</footer>`;

mountHeader(BASE);
bindDemoCtas();
initScroll();

const viewer = initViewer(document.querySelector('.pdp-viewer .dv'));
const feats = [...document.querySelectorAll('.pdp-features li')];
const showFeature = (i) => feats.forEach((li, k) => li.classList.toggle('is-on', k === i));

if (prefersReducedMotion()) {
  document.querySelector('.pdp-hero').classList.add('is-static');
} else {
  ScrollTrigger.create({
    trigger: '.pdp-hero', start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate(self) {
      const i = angleForProgress(self.progress, viewer.count);
      viewer.setAngle(i);
      showFeature(Math.min(feats.length - 1, angleForProgress(self.progress, feats.length)));
      document.querySelector('.pdp-ghost').style.transform = `translate3d(${(0.5 - self.progress) * 30}%, 0, 0)`;
    },
  });
  gsap.from('.pdp-title > *', { autoAlpha: 0, y: 30, duration: 1, stagger: 0.08, ease: 'power3.out', delay: 0.1 });
  gsap.from('.pdp-viewer', { autoAlpha: 0, scale: 0.9, duration: 1.4, ease: 'power3.out' });
  gsap.set('.reveal', { autoAlpha: 0, y: 30 });
  ScrollTrigger.batch('.reveal', { start: 'top 90%', once: true, onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }) });
}
