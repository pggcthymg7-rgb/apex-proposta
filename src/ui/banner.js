export function mountBanner() {
  const b = document.createElement('div');
  b.className = 'concept-banner mono';
  b.textContent = 'Proposta conceitual — não é a loja oficial';
  document.body.prepend(b);
}
