const ICON_BAG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>';
const ICON_USER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>';

export function mountHeader(base) {
  const h = document.createElement('header');
  h.className = 'site-header';
  h.innerHTML = `
    <a class="brand" href="${base}" aria-label="Apex Fishing — início"><img src="${base}img/logo-white.png" alt="Apex Fishing" width="871" height="809"></a>
    <nav aria-label="Categorias">
      <a href="${base}#vitrine">Carretilhas</a>
      <a href="${base}#categorias">Acessórios</a>
      <a href="${base}#categorias">Roupas</a>
      <a href="${base}#categorias">Bonés</a>
    </nav>
    <div class="header-actions">
      <button class="icon-btn" data-demo="checkout" aria-label="Entrar">${ICON_USER}</button>
      <button class="icon-btn" data-demo="checkout" aria-label="Carrinho">${ICON_BAG}</button>
    </div>`;
  document.body.prepend(h);
  const onScroll = () => h.classList.toggle('is-solid', window.scrollY > window.innerHeight * 0.5);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  return h;
}
