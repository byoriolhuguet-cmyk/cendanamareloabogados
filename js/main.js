/* Cendán & Amarelo Abogados: interacción sin dependencias ni escuchas de scroll */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var desktop = window.matchMedia('(min-width: 1024px)');
  var hasIO = 'IntersectionObserver' in window;

  /* Cortina de carga (sólo inicio, primera visita) */
  var intro = document.querySelector('.intro');
  if (intro) {
    if (!doc.classList.contains('is-intro') || reduce) intro.remove();
    else setTimeout(function () { intro.remove(); }, 1800);
  }

  /* Cabecera: blanca siempre; línea inferior en cuanto se hace scroll */
  var header = document.querySelector('[data-header]');
  if (header && hasIO) {
    var sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:8px;pointer-events:none';
    document.body.prepend(sentinel);
    new IntersectionObserver(function (e) { header.classList.toggle('is-scrolled', !e[0].isIntersecting); }).observe(sentinel);
  }

  /* Menús desplegables: hover en escritorio, clic en todos; Escape y clic fuera los cierran */
  var megas = Array.prototype.slice.call(document.querySelectorAll('.has-mega'));
  var closeTimer;
  var setMega = function (li, open) {
    megas.forEach(function (m) {
      var on = m === li && open;
      m.classList.toggle('open', on);
      m.querySelector('.nav-drop').setAttribute('aria-expanded', String(on));
    });
    if (header) header.classList.toggle('mega-open', desktop.matches && megas.some(function (m) { return m.classList.contains('open'); }));
  };
  megas.forEach(function (li) {
    var b = li.querySelector('.nav-drop');
    b.addEventListener('click', function () { setMega(li, !li.classList.contains('open')); });
    li.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse' || !desktop.matches) return;
      clearTimeout(closeTimer); setMega(li, true);
    });
    li.addEventListener('pointerleave', function (e) {
      if (e.pointerType !== 'mouse' || !desktop.matches) return;
      closeTimer = setTimeout(function () { setMega(li, false); }, 180);
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.has-mega') && desktop.matches) setMega(null, false); });

  /* Menú móvil */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  var setMenu = function (open) {
    if (!toggle) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  };
  if (toggle) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) { setMenu(false); setMega(null, false); } });
    desktop.addEventListener('change', function () { setMenu(false); setMega(null, false); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = megas.filter(function (m) { return m.classList.contains('open'); })[0];
    setMega(null, false); setMenu(false);
    if (open) open.querySelector('.nav-drop').focus();
  });

  /* Titulares palabra a palabra (h2 de texto plano; el texto sigue accesible por aria-label) */
  if (!reduce) {
    document.querySelectorAll('h2.reveal').forEach(function (h) {
      if (h.children.length) return;
      var txt = h.textContent.trim();
      h.setAttribute('aria-label', txt);
      h.innerHTML = txt.split(/\s+/).map(function (w, i) {
        return '<span class="w" aria-hidden="true"><span style="--wi:' + i + '">' + w + '</span></span>';
      }).join(' ');
      h.classList.add('split');
    });
  }

  /* Cifras que cuentan */
  var countUp = function (el) {
    var end = parseInt(el.getAttribute('data-count'), 10), prefix = el.getAttribute('data-prefix') || '';
    if (!end || reduce) return;
    var t0 = null, fmt = function (n) { return prefix + n.toLocaleString('es-ES'); };
    var step = function (t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / 1800, 1);
      el.textContent = fmt(Math.round(end * (1 - Math.pow(1 - p, 4))));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* Revelado al entrar en pantalla */
  var items = document.querySelectorAll('.reveal, .footer-mark');
  if (hasIO && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        var n = en.target.querySelector && en.target.querySelector('[data-count]');
        if (n) countUp(n);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Filtros de noticias */
  var chips = document.querySelectorAll('.chip');
  if (chips.length) {
    var list = document.querySelectorAll('.news-filterable .news-item');
    var empty = document.querySelector('.news-empty');
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var f = c.getAttribute('data-filter'), shown = 0;
        chips.forEach(function (o) { o.setAttribute('aria-pressed', String(o === c)); });
        list.forEach(function (li) {
          var ok = f === 'all' || li.getAttribute('data-area') === f || (f === 'galicia' && li.getAttribute('data-scope') === 'galicia');
          li.hidden = !ok; if (ok) { shown++; li.classList.add('is-in'); }
        });
        if (empty) empty.hidden = shown > 0;
      });
    });
  }

  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Explorador de áreas */
  var axTabs = document.querySelectorAll('[data-ax]');
  if (axTabs.length) {
    var setAx = function (i) {
      axTabs.forEach(function (t) { t.parentNode.classList.toggle('is-on', t.getAttribute('data-ax') === i); });
      document.querySelectorAll('[data-ax-p]').forEach(function (p) {
        var on = p.getAttribute('data-ax-p') === i;
        if (on && p.hidden) { p.hidden = false; p.classList.remove('is-in'); void p.offsetWidth; p.classList.add('is-in'); }
        if (!on) { p.hidden = true; p.classList.remove('is-in'); }
      });
    };
    axTabs.forEach(function (t) {
      var go = function () { setAx(t.getAttribute('data-ax')); };
      t.addEventListener('mouseenter', go); t.addEventListener('focus', go);
    });
  }

  /* Frase de la firma que se rellena palabra a palabra */
  var man = document.querySelector('.manifesto');
  if (man && !still) {
    var ws = man.querySelectorAll('[aria-hidden] span'); man.classList.add('fill');
    var tick = false;
    var paint = function () {
      tick = false; var r = man.getBoundingClientRect(), vh = window.innerHeight;
      var k = Math.max(0, Math.min(1, (vh * .82 - r.top) / (r.height + vh * .3))), n = Math.round(k * ws.length);
      ws.forEach(function (w, i) { w.classList.toggle('on', i < n); });
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(paint); } }, { passive: true });
    paint();
  }

  /* Horario en directo (hora de Madrid) */
  var st = document.querySelector('[data-status]');
  if (st) {
    try {
      var parts = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var get = function (t) { var x = parts.filter(function (p) { return p.type === t; })[0]; return x ? x.value : ''; };
      var wd = get('weekday').toLowerCase().slice(0, 2), m = (+get('hour')) * 60 + (+get('minute'));
      var days = { lu: 1, ma: 2, mi: 3, ju: 4, vi: 5 }, d = days[wd];
      var open = d && (d < 5 ? (m >= 540 && m < 870) || (m >= 960 && m < 1170) : (m >= 540 && m < 900));
      st.classList.toggle('is-open', !!open);
      st.querySelector('span').innerHTML = open ? '<strong>Abierto ahora</strong> · 982 223 053' : '<strong>Fuera de horario</strong> · déjenos su consulta';
    } catch (e) {}
  }

  /* Equipo: filtro por área */
  var tChips = document.querySelectorAll('[data-team-filter]');
  if (tChips.length) {
    var cards = document.querySelectorAll('[data-team] .tcard');
    tChips.forEach(function (c) {
      c.addEventListener('click', function () {
        var f = c.getAttribute('data-team-filter');
        tChips.forEach(function (o) { o.setAttribute('aria-pressed', String(o === c)); });
        cards.forEach(function (li) {
          var ok = f === 'all' || (' ' + li.getAttribute('data-areas') + ' ').indexOf(' ' + f + ' ') > -1;
          li.hidden = !ok; if (ok) li.classList.add('is-in');
        });
      });
    });
  }

  /* Formularios: validación en línea; envío a /api/contact y, si no está disponible, por correo */
  document.querySelectorAll('[data-form]').forEach(function (form) {
    var status = form.querySelector('.f-status');
    var check = function (f) {
      if (!f.willValidate || f.name === 'web') return false;
      var bad = !f.checkValidity();
      f.classList.toggle('is-invalid', bad);
      f.setAttribute('aria-invalid', String(bad));
      return bad;
    };
    form.addEventListener('blur', function (e) { if (e.target.matches('input, textarea')) check(e.target); }, true);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = Array.prototype.filter.call(form.elements, check);
      if (bad.length) { status.textContent = 'Revise los campos marcados y acepte el aviso legal.'; bad[0].focus(); return; }
      var d = new FormData(form), data = {};
      d.forEach(function (v, k) { data[k] = v; });
      var btn = form.querySelector('button[type=submit]');
      btn.disabled = true; status.classList.remove('is-ok'); status.textContent = 'Enviando…';
      var mailto = function () {
        var body = ['Nombre: ' + data.nombre, 'Teléfono: ' + data.telefono, 'Email: ' + (data.email || '-'), 'Área: ' + (data.area || '-'), '', data.mensaje].join('\n');
        window.location.href = 'mailto:despacho@cendanamareloabogados.com?subject=' + encodeURIComponent('Consulta web: ' + data.nombre) + '&body=' + encodeURIComponent(body);
        status.textContent = 'Se abrirá su correo para enviar la consulta. Si lo prefiere, llámenos al 982 223 053.';
      };
      fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          status.classList.add('is-ok');
          status.textContent = 'Gracias. Hemos recibido su consulta y le llamaremos en breve.';
          form.reset();
        })
        .catch(mailto)
        .then(function () { btn.disabled = false; });
    });
  });

  /* Cursor minimalista: un punto que sigue al ratón y se abre en aro sobre enlaces (sólo ratón) */
  if (finePointer && !reduce) {
    var dot = document.createElement('div');
    dot.className = 'cursor-dot';
    dot.setAttribute('aria-hidden', 'true');
    document.body.append(dot);
    doc.classList.add('has-cursor');
    var mx = 0, my = 0, pending = false;
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      doc.classList.add('cursor-on');
      doc.classList.toggle('cursor-text', !!e.target.closest('input:not([type=checkbox]), textarea, select'));
      doc.classList.toggle('cursor-link', !!e.target.closest('a, button, summary, label'));
      var lab = e.target.closest('[data-cursor]');
      if (lab) dot.setAttribute('data-label', lab.getAttribute('data-cursor'));
      doc.classList.toggle('cursor-label', !!lab);
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () { dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)'; pending = false; });
    }, { passive: true });
    doc.addEventListener('mouseleave', function () { doc.classList.remove('cursor-on'); });
  }

  /* Animaciones continuas (relevo de fotos, brillo de teselas) sólo cuando la página ya ha cargado */
  if (!reduce) window.addEventListener('load', function () { setTimeout(function () { doc.classList.add('is-live'); }, 2500); });

  /* El botón flotante se oculta mientras hay un formulario a la vista */
  var forms = document.querySelectorAll('[data-form]');
  if (hasIO && forms.length) {
    var visible = new Set();
    var fio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) visible.add(en.target); else visible.delete(en.target); });
      document.body.classList.toggle('form-in-view', visible.size > 0);
    }, { threshold: .25 });
    forms.forEach(function (f) { fio.observe(f); });
  }

  /* Herramientas de accesibilidad: preferencias guardadas en este navegador */
  var a11y = document.querySelector('[data-a11y]');
  if (a11y) {
    var KEY = 'ca-a11y', aBtn = a11y.querySelector('.a11y-btn'), panel = a11y.querySelector('.a11y-panel');
    var load = function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
    var st = load();
    var apply = function () {
      ['gray', 'contrast', 'invert', 'light', 'links', 'font'].forEach(function (k) {
        doc.classList.toggle('a11y-' + k, !!st[k]);
        var b = a11y.querySelector('[data-a11y-opt="' + k + '"]');
        if (b) b.setAttribute('aria-pressed', String(!!st[k]));
      });
      doc.style.fontSize = st.size ? (100 + st.size * 12.5) + '%' : '';
      try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
    };
    var setOpen = function (open) { aBtn.setAttribute('aria-expanded', String(open)); panel.hidden = !open; };
    aBtn.addEventListener('click', function () { setOpen(panel.hidden); });
    a11y.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-a11y-opt], button[data-a11y-act]');
      if (!b) return;
      var opt = b.getAttribute('data-a11y-opt'), act = b.getAttribute('data-a11y-act');
      if (opt) {
        st[opt] = !st[opt];
        if (opt === 'invert' && st.invert) st.light = false;
        if (opt === 'light' && st.light) st.invert = false;
      }
      if (act === 'bigger') st.size = Math.min((st.size || 0) + 1, 4);
      if (act === 'smaller') st.size = Math.max((st.size || 0) - 1, -1);
      if (act === 'reset') st = {};
      apply();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); aBtn.focus(); } });
    document.addEventListener('click', function (e) { if (!panel.hidden && !e.target.closest('[data-a11y]')) setOpen(false); });
    apply();
  }

  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
