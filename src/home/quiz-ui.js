import products from '../data/products.json';
import { recommend } from '../lib/quiz.js';
import { brl, pix, splitName } from '../lib/format.js';
import { gsap, prefersReducedMotion } from '../ui/scroll.js';
import { PDP_ID } from './showcase.js';
import { mainPhoto } from '../lib/photos.js';

const STEPS = [
  { key: 'species', q: 'O que você quer fisgar?', opts: [['tucunare', 'Tucunaré'], ['robalo', 'Robalo'], ['traira', 'Traíra'], ['black-bass', 'Black bass']] },
  { key: 'env', q: 'Onde é a pescaria?', opts: [['represa', 'Represa'], ['rio', 'Rio'], ['mar', 'Mar e costeira']] },
  { key: 'hand', q: 'De que lado fica a manivela?', hint: 'Na carretilha, a maioria dos destros usa manivela esquerda.', opts: [['esquerda', 'Esquerda'], ['direita', 'Direita']] },
];
const LABEL = Object.fromEntries(STEPS.flatMap((s) => s.opts));

export function quizMarkup() {
  return `
  <section class="quiz" id="setup" aria-labelledby="quiz-title">
    <div class="quiz-head">
      <h2 class="display" id="quiz-title">Qual carretilha é a sua?</h2>
      <p>Três perguntas. A gente indica a carretilha certa para a sua pescaria.</p>
    </div>
    <div class="quiz-card" aria-live="polite"></div>
    <p class="quiz-note mono">Recomendações em validação com a Apex</p>
  </section>`;
}

export function initQuiz(el, base) {
  const card = el.querySelector('.quiz-card');
  const answers = {};
  const anim = !prefersReducedMotion();
  const swap = (html) => {
    card.innerHTML = html;
    if (anim) gsap.fromTo(card.children, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.04, ease: 'power3.out', clearProps: 'all' });
    card.querySelector('button, a')?.focus({ preventScroll: true });
  };

  function step(n) {
    const s = STEPS[n];
    swap(`
      <div class="quiz-progress mono"><span>${String(n + 1).padStart(2, '0')} / 03</span><i style="--p:${(n + 1) / 3}"></i></div>
      <h3 class="display quiz-q">${s.q}</h3>
      ${s.hint ? `<p class="quiz-hint">${s.hint}</p>` : ''}
      <div class="quiz-opts" role="group" aria-label="${s.q}">
        ${s.opts.map(([v, l]) => `<button class="quiz-opt" data-v="${v}">${l}<span><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></button>`).join('')}
      </div>
      ${n > 0 ? '<button class="quiz-back mono" data-back>← Voltar</button>' : ''}`);
    card.onclick = (e) => {
      if (e.target.closest('[data-back]')) return step(n - 1);
      const b = e.target.closest('.quiz-opt');
      if (!b) return;
      answers[s.key] = b.dataset.v;
      n < STEPS.length - 1 ? step(n + 1) : result();
    };
  }

  function result() {
    const [top, ...alts] = recommend(answers, products);
    const p = top.product;
    const { brand, model } = splitName(p.name);
    const cta = p.id === PDP_ID
      ? `<a class="btn" href="${base}produto.html">Conhecer a ${model}</a>`
      : `<button class="btn" data-demo="checkout">Comprar · ${brl(p.price)}</button>`;
    swap(`
      <p class="mono quiz-for">${LABEL[answers.species]} · ${LABEL[answers.env]} · manivela ${LABEL[answers.hand].toLowerCase()}</p>
      <p class="quiz-verdict">${top.exact ? 'Seu setup ideal' : 'O mais próximo para a sua pescaria'}</p>
      <div class="quiz-result">
        <div class="quiz-photo"><img src="${base}${mainPhoto(p)}" alt="${p.name}" width="1000" height="1000"></div>
        <div>
          <p class="mono mute">${brand}${p.ratio ? ` · ${p.ratio}` : ''}</p>
          <h3 class="display quiz-name">${model}</h3>
          <p class="quiz-price"><strong>${brl(p.price)}</strong> <span class="mono">Pix ${brl(pix(p.price))}</span></p>
          ${cta}
        </div>
      </div>
      ${alts.length ? `<p class="mono quiz-alt-h">Também combina</p><ul class="quiz-alts">${alts.map(({ product: a }) => `<li><span>${splitName(a.name).brand} ${splitName(a.name).model}</span><span class="mono">${a.inStock ? brl(a.price) : 'Esgotado'}</span></li>`).join('')}</ul>` : ''}
      <button class="quiz-back mono" data-restart>↺ Refazer</button>`);
    card.onclick = (e) => { if (e.target.closest('[data-restart]')) step(0); };
  }
  step(0);
}
