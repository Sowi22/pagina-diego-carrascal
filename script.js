/* Dr. Diego Carrascal: interacciones del sitio. Sin librerías externas.
   Todo el contenido está en el HTML; aquí solo se anima, se compara y se arma el mensaje de WhatsApp. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const param = k => new URLSearchParams(location.search).get(k);

  /* Cabecera: fondo al bajar, se esconde al avanzar y vuelve al subir */
  const top = $('#top');
  let last = scrollY;
  const onScroll = () => {
    const y = scrollY;
    top.classList.toggle('is-solid', y > 40);
    if (Math.abs(y - last) > 6) { top.classList.toggle('is-away', y > last && y > 500 && !document.body.classList.contains('menu-open')); last = y; }
    document.body.classList.toggle('past-hero', y > innerHeight * 0.6);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Menú del celular */
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.inert = !open;
    if (open) $('a', menu).focus(); else burger.focus();
  };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false); });
  matchMedia('(min-width: 1241px)').addEventListener('change', e => { if (e.matches && document.body.classList.contains('menu-open')) setMenu(false); });
  addEventListener('pageshow', e => { if (e.persisted) { document.body.classList.remove('menu-open'); menu.inert = true; burger.setAttribute('aria-expanded', false); } });

  /* Videos de vista previa: cargan y se reproducen solo cuando se ven */
  const curve = reduce ? null : $('#curve');
  const loops = $$('video[data-loop]').filter(v => !curve || !curve.contains(v));
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) {
        if (!v.src) { v.muted = true; v.src = v.dataset.loop; }
        v.play().catch(() => {});
      } else v.pause();
    }), { rootMargin: '120px' });
    loops.forEach(v => io.observe(v));
  }

  /* Reproductor: videos propios y reels de Instagram */
  const player = $('#player'), box = $('.player-box', player);
  const openPlayer = (el, title) => {
    player.setAttribute('aria-label', title);
    box.replaceChildren(el);
    player.showModal();
  };
  player.addEventListener('close', () => box.replaceChildren());
  $('.player-x', player).addEventListener('click', () => player.close());
  player.addEventListener('click', e => { if (e.target === player) player.close(); });
  $$('[data-video]').forEach(b => b.addEventListener('click', () => {
    const v = document.createElement('video');
    Object.assign(v, { src: b.dataset.video, poster: b.dataset.poster, controls: true, playsInline: true });
    openPlayer(v, b.dataset.title);
    v.play().catch(() => {});
  }));
  $$('[data-reel]').forEach(b => b.addEventListener('click', () => {
    const f = document.createElement('iframe');
    Object.assign(f, { src: `https://www.instagram.com/reel/${b.dataset.reel}/embed/`, title: b.dataset.title, allow: 'autoplay; encrypted-media; fullscreen' });
    openPlayer(f, b.dataset.title);
  }));

  /* Paneles de "¿Qué te gustaría mejorar?" */
  const panels = $$('.panels article');
  panels.forEach(a => {
    const b = $('button', a);
    const open = () => panels.forEach(x => {
      x.classList.toggle('on', x === a);
      $('button', x).setAttribute('aria-expanded', x === a);
    });
    a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(); });
    b.addEventListener('click', open);
  });

  /* Videos en curva: se arrastra, y solo se mueve el del centro */
  if (curve) {
    const clips = $$('.clip', curve), n = clips.length;
    let now = Math.floor(n / 2), seen = false, from = null, moved = false;
    curve.classList.add('curve');
    const draw = () => {
      const small = innerWidth <= 760, r = small ? 700 : 900, step = small ? 22 : 23;
      clips.forEach((c, i) => {
        const o = (i - now + n + 2) % n - 2;
        c.style.transform = `translateZ(${r}px) rotateY(${-o * step}deg) translateZ(${-r}px)`;
        c.classList.toggle('on', !o);
        const v = $('video', c);
        if (!v) return;
        if (!o && seen) { if (!v.src) { v.muted = true; v.src = v.dataset.loop; } v.play().catch(() => {}); } else v.pause();
      });
    };
    const go = i => { now = (i + n) % n; draw(); };
    const nav = document.createElement('div');
    nav.className = 'curve-nav';
    nav.innerHTML = '<button type="button" aria-label="Video anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button><button type="button" aria-label="Video siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg></button>';
    curve.after(nav);
    nav.firstChild.addEventListener('click', () => go(now - 1));
    nav.lastChild.addEventListener('click', () => go(now + 1));
    curve.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(now + d); } });
    curve.addEventListener('pointerdown', e => { from = e.clientX; moved = false; });
    addEventListener('pointerup', e => {
      if (from === null) return;
      const d = e.clientX - from; from = null;
      if (Math.abs(d) > 40) { moved = true; go(now + (d < 0 ? 1 : -1)); }
    });
    addEventListener('pointercancel', () => { from = null; });
    curve.addEventListener('dragstart', e => e.preventDefault());
    /* Primer toque en un video lateral: lo trae al centro. En el del centro: abre el reproductor */
    curve.addEventListener('click', e => {
      const i = clips.indexOf(e.target.closest('.clip'));
      if (moved || (i >= 0 && i !== now)) { e.stopPropagation(); e.preventDefault(); if (!moved) go(i); moved = false; }
    }, true);
    curve.addEventListener('focusin', e => { const i = clips.indexOf(e.target); if (i >= 0 && i !== now && e.target.matches(':focus-visible')) go(i); });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; draw(); }).observe(curve);
    addEventListener('resize', draw);
    draw();
  }

  /* Primera cita: la línea dorada y el paso activo avanzan con el scroll */
  const rail = $('.rail');
  if (rail && !reduce) {
    const ol = $('ol', rail), li = $$('li', rail), wide = matchMedia('(min-width: 1001px)');
    let tick = 0;
    rail.classList.add('live');
    const step = () => {
      tick = 0;
      const r = (wide.matches ? rail.parentElement : ol).getBoundingClientRect();
      const p = Math.min(1, Math.max(0, wide.matches
        ? (innerHeight * 0.4 - r.top) / (r.height - innerHeight * 0.45)
        : (innerHeight * 0.72 - r.top) / r.height));
      ol.style.setProperty('--p', p);
      const now = Math.min(li.length - 1, Math.floor(p * li.length));
      li.forEach((x, i) => x.classList.toggle('on', i === now));
    };
    addEventListener('scroll', () => { tick = tick || requestAnimationFrame(step); }, { passive: true });
    addEventListener('resize', step);
    step();
  }

  /* Mensaje de WhatsApp en dos toques */
  const askBox = $('#mensaje');
  if (askBox) {
    const say = k => $(`input[name=${k}]:checked`, askBox).dataset.say;
    const link = $('.chat .btn', askBox);
    const write = () => {
      const t = `Hola, Dr. Diego. ${say('q-zona')} Me gustaría una valoración ${say('q-sede')}.`;
      $('.chat-msg', askBox).textContent = t;
      link.href = `${link.href.split('?')[0]}?text=${encodeURIComponent(t)}`;
    };
    askBox.addEventListener('change', write);
    write();
  }

  /* Antes y después: la línea acompaña el scroll hasta que la persona la toma */
  const cmps = $$('.cmp').map(el => {
    const c = { el, input: $('input', el), free: false };
    c.set = v => { el.style.setProperty('--p', v + '%'); };
    c.input.addEventListener('input', () => { c.free = true; c.set(c.input.value); });
    return c;
  });
  if (cmps.length && !reduce) {
    let tick = 0;
    const move = () => {
      tick = 0;
      cmps.forEach(c => {
        if (c.free) return;
        const r = c.el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const t = Math.min(1, Math.max(0, (innerHeight * 0.95 - r.top) / (innerHeight * 0.75)));
        const v = Math.round(88 - t * 58);
        c.input.value = v; c.set(v);
      });
    };
    addEventListener('scroll', () => { tick = tick || requestAnimationFrame(move); }, { passive: true });
    move();
  }

  /* Mapa del rostro: vale tocar un punto o cualquier parte de la cara (se elige el más cercano) */
  const face = $('.map-photo');
  if (face) {
    const pins = $$('.pin', face);
    face.addEventListener('click', e => {
      const pin = e.target.closest('.pin') || pins.map(p => {
        const r = p.getBoundingClientRect();
        return [Math.hypot(r.x + r.width / 2 - e.clientX, r.y + r.height / 2 - e.clientY), p];
      }).sort((a, b) => a[0] - b[0])[0][1];
      pins.forEach(p => p.setAttribute('aria-pressed', p === pin));
      $$('[data-out]').forEach(x => { x.hidden = x.dataset.out !== pin.dataset.zone; });
    });
  }

  /* Turismo: filtro de planes */
  const filter = $('#tourFilter');
  if (filter) filter.addEventListener('click', e => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    $$('button', filter).forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('#tours article').forEach(a => { a.hidden = b.dataset.cat !== 'todos' && !a.dataset.cats.split(' ').includes(b.dataset.cat); });
  });

  /* Agenda: arma el mensaje y abre WhatsApp. No se guarda ni se envía nada a otro lugar */
  const form = $('#book');
  if (form) {
    const f = form.elements;
    const pre = param('proc'), sede = param('sede');
    if (pre && [...f.proc.options].some(o => o.value === pre)) f.proc.value = pre;
    const radio = [...f.sede].find(r => r.value === sede);
    if (radio) radio.checked = true;
    const err = $('#e-nombre');
    const check = () => {
      const bad = !f.nombre.value.trim();
      err.textContent = bad ? 'Escribe tu nombre para saber cómo llamarte.' : '';
      f.nombre.toggleAttribute('aria-invalid', bad);
      return !bad;
    };
    f.nombre.addEventListener('input', () => { if (err.textContent) check(); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!check()) { f.nombre.focus(); return; }
      const where = { medellin: 'Medellín', apartado: 'Apartadó', virtual: 'valoración virtual' }[f.sede.value];
      const city = f.ciudad.value.trim();
      const msg = [
        `Hola Dr. Diego, soy ${f.nombre.value.trim()}${city ? `, de ${city}` : ''}.`,
        f.proc.value ? `Quiero agendar una valoración para ${f.proc.selectedOptions[0].text}.` : 'Quiero agendar una valoración.',
        `Prefiero: ${where}.`,
      ].join('\n');
      window.open(`${form.action}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    });
  }
})();
