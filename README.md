# B&K Doces e Salgados — landing page

Site premium de página única da confeitaria B&K Doces e Salgados (Carlito Pamplona, Fortaleza), no modelo de diretor de arte do Tony: conceito “A fábrica onde a festa começa”, vermelho `#E30613`, dourado `#FFC400`, creme `#FFF6E9`, quase-preto `#17110E`, Archivo + Fraunces itálica.

## Como abrir

Abra `index.html` no navegador, ou sirva a pasta:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

HTML + CSS + JS puro, sem framework e sem build. GSAP/ScrollTrigger e Lenis vêm por CDN como melhoria opcional: sem internet/CDN o site continua mostrando todo o conteúdo (cards pré-renderizados no HTML) e nunca fica preso no loader.

## Estrutura

- `index.html` — página completa (hero, manifesto, 6 categorias, galeria, como encomendar, informações, chamada final, rodapé)
- `css/style.css` — visual completo, desktop e mobile
- `js/data.js` — cardápio fiel às tabelas da cliente (18 itens, preços e tamanhos)
- `js/main.js` — loader com failsafe, menu mobile, busca, filtros da galeria, detalhe em overlay com `#item-id`, WhatsApp com mensagem pronta
- `assets/` — logo e fotos reais recortadas/melhoradas das tabelas
- `IMAGENS.md` — lista de imagens e as 3 fotos opcionais que faltam

## Publicar no GitHub Pages

1. Crie um repositório (ex.: `bk-doces-e-salgados`).
2. Suba **o conteúdo desta pasta** (index.html, css/, js/, assets/, IMAGENS.md, README.md) para a raiz do repositório.
3. Em Settings → Pages, escolha branch `main` e pasta `/ (root)`.
4. Para usar o subdomínio `bkdocesesalgados.linkeaqui.com.br`, cadastre-o em Settings → Pages → Custom domain (o DNS curinga da LinkeAqui já aponta para o site central; confira antes se este site sob medida vai no GitHub Pages ou no servidor central).

Ao alterar CSS/JS, aumente o `?v=1` dos links no `index.html` para o navegador não mostrar versão antiga.

## Dados da cliente

- Instagram: https://www.instagram.com/bkfabricadedelicias/
- WhatsApp: 85 98557-9930
- Endereço: Rua da Fé, 174 — Carlito Pamplona, Fortaleza/CE
- Horário: terça a domingo, 15h às 19h · Pix e cartões
