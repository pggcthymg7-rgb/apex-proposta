import products from '../data/products.json';
import { brl, pix } from '../lib/format.js';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../ui/scroll.js';

const ICON_WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z"/></svg>';

export function restMarkup(base) {
  const acc = products.find((p) => p.category === 'acessorios');
  return `
  <section class="cats" id="categorias" aria-labelledby="cats-title">
    <header class="sec-head reveal">
      <p class="mono amber">07 — Além da carretilha</p>
      <h2 class="display" id="cats-title">O resto do<br>equipamento.</h2>
    </header>
    <div class="cats-grid">
      <article class="cat cat--product reveal">
        <div class="cat-media"><img src="${base}${acc.image}" alt="${acc.name}" loading="lazy" width="900" height="900"></div>
        <div class="cat-body">
          <p class="mono amber">Acessórios${acc.badge === 'lancamento' ? ' · Lançamento' : ''}</p>
          <h3 class="display">${acc.name.replace(/ Apex Fishing/, '')}</h3>
          <p class="cat-price">${acc.oldPrice ? `<s class="mute">${brl(acc.oldPrice)}</s> ` : ''}<strong>${brl(acc.price)}</strong> <span class="mono amber">Pix ${brl(pix(acc.price))}</span></p>
          <button class="btn btn--ghost" data-demo="checkout">Adicionar ao carrinho</button>
        </div>
      </article>
      <article class="cat cat--soon reveal"><p class="mono mute">Roupas</p><h3 class="display">Coleção<br>em breve</h3><p class="mute">Proteção UV e tecido técnico para o dia inteiro na água.</p></article>
      <article class="cat cat--soon reveal"><p class="mono mute">Bonés</p><h3 class="display">Coleção<br>em breve</h3><p class="mute">A marca Apex na cabeça de quem pesca.</p></article>
    </div>
  </section>

  <section class="why" aria-labelledby="why-title">
    <header class="sec-head reveal">
      <p class="mono">08 — Por que a Apex</p>
      <h2 class="display" id="why-title">Comprar de quem<br>está na água.</h2>
    </header>
    <ol class="why-list">
      <li class="reveal"><span class="mono">01</span><h3 class="display">Entrega rápida</h3><p>Pedidos enviados em até 24h úteis para todo o Brasil.</p></li>
      <li class="reveal"><span class="mono">02</span><h3 class="display">30 dias de garantia</h3><p>30 dias de garantia em todos os produtos da loja.</p></li>
      <li class="reveal"><span class="mono">03</span><h3 class="display">Atendimento humano</h3><p>Fale direto com quem entende de pesca pelo WhatsApp.</p></li>
      <li class="reveal"><span class="mono">04</span><h3 class="display">Especialistas em pesca</h3><p>Nossa equipe é formada por pescadores apaixonados.</p></li>
    </ol>
    <p class="why-ship reveal"><span class="mono">Frete grátis</span> nas compras a partir de <strong>R$ 200,00</strong></p>
  </section>

  <section class="news" aria-labelledby="news-title">
    <div class="news-inner reveal">
      <p class="mono amber">09 — Fique por dentro</p>
      <h2 class="display" id="news-title">Ofertas antes<br>de todo mundo.</h2>
      <p class="mute">Promoções exclusivas, novidades e dicas de pesca direto no seu e-mail.</p>
      <form class="news-form" data-demo="newsletter">
        <label class="sr-only" for="news-email">Seu e-mail</label>
        <input id="news-email" type="email" inputmode="email" autocomplete="email" placeholder="seu@email.com" required>
        <button class="btn" type="submit">Cadastrar</button>
      </form>
    </div>
  </section>

  <footer class="foot">
    <img class="foot-logo" src="${base}img/logo-white.png" alt="Apex Fishing" width="871" height="809" loading="lazy">
    <p class="display foot-claim">Onde tem água,<br><span class="amber">tem Apex.</span></p>
    <nav class="foot-nav" aria-label="Rodapé">
      <a href="#vitrine">Carretilhas</a><a href="#categorias">Acessórios</a><a href="#categorias">Roupas</a><a href="#categorias">Bonés</a><a href="#setup">Monte seu setup</a>
    </nav>
    <button class="btn foot-wa" data-demo="whatsapp">${ICON_WA} Falar no WhatsApp</button>
    <p class="mono mute foot-copy">© Apex Fishing · Pix com 5% de desconto · Frete grátis acima de R$ 200</p>
  </footer>`;
}

export function initRest(root) {
  if (prefersReducedMotion()) return;
  gsap.set(root.querySelectorAll('.reveal'), { autoAlpha: 0, y: 36 });
  ScrollTrigger.batch(root.querySelectorAll('.reveal'), {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' }),
  });
  root.querySelectorAll('.cat-media img').forEach((img) => {
    gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}
