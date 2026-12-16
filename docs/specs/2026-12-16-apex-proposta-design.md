# Apex Fishing — Proposta de novo site (protótipo)

Data: 2026-12-16 · Status: aguardando aprovação

## 1. Intenção e porquê
A Apex Fishing (apexfishing.com.br) é uma loja de pesca com site genérico: hero estático, grade de 6 produtos, benefícios e newsletter (~3 telas). O objetivo é um **protótipo de proposta** para o cliente sentir, **no celular dele**, um site premium e interativo que **mantém o comprador na página** — inspirado em terminal-industries.com.

Público: pescador esportivo exigente; o carro-chefe são carretilhas **Bates** (R$ 2.450–3.950) e KastKing.

### O que torna a referência (Terminal Industries) premiada — e o que copiamos da técnica (não do visual)
| Técnica deles | Nossa tradução |
|---|---|
| Vídeo pré-renderizado quebrado em centenas de quadros, desenhado num `<canvas>` conforme o scroll | Filme do arremesso → mergulho comandado pelo dedo |
| Lenis (scroll suave) + GSAP ScrollTrigger (tudo amarrado ao scroll) | Mesma stack |
| Calculadora interativa ("What's your yard costing you?") | Quiz "Monte seu setup" |
| Autosseleção em 3 caminhos | Quiz por espécie/ambiente/mão |
| Alternância seção escura cinematográfica ↔ seção clara limpa; tipografia sem serifa + mono para rótulos | Preto profundo / off-white, Oswald + Inter + mono |

## 2. Objetivos, não-objetivos, anti-objetivos
**Objetivos**
- Home + 1 página de produto (Bates Hundo 100), navegáveis, com produtos/preços reais do site atual.
- Mobile-first, fluido em iPhone (60fps percebidos; nada travando).
- Link público para abrir no celular do cliente.

**Não-objetivos**
- Carrinho/checkout/login funcionais (botões levam a estado "demo" ou ao WhatsApp da loja).
- CMS, integração com a plataforma atual, SEO.
- Depoimentos (não há avaliações reais; não inventamos).

**Anti-objetivos (fracasso mesmo se "funcionar")**
- Ser confundido com a loja oficial → faixa "Proposta conceitual" + `noindex`.
- Animação que atrapalha comprar (preço/CTA escondidos, scroll "preso" demais).
- Pesado no 4G: hero deve aparecer em < 3 s.
- Visual de template genérico.

## 3. Restrições
- Fontes da marca mantidas e adaptadas: **Oswald** (títulos), **Inter** (texto), + **JetBrains Mono** só para specs/rótulos.
- Logo fornecida (preto/branco, "A" com anzol) — usar versão branca no fundo escuro.
- Paleta: preto profundo, off-white, acento âmbar/dourado (herdado do site atual). Azul-marinho sai.
- Respeitar `prefers-reduced-motion` (sequência vira imagem estática + fades).
- Hospedagem: GitHub Pages, repo público `apex-proposta` em `pggcthymg7-rgb` → `pggcthymg7-rgb.github.io/apex-proposta`.

## 4. Abordagens (decidido: A)
- **A — Vite multipágina + GSAP ScrollTrigger + Lenis (escolhida).** Mesma stack da referência, leve, build estático direto para o Pages, reaproveitável se o cliente fechar.
- B — Next.js export estático: peso/configuração demais para 2 páginas; ajustes de basePath no Pages.
- C — HTML único via CDN: mais rápido, mas vira bagunça com quiz + vitrine + PDP.

## 5. O que foi decidido (pelo usuário)
1. Escopo: home + página de produto, protótipo sem checkout.
2. Hero: vídeo **gerado pelo usuário no Google Flow (Veo)**, plano contínuo sem cortes, versões 9:16 (celular) e 16:9 (desktop). Pexels fica como plano B. Arremesso → isca corta o ar → mergulha → transição para a vitrine.
3. Quiz "Monte seu setup": espécie (tucunaré, robalo, traíra, black bass…), ambiente (represa, rio, mar/costeira), mão (direita/esquerda) → recomenda carretilha real com preço + CTA. Lógica montada por mim a partir do catálogo, com nota "a validar com o cliente".
4. Ordem da home:
   1. Hero filme (canvas, scroll-scrub)
   2. Vitrine de carretilhas com scroll horizontal fixado
   3. Quiz "Monte seu setup"
   4. Categorias: Acessórios, Roupas, Bonés
   5. "Por que a Apex": envio 24h úteis, 30 dias de garantia, atendimento humano no WhatsApp, equipe de pescadores
   6. Newsletter + rodapé com WhatsApp
5. Fotos: as do site atual (1200×1200) para vitrine/quiz. Para a PDP da Hundo, o usuário indicou a página da MG Pesca (10 fotos em fundo branco, vários ângulos) e vai ajustar/fornecer PNGs sem fundo.

## 6. Página de produto (Bates Hundo 100)
- Topo: carretilha grande sobre fundo escuro; ao rolar, ela **gira/troca de ângulo** (sequência das fotos de ângulos diferentes) e dá zoom em detalhes (manivela, carretel) com rótulos mono de specs (`8.1:1`, `ESQUERDA`, peso, rolamentos).
- Bloco de compra fixo no rodapé do celular: preço, Pix −5%, botão.
- Specs em tabela mono; "Combina com" (acessórios reais da loja).

## 7. Mídia — pipeline
- Hero: baixar 1 vídeo do Pexels (eu escolho, ~5–10 s), `ffmpeg` → ~120 quadros WebP (mobile ~720 px de largura, desktop ~1280 px), carregamento progressivo (primeiro quadro imediato, resto em segundo plano).
- Fotos de produto: baixadas do site da Apex; PDP com as fotos indicadas (MG Pesca) até chegarem as PNGs do usuário.
- ⚠️ Nota de direitos: as fotos da MG Pesca pertencem a outra loja/fabricante. No protótipo público uso como provisório; no site final, usar fotos próprias da Apex ou do kit oficial da Bates/distribuidor.

## 7b. Decisões do construtor (marcadas como minhas, revisáveis)
- **Topo da PDP até chegarem as PNGs:** remover o fundo branco das fotos indicadas (é fundo liso, recorte limpo) e trocar ângulos com **crossfade + leve rotação/escala** amarrados ao scroll — não um giro 360° contínuo (10 ângulos dariam saltos). Quando as PNGs chegarem, só troco os arquivos.
- **Logo:** gerar versão branca (e SVG vetorizado) a partir da imagem enviada no chat.
- **WhatsApp e botões de compra:** no protótipo público **nenhum botão manda gente real para o WhatsApp/checkout da loja**. CTAs abrem um aviso "Na versão final, isto abre o WhatsApp/checkout". Evita cliente real caindo numa demo.
- **Publicação:** já autorizada pelo usuário (repo público `apex-proposta` + Pages); o plano termina em deploy + link.

## 8. Deixado para o construtor
Microinterações (hover, cursor, transições entre páginas), timing exato das animações, número de quadros, estrutura de pastas, quais acessórios entram em "Combina com", vídeo específico do Pexels, textos de apoio curtos (sem inventar dados).

## 9. Verificação
Testar em viewport de iPhone (375×812) e desktop; checar fluidez do hero, que preço/CTA ficam sempre acessíveis, reduced-motion, e o link do Pages abrindo no celular.
