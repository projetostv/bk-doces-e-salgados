(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  /* Loader: contador curto + failsafe garantido */
  var loader = document.getElementById('loader');
  var num = document.getElementById('loaderNum');
  var start = Date.now();
  function killLoader() {
    document.body.classList.add('loaded');
    setTimeout(function () { if (loader) loader.remove(); }, 700);
  }
  if (reduced) { killLoader(); }
  else {
    var tick = setInterval(function () {
      var p = Math.min(100, Math.round((Date.now() - start) / 9));
      if (num) num.textContent = p;
      if (p >= 100) { clearInterval(tick); killLoader(); }
    }, 30);
    setTimeout(function () { clearInterval(tick); killLoader(); }, 1800);
  }

  /* Lenis + GSAP (opcionais: sem CDN o site funciona igual) */
  if (!reduced && typeof window.Lenis !== 'undefined') {
    try {
      var lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
      document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function (e) {
          var target = document.querySelector(a.getAttribute('href'));
          if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -130 }); }
        });
      });
    } catch (e) { /* rolagem nativa */ }
  }
  if (!reduced && typeof window.gsap !== 'undefined') {
    try {
      window.gsap.from('.hero h1 .line', { y: 70, opacity: 0, duration: 0.9, stagger: 0.13, ease: 'power3.out', delay: 0.55 });
      window.gsap.from('.hero-photo', { y: 50, opacity: 0, scale: 0.96, duration: 1, ease: 'power3.out', delay: 0.75 });
      window.gsap.from('.hero-sub, .hero-actions', { y: 26, opacity: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out', delay: 1 });
      if (typeof window.ScrollTrigger !== 'undefined') {
        window.gsap.registerPlugin(window.ScrollTrigger);
        window.gsap.to('.hero-photo', {
          y: -34, ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
        });
      }
    } catch (e) { /* sem animação, conteúdo visível */ }
  }

  /* Menu mobile */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobileMenu');
  function setMenu(open) {
    menu.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('locked', open);
  }
  burger.addEventListener('click', function () { setMenu(true); });
  document.getElementById('menuClose').addEventListener('click', function () { setMenu(false); });
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* Revelações ao rolar */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
    setTimeout(function () { revealEls.forEach(function (el) { el.classList.add('in'); }); }, 4000);
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* Manifesto palavra por palavra */
  var manifesto = document.querySelector('[data-words]');
  if (manifesto && !reduced) {
    var words = manifesto.textContent.trim().split(/\s+/);
    manifesto.innerHTML = words.map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
    var spans = manifesto.querySelectorAll('.w');
    var onScroll = function () {
      var r = manifesto.getBoundingClientRect();
      var progress = Math.min(1, Math.max(0, (window.innerHeight * 0.85 - r.top) / (r.height + window.innerHeight * 0.35)));
      var count = Math.round(progress * spans.length);
      spans.forEach(function (s, i) { s.classList.toggle('on', i < count); });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* Pílula ativa da barra de categorias */
  var catLinks = document.querySelectorAll('[data-cat]');
  if ('IntersectionObserver' in window) {
    var secIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          catLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-cat') === en.target.id); });
        }
      });
    }, { rootMargin: '-38% 0px -55% 0px' });
    document.querySelectorAll('[data-section]').forEach(function (s) { secIo.observe(s); });
  }

  /* Busca */
  var search = document.getElementById('search');
  if (search) {
    search.addEventListener('input', function () {
      var q = search.value.trim().toLowerCase();
      document.querySelectorAll('[data-section]').forEach(function (sec) {
        var visible = 0;
        sec.querySelectorAll('[data-card]').forEach(function (card) {
          var show = !q || card.getAttribute('data-search').indexOf(q) !== -1;
          card.style.display = show ? '' : 'none';
          if (show) visible++;
        });
        var empty = sec.querySelector('.empty');
        if (empty) empty.hidden = visible !== 0;
      });
    });
  }

  /* Galeria: filtros */
  document.querySelectorAll('.gal-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.gal-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var f = btn.getAttribute('data-filter');
      document.querySelectorAll('.gal-item').forEach(function (item) {
        item.hidden = f !== 'todos' && item.getAttribute('data-gal') !== f;
      });
    });
  });

  /* Tilt + brilho nos cards e botões magnéticos (só desktop) */
  if (finePointer && !reduced) {
    document.querySelectorAll('.card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(900px) rotateY(' + (x * 5) + 'deg) rotateX(' + (-y * 5) + 'deg) translateY(-4px)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });
    document.querySelectorAll('.magnetic').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.14) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.22) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });
  }

  /* Detalhe em overlay com #item-id */
  var items = window.BK_ITEMS || [];
  var sections = {};
  (window.BK_SECTIONS || []).forEach(function (s) { sections[s.id] = s.title; });
  var detail = document.getElementById('detail');
  var panel = document.getElementById('detailPanel');
  var current = -1;
  var lastFocus = null;

  function money(item) { return item.priceLabel; }
  function render(item) {
    document.getElementById('detailSection').textContent = sections[item.section] || '';
    document.getElementById('detailName').textContent = item.name;
    document.getElementById('detailPrice').textContent = money(item);
    document.getElementById('detailDesc').textContent = item.desc;
    var img = document.getElementById('detailImg');
    img.src = item.img || 'assets/logo-bk.jpg';
    img.alt = item.name + ' da B&K Doces e Salgados';
    img.style.objectFit = item.img ? 'cover' : 'contain';
    panel.style.setProperty('--c1', item.colors[0]);
    panel.style.setProperty('--c2', item.colors[1]);
    document.getElementById('detailSizes').innerHTML = (item.sizes || []).map(function (s) {
      return '<li><span>' + s[0] + '</span><strong>' + s[1] + '</strong></li>';
    }).join('');
    document.getElementById('detailChips').innerHTML = item.highlights.map(function (h) {
      return '<li>' + h + '</li>';
    }).join('');
    var note = document.getElementById('detailNote');
    note.textContent = item.note || '';
    note.style.display = item.note ? '' : 'none';
    var msg = 'Oi, B&K! Quero encomendar: ' + item.name + ' (' + item.priceLabel + '). Pode me passar os detalhes?';
    document.getElementById('detailWhats').href =
      'https://wa.me/' + window.BK_WHATSAPP + '?text=' + encodeURIComponent(msg);
  }
  function openItem(id, push) {
    var idx = items.findIndex(function (i) { return i.id === id; });
    if (idx === -1) return;
    current = idx;
    lastFocus = document.activeElement;
    render(items[idx]);
    detail.hidden = false;
    document.body.classList.add('locked');
    if (push !== false && location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    var close = detail.querySelector('.detail-close');
    if (close) close.focus();
  }
  function closeItem(push) {
    if (detail.hidden) return;
    detail.hidden = true;
    document.body.classList.remove('locked');
    current = -1;
    if (push !== false && location.hash) history.pushState(null, '', location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function step(dir) {
    if (current === -1) return;
    var idx = (current + dir + items.length) % items.length;
    current = idx;
    render(items[idx]);
    history.replaceState(null, '', '#' + items[idx].id);
    panel.scrollTop = 0;
  }
  document.querySelectorAll('[data-open]').forEach(function (btn) {
    btn.addEventListener('click', function () { openItem(btn.getAttribute('data-open')); });
  });
  detail.querySelectorAll('[data-close]').forEach(function (el) {
    el.addEventListener('click', function () { closeItem(); });
  });
  document.getElementById('detailPrev').addEventListener('click', function () { step(-1); });
  document.getElementById('detailNext').addEventListener('click', function () { step(1); });
  document.addEventListener('keydown', function (e) {
    if (detail.hidden) return;
    if (e.key === 'Escape') closeItem();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
  var touchX = null;
  panel.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  panel.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 55) step(dx < 0 ? 1 : -1);
    touchX = null;
  }, { passive: true });
  window.addEventListener('popstate', function () {
    var id = location.hash.replace('#', '');
    if (id && items.some(function (i) { return i.id === id; })) openItem(id, false);
    else closeItem(false);
  });
  if (location.hash) {
    var initial = location.hash.replace('#', '');
    if (items.some(function (i) { return i.id === initial; })) openItem(initial, false);
  }
})();
