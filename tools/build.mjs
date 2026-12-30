// Genera todas las páginas del sitio como HTML estático.
// Uso:  node tools/build.mjs
// Los datos viven en marca.mjs, contenido.mjs y procedimientos.mjs; aquí solo están las plantillas.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, WA, PHONE, EMAIL, SLOGAN, IG, FB, MAPS, HOURS, ADDRESS } from './marca.mjs';
import { SERVICES, OTHERS, TOURS, LVL, DAYS, FAQ_PROC, FAQ_HOME, FAQ_TOUR } from './contenido.mjs';
import { PROCS } from './procedimientos.mjs';
import { schemaGraph, CLINIC_ID, TODAY } from './schema.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const waLink = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const procHref = id => `/procedimientos/${PROCS[id].slug}`;
const short = s => s.name.split(' (')[0];
const svc = id => SERVICES.find(s => s.id === id);
const hash = f => createHash('md5').update(readFileSync(join(ROOT, f))).digest('hex').slice(0, 8);
const V = { css: hash('styles.css'), js: hash('script.js') };

/* ---------------- Páginas ---------------- */

const PAGES = [
  { id: 'inicio', path: '/', file: 'index.html', label: 'Inicio', type: 'WebPage', nav: 1,
    title: 'Dr. Diego Carrascal | Medicina estética en Medellín y Apartadó',
    description: 'Medicina estética en Medellín con el Dr. Diego Carrascal: botox, rinomodelación, labios, armonización facial, Radiesse, Sculptra y láser CO₂. Mira los antes y después y agenda tu valoración.',
    faq: FAQ_HOME, body: home },
  { id: 'procedimientos', path: '/procedimientos', file: 'procedimientos.html', label: 'Procedimientos', type: 'MedicalWebPage', nav: 1,
    title: 'Procedimientos estéticos en Medellín | Dr. Diego Carrascal',
    description: 'Botox, rinomodelación sin cirugía, relleno de labios, armonización facial, bioestimulación, ojeras, alectomía, criolipólisis, terapias capilares y láser CO₂ en Medellín y Apartadó.',
    faq: FAQ_PROC, body: procedures },
  { id: 'resultados', path: '/resultados', file: 'resultados.html', label: 'Resultados', type: 'CollectionPage', nav: 1,
    title: 'Antes y después | Resultados del Dr. Diego Carrascal en Medellín',
    description: 'Antes y después de labios, rejuvenecimiento facial, rinomodelación, Ultraformer y láser CO₂ con el Dr. Diego Carrascal en Medellín. Fotos y videos de la consulta.', body: results },
  { id: 'quienes-somos', path: '/quienes-somos', file: 'quienes-somos.html', label: 'El doctor', type: 'AboutPage', nav: 1,
    title: 'Dr. Diego Carrascal | Médico estético en Medellín',
    description: 'Conoce al Dr. Diego Carrascal: médico de la Universidad del Sinú, Máster en Medicina Estética de la Universidad de Alcalá (Madrid), docente y con más de 5.000 pacientes atendidos.', body: about },
  { id: 'sedes', path: '/sedes', file: 'sedes.html', label: 'Sedes', type: 'WebPage', nav: 1,
    title: 'Sedes en Medellín y Apartadó | Dr. Diego Carrascal',
    description: `Consultorio del Dr. Diego Carrascal en Medellín (${ADDRESS}) y sede en Apartadó, Urabá. Horario, mapa, cómo llegar y valoración virtual.`, body: places },
  { id: 'turismo', path: '/turismo', file: 'turismo.html', label: 'Turismo médico', type: 'WebPage', nav: 1,
    title: 'Turismo médico en Medellín | Tratamiento estético y qué hacer',
    description: '¿Vienes de otra ciudad o país? Planea tu tratamiento estético en Medellín: valoración virtual, dónde hospedarte, itinerario de cinco días y qué hacer en la ciudad.',
    faq: FAQ_TOUR, body: tourism },
  { id: 'contacto', path: '/contacto', file: 'contacto.html', label: 'Contacto', type: 'ContactPage',
    title: 'Agenda tu valoración | Dr. Diego Carrascal, Medellín',
    description: `Agenda tu valoración con el Dr. Diego Carrascal en El Poblado, Medellín, en Apartadó o de forma virtual. WhatsApp ${PHONE}. Todos los días de 7:00 a. m. a 7:00 p. m.`, body: contact },
  { id: 'politica', path: '/politica-de-datos', file: 'politica-de-datos.html', label: 'Política de datos', type: 'WebPage',
    title: 'Política de tratamiento de datos | Dr. Diego Carrascal',
    description: 'Qué datos usa este sitio web, para qué, y cómo puedes ejercer tus derechos sobre ellos.', body: privacy },
];
const NAV = PAGES.filter(p => p.nav);

/* ---------------- Videos y casos (archivos propios del doctor) ---------------- */

const VIDEOS = {
  'labios-resultado': ['Diseño de labios', 'Una paciente muestra su cambio.'],
  rinomodelacion: ['Rinomodelación', 'El procedimiento, paso a paso.'],
  toxina: ['Toxina botulínica', 'De la valoración al resultado.'],
  'labios-consulta': ['Labios en consulta', 'Así trabaja el doctor.'],
  'laser-co2': ['Láser CO₂ en abdomen', 'Dos sesiones en cicatriz y estrías.'],
};
const PROC_VIDEOS = { botox: ['toxina'], rino: ['rinomodelacion'], labios: ['labios-resultado', 'labios-consulta'], laser: ['laser-co2'], armonizacion: ['labios-resultado'] };

const REELS = [
  ['Dekz9b2gikg', 'mitos.jpg', 'Mitos de la medicina estética'],
  ['DevSE2cA614', 'envejecimiento.jpg', 'Envejecer bien'],
  ['Ddkcx0Igkd-', 'botox-puerto-rico.jpg', 'Pacientes de Puerto Rico'],
  ['DenWkv_gDDK', 'valoracion-virtual.jpg', 'Valoración virtual'],
  ['De-nRYrFNJ5', 'equipo.jpg', 'El equipo'],
  ['C9Q2A2KupSf', 'pacientes.jpg', 'Mensaje del doctor'],
];

// Vista previa sin sonido; al tocarla se abre el video completo
const video = k => `
<button type="button" class="clip" data-video="/assets/video/${k}.mp4" data-poster="/assets/video/${k}.jpg" data-title="${VIDEOS[k][0]}">
  <img src="/assets/video/${k}.webp" alt="" width="640" height="1138">
  <video data-loop="/assets/video/${k}-loop.mp4" muted loop playsinline preload="none" width="720" height="1280" aria-hidden="true"></video>
  <span class="clip-cap"><strong>${VIDEOS[k][0]}</strong><span>${VIDEOS[k][1]}</span></span>
  <span class="play">${icon('play')}<span class="sr">Ver video con sonido</span></span>
</button>`;

const compare = (a, b, title, note, cls = '') => `
<figure class="cmp ${cls}">
  <div class="cmp-box">
    <img src="/assets/img/antes-despues/${b}.jpg" alt="${title}, después">
    <img class="cmp-a" src="/assets/img/antes-despues/${a}.jpg" alt="${title}, antes">
    <span class="cmp-l" aria-hidden="true">Antes</span><span class="cmp-r" aria-hidden="true">Después</span>
    <span class="cmp-bar" aria-hidden="true"></span>
    <input type="range" min="0" max="100" value="50" aria-label="Comparar antes y después: ${title}">
  </div>
  <figcaption><strong>${title}</strong><span>${note}</span></figcaption>
</figure>`;

function icon(n) {
  const p = {
    wa: '<path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/>',
    play: '<path fill="currentColor" d="M8 5v14l11-7z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  };
  return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${p[n]}</svg>`;
}

/* ---------------- Partes compartidas ---------------- */

const head = p => {
  const url = SITE + p.path;
  return `<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-image-preview:large, max-video-preview:-1">`}
<meta name="theme-color" content="#08090e">
<meta name="author" content="Dr. Diego Carrascal">
<meta name="geo.region" content="CO-ANT">
<meta name="geo.placename" content="Medellín">
<meta name="geo.position" content="6.1912183;-75.5769333">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_CO">
<meta property="og:site_name" content="Dr. Diego Carrascal, medicina estética">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/img/compartir.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Dr. Diego Carrascal, medicina estética">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/marca/favicon-32.png" sizes="32x32" type="image/png">
<link rel="icon" href="/assets/img/marca/favicon-512.png" sizes="512x512" type="image/png">
<link rel="apple-touch-icon" href="/assets/img/marca/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/marcellus.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/montserrat.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css?v=${V.css}">
<script src="/script.js?v=${V.js}" defer></script>
${p.noindex ? '' : `<script type="application/ld+json">
${schemaGraph(p)}
</script>`}`;
};

const navLinks = cur => NAV.map(p => `<a href="${p.path}"${p.id === cur ? ' aria-current="page"' : ''}>${p.label}</a>`).join('');
const WA_HI = waLink('Hola Dr. Diego, quiero agendar una valoración.');

const header = p => `
<a class="skip" href="#main">Saltar al contenido</a>
<header class="top" id="top">
  <a href="/" class="logo" aria-label="Dr. Diego Carrascal, inicio"><img src="/assets/img/marca/logo-horizontal-claro.png" alt="Dr. Diego Carrascal" width="900" height="201" loading="eager"></a>
  <nav class="top-nav" aria-label="Principal">${navLinks(p.id)}</nav>
  <a href="/contacto" class="btn btn-s">Agendar valoración</a>
  <button type="button" class="burger" id="burger" aria-label="Abrir menú" aria-expanded="false" aria-controls="menu"><span></span><span></span></button>
</header>
<div class="menu" id="menu" inert>
  <nav aria-label="Menú">${navLinks(p.id)}<a href="/contacto"${p.id === 'contacto' ? ' aria-current="page"' : ''}>Agendar</a></nav>
  <p><a href="${WA_HI}" target="_blank" rel="noopener">WhatsApp ${PHONE}</a><br>${HOURS}</p>
</div>`;

const closing = p => ['contacto', 'politica', 'error'].includes(p.id) ? '' : `
<section class="closing" aria-labelledby="cierre">
  <div class="wrap">
    <h2 class="big" id="cierre">Empieza con una valoración</h2>
    <div><p>El doctor mira tu caso y te dice solo lo que necesitas.</p><div class="acts"><a class="btn" href="/contacto${p.proc ? `?proc=${p.proc}` : ''}">Agendar valoración</a><a class="btn btn-o" href="${WA_HI}" target="_blank" rel="noopener">${icon('wa')} Escribir por WhatsApp</a></div></div>
  </div>
</section>`;

const footer = p => `
<footer class="foot">
  <div class="wrap foot-grid">
    <div class="foot-brand"><img src="/assets/img/marca/logo-horizontal-claro.png" alt="Dr. Diego Carrascal" width="900" height="201"><p>${SLOGAN}.</p></div>
    <nav aria-label="Procedimientos"><h2>Procedimientos</h2>${SERVICES.map(s => `<a href="${procHref(s.id)}">${PROCS[s.id].h1}</a>`).join('')}</nav>
    <nav aria-label="Sitio"><h2>El sitio</h2>${NAV.map(n => `<a href="${n.path}">${n.label}</a>`).join('')}<a href="/contacto">Contacto</a><a href="/politica-de-datos">Política de datos</a></nav>
    <address><h2>Contacto</h2><a href="${WA_HI}" target="_blank" rel="noopener">${PHONE}</a><a href="mailto:${EMAIL}">${EMAIL}</a><a href="${MAPS}" target="_blank" rel="noopener">${ADDRESS}, Medellín</a><a href="/sedes#apartado">Sede Apartadó, Urabá</a><a href="${IG}" target="_blank" rel="noopener">Instagram</a><a href="${FB}" target="_blank" rel="noopener">Facebook</a></address>
  </div>
  <p class="wrap foot-legal">© ${TODAY.slice(0, 4)} Dr. Diego Carrascal. La información de este sitio no reemplaza una valoración médica. Los resultados varían según cada paciente.</p>
</footer>
${p.id === 'contacto' ? '' : `<nav class="mbar" aria-label="Acciones rápidas"><a class="btn" href="/contacto${p.proc ? `?proc=${p.proc}` : ''}">Agendar valoración</a><a class="btn btn-o" href="${WA_HI}" target="_blank" rel="noopener" aria-label="Escribir por WhatsApp">${icon('wa')}</a></nav>`}
<dialog class="player" id="player" aria-label="Video"><button type="button" class="player-x" aria-label="Cerrar video">${icon('x')}</button><div class="player-box"></div></dialog>`;

const faqBlock = (list, title) => `
<section class="wrap faq" aria-labelledby="faq">
  <h2 class="h2" id="faq">${title}</h2>
  <div>${list.map(([q, a]) => `<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
</section>`;

const shell = p => `<!DOCTYPE html>
<html lang="es-CO">
<head>
${head(p)}
</head>
<body class="p-${p.proc ? 'proc' : p.id}">
${header(p)}
<main id="main" tabindex="-1">
${p.body(p)}
${closing(p)}
</main>
${footer(p)}
</body>
</html>
`;

/* ---------------- Inicio ---------------- */

// Puntos sobre la foto: zona, nombre accesible, tratamiento y lo que se muestra al tocarla
const MAP = [
  ['labios', 'Labios', 'labios', () => compare('labios-2-antes-ancho', 'labios-2-despues-ancho', 'Labios', 'Volumen y color.')],
  ['frente', 'Frente', 'botox', () => video('toxina')],
  ['ojos', 'Ojeras', 'ojeras'],
  ['nariz', 'Nariz', 'rino'],
  ['piel', 'Mejilla', 'bio'],
  ['contorno', 'Mandíbula', 'armonizacion', () => compare('rostro-antes-ancho', 'rostro-despues-ancho', 'Rejuvenecimiento facial', 'Un rostro más descansado.')],
  ['cabello', 'Cabello', 'capilar'],
];

const faceMap = () => `
<section class="map" aria-labelledby="mapa">
  <div class="map-photo">
    <img src="/assets/img/mapa-rostro-2.jpg" alt="Perfil de una mujer. Cada punto muestra un tratamiento">
    ${MAP.map(([z, t], i) => `<button type="button" class="pin pin-${z}" data-zone="${z}" aria-pressed="${!i}" aria-label="${t}"></button>`).join('')}
  </div>
  <div class="map-copy">
    <h2 class="h2" id="mapa">Toca el rostro</h2>
    <div class="map-out" aria-live="polite">${MAP.map(([z, , id, media], i) => `
      <article data-out="${z}"${i ? ' hidden' : ''}><div class="map-media">${media ? media() : `<img src="/assets/${svc(id).img}" alt="${esc(short(svc(id)))}">`}</div>
        <h3>${short(svc(id))}</h3><p>${svc(id).line}</p>
        <div class="acts"><a class="btn" href="/contacto?proc=${id}">Agendar valoración</a><a class="btn btn-o" href="${procHref(id)}">Saber más</a></div></article>`).join('')}
    </div>
  </div>
</section>`;

// Tres deseos con pacientes reales; debajo, los tratamientos que llevan a cada uno
const WISHES = [
  ['antes-despues/deseo-perfil', 'Tu nariz', 'La rinomodelación la perfila y armoniza sin pasar por un quirófano.', ['rino', 'alectomia']],
  ['antes-despues/deseo-labios', 'Tus labios', 'Volumen y definición, sin exagerar.', ['labios']],
  ['antes-despues/deseo-rostro', 'Tu rostro', 'Suaviza arrugas y ojeras sin perder tu expresión.', ['botox', 'ojeras', 'armonizacion', 'bio', 'laser']],
  ['srv-criolipolisis', 'Cuerpo y cabello', 'Criolipólisis para tu figura y terapias para tu cabello.', ['crio', 'capilar']],
];
const FIRST_VISIT = [
  ['Nos escribes', 'Eliges Medellín, Apartadó o valoración virtual.'],
  ['El doctor te valora', 'Te dice qué necesitas y también qué no.'],
  ['Recibes tu plan', 'Lo piensas y decides con calma.'],
  ['Te acompaña', 'Con indicaciones y seguimiento después.'],
];
const procLinks = ids => ids.map(id => `<a href="${procHref(id)}">${short(svc(id))}</a>`).join('');
const wishes = () => `
<div class="panels">${WISHES.map(([img, title, text, ids], i) => `
  <article${i ? '' : ' class="on"'}><img src="/assets/img/${img}.jpg" alt="">
    <button type="button" aria-expanded="${!i}"><h3>${title}</h3></button>
    <div class="panel-in" data-t="${title}"><p>${text}</p><p class="wish-links">${procLinks(ids)}</p></div></article>`).join('')}
</div>
<div class="acts panels-end"><a class="btn" href="/contacto">Agendar valoración</a><a class="btn btn-o" href="/procedimientos">Ver procedimientos</a></div>`;
// Mensaje de WhatsApp en dos toques: script.js cambia el texto y el enlace según lo elegido
const ASK = [['nariz', 'Mi nariz', 'Quiero mejorar mi nariz.'], ['labios', 'Mis labios', 'Quiero mejorar mis labios.'], ['ojeras', 'Mis ojeras', 'Quiero mejorar mis ojeras.'], ['arrugas', 'Mis arrugas', 'Quiero mejorar mis arrugas.'], ['no-se', 'No sé, quiero orientación', 'Quiero orientación para saber qué tratamiento me conviene.']];
const ASK_WHERE = [['medellin', 'Medellín', 'en Medellín'], ['apartado', 'Apartadó', 'en Apartadó'], ['virtual', 'Virtual', 'virtual']];
const picks = (name, title, list) => `<fieldset><legend>${title}</legend><div class="picks">${list.map(([v, t, say], i) => `<label><input type="radio" name="${name}" value="${v}" data-say="${say}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div></fieldset>`;
const askText = `Hola, Dr. Diego. ${ASK[0][2]} Me gustaría una valoración ${ASK_WHERE[0][2]}.`;
const ask = () => `
<section class="ask" id="mensaje" aria-labelledby="mensaje-t">
  <div><h2 class="h2" id="mensaje-t">Cuéntale al doctor qué quieres</h2>
    ${picks('q-zona', '¿Qué te gustaría mejorar?', ASK)}
    ${picks('q-sede', '¿Dónde prefieres?', ASK_WHERE)}</div>
  <div class="chat"><p class="chat-top"><img src="/assets/img/consulta/dr-diego.jpg" alt="">Dr. Diego Carrascal</p>
    <p class="chat-msg" aria-live="polite">${askText}</p>
    <a class="btn" href="${waLink(askText)}" target="_blank" rel="noopener">Enviar por WhatsApp</a></div>
</section>`;

function home() {
  return `
<section class="hero">
  <picture><source media="(max-width: 760px)" srcset="/assets/img/portada-doctor-movil.webp" width="900" height="1599"><img src="/assets/img/portada-doctor.webp" alt="El Dr. Diego Carrascal, de perfil, prepara una aplicación" width="1672" height="941" fetchpriority="high" loading="eager"></picture>
  <div class="wrap hero-in">
    <h1>Tu belleza, en&nbsp;manos seguras</h1>
    <div class="hero-side">
      <p>Rinomodelación, labios y rejuvenecimiento facial sin cirugía, con resultados naturales. En Medellín y Apartadó.</p>
      <div class="acts"><a class="btn" href="/contacto">Agendar valoración</a><a class="btn btn-o" href="/resultados">Ver resultados</a></div>
    </div>
  </div>
</section>

<section class="wrap creds" aria-label="Trayectoria">
  <p><strong>+10 años</strong>de experiencia clínica</p>
  <p><strong>+5.000</strong>pacientes atendidos</p>
  <p><strong>Máster</strong>en Medicina Estética, Universidad de Alcalá, Madrid</p>
  <p><strong>Docente</strong>de otros médicos</p>
</section>

<section class="wrap list" aria-labelledby="lista">
  <div class="intro"><h2 class="h2" id="lista">¿Qué te gustaría mejorar?</h2><p>Elige lo que te preocupa y mira cómo te puede ayudar el doctor.</p></div>
  ${wishes()}
</section>

<section class="reels" aria-labelledby="videos">
  <div class="wrap intro"><h2 class="h2" id="videos">Míralo en pacientes reales</h2><p>Así se ven los tratamientos en la consulta del doctor. <a href="/resultados">Ver más resultados</a></p></div>
  <div class="reel-row" id="curve" tabindex="0" role="group" aria-label="Videos de la consulta">${['labios-resultado', 'rinomodelacion', 'toxina', 'labios-consulta', 'laser-co2'].map(video).join('')}</div>
</section>

<section class="wrap bento" aria-labelledby="doctor">
  <div class="b-main"><img src="/assets/img/consulta/dr-diego.jpg" alt="Dr. Diego Carrascal con su uniforme médico">
    <div><h2 class="h3" id="doctor">El médico que enseña a otros médicos</h2><p>Forma a otros profesionales en rinomodelación, labios y armonización facial. Esa misma experiencia es la que cuida tu rostro.</p><a class="more" href="/quienes-somos">Conocer al doctor</a></div></div>
  <div class="b-pic"><img src="/assets/img/consulta/clase-demostracion.webp" alt="Demostración en vivo durante una clase" width="900" height="510"></div>
  <p class="b-num"><strong>+10</strong>años de experiencia clínica</p>
  <div class="b-gold"><p class="h3">Máster en Medicina Estética</p><p>Universidad de Alcalá, Madrid</p></div>
  <div class="b-pic"><video data-loop="/assets/video/toxina-loop.mp4" poster="/assets/video/toxina.webp" muted loop playsinline preload="none" width="640" height="1138" aria-label="El doctor atiende a una paciente"></video></div>
</section>

<div class="wrap visit">
  <section class="rail" aria-labelledby="cita">
    <h2 class="h3" id="cita">Así es tu primera cita</h2>
    <ol>${FIRST_VISIT.map(([t, x], i) => `<li${i ? '' : ' class="on"'}><h3>${t}</h3><div><p>${x}</p></div></li>`).join('')}</ol>
  </section>
  <div class="visit-main">
${ask()}
<section class="where" aria-labelledby="donde">
  <h2 class="h2" id="donde">Medellín, Apartadó o desde donde estés</h2>
  <div class="where-grid">
    <a class="where-main" href="/sedes#medellin"><img src="/assets/img/consulta/nexus-recepcion.webp" alt="Recepción del consultorio Nexus en El Poblado" width="1024" height="889"><span><strong>Medellín</strong>${ADDRESS}</span></a>
    <a href="/sedes#apartado"><strong>Apartadó</strong><span>Consulta en la región de Urabá.</span></a>
    <a href="/turismo"><strong>Desde otra ciudad o país</strong><span>Primero una valoración virtual. Luego planeamos tu viaje.</span></a>
  </div>
</section>
  </div>
</div>

${faqBlock(FAQ_HOME, 'Lo que más preguntan antes de venir')}`;
}

/* ---------------- Procedimientos ---------------- */

function procedures() {
  return `
<section class="wrap ph"><h1 class="big">Procedimientos estéticos en Medellín</h1><p>Diez tratamientos con valoración médica previa. Elige el tuyo.</p></section>
<section class="wrap cards" aria-label="Procedimientos">${SERVICES.map(s => `
  <a class="card" href="${procHref(s.id)}"><img src="/assets/${s.img}" alt="${esc(short(s))}"><div><h2>${short(s)}</h2><p>${s.line}</p><span class="tag">${PROCS[s.id].kind}</span></div></a>`).join('')}
</section>
${faceMap()}
<section class="wrap also" aria-labelledby="otros">
  <h2 class="h2" id="otros">También en la consulta</h2>
  <ul>${OTHERS.map(([id, n, t]) => `<li><strong>${n}</strong><span>${t}</span><a href="/contacto?proc=${id}">Preguntar<span class="sr"> por ${n}</span></a></li>`).join('')}</ul>
</section>
${faqBlock(FAQ_PROC, 'Lo que más nos preguntan')}`;
}

const PROC_CASES = {
  labios: () => compare('labios-2-antes', 'labios-2-despues', 'Labios', 'Volumen y color.') + compare('labios-1-antes', 'labios-1-despues', 'Labios', 'Hidratación y definición.'),
  armonizacion: () => compare('rostro-antes', 'rostro-despues', 'Rejuvenecimiento facial', 'Un rostro más descansado, con la misma expresión.'),
};

const STEPS = [
  ['Valoración médica', 'El doctor analiza tu rostro o la zona a tratar.'],
  ['Plan a tu medida', 'Te indica solo lo que realmente necesitas.'],
  ['Procedimiento', 'Lo realiza directamente el médico.'],
  ['Acompañamiento', 'Indicaciones y seguimiento después.'],
];

function procPage(s) {
  const d = PROCS[s.id];
  const path = procHref(s.id), url = SITE + path, name = short(s);
  const vids = PROC_VIDEOS[s.id] || [];
  const proof = (PROC_CASES[s.id] ? PROC_CASES[s.id]() : '') + vids.map(video).join('');
  return { id: 'procedimientos', proc: s.id, path, file: `procedimientos/${d.slug}.html`, label: d.h1, type: 'MedicalWebPage', title: d.title, description: d.description,
    faq: d.faq, crumbs: [['Inicio', '/'], ['Procedimientos', '/procedimientos'], [d.h1, path]],
    extraWebPage: { mainEntity: { '@id': `${url}#procedimiento` }, about: { '@id': `${url}#procedimiento` } },
    extraGraph: [
      { '@type': ['MedicalProcedure', d.procType], '@id': `${url}#procedimiento`, name: s.name, alternateName: d.alt, description: d.what, bodyLocation: d.body, url },
      { '@type': 'Service', '@id': `${url}#servicio`, name: d.h1, serviceType: s.name, description: d.description, provider: { '@id': CLINIC_ID },
        areaServed: [{ '@type': 'City', name: 'Medellín' }, { '@type': 'City', name: 'Apartadó' }], url, image: `${SITE}/assets/${s.img}` },
    ],
    body: () => `
<section class="wrap px">
  <div class="px-copy">
    <nav class="crumbs" aria-label="Ruta"><a href="/procedimientos">Procedimientos</a><span aria-current="page">${name}</span></nav>
    <h1 class="big">${d.h1}</h1>
    <p>${d.intro}</p>
    <div class="acts"><a class="btn" href="/contacto?proc=${s.id}">Agendar valoración</a><a class="btn btn-o" href="${waLink(`Hola Dr. Diego, quiero información sobre ${s.name} en Medellín.`)}" target="_blank" rel="noopener">${icon('wa')} Preguntar precio</a></div>
  </div>
  <img class="px-img" src="/assets/${s.img}" alt="${esc(name)} en Medellín con el Dr. Diego Carrascal" fetchpriority="high" loading="eager">
</section>

<section class="wrap facts">
  <h2 class="h2">Qué es</h2>
  <div><p class="lead">${d.what}</p>
  <dl><div><dt>Tipo</dt><dd>${d.kind}</dd></div><div><dt>Zona</dt><dd>${d.body}</dd></div><div><dt>Dónde</dt><dd>Medellín y Apartadó</dd></div></dl></div>
</section>
${proof ? `
<section class="wrap pr" aria-labelledby="ver"><h2 class="h2" id="ver">Míralo</h2><div class="pr-row">${proof}</div><p class="note">Los resultados varían según cada paciente.</p></section>` : ''}
<section class="wrap two">
  <div><h2 class="h3">Qué logras</h2><ul class="plain">${s.points.map(x => `<li>${x}</li>`).join('')}</ul></div>
  <div><h2 class="h3">Es para ti si tienes o buscas</h2><ul class="plain">${d.forWho.map(x => `<li>${x}</li>`).join('')}</ul></div>
</section>

<section class="wrap steps" aria-labelledby="pasos">
  <h2 class="h2" id="pasos">Cómo es el proceso</h2>
  <ol>${STEPS.map(([t, x]) => `<li><h3>${t}</h3><p>${x}</p></li>`).join('')}</ol>
</section>

<section class="wrap doc doc-s">
  <img src="/assets/img/consulta/dr-diego.jpg" alt="Dr. Diego Carrascal, médico estético en Medellín">
  <div><h2 class="h2">Lo hace el Dr. Diego Carrascal</h2><p>Máster en Medicina Estética de la Universidad de Alcalá, en Madrid. Más de 5.000 pacientes atendidos y docente de otros médicos.</p><a class="more" href="/quienes-somos">Conocer al doctor</a></div>
</section>

${faqBlock(d.faq, `Dudas sobre ${name[0].toLowerCase() + name.slice(1)}`)}

<section class="wrap rel" aria-labelledby="rel"><h2 class="h2" id="rel">Se complementa con</h2><div class="cards cards-3">${d.related.map(id => { const r = svc(id); return `
  <a class="card" href="${procHref(id)}"><img src="/assets/${r.img}" alt=""><div><h3>${PROCS[id].h1}</h3><p>${r.line}</p></div></a>`; }).join('')}</div></section>` };
}

/* ---------------- Resultados ---------------- */

function results() {
  const shot = (f, t, x) => `<figure><img src="/assets/img/antes-despues/${f}.jpg" alt="${t}"><figcaption><strong>${t}</strong><span>${x}</span></figcaption></figure>`;
  return `
<section class="wrap ph"><h1 class="big">Resultados</h1><p>Casos y videos de la consulta del Dr. Diego Carrascal en Medellín.</p></section>
<section class="solo-movil wrap proof" aria-label="Comparaciones">
  <div class="proof-grid">
    ${compare('rostro-antes', 'rostro-despues', 'Rejuvenecimiento facial', 'Un rostro más descansado, con la misma expresión.', 'cmp-xl')}
    ${compare('labios-2-antes', 'labios-2-despues', 'Labios', 'Volumen y color.')}
    ${compare('labios-1-antes', 'labios-1-despues', 'Labios', 'Hidratación y definición.')}
  </div>
</section>
<section class="reels" aria-labelledby="videos">
  <div class="wrap"><h2 class="h2" id="videos">Mira cada procedimiento</h2></div>
  <div class="reel-row" tabindex="0" role="group" aria-label="Videos de procedimientos">${Object.keys(VIDEOS).map(video).join('')}</div>
</section>
<section class="wrap shots" aria-labelledby="galeria">
  <h2 class="h2" id="galeria">De cerca</h2>
  <div class="shots-grid">
    ${shot('galeria-labios', 'Labios', 'Definición sin excesos.')}
    ${shot('galeria-perfil', 'Rinomodelación', 'Perfil armónico, sin cirugía.')}
    ${shot('galeria-volumen', 'Labios', 'Volumen natural.')}
    ${shot('galeria-mandibula', 'Ultraformer MPT', 'Perfilamiento de la mandíbula.')}
  </div>
  <p class="note">Los resultados varían según cada paciente. El doctor te dirá qué puedes esperar en tu caso.</p>
</section>
${instagram('Más casos en Instagram')}`;
}

const instagram = title => `
<section class="wrap ig" aria-labelledby="ig"><div class="list-head"><h2 class="h2" id="ig">${title}</h2><a class="more" href="${IG}" target="_blank" rel="noopener">Seguir a @drdiegocarrascal</a></div>
  <div class="ig-row">${REELS.map(([id, img, t]) => `<button type="button" data-reel="${id}" data-title="${t}"><img src="/assets/img/videos/${img}" alt=""><span>${t}</span></button>`).join('')}</div>
</section>`;

/* ---------------- El doctor ---------------- */

function about() {
  return `
<section class="wrap px px-doc">
  <div class="px-copy"><h1 class="big">Dr. Diego Carrascal</h1><p>Médico estético en Medellín y Apartadó. Creo en cambios que se perciben, no se imponen.</p><div class="acts"><a class="btn" href="/contacto">Agendar con el doctor</a></div></div>
  <img class="px-img" src="/assets/img/dr-diego-carrascal-retrato.jpg" alt="Retrato del Dr. Diego Carrascal" fetchpriority="high" loading="eager">
</section>
<section class="wrap facts" aria-labelledby="formacion">
  <h2 class="h2" id="formacion">Su formación</h2>
  <ol class="cv"><li><strong>Médico</strong><span>Universidad del Sinú, Colombia</span></li><li><strong>Máster en Medicina Estética</strong><span>Universidad de Alcalá, Madrid</span></li><li><strong>Diplomado en Medicina Estética</strong><span>FUCS, Bogotá</span></li><li><strong>Docente</strong><span>Enseña técnicas de medicina estética a otros médicos</span></li></ol>
</section>
<section class="phil"><img src="/assets/img/consulta/equipo.webp" alt="El Dr. Diego Carrascal revisa un caso con su equipo" width="1600" height="900"><div class="wrap"><blockquote><p>La verdadera exclusividad no está en cambiar la apariencia, sino en potenciar la esencia natural.</p></blockquote></div></section>
<section class="wrap steps" aria-labelledby="pasos"><h2 class="h2" id="pasos">Cómo te acompaña</h2><ol>${STEPS.map(([t, x]) => `<li><h3>${t}</h3><p>${x}</p></li>`).join('')}</ol></section>
<section class="wrap doc doc-r"><img src="/assets/img/consulta/doctor-consultorio.jpg" alt="El Dr. Diego Carrascal en su consultorio" width="360" height="640"><div><h2 class="h2">Otros médicos aprenden con él</h2><p>Además de su consulta, el doctor dirige Nexus Medical Academy, donde forma a médicos en rinomodelación, labios y armonización facial.</p><a class="more" href="https://www.nexusmedicalacademy.com/" target="_blank" rel="noopener">Ver la academia</a></div></section>
${instagram('Escúchalo a él')}`;
}

/* ---------------- Sedes ---------------- */

function places() {
  return `
<section class="wrap ph"><h1 class="big">Medellín y Apartadó</h1><p>Dos sedes y una opción virtual si estás lejos.</p></section>
<section class="wrap place" id="medellin">
  <div class="place-pic"><video data-loop="/assets/video/recepcion-loop.mp4" poster="/assets/video/recepcion-loop.webp" muted loop playsinline preload="none" width="720" height="940" aria-label="Recepción del consultorio en Medellín"></video></div>
  <div><h2 class="h2">Medellín, El Poblado</h2><p>Consultorio en Nexus Medicina Estética.</p>
    <dl><div><dt>Dirección</dt><dd>${ADDRESS}</dd></div><div><dt>Horario</dt><dd>${HOURS}</dd></div><div><dt>WhatsApp</dt><dd><a href="${WA_HI}" target="_blank" rel="noopener">${PHONE}</a></dd></div></dl>
    <div class="acts"><a class="btn" href="/contacto?sede=medellin">Agendar en Medellín</a><a class="btn btn-o" href="${MAPS}" target="_blank" rel="noopener">Cómo llegar</a></div></div>
</section>
<section class="wrap map-embed"><iframe title="Mapa del consultorio en Medellín" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=Edificio+Xerox,+Cra.+43A+%2315+Sur+15,+Medell%C3%ADn,+Antioquia&amp;output=embed"></iframe></section>
<section class="wrap two two-line">
  <div id="apartado"><h2 class="h2">Apartadó, Urabá</h2><p>El doctor también atiende en la región. Escríbenos para conocer la dirección y las próximas fechas.</p><a class="btn btn-o" href="/contacto?sede=apartado">Agendar en Apartadó</a></div>
  <div id="virtual"><h2 class="h2">Valoración virtual</h2><p>¿Estás en otra ciudad o país? El doctor revisa tu caso antes de que viajes.</p><a class="btn btn-o" href="/contacto?sede=virtual">Pedir valoración virtual</a></div>
</section>`;
}

/* ---------------- Turismo ---------------- */

const TRIP = [
  ['Escríbenos', 'Cuéntanos qué tratamiento te interesa y tus fechas.'],
  ['Valoración virtual', 'El doctor revisa tu caso antes de tu llegada.'],
  ['Tu tratamiento', 'En el consultorio de El Poblado.'],
  ['Recupérate y disfruta', 'El doctor te dice qué planes puedes hacer y cuándo.'],
];

function tourism() {
  return `
<section class="ph-pic"><img src="/assets/img/turismo/medellin-noche.jpg" alt="Medellín iluminada de noche desde las montañas" fetchpriority="high" loading="eager"><div class="wrap"><h1 class="big">Turismo médico en Medellín</h1><p>Tu tratamiento con el Dr. Diego Carrascal y una ciudad que enamora.</p><div class="acts"><a class="btn" href="/contacto?sede=virtual">Planear mi viaje</a></div></div></section>
<section class="wrap steps" aria-labelledby="viaje"><h2 class="h2" id="viaje">Así planeas tu viaje</h2><ol>${TRIP.map(([t, x]) => `<li><h3>${t}</h3><p>${x}</p></li>`).join('')}</ol></section>
<section class="wrap" aria-labelledby="hacer">
  <div class="list-head"><h2 class="h2" id="hacer">Qué hacer en Medellín</h2><div class="chips" id="tourFilter" role="group" aria-label="Filtrar planes"><button type="button" data-cat="todos" aria-pressed="true">Todos</button><button type="button" data-cat="suave" aria-pressed="false">Planes suaves</button><button type="button" data-cat="cultura" aria-pressed="false">Cultura</button><button type="button" data-cat="naturaleza" aria-pressed="false">Naturaleza</button><button type="button" data-cat="escapada" aria-pressed="false">Escapadas</button></div></div>
  <div class="tours" id="tours">${TOURS.map(t => `
    <article data-cats="${t.cats.join(' ')}"><img src="/assets/img/turismo/${t.img}" alt="${esc(t.name)}"><h3>${t.name}</h3><p>${t.text}</p><p class="tag">${LVL[t.lvl]}. ${t.time}</p></article>`).join('')}
  </div>
</section>
<section class="wrap" aria-labelledby="dias"><h2 class="h2" id="dias">Cinco días, a tu ritmo</h2>
  <ol class="days">${DAYS.map((d, i) => `<li><img src="/assets/img/turismo/${d.img}" alt=""><h3>Día ${i + 1}: ${d.t.toLowerCase()}</h3><ul>${d.items.map(x => `<li>${x}</li>`).join('')}</ul></li>`).join('')}</ol>
  <p class="note">Es un ejemplo. Tu plan real depende del procedimiento y de las indicaciones del doctor.</p>
</section>
${faqBlock(FAQ_TOUR, 'Antes de viajar')}
<p class="wrap note">Fotografías de Medellín y Antioquia: Unsplash.</p>`;
}

/* ---------------- Contacto ---------------- */

function contact() {
  const opt = (id, n) => `<option value="${id}">${n}</option>`;
  const sede = (v, t, x) => `<label><input type="radio" name="sede" value="${v}"${v === 'medellin' ? ' checked' : ''}><span><strong>${t}</strong>${x}</span></label>`;
  return `
<section class="wrap book">
  <div class="book-copy"><h1 class="big">Agenda tu valoración</h1><p>Llena tres datos y se abre WhatsApp con tu mensaje listo.</p>
    <dl><div><dt>WhatsApp</dt><dd><a href="${WA_HI}" target="_blank" rel="noopener">${PHONE}</a></dd></div><div><dt>Horario</dt><dd>${HOURS}</dd></div><div><dt>Correo</dt><dd><a href="mailto:${EMAIL}">${EMAIL}</a></dd></div><div><dt>Consultorio</dt><dd><a href="/sedes">${ADDRESS}, Medellín</a></dd></div></dl></div>
  <form id="book" novalidate action="https://wa.me/${WA}" method="get" target="_blank">
    <label class="f">¿Qué te gustaría hacerte?<select name="proc"><option value="">Aún no sé, quiero una valoración</option>${SERVICES.map(s => opt(s.id, short(s))).join('')}${OTHERS.map(([id, n]) => opt(id, n)).join('')}</select></label>
    <label class="f">Tu nombre<input name="nombre" autocomplete="name" maxlength="80" required aria-describedby="e-nombre"></label><p class="err" id="e-nombre" role="alert"></p>
    <label class="f">Tu ciudad<input name="ciudad" autocomplete="address-level2" maxlength="80"></label>
    <fieldset><legend>¿Dónde prefieres tu cita?</legend>${sede('medellin', 'Medellín', 'El Poblado')}${sede('apartado', 'Apartadó', 'Urabá')}${sede('virtual', 'Virtual', 'Estoy lejos')}</fieldset>
    <button class="btn" type="submit">${icon('wa')} Enviar por WhatsApp</button>
    <p class="note">Este sitio no guarda tus datos. Lee la <a href="/politica-de-datos">política de datos</a>.</p>
  </form>
</section>
<section class="wrap steps" aria-labelledby="pasos"><h2 class="h2" id="pasos">Qué pasa después</h2><ol>${STEPS.map(([t, x]) => `<li><h3>${t}</h3><p>${x}</p></li>`).join('')}</ol></section>`;
}

/* ---------------- Política de datos y 404 ---------------- */

function privacy() {
  return `
<section class="wrap prose"><h1 class="big">Política de tratamiento de datos</h1>
<p>Esta página explica qué pasa con tus datos cuando usas este sitio web, de acuerdo con la Ley 1581 de 2012 de Colombia.</p>
<h2>Qué datos usamos</h2><p>El formulario de contacto pide el procedimiento que te interesa, tu nombre, tu ciudad y la sede. El sitio no guarda esa información: tu navegador arma un mensaje y lo abre en WhatsApp. Tú decides si lo envías.</p>
<h2>Para qué los usamos</h2><p>Cuando nos escribes, usamos tus datos para responderte, agendar tu valoración y darte seguimiento. No los vendemos.</p>
<h2>Datos de salud</h2><p>Los datos de salud son sensibles y no estás obligado a compartirlos por mensaje. Puedes contarle tu historia clínica al doctor directamente en la valoración.</p>
<h2>Servicios de terceros</h2><p>El sitio enlaza a WhatsApp, y puede mostrar un mapa de Google y videos de Instagram. Los videos de Instagram solo cargan cuando los abres. Cada servicio tiene su propia política.</p>
<h2>Tus derechos</h2><p>Puedes conocer, actualizar, corregir o pedir que eliminemos tus datos, y retirar tu autorización. Escribe a <a href="mailto:${EMAIL}">${EMAIL}</a>. También puedes acudir a la Superintendencia de Industria y Comercio.</p>
<h2>Responsable</h2><p>Dr. Diego Carrascal, ${ADDRESS}, Medellín, Colombia. Teléfono ${PHONE}.</p></section>`;
}

const notFound = { id: 'error', path: '/404', file: '404.html', noindex: true, title: 'Página no encontrada | Dr. Diego Carrascal', description: 'La página que buscas no existe.',
  body: () => `<section class="wrap ph ph-tall"><h1 class="big">Esta página no existe</h1><p>Quizás cambió de lugar. Aquí puedes seguir.</p><div class="acts"><a class="btn" href="/procedimientos">Ver procedimientos</a><a class="btn btn-o" href="/">Ir al inicio</a></div></section>` };

/* ---------------- Imágenes: medidas reales y carga diferida ---------------- */

const dims = new Map();
function imgSize(src) {
  if (dims.has(src)) return dims.get(src);
  const fp = join(ROOT, src);
  if (!existsSync(fp)) throw new Error('Falta la imagen ' + src);
  const b = readFileSync(fp);
  let d = null;
  if (b[0] === 0x89) d = [b.readUInt32BE(16), b.readUInt32BE(20)];
  else if (b[0] === 0xff) {
    for (let o = 2; o < b.length;) {
      if (b[o] !== 0xff) { o++; continue; }
      const m = b[o + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) { d = [b.readUInt16BE(o + 7), b.readUInt16BE(o + 5)]; break; }
      o += 2 + b.readUInt16BE(o + 2);
    }
  }
  dims.set(src, d);
  return d;
}
const polish = html => {
  for (const [, u] of html.matchAll(/(?:src|srcset|poster|data-loop|data-video|data-poster)="(\/assets\/[^"]+)"/g)) if (!existsSync(join(ROOT, u))) throw new Error('Falta ' + u);
  return html.replace(/<img\b([^>]*?)>/g, (tag, a) => {
    const src = (a.match(/\ssrc="([^"]+)"/) || [])[1];
    if (!/\swidth=/.test(a)) { const d = imgSize(src); if (d) a += ` width="${d[0]}" height="${d[1]}"`; }
    if (!/\sloading=/.test(a)) a += ' loading="lazy"';
    const ligera = src.replace(/\.jpg$/, '.webp');
    if (ligera !== src && existsSync(join(ROOT, ligera))) a = a.replace(src, ligera);
    return `<img${a} decoding="async">`;
  });
};

/* ---------------- Escritura ---------------- */

mkdirSync(join(ROOT, 'procedimientos'), { recursive: true });
const ALL = [...PAGES, ...SERVICES.map(procPage)];
for (const p of [...ALL, notFound]) writeFileSync(join(ROOT, p.file), polish(shell(p)));

writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ALL.map(p => `  <url><loc>${SITE}${p.path}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}
</urlset>
`);

// Resumen para asistentes de IA (GEO)
writeFileSync(join(ROOT, 'llms.txt'), `# Dr. Diego Carrascal, medicina estética

> Consulta de medicina estética del Dr. Diego Carrascal en El Poblado, Medellín (Colombia), con sede también en Apartadó (Urabá). Enfoque en armonización facial y resultados naturales. Lema: "${SLOGAN}".

## Datos clave
- Médico: Dr. Diego Carrascal. Médico de la Universidad del Sinú; Máster en Medicina Estética, Universidad de Alcalá (Madrid, España); Diplomado en Medicina Estética, FUCS (Bogotá). Docente de técnicas de medicina estética.
- Experiencia: más de 10 años y más de 5.000 pacientes atendidos.
- Sede Medellín: ${ADDRESS}, Medellín, Antioquia, Colombia (Nexus Medicina Estética).
- Sede Apartadó: región de Urabá, Antioquia. Dirección y fechas por WhatsApp.
- Valoración virtual para pacientes de otras ciudades y países.
- Horario: ${HOURS}
- WhatsApp y teléfono: ${PHONE}
- Correo: ${EMAIL}
- Instagram: ${IG}
- Cómo agendar: ${SITE}/contacto. Todo tratamiento inicia con una valoración médica.

## Procedimientos en Medellín
${SERVICES.map(s => `- [${PROCS[s.id].h1}](${SITE}${procHref(s.id)}): ${PROCS[s.id].what}`).join('\n')}
${OTHERS.map(([, n, t]) => `- ${n}: ${t}`).join('\n')}

## Páginas
${PAGES.map(p => `- [${p.label}](${SITE}${p.path}): ${p.description}`).join('\n')}

## Preguntas frecuentes
${[...new Map([...FAQ_HOME, ...FAQ_PROC, ...FAQ_TOUR])].map(([q, a]) => `- **${q}** ${a}`).join('\n')}
`);
console.log(`✓ ${ALL.length + 1} páginas, sitemap.xml y llms.txt`);
