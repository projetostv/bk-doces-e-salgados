/* Catálogo vivo: produtos e fotos vêm da gestão (Supabase).
   Se o banco não responder, o site usa o catálogo fixo do data.js. */
(function () {
  'use strict';
  var URL_BANCO = 'https://bokhlfcelptvfergneae.supabase.co';
  var CHAVE = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJva2hsZmNlbHB0dmZlcmduZWFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2MzkyMzIsImV4cCI6MjExNDIxNTIzMn0.bg1LPF_sdWQcNCcw2pPuqqUe4IB5DAkqd8XvFvVZJVE';
  var norm = function (s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); };
  fetch(URL_BANCO + '/rest/v1/catalogo_publico?loja_slug=eq.bk-doces-e-salgados&select=catalogo', {
    headers: { apikey: CHAVE, Authorization: 'Bearer ' + CHAVE }
  }).then(function (r) { return r.ok ? r.json() : []; }).then(function (linhas) {
    var catalogo = linhas && linhas[0] && linhas[0].catalogo;
    if (!catalogo || !catalogo.length) return;
    var items = window.BK_ITEMS || [];
    var secoes = {};
    (window.BK_SECTIONS || []).forEach(function (s) { secoes[norm(s.title)] = s.id; });

    function secaoDaCategoria(categoria, fotoCapa) {
      var id = secoes[norm(categoria)];
      if (id && document.querySelector('#' + id + ' .grid')) return id;
      // categoria nova digitada na gestão: cria a seção no site
      id = 'cat-' + norm(categoria).replace(/[^a-z0-9]+/g, '-');
      if (document.getElementById(id)) return id;
      var sec = document.createElement('section');
      sec.className = 'vitrine theme-light'; sec.id = id;
      sec.setAttribute('data-section', '');
      var temas = ['theme-dark', 'theme-light', 'theme-red'];
      sec.className = 'vitrine ' + temas[document.querySelectorAll('[data-section]').length % temas.length];
      sec.innerHTML = '<div class="wrap"><div class="section-head reveal in">' +
        '<div class="section-copy"><p class="kicker">Novidade da B&K</p><h2></h2>' +
        '<p>Feito na fábrica de delícias, do jeitinho que a sua festa pede.</p></div>' +
        (fotoCapa ? '<figure class="section-cover"><img alt="" width="640" height="520" loading="lazy"></figure>' : '') +
        '</div><div class="grid"></div></div>';
      if (fotoCapa) sec.querySelector('.section-cover img').src = fotoCapa;
      sec.querySelector('h2').textContent = categoria;
      var complementos = document.getElementById('complementos');
      if (complementos) complementos.parentNode.insertBefore(sec, complementos);
      else document.querySelector('main').appendChild(sec);
      document.querySelectorAll('.cat-bar, .categorias, nav').forEach(function (bar) {
        var link = document.createElement('a');
        link.href = '#' + id; link.setAttribute('data-cat', id);
        link.textContent = categoria;
        bar.appendChild(link);
      });
      secoes[norm(categoria)] = id;
      return id;
    }
    var vistos = {};
    catalogo.forEach(function (p) {
      var item = items.find(function (i) { return norm(i.name) === norm(p.nome); });
      if (item) {
        vistos[item.id] = true;
        if (p.foto) item.img = p.foto;
        if (p.precoLabel) item.priceLabel = p.precoLabel;
        if (p.preco) item.price = p.preco;
        if (p.descricao) item.desc = p.descricao;
        if (p.tamanhos && p.tamanhos.length) item.sizes = p.tamanhos.map(function (t) {
          return [t[0], 'R$ ' + String(t[1]).replace('.', ',')];
        });
        if (p.selos && p.selos.length) item.highlights = p.selos;
        if (p.nota) item.note = p.nota;
        var card = document.querySelector('[data-id="' + item.id + '"]');
        if (card) {
          var img = card.querySelector('.card-media img');
          if (img && p.foto) img.src = p.foto;
          var preco = card.querySelector('.card-price');
          if (preco && p.precoLabel) preco.textContent = p.precoLabel;
          if (p.categoria) {
            var destino = document.querySelector('#' + secaoDaCategoria(p.categoria, p.foto) + ' .grid');
            if (destino && card.parentNode !== destino) destino.appendChild(card);
            item.section = secaoDaCategoria(p.categoria, p.foto);
          }
        }
      } else {
        // produto novo criado na gestão: entra na seção da categoria
        var secId = secaoDaCategoria(p.categoria || 'Complementos', p.foto);
        var id = 'gestao-' + norm(p.nome).replace(/[^a-z0-9]+/g, '-');
        var novo = { id: id, name: p.nome, section: secId, price: p.preco || 0,
          priceLabel: p.precoLabel || '', desc: p.descricao || p.obs || '', highlights: p.selos || [], colors: ['#FFF1D6', '#E30613'],
          img: p.foto || '', sizes: (p.tamanhos || []).map(function (t) { return [t[0], 'R$ ' + String(t[1]).replace('.', ',')]; }), note: p.nota || '' };
        items.push(novo); vistos[id] = true;
        var sec = document.querySelector('#' + secId + ' .grid');
        if (sec) {
          var art = document.createElement('article');
          art.className = 'card reveal in'; art.setAttribute('data-card', ''); art.setAttribute('data-id', id);
          art.setAttribute('data-search', norm(p.nome + ' ' + (p.obs || '')));
          art.innerHTML = '<button class="card-open" type="button" data-open="' + id + '">' +
            '<span class="card-media">' + (p.foto ? '<img src="' + p.foto + '" alt="" loading="lazy">' : '') +
            '<span class="card-price">' + (p.precoLabel || '') + '</span></span>' +
            '<span class="card-body"><span class="card-name"></span><span class="card-desc"></span>' +
            '<span class="card-cta">Ver detalhes →</span></span></button>';
          art.querySelector('.card-name').textContent = p.nome;
          art.querySelector('.card-desc').textContent = p.obs || '';
          sec.appendChild(art); art.querySelector('[data-open]').addEventListener('click',function(){location.hash=id;window.dispatchEvent(new PopStateEvent('popstate'));});
        }
      }
    });
    // produto removido na gestão some do site
    items.forEach(function (i) {
      if (!vistos[i.id]) {
        var card = document.querySelector('[data-id="' + i.id + '"]');
        if (card) card.style.display = 'none';
      }
    });
  }).catch(function () { /* site segue com o catálogo fixo */ });
})();
