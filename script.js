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
  const loops = $$('video[data-loop]');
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

  /* Escenas: la pantalla queda fija mientras el scroll hace avanzar el contenido */
  const scenes = reduce ? [] : $$('.scene').map(el => {
    el.classList.add('on');
    const visit = el.matches('.scene-visit');
    const items = $$(visit ? '.visit li' : 'article', el);
    const o = { el, visit, items, now: -1 };
    o.size = () => {
      o.travel = visit ? Math.max(0, $('.visit', el).scrollWidth - $('.wrap', el).clientWidth) : 0;
      o.run = visit ? Math.max(o.travel * 1.25, innerHeight * 1.5) : innerHeight * 0.95 * items.length;
      el.style.height = innerHeight + o.run + 'px';
    };
    o.go = i => scrollTo({ top: el.offsetTop + o.run * (i + 0.5) / items.length, behavior: 'smooth' });
    if (!visit) items.forEach((it, i) => {
      $('h3', it).addEventListener('click', () => o.go(i));
      it.addEventListener('focusin', e => { if (o.now !== i && e.target.matches(':focus-visible')) o.go(i); });
    });
    return o;
  });
  const clamp = v => Math.min(1, Math.max(0, v));
  const drawScenes = () => scenes.forEach(o => {
    const p = clamp(-o.el.getBoundingClientRect().top / o.run), n = o.items.length;
    const i = o.visit ? Math.round(p * (n - 1)) : Math.min(n - 1, Math.floor(p * n + 0.12));
    if (i !== o.now) { o.now = i; o.items.forEach((x, k) => x.classList.toggle('is-on', k === i)); }
    if (o.visit) {
      o.el.style.setProperty('--x', -p * o.travel + 'px');
      o.el.style.setProperty('--p', p);
    } else o.items.forEach((x, k) => { if (k) x.style.setProperty('--r1', k <= i ? 1 : 0); });
  });
  if (scenes.length) {
    let w = 0, tick = 0;
    const fit = () => { if (innerWidth === w && matchMedia('(pointer: coarse)').matches) return; w = innerWidth; scenes.forEach(o => o.size()); drawScenes(); };
    fit();
    addEventListener('resize', fit);
    addEventListener('load', () => { w = 0; fit(); });
    addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; drawScenes(); }); }, { passive: true });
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
