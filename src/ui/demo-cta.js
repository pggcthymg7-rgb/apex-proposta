const COPY = {
  whatsapp: 'Na versão final, este botão abre o WhatsApp da Apex.',
  checkout: 'Na versão final, este botão leva ao carrinho e ao checkout.',
  newsletter: 'Cadastro de demonstração: nenhum dado foi salvo.',
};

let toast;
export function showDemo(kind) {
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'demo-toast';
    toast.setAttribute('role', 'status');
    document.body.append(toast);
  }
  toast.innerHTML = `<span class="mono">Protótipo</span>${COPY[kind] ?? COPY.checkout}`;
  toast.classList.add('is-on');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('is-on'), 3200);
}

export function bindDemoCtas(root = document) {
  root.addEventListener('click', (e) => {
    const el = e.target.closest('[data-demo]');
    if (!el) return;
    e.preventDefault();
    showDemo(el.dataset.demo);
  });
  root.addEventListener('submit', (e) => {
    const f = e.target.closest('form[data-demo]');
    if (!f) return;
    e.preventDefault();
    showDemo(f.dataset.demo);
    f.reset();
  });
}
