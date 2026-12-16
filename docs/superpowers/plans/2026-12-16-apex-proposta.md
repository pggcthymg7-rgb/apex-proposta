# Apex Fishing — Protótipo de proposta: Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Protótipo navegável (home + PDP da Bates Hundo 100) com hero cinematográfico comandado pelo scroll, publicado no GitHub Pages para o cliente abrir no celular.

**Architecture:** Vite multipágina (`index.html`, `produto.html`) em JS puro. Lenis faz o scroll suave e alimenta o GSAP ScrollTrigger; o hero desenha quadros WebP pré-extraídos num `<canvas>`. Lógica pura (formatação, quadro por progresso, recomendação do quiz) em módulos testados com Vitest; dados do catálogo em JSON estático.

**Tech Stack:** Vite 6, GSAP 3 (ScrollTrigger), Lenis, Vitest, ffmpeg + cwebp (já instalados), GitHub Actions → Pages.

**Spec:** `docs/specs/2026-12-16-apex-proposta-design.md`

## Global Constraints
- Fontes: Oswald (títulos), Inter (texto), JetBrains Mono (specs/rótulos apenas).
- Paleta: preto profundo, off-white, acento âmbar/dourado. Sem azul-marinho.
- Mobile-first; referência de teste 375×812 e 1440×900.
- Hero visível em < 3 s em 4G: primeiro quadro carrega antes do resto.
- `prefers-reduced-motion: reduce` → hero vira imagem estática, sem pin/scrub; só fades.
- Faixa fixa "Proposta conceitual — não é a loja oficial" + `<meta name="robots" content="noindex, nofollow">` em todas as páginas.
- Nenhum CTA leva ao WhatsApp/checkout real: abre aviso "Na versão final, isto abre o WhatsApp/checkout".
- Sem depoimentos/avaliações inventadas. Preços e produtos reais de apexfishing.com.br; Pix = preço × 0,95.
- Repo público `pggcthymg7-rgb/apex-proposta`; Vite `base: '/apex-proposta/'`.
- Vídeo do hero: provisório (Pexels) até o usuário entregar os do Google Flow (9:16 e 16:9); troca = rodar `scripts/make-frames.sh` de novo.

## Review Focus
1. Scroll rápido (flick) antes dos quadros carregarem → canvas mostra o quadro carregado mais próximo, nunca fica em branco.
2. Barra de endereço do iPhone encolhendo/girando a tela → canvas redesenha em cover sem pulo nem distorção (ScrollTrigger `ignoreMobileResize`, `100svh`).
3. Combinação do quiz sem produto exato (ex.: mar + esquerda) → mostra o mais próximo com rótulo "mais próximo", nunca lista vazia.
4. Produto esgotado → aparece como "Esgotado" e nunca é a 1ª recomendação.
5. Caminho base do Pages → nenhum asset 404 em `/apex-proposta/` (quadros, fontes, fotos).

---

## Estrutura de arquivos
```
package.json, vite.config.js, index.html, produto.html
public/frames/{mobile,desktop}/NNNN.webp   quadros do hero
public/img/products/*.webp, public/img/pdp/*.webp, public/img/logo-white.svg
scripts/fetch-catalog.mjs   baixa catálogo + fotos da Apex
scripts/make-frames.sh      vídeo → quadros WebP
scripts/cutout-pdp.sh       remove fundo branco das fotos da PDP
src/data/products.json
src/lib/format.js  src/lib/frames.js  src/lib/quiz.js
src/ui/{scroll.js,demo-cta.js,banner.js}
src/home/{hero.js,showcase.js,quiz-ui.js,main.js}
src/pdp/main.js
src/styles/{tokens.css,base.css,home.css,pdp.css}
tests/{format,frames,quiz,catalog}.test.js
.github/workflows/deploy.yml
```

---

### Task 1: Base do projeto, identidade e deploy

**Files:** Create `package.json`, `vite.config.js`, `index.html`, `produto.html`, `src/styles/tokens.css`, `src/styles/base.css`, `src/ui/banner.js`, `src/ui/demo-cta.js`, `src/ui/scroll.js`, `public/img/logo-white.svg`, `.github/workflows/deploy.yml`, `.gitignore`.

**Interfaces — Produces:**
- `initScroll(): { lenis }` — cria Lenis, liga `lenis.on('scroll', ScrollTrigger.update)` e `gsap.ticker`; com reduced-motion não cria Lenis e retorna `{ lenis: null }`.
- `prefersReducedMotion(): boolean`
- `bindDemoCtas(root = document)` — todo `[data-demo="whatsapp"|"checkout"]` abre o aviso.
- CSS tokens: `--c-ink #0B0B0A`, `--c-paper #F2EFE8`, `--c-amber #D9A441`, `--c-mute #8A877F`, `--f-display 'Oswald'`, `--f-body 'Inter'`, `--f-mono 'JetBrains Mono'`.

- [ ] **Step 1:** `git init`, `npm create vite` (vanilla), `npm i gsap lenis`, `npm i -D vitest`. Script `"test": "vitest run"`.
- [ ] **Step 2:** `vite.config.js` com `base: '/apex-proposta/'` e `build.rollupOptions.input` = `index.html` + `produto.html`.
- [ ] **Step 3:** Logo branca: a partir da imagem do chat, gerar SVG (potrace ou traçado manual) com `fill: currentColor`.
- [ ] **Step 4:** Implementar tokens, base (fontes Google, `100svh`), banner, demo-cta e scroll conforme Interfaces. Ambas as páginas com meta noindex e a faixa.
- [ ] **Step 5:** Verificar: `npm run build && grep -c 'noindex' dist/index.html dist/produto.html` → `1` cada.
- [ ] **Step 6:** `gh repo create pggcthymg7-rgb/apex-proposta --public --source . --push`; workflow oficial de Pages (`actions/deploy-pages`) com `npm ci && npm run build`; ativar Pages (source: Actions). Verificar: `curl -sI https://pggcthymg7-rgb.github.io/apex-proposta/` → `200`.
- [ ] **Step 7:** Commit.

### Task 2: Catálogo

**Files:** Create `scripts/fetch-catalog.mjs`, `src/data/products.json`, `src/lib/format.js`, `tests/format.test.js`, `tests/catalog.test.js`, `public/img/products/*`.

**Interfaces — Produces:**
- `products.json`: `Array<{ id: string, name: string, category: 'carretilhas'|'acessorios'|'roupas'|'bones', price: number, oldPrice: number|null, inStock: boolean, badge: 'oferta'|'lancamento'|null, image: string /* caminho relativo a public */, hand: 'direita'|'esquerda'|null, ratio: string|null, tags: { species: string[], env: ('represa'|'rio'|'mar')[] } }>`
- `brl(n: number): string` → `"R$ 3.450,00"`; `pix(n: number): number` → `n * 0.95` arredondado a centavos; `discountPct(price, old): number` inteiro.

- [ ] **Step 1: testes de formato**
```js
expect(brl(3450)).toBe('R$ 3.450,00')
expect(pix(3450)).toBe(3277.5)
expect(discountPct(3450, 3599)).toBe(4)
```
- [ ] **Step 2:** `npm test` → FAIL (módulo inexistente).
- [ ] **Step 3:** Implementar `format.js` com `Intl.NumberFormat('pt-BR', { style:'currency', currency:'BRL' })` (normalizar o espaço não-separável para espaço comum).
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** `fetch-catalog.mjs`: a loja é SPA; descobrir a API que alimenta `/categoria/todos` (aba de rede) e salvar todos os produtos; baixar fotos (1200 px) e converter para WebP 800 px. Preencher `hand`/`ratio` a partir do nome; preencher `tags` à mão (marcar no README "a validar com o cliente").
- [ ] **Step 6: teste do catálogo**
```js
test('catálogo válido', () => {
  expect(products.length).toBeGreaterThanOrEqual(6)
  for (const p of products) {
    expect(p.price).toBeGreaterThan(0)
    expect(existsSync(`public/${p.image}`)).toBe(true)
  }
  expect(products.find(p => /Hundo 100 Esquerda/.test(p.name)).price).toBe(3450)
})
```
- [ ] **Step 7:** `npm test` → PASS. Commit.

### Task 3: Hero cinematográfico (sequência de quadros)

**Files:** Create `scripts/make-frames.sh`, `src/lib/frames.js`, `src/home/hero.js`, `tests/frames.test.js`, `public/frames/**`. Modify `index.html`, `src/styles/home.css`.

**Interfaces:**
- Consumes: `initScroll`, `prefersReducedMotion` (Task 1).
- Produces: `frameForProgress(p: number, count: number): number` (0-based, `p` limitado a [0,1], `Math.round(p*(count-1))`); `nearestLoaded(i: number, loaded: boolean[]): number` (índice carregado mais próximo; empate → o menor; nenhum carregado → `-1`); `drawCover(ctx, img, w, h)`; `initHero(el: HTMLElement)`.

- [ ] **Step 1: testes**
```js
expect(frameForProgress(0,120)).toBe(0)
expect(frameForProgress(1,120)).toBe(119)
expect(frameForProgress(1.4,120)).toBe(119)
expect(frameForProgress(-0.2,120)).toBe(0)
expect(nearestLoaded(5,[true,false,false,false,false,false,false,true])).toBe(7)
expect(nearestLoaded(4,[true,false,false,false,false,false,false,false,true])).toBe(0)
expect(nearestLoaded(3,[false,false])).toBe(-1)
```
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar `frames.js`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** `make-frames.sh <video> <out> <width>`: `ffmpeg -vf "fps=<N>,scale=<width>:-2"` → PNG temp → `cwebp -q 72` → `NNNN.webp`; mirar ~120 quadros. Rodar com vídeo provisório do Pexels (arremesso/mergulho; licença Pexels): mobile 720 px (vídeo 9:16) e desktop 1280 px (16:9).
- [ ] **Step 6:** `initHero`: seção com altura de ~400svh, canvas `position: sticky` 100svh; escolhe pasta mobile/desktop por `matchMedia('(orientation: portrait)')`; carrega quadro 0 primeiro, depois o resto em ordem intercalada (0, 60, 30, 90…); ScrollTrigger `scrub: true`, `ignoreMobileResize`, desenha `nearestLoaded(frameForProgress(...))` via `drawCover` com `devicePixelRatio` limitado a 2. Textos do hero (manchete "Onde tem água, tem Apex." em Oswald gigante) entram/saem por progresso. Fim do hero = quadro quase preto se fundindo com a vitrine. Reduced-motion: só o último quadro claro como imagem estática.
- [ ] **Step 7:** Verificar no navegador embutido a 375×812: rolar devagar e rápido; nenhum quadro em branco; console sem erros. Commit.

### Task 4: Vitrine de carretilhas (scroll horizontal fixado)

**Files:** Create `src/home/showcase.js`. Modify `index.html`, `home.css`.
**Interfaces:** Consumes `products.json`, `brl`, `pix`, `discountPct`. Produces `initShowcase(el)`.

- [ ] **Step 1:** Renderizar cards de `category === 'carretilhas'` (esgotados por último, com selo "Esgotado"): foto, rótulo mono `01 · CARRETILHAS`, nome, preço, preço antigo riscado, "Pix R$ X". Card da Hundo 100 Esquerda leva a `produto.html`.
- [ ] **Step 2:** Desktop e mobile: pin + `x` animado pela largura da trilha (`scrub`). Reduced-motion: rolagem horizontal nativa com scroll-snap.
- [ ] **Step 3:** Verificar 375 e 1440: último card fica totalmente visível antes de soltar o pin; o link da Hundo abre a PDP. Commit.

### Task 5: Quiz "Monte seu setup"

**Files:** Create `src/lib/quiz.js`, `src/home/quiz-ui.js`, `tests/quiz.test.js`. Modify `index.html`, `home.css`.

**Interfaces — Produces:** `recommend(answers: { species: string, env: 'represa'|'rio'|'mar', hand: 'direita'|'esquerda' }, products): Array<{ product, score: number, exact: boolean }>` — só `carretilhas`; score = `+2` env, `+1` espécie; produtos da outra mão excluídos (se nenhum restar, inclui-los); ordem: em estoque primeiro → score desc → preço desc; máx. 3; `exact` = env e espécie batem.

- [ ] **Step 1: testes** (catálogo fake de 4 itens no próprio teste)
```js
test('mão errada excluída', ...)            // nenhum resultado com hand !== answers.hand quando há da mão certa
test('esgotado nunca primeiro', ...)        // r[0].product.inStock === true
test('sem casamento exato não fica vazio')  // r.length > 0 && r[0].exact === false
test('máximo 3', ...)
```
- [ ] **Step 2:** `npm test` → FAIL. **Step 3:** implementar. **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** UI em 3 passos (espécie → ambiente → mão), botões grandes de toque, barra de progresso mono `01/03`; resultado anima a entrada do card (preço + Pix + "Ver produto"/CTA demo); quando `exact === false` mostrar "O mais próximo para sua pescaria". Botão "Refazer". Nota discreta "Recomendações em validação com a Apex".
- [ ] **Step 6:** Verificar no navegador cada combinação de ambiente × mão. Commit.

### Task 6: Restante da home

**Files:** Modify `index.html`, `home.css`, `src/home/main.js`.

- [ ] **Step 1:** Categorias (Acessórios, Roupas, Bonés) com a foto de um produto real de cada uma, revelação por máscara ao entrar na tela.
- [ ] **Step 2:** "Por que a Apex" — exatamente os 4 benefícios: "Pedidos enviados em até 24h úteis para todo o Brasil", "30 dias de garantia em todos os produtos da loja", "Fale direto com quem entende de pesca pelo WhatsApp", "Nossa equipe é formada por pescadores apaixonados". Seção clara (off-white) para contraste.
- [ ] **Step 3:** Newsletter (envio mostra "Cadastro de demonstração", não guarda nada) + rodapé com logo, categorias, CTA demo do WhatsApp, "Frete grátis acima de R$ 200,00".
- [ ] **Step 4:** Header fixo minimalista (logo branca + menu + carrinho demo) que fica translúcido após o hero.
- [ ] **Step 5:** Verificar a home inteira a 375 e 1440 sem sobreposição. Commit.

### Task 7: Página de produto — Bates Hundo 100

**Files:** Create `scripts/cutout-pdp.sh`, `src/pdp/main.js`, `src/styles/pdp.css`, `public/img/pdp/*.webp`. Modify `produto.html`.

- [ ] **Step 1:** Baixar as fotos (versão grande) da página da MG Pesca indicada pelo usuário; `cutout-pdp.sh` remove o fundo branco (ImageMagick flood-fill a partir das bordas, `-fuzz ~8%`, alpha suave) → WebP com transparência. Conferir visualmente sobre fundo preto; descartar ângulos com halo.
- [ ] **Step 2:** Topo fixado: ângulos trocam por scroll com crossfade + leve rotação/escala; 3 pontos de zoom (manivela, carretel, freio) com rótulos mono de specs reais do nome (`8.1:1`, `ESQUERDA`). Preço e nome usam o item do catálogo.
- [ ] **Step 3:** Barra de compra fixa no rodapé do celular: preço, "Pix R$ 3.277,50", botão demo checkout. Sempre visível.
- [ ] **Step 4:** Tabela de specs mono (só dados confirmados) + "Combina com" (2–3 acessórios reais do catálogo).
- [ ] **Step 5:** Verificar 375 e 1440; barra de compra nunca coberta. Commit.

### Task 8: Acabamento, desempenho e publicação

- [ ] **Step 1:** Rodar o skill `impeccable` (polish/audit) nas duas páginas e aplicar as correções materiais.
- [ ] **Step 2:** Reduced-motion: emular e conferir hero estático, sem pins.
- [ ] **Step 3:** Desempenho: throttle 4G no navegador; primeiro quadro e manchete em < 3 s; quadros totais < ~8 MB por pasta.
- [ ] **Step 4:** `npm test && npm run build` → tudo verde; push; conferir no link do Pages que nenhum request dá 404.
- [ ] **Step 5:** Commit final e entregar o link.

### Task 9 (quando chegar): troca do vídeo do Google Flow
- [ ] `scripts/make-frames.sh` com os dois MP4 do usuário → substituir `public/frames/**`, ajustar a contagem de quadros, conferir a emenda do final escuro, publicar.
