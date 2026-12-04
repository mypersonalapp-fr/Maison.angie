/* Maison Angie : refonte. Ambiance, menu, onglets, défilé, galerie, FAQ, vidéo, formulaire de devis. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Ambiance (gardée d'une page à l'autre) */
  var root = document.documentElement;
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('ma-theme', t); } catch (e) {}
    $$('.themebar button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.t === t ? 'true' : 'false'); });
    var m = $('meta[name="theme-color"]');
    if (m) m.setAttribute('content', getComputedStyle(document.body).backgroundColor);
  }
  var saved = null; try { saved = localStorage.getItem('ma-theme'); } catch (e) {}
  setTheme(saved || 'creme');
  $$('.themebar button').forEach(function (b) { b.addEventListener('click', function () { setTheme(b.dataset.t); }); });

  /* Menu */
  var mb = $('#menuBtn'), mp = $('#menuPanel');
  if (mb && mp) {
    mb.addEventListener('click', function () {
      var open = mp.hidden;
      mp.hidden = !open; mb.setAttribute('aria-expanded', open ? 'true' : 'false'); mb.textContent = open ? 'Fermer' : 'Menu';
    });
  }

  /* Onglets : [data-tabs] contient des boutons [data-tab] et des panneaux [data-panel] */
  function tabs(box, name) {
    var btns = $$('[data-tab]', box), panels = $$('[data-panel]', box);
    btns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tab === name ? 'true' : 'false'); });
    panels.forEach(function (p) { p.hidden = p.dataset.panel !== name; });
  }
  $$('[data-tabs]').forEach(function (box) {
    $$('[data-tab]', box).forEach(function (b) { b.addEventListener('click', function () { tabs(box, b.dataset.tab); }); });
  });
  var hubBox = $('#hub');
  if (hubBox) {
    var h = (location.hash || '').replace('#', '');
    tabs(hubBox, ['devis', 'etapes', 'infos', 'contact'].indexOf(h) >= 0 ? h : 'etapes');
    window.addEventListener('hashchange', function () { var k = location.hash.replace('#', ''); if (['devis', 'etapes', 'infos', 'contact'].indexOf(k) >= 0) tabs(hubBox, k); });
  }

  /* FAQ */
  $$('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var a = q.nextElementSibling, open = a.hidden;
      a.hidden = !open; q.setAttribute('aria-expanded', open ? 'true' : 'false');
      q.lastElementChild.textContent = open ? '−' : '+';
      if (open) { a.classList.remove('fade'); void a.offsetWidth; a.classList.add('fade'); }
    });
  });

  /* Saveurs : la liste déroulante change la photo, le prix et la description */
  $$('.sv-sel').forEach(function (sel) {
    sel.addEventListener('change', function () {
      var o = sel.options[sel.selectedIndex], card = sel.closest('.sv-card'), im = $('img', card);
      card.classList.add('swap');
      setTimeout(function () {
        im.src = o.dataset.img; im.alt = o.dataset.alt;
        $('.p', card).textContent = o.dataset.price; $('.d', card).textContent = o.dataset.desc;
        card.classList.remove('swap');
      }, 250);
    });
  });

  /* Défilé de la collection */
  var car = $('#carousel');
  if (car) {
    var slots = $$('.slot', car), n = slots.length, cur = 0, nm = $('#cname'), lk = $('#clink');
    var names = slots.map(function (s) { return s.dataset.name; });
    function paint() {
      slots.forEach(function (s, i) {
        var pos = (i - cur + n) % n;
        s.className = 'slot ' + (pos === 0 ? 'c' : pos === 1 ? 'r' : 'l');
      });
      if (nm) { nm.textContent = names[cur]; nm.classList.remove('fade'); void nm.offsetWidth; nm.classList.add('fade'); }
      if (lk) lk.setAttribute('href', 'collection.html#' + slots[cur].dataset.cat);
    }
    function go(d) { cur = (cur + d + n) % n; paint(); }
    $('#prev').addEventListener('click', function () { go(-1); });
    $('#next').addEventListener('click', function () { go(1); });
    slots.forEach(function (s, i) { s.addEventListener('click', function () { var pos = (i - cur + n) % n; if (pos === 1) go(1); else if (pos === 2) go(-1); }); });
    paint();
  }
  /* Collection : onglet depuis l'adresse (#layer, #anniv, #cupcakes) */
  var gal = $('#galerie');
  if (gal) {
    var k = (location.hash || '').replace('#', '');
    if (['layer', 'anniv', 'cupcakes'].indexOf(k) >= 0) tabs(gal, k);
  }

  /* Agrandir une photo (galerie et saveurs) */
  function openLb(list, i) {
    var lb = document.createElement('div'), n = list.length, x0 = null;
    lb.className = 'lb'; lb.setAttribute('role', 'dialog');
    lb.innerHTML = '<img alt="">' + (n > 1 ? '<button type="button" class="lb-n prev" aria-label="Photo précédente">‹</button><button type="button" class="lb-n next" aria-label="Photo suivante">›</button><span class="lb-c"></span>' : '') + '<button type="button" class="lb-x">Fermer</button>';
    var img = $('img', lb), cnt = $('.lb-c', lb);
    function show(k) { i = (k + n) % n; img.src = list[i].src; img.alt = list[i].alt; lb.setAttribute('aria-label', list[i].alt); if (cnt) cnt.textContent = (i + 1) + ' / ' + n; }
    function close() { lb.remove(); document.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') close(); else if (n > 1 && e.key === 'ArrowLeft') show(i - 1); else if (n > 1 && e.key === 'ArrowRight') show(i + 1); }
    lb.addEventListener('click', function (e) {
      if (e.target.classList.contains('prev')) show(i - 1);
      else if (e.target.classList.contains('next')) show(i + 1);
      else if (e.target !== img) close();
    });
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (x0 === null || n < 2) return; var d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 40) { show(i + (d < 0 ? 1 : -1)); lb.dataset.sw = 1; setTimeout(function () { delete lb.dataset.sw; }, 300); } });
    document.addEventListener('keydown', key);
    show(i); document.body.appendChild(lb); $('.lb-x', lb).focus();
  }
  $$('.gallery').forEach(function (g) {
    var imgs = $$('img', g);
    $$('button', g).forEach(function (b, k) { b.addEventListener('click', function () { openLb(imgs, k); }); });
  });
  $$('.sv-card .ph').forEach(function (ph) { ph.addEventListener('click', function () { openLb([$('img', ph)], 0); }); });

  /* Vidéo : son */
  $$('.soundBtn').forEach(function (sb) {
    var v = $('video', sb.parentNode);
    sb.addEventListener('click', function () {
      v.muted = !v.muted; if (!v.muted) { v.volume = 1; v.play && v.play(); }
      sb.textContent = v.muted ? 'Activer le son' : 'Couper le son'; sb.setAttribute('aria-pressed', v.muted ? 'false' : 'true');
    });
  });

  /* Devis : envoi au service de réception de Maison Angie */
  var ENDPOINT = 'https://maison-angie-api.ashleymubama.workers.dev';
  function bindForm(f, msg, path, isDevis) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = $('button[type=submit]', f), label = btn.textContent, data = {};
      new FormData(f).forEach(function (val, key) { if (typeof val === 'string') data[key] = val; });
      if (isDevis) {
        if (data.saveur1) data.saveurs = data.saveur1;
        if (data.prestation === 'Cupcakes' && /^\d+$/.test(data.parts || '')) data.parts = data.parts + ' cupcakes';
      }
      btn.disabled = true; btn.textContent = 'Envoi en cours…'; msg.hidden = true;
      fetch(ENDPOINT + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().then(function (j) { return r.ok && j.ok; }); })
        .then(function (ok) {
          if (!ok) throw new Error('refus');
          f.reset(); msg.textContent = isDevis ? 'Merci ! Votre demande est bien envoyée. Angie revient vers vous très vite.' : 'Merci ! Votre message est bien envoyé. Angie vous répond très vite.'; msg.hidden = false;
        })
        .catch(function () { msg.textContent = "Une erreur est survenue : votre message n'a pas pu être envoyé. Réessayez dans un instant."; msg.hidden = false; })
        .then(function () { btn.disabled = false; btn.textContent = label; });
    });
  }
  var f = $('#devisForm');
  var cf = $('#contactForm'); if (cf) bindForm(cf, $('#contactMsg'), '/contact', false);
  if (f) {
    var pr = $('[name=prestation]', f), pL = $('#partsL'), cL = $('#cupL'), nL = $('#cupN');
    function cup() {
      var on = pr.value === 'Cupcakes', plus = on && $('select', cL).value === 'plus';
      pL.hidden = on; cL.hidden = !on; nL.hidden = !plus;
      $('select', pL).disabled = on; $('select', cL).disabled = !on; $('input', nL).disabled = !plus;
    }
    pr.addEventListener('change', cup); $('select', cL).addEventListener('change', cup); cup();
    window.addEventListener('load', function () { cup(); setTimeout(cup, 150); }); window.addEventListener('pageshow', cup);
    bindForm(f, $('#devisMsg'), '/devis', true);
  }
})();
