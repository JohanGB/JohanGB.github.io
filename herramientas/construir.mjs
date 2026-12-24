// Genera el sitio estático a partir de datos/sitio.json y datos/proyectos.json.
// Uso: node herramientas/construir.mjs   (sin dependencias; Node 18+)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { historia, probar, resultados, HISTORIAS, PROBAR } from '../historias/historia.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = f => JSON.parse(fs.readFileSync(path.join(RAIZ, f), 'utf8'));
const S = leer('datos/sitio.json');
const P = leer('datos/proyectos.json').proyectos;
const C = leer('datos/campos.json').grupos;
const LAM = leer('datos/laminas.json');
const RES = { historias: leer('datos/historias.json'), resultados: leer('datos/resultados.json') };   // gráficas de resultados (herramientas/datos_probar.py)
const H = RES.historias;   // cifras de las historias (herramientas/datos_historias.py)
const IDIOMAS = ['es', 'en'];
const HOY = new Date().toISOString().slice(0, 10);

// ---------- utilidades ----------
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const t = (x, l) => (x && typeof x === 'object' && !Array.isArray(x) ? x[l] : x);
// "pruebas" admite un número o un texto por idioma ({"es": "más de 400", "en": "400+"}).
// "ci": false en un proyecto cambia la etiqueta de pruebas (sin CI no se puede decir "en CI").
const demo = (p, l) => (l === 'en' && p.enlaces.demo_en) || p.enlaces.demo;
const etqPruebas = (p, l) => (p.ci === false ? L[l].pruebasLocal : L[l].pruebas);
const escribir = (rel, html) => {
  const f = path.join(RAIZ, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
};
const ruta = (l, slug) => (l === 'es' ? (slug ? `/proyectos/${slug}.html` : '/') : (slug ? `/en/projects/${slug}.html` : '/en/'));
const archivo = (l, slug) => (l === 'es' ? (slug ? `proyectos/${slug}.html` : 'index.html') : (slug ? `en/projects/${slug}.html` : 'en/index.html'));

const L = {
  es: {
    campo: { titulo: 'Campos del modelo estándar', fermion: 'Fermión', boson: 'Bosón', espin: 'espín', masa: 'masa',
      ayuda: 'Elige hasta cuatro campos y compara cómo oscila la misma onda en cada uno: a mayor masa, más rápido.', grafica: 'Oscilación en el tiempo',
      parar: 'Pausar', mover: 'Reanudar',
      pie: 'Cada malla es un corte del espacio con un campo encima; una partícula es una ondulación que viaja por él. Modelo escalar simplificado (ω² = k² + m²), con la masa en escala logarítmica.' },
    saltar: 'Saltar al contenido', nav: 'Navegación principal', proyectos: 'Proyectos', metodo: 'Cómo trabajo', investigacion: 'Investigación',
    experiencia: 'Experiencia', contacto: 'Contacto', idioma: 'Idioma', temaOscuro: 'Cambiar a tema oscuro', temaClaro: 'Cambiar a tema claro',
    cv: 'Descargar CV', cvOtro: 'CV en inglés', escribir: 'Escribirme', pista: 'Elige una portada para leer su historia. Debajo está la ficha de cada proyecto: cada cifra lleva una nota al margen con su fuente y su método. El número de color junto a la cifra lleva a su nota.',
    fuente: 'Fuente', metodoK: 'Método', verRepo: 'Ver en el repositorio', pruebas: 'pruebas en CI', pruebasLocal: 'pruebas locales', codigo: 'Código', demo: 'Página publicada', datosPub: 'Datos publicados',
    comoSeHizo: 'Ver la historia', proyectosNota: 'Cada proyecto responde una pregunta concreta. Su cifra principal lleva al margen la fuente y el método.',
    metodoNota: 'Los mismos cuatro pasos en cada proyecto, para que cualquiera pueda repetir el resultado.', ejemplo: 'Dónde se ve',
    investigacionNota: 'Antes de los datos de negocio, la física: simulación, estadística y contraste con datos experimentales.',
    verCodigo: 'Ver el código de la tesis', experienciaNota: 'Trayectoria breve; el detalle completo está en el CV.',
    certificaciones: 'Certificaciones', herramientas: 'Herramientas', personal: 'Fuera del trabajo',
    contactoTitulo: 'Hablemos de datos que se puedan auditar.', contactoNota: 'Abierto a roles actuariales y de datos en seguros y banca, en Bogotá o remoto.',
    inicio: 'Inicio', problema: 'Problema', datos: 'Datos', metodoC: 'Método', validacion: 'Validación', limitaciones: 'Limitaciones',
    usoIA: 'Uso de IA documentado en este proyecto', otros: 'Otros proyectos', volver: 'Todos los proyectos', resultado: 'Resultado principal',
    comprobado: 'Cómo se comprobó', demoNota: '', locale: 'es_CO', noEncontrada: 'Página no encontrada', noEncontradaTexto: 'La dirección no existe o cambió.',
    linkedin: 'LinkedIn', github: 'GitHub', correo: 'Correo'
  },
  en: {
    campo: { titulo: 'Standard Model fields', fermion: 'Fermion', boson: 'Boson', espin: 'spin', masa: 'mass',
      ayuda: 'Pick up to four fields and compare how the same wave oscillates in each: the greater the mass, the faster.', grafica: 'Oscillation over time',
      parar: 'Pause', mover: 'Resume',
      pie: 'Each mesh is a slice of space with one field on it; a particle is a ripple travelling through that field. Simplified scalar model (ω² = k² + m²), with mass on a logarithmic scale.' },
    saltar: 'Skip to content', nav: 'Main navigation', proyectos: 'Projects', metodo: 'How I work', investigacion: 'Research',
    experiencia: 'Experience', contacto: 'Contact', idioma: 'Language', temaOscuro: 'Switch to dark theme', temaClaro: 'Switch to light theme',
    cv: 'Download CV', cvOtro: 'CV in Spanish', escribir: 'Email me', pista: 'Pick a cover to read its story. Below is each project’s record: every number carries a margin note with its source and method. The coloured number next to it jumps to the note.',
    fuente: 'Source', metodoK: 'Method', verRepo: 'See it in the repository', pruebas: 'tests passing in CI', pruebasLocal: 'tests passing locally', codigo: 'Code', demo: 'Published page', datosPub: 'Published data',
    comoSeHizo: 'See the story', proyectosNota: 'Each project answers one concrete question. Its main number carries its source and method in the margin.',
    metodoNota: 'The same four steps in every project, so anyone can reproduce the result.', ejemplo: 'Where to see it',
    investigacionNota: 'Before business data, physics: simulation, statistics and comparison against experimental data.',
    verCodigo: 'See the thesis code', experienciaNota: 'A short track record; the full detail is in the CV.',
    certificaciones: 'Certifications', herramientas: 'Tools', personal: 'Outside work',
    contactoTitulo: "Let's talk about data that can be audited.", contactoNota: 'Open to actuarial and data roles in insurance and banking, in Bogotá or remote.',
    inicio: 'Home', problema: 'Problem', datos: 'Data', metodoC: 'Method', validacion: 'Validation', limitaciones: 'Limitations',
    usoIA: 'AI usage documented in this project', otros: 'Other projects', volver: 'All projects', resultado: 'Main result',
    comprobado: 'How it was checked', locale: 'en_US', noEncontrada: 'Page not found', noEncontradaTexto: 'This address does not exist or has moved.',
    linkedin: 'LinkedIn', github: 'GitHub', correo: 'Email'
  }
};

const ICONO = {
  bajar: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M8 2v8m0 0L4.5 6.5M8 10l3.5-3.5M3 13.5h10" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  correo: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2" y="3.5" width="12" height="9" rx="1.5"/><path d="M2.5 4.5 8 9l5.5-4.5" stroke-linejoin="round"/></svg>',
  luna: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7Z" stroke-linejoin="round"/></svg>'
};

// ---------- componentes ----------
let idNota = 0;
// Una cifra con su llamada numerada y su nota al margen (fuente, método y enlace al repositorio).
function cifraConNota(m, l, enlace) {
  const n = ++idNota;
  const unidad = t(m.unidad, l);
  const figura = `<span class="cifra num">${esc(t(m.valor, l))}<small>${esc(unidad)}</small><a class="llamada" href="#nota-${n}" id="llamada-${n}" aria-label="${l === 'es' ? 'Nota' : 'Note'} ${n}: ${esc(L[l].fuente).toLowerCase()} ${l === 'es' ? 'y' : 'and'} ${esc(L[l].metodoK).toLowerCase()}">${n}</a></span>`;
  const nota = `<aside class="nota" id="nota-${n}" aria-label="${l === 'es' ? 'Nota' : 'Note'} ${n}"><span class="nota__n">${n}</span><p><i>${L[l].fuente}.</i> ${esc(t(m.fuente, l))}</p><p><i>${L[l].metodoK}.</i> ${esc(t(m.metodo, l))}</p>`
    + (enlace ? `<a href="${esc(enlace)}">${L[l].verRepo}</a>` : '') + `</aside>`;
  return { figura, nota };
}

function cabeza(l, { titulo, descripcion, slug, tipo = 'website', imagen }) {
  const url = S.url + ruta(l, slug);
  const og = imagen || `${S.url}/assets/img/og-${l}.png`;
  const alt = IDIOMAS.map(x => `<link rel="alternate" hreflang="${x}" href="${S.url + ruta(x, slug)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${S.url + ruta('es', slug)}">`;
  const persona = !slug ? `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Person', name: S.nombre, url: S.url + ruta(l), email: `mailto:${S.contacto.correo}`,
    jobTitle: l === 'es' ? 'Físico y analista de datos' : 'Physicist and data analyst',
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Universidad de los Andes' },
    address: { '@type': 'PostalAddress', addressLocality: 'Bogotá', addressCountry: 'CO' },
    sameAs: [S.contacto.github, S.contacto.linkedin]
  })}</script>` : '';
  return `<!DOCTYPE html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
<meta name="author" content="${esc(S.nombre)}">
<link rel="canonical" href="${url}">
${alt}
<meta property="og:type" content="${tipo}">
<meta property="og:site_name" content="${esc(S.nombreCorto)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="${imagen ? 1600 : 1200}">
<meta property="og:image:height" content="${imagen ? 840 : 630}">
<meta property="og:image:alt" content="${esc(titulo)}">
<meta property="og:locale" content="${L[l].locale}">
<meta property="og:locale:alternate" content="${L[l === 'es' ? 'en' : 'es'].locale}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(titulo)}">
<meta name="twitter:description" content="${esc(descripcion)}">
<meta name="twitter:image" content="${og}">
<meta name="theme-color" content="#07080D">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/ibmplexsans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/fuentes.css">
<link rel="stylesheet" href="/assets/css/sitio.css">
<link rel="stylesheet" href="/assets/css/historias.css">
<script>try{var t=localStorage.getItem('tema');if(t==='light')document.documentElement.setAttribute('data-theme',t)}catch(e){}</script>
${persona}
</head>
<body>
<a class="saltar" href="#contenido">${L[l].saltar}</a>`;
}

function barra(l, slug, anclasAbsolutas = false) {
  const base = ruta(l);
  const ancla = a => (slug || anclasAbsolutas ? `${base}#${a}` : `#${a}`);
  return `<header class="barra">
  <div class="contenedor barra__in">
    <a class="barra__marca" href="${base}">${esc(S.nombreCorto)}</a>
    <nav class="barra__nav" aria-label="${L[l].nav}">
      <a href="${ancla('proyectos')}">${L[l].proyectos}</a><a href="${ancla('metodo')}">${L[l].metodo}</a><a href="${ancla('investigacion')}">${L[l].investigacion}</a><a href="${ancla('experiencia')}">${L[l].experiencia}</a><a href="${ancla('contacto')}">${L[l].contacto}</a>
    </nav>
    <div class="controles">
      <div class="seg" role="group" aria-label="${L[l].idioma}">${IDIOMAS.map(x => `<a href="${ruta(x, slug)}" hreflang="${x}" lang="${x}" data-idioma="${x}"${x === l ? ' aria-current="true"' : ''}>${x.toUpperCase()}</a>`).join('')}</div>
      <button class="icono-btn" type="button" data-tema data-etiqueta-oscuro="${L[l].temaOscuro}" data-etiqueta-claro="${L[l].temaClaro}" aria-label="${L[l].temaOscuro}" aria-pressed="false">${ICONO.luna}</button>
    </div>
  </div>
</header>`;
}

function pie(l, conCampo = false) {
  return `${conCampo ? franja(l, 'otono') : ''}<footer class="pie">
  <div class="contenedor">
    <p>${esc(S.ia[l])}</p>
    <p>© ${new Date().getFullYear()} ${esc(S.nombre)} · <a href="${S.contacto.github}/JohanGB.github.io">${l === 'es' ? 'Código de este sitio' : 'Source of this site'}</a></p>${conCampo ? `
    <p class="pie__creditos">${LAM.creditos[l]}</p>` : ''}
  </div>
</footer>
<script src="/assets/js/sitio.js" defer></script>${conCampo ? '\n<script src="/assets/js/campo.js" defer></script>\n<script src="/assets/js/datos-laminas.js" defer></script>\n<script src="/assets/js/laminas.js" defer></script>' : '\n<script src="/assets/js/laminas.js" defer></script>'}
<script src="/assets/js/probar.js" defer></script>
</body>
</html>
`;
}

function obra(p, l) {
  const det = ruta(l, p.slug);
  const { figura, nota } = cifraConNota(p.metrica, l, p.enlaces?.codigo);
  return `<li class="obra pliego" id="${p.slug}">
  <div class="pliego__texto">
    <h3 class="obra__nombre"><a href="${det}">${esc(t(p.nombre, l))}</a></h3>
    <p class="obra__pregunta">${esc(t(p.pregunta, l))}</p>
    <div class="obra__resultado">${figura}<p>${esc(t(p.metrica.etiqueta, l))}</p></div>
    <p class="obra__pie"><a href="${det}">${L[l].comoSeHizo}</a>${p.enlaces?.codigo ? `<a href="${p.enlaces.codigo}">${L[l].codigo}</a>` : ''}${p.enlaces?.demo ? `<a href="${demo(p, l)}">${L[l].demo}</a>` : ''}${p.enlaces?.datos ? `<a href="${p.enlaces.datos}">${L[l].datosPub}</a>` : ''}<span><span class="num">${esc(t(p.pruebas, l))}</span> ${etqPruebas(p, l)}</span></p>
  </div>${lamina(LAM.proyectos[p.slug], l)}
  ${nota}
</li>`;
}

// Láminas de física (assets/js/laminas.js): junto a cada proyecto o en franja entre secciones.
const lamina = (x, l, pausa) => (x ? `
  <figure class="lamina"><canvas data-lamina="${x.id}" aria-hidden="true"></canvas><figcaption><b>${esc(x.nombre[l])}.</b> ${esc(x.texto[l])}${pausa ? ` <button type="button" class="lamina__pausa" data-pausa-lamina data-parar="${L[l].campo.parar}" data-mover="${L[l].campo.mover}" hidden></button>` : ''}</figcaption></figure>` : '');
const franja = (l, id) => {
  const x = LAM.franjas[id];
  return `  <figure class="franja${x.noche ? ' franja--noche' : ''}${x.alta ? ' franja--alta' : ''}${x.baja ? ' franja--baja' : ''}"><canvas data-lamina="${id}" data-franja${x.noche ? ' data-noche' : ''} aria-hidden="true"></canvas><figcaption class="contenedor"><p><b>${esc(x.nombre[l])}.</b> ${esc(x.texto[l])}</p></figcaption></figure>
`;
};

// Selector de los 17 campos del modelo estándar (solo se muestra si assets/js/campo.js arranca).
function panelCampos(l) {
  const x = L[l].campo;
  const num = s => (l === 'es' ? s : s.replace(',', '.'));
  const boton = (g, c) => {
    const detalle = `${x[g.tipo]} · ${x.espin} ${c.espin ?? g.espin} · ${x.masa} ${num(c.masa)}`;
    return `<button type="button" class="campo__b" data-familia="${g.id}" data-tipo="${g.tipo}" data-m="${c.m}" data-nombre="${esc(c.nombre[l])}" data-detalle="${esc(detalle)}" aria-label="${esc(c.nombre[l])}" aria-pressed="false"${c.inicial ? ' data-inicial' : ''}>${c.s}${c.sub ? `<sub>${c.sub}</sub>` : ''}</button>`;
  };
  return `      <div class="campo__panel" role="group" aria-label="${x.titulo}">
        <div class="campo__grupos">
${C.map(g => `          <div class="campo__grupo" data-familia="${g.id}"><p>${g.nombre[l]}</p><div>${g.campos.map(c => boton(g, c)).join('')}</div></div>`).join('\n')}
        </div>
        <div class="campo__guia"><p>${x.ayuda}</p><button type="button" class="btn" data-pausa data-parar="${x.parar}" data-mover="${x.mover}">${x.parar}</button></div>
        <ul class="filas" data-filas data-grafica="${x.grafica}"></ul>
        <p class="campo__pie">${x.pie}</p>
      </div>`;
}

// ---------- páginas ----------
function inicio(l) {
  idNota = 0;
  const otro = l === 'es' ? 'en' : 'es';
  let h = cabeza(l, { titulo: S.titulo[l], descripcion: S.descripcion[l] }) + barra(l);
  h += `
<main id="contenido">
  <section class="campo" aria-labelledby="titular" data-campo>
    <canvas class="lienzo" aria-hidden="true"></canvas>
    <div class="contenedor campo__in">
      <div class="campo__texto">
        <p class="portada__nombre"><b>${esc(S.nombre)}</b>. ${esc(S.rol[l])}</p>
        <h1 class="portada__titular" id="titular">${esc(S.titular[l])}</h1>
        <p class="portada__cuerpo">${esc(S.cuerpo[l])}</p>
        <div class="acciones">
          <a class="btn btn--primario" href="${S.contacto.cv[l]}" download>${ICONO.bajar}${L[l].cv}</a>
          <a class="btn" href="mailto:${S.contacto.correo}">${ICONO.correo}${L[l].escribir}</a>
          <a class="btn" href="${S.contacto.linkedin}">${L[l].linkedin}</a>
        </div>
      </div>
${panelCampos(l)}
    </div>
  </section>

${franja(l, 'niebla')}  <section class="seccion" id="proyectos" aria-labelledby="t-proyectos">
    <div class="contenedor">
      <h2 class="seccion__titulo" id="t-proyectos">${L[l].proyectos}</h2>
      <p class="seccion__nota">${L[l].pista}</p>
      <ul class="portadas">
${P.map(p => `        <li><a href="${ruta(l, p.slug)}" style="background:${HISTORIAS[p.slug].color}"><img src="/assets/historias/${p.slug}-${l}-mini.jpg" width="800" height="420" alt="${esc(`${t(p.nombre, l)}: ${HISTORIAS[p.slug].titulo[l]}`)}" loading="lazy" decoding="async"></a></li>`).join('\n')}
      </ul>
      <ol class="indice">
${P.map(p => obra(p, l)).join('\n')}
      </ol>
    </div>
  </section>

${franja(l, 'higgs')}  <section class="seccion" id="metodo" aria-labelledby="t-metodo">
    <div class="contenedor">
      <h2 class="seccion__titulo" id="t-metodo">${L[l].metodo}</h2><p class="seccion__nota">${L[l].metodoNota}</p>
      <ol class="pasos">
${S.metodo.map(m => `        <li class="paso"><h3>${esc(m.titulo[l])}</h3><p>${esc(m.texto[l])}</p><small>${L[l].ejemplo}: ${esc(m.ejemplo[l])}</small></li>`).join('\n')}
      </ol>
    </div>
  </section>

${franja(l, 'ondas')}  <section class="seccion" id="investigacion" aria-labelledby="t-inv">
    <div class="contenedor">
      <h2 class="seccion__titulo" id="t-inv">${L[l].investigacion}</h2><p class="seccion__nota">${L[l].investigacionNota}</p>
      <div class="investigacion">
${S.investigacion.map((r, i) => `        <article class="estudio${r.imagen ? ' estudio--imagen' : ''}">
          <div>
            <h3>${esc(r.titulo[l])}</h3>
            <p class="estudio__lugar">${esc(r.lugar[l])}</p>
            <ul class="lista">${r.puntos[l].map(x => `<li>${esc(x)}</li>`).join('')}</ul>
            ${r.enlace ? `<p class="enlace-suelto"><a href="${r.enlace}">${L[l].verCodigo}</a></p>` : ''}
          </div>
          ${r.imagen ? `<figure class="figura"><img src="${r.imagen.src}" width="${r.imagen.ancho}" height="${r.imagen.alto}" alt="${esc(r.imagen.alt[l])}" loading="lazy" decoding="async"><figcaption>${esc(r.imagen.pie[l])}</figcaption></figure>` : ''}
        </article>${i ? '' : `\n      </div>\n      ${historia('escotogenico', H, l)}\n      ${probar('escotogenico', l)}\n    </div>\n${franja(l, 'escotogenico')}    <div class="contenedor">\n      <div class="investigacion">`}`).join('\n')}
      </div>
    </div>
  </section>

${franja(l, 'cascada')}  <section class="seccion" id="experiencia" aria-labelledby="t-exp">
    <div class="contenedor">
      <h2 class="seccion__titulo" id="t-exp">${L[l].experiencia}</h2><p class="seccion__nota">${L[l].experienciaNota}</p>
      <ol class="trayectoria">
${S.experiencia.map(e => `        <li class="cargo"><div class="cargo__fechas num">${esc(e.fechas[l])}</div><div><h3>${esc(e.cargo[l])}</h3><p class="cargo__lugar">${esc(e.lugar)}</p><ul class="lista">${e.puntos[l].map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></li>`).join('\n')}
      </ol>
      <div class="extra"><div>
        <p><strong>${L[l].herramientas}:</strong> ${esc(l === 'es' ? S.herramientas : S.herramientasEn)}</p>
        <p><strong>${L[l].certificaciones}:</strong> ${esc(S.certificaciones[l])}</p></div>${lamina(LAM.secciones.experiencia, l)}
      </div>
    </div>
  </section>

${franja(l, 'virgo')}  <section class="seccion" id="contacto" aria-labelledby="t-contacto">
    <div class="contenedor contacto">
      <div>
        <h2 class="seccion__titulo" id="t-contacto">${L[l].contactoTitulo}</h2>
        <p class="seccion__nota" style="margin-bottom:24px">${L[l].contactoNota}</p>
        <div class="acciones">
          <a class="btn btn--primario" href="${S.contacto.cv[l]}" download>${ICONO.bajar}${L[l].cv}</a>
          <a class="btn" href="${S.contacto.cv[otro]}" download hreflang="${otro}">${L[l].cvOtro}</a>
        </div>
      </div>
      <div>
        <ul class="contacto__lista">
          <li><a href="mailto:${S.contacto.correo}">${S.contacto.correo}</a></li>
          <li><a href="${S.contacto.linkedin}">linkedin.com/in/johanegb</a></li>
          <li><a href="${S.contacto.github}">github.com/JohanGB</a></li>
        </ul>
        <dl class="ficha-datos">
${S.ficha.map(f => `          <dt>${esc(f.k[l])}</dt><dd>${esc(f.v[l])}</dd>`).join('\n')}
          <dt>${L[l].personal}</dt><dd>${esc(S.personal[l])}</dd>
        </dl>
      </div>
    </div>
  </section>
</main>
`;
  return h + pie(l, true);
}

function detalle(p, l) {
  idNota = 0;
  const nombre = t(p.nombre, l);
  const d = p.detalle;
  const caps = [['problema', L[l].problema], ['datos', L[l].datos], ['metodo', L[l].metodoC], ['validacion', L[l].validacion], ['limitaciones', L[l].limitaciones]];
  const cuerpo = arr => (arr.length === 1 ? `<p>${esc(arr[0])}</p>` : `<ul>${arr.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`);
  const { figura, nota } = cifraConNota(p.metrica, l, p.enlaces?.codigo);
  let h = cabeza(l, { titulo: `${nombre} · ${S.nombreCorto}`, descripcion: t(p.pregunta, l), slug: p.slug, tipo: 'article', imagen: HISTORIAS[p.slug] && `${S.url}/assets/historias/${p.slug}-${l}-og.jpg` }) + barra(l, p.slug);
  h += `
<main id="contenido">
  <div class="contenedor">
    <nav class="migas" aria-label="${l === 'es' ? 'Ruta' : 'Breadcrumb'}"><a href="${ruta(l)}">${L[l].inicio}</a> / <a href="${ruta(l)}#proyectos">${L[l].proyectos}</a> / <span aria-current="page">${esc(nombre)}</span></nav>
    <header class="detalle__cabeza${LAM.proyectos[p.slug] ? ' detalle__cabeza--lamina' : ''}">
      <div>
      <p class="detalle__meta">${esc(t(p.tipo, l))}, <span class="num">${esc(t(p.pruebas, l))}</span> ${etqPruebas(p, l)}</p>
      <h1 class="detalle__titulo">${esc(nombre)}</h1>
      <p class="detalle__pregunta">${esc(t(p.pregunta, l))}</p>
      ${p.enlaces?.codigo ? `<div class="acciones">
        <a class="btn btn--primario" href="${p.enlaces.codigo}">${L[l].codigo}</a>
        ${p.enlaces.demo ? `<a class="btn" href="${demo(p, l)}">${L[l].demo}</a>` : ''}${p.enlaces.datos ? `<a class="btn" href="${p.enlaces.datos}">${L[l].datosPub}</a>` : ''}
      </div>` : `${p.enlaces?.demo ? `<div class="acciones"><a class="btn btn--primario" href="${demo(p, l)}">${L[l].demo}</a></div>` : ''}<p class="seccion__nota" style="margin:16px 0 0">${esc(t(p.nota, l))}</p>`}
      </div>${lamina(LAM.proyectos[p.slug], l, true)}
    </header>
    ${historia(p.slug, H, l)}
    ${probar(p.slug, l)}
    ${resultados(p.slug, RES, l)}
    <div class="detalle__cuerpo">
      <div class="detalle__resultado pliego">
        <div class="pliego__texto">
          <h2 class="subtitulo">${L[l].resultado}</h2>
          ${figura}
          <p>${esc(t(p.metrica.etiqueta, l))}</p>
          <h2 class="subtitulo">${L[l].comprobado}</h2>
          <ul class="chequeos">${p.comprobaciones.map(c => `<li><strong>${esc(t(c.resultado, l))}</strong>${esc(t(c.como, l))}</li>`).join('')}</ul>
          <ol class="flujo" aria-label="${l === 'es' ? 'Flujo de datos' : 'Data flow'}">${p.flujo[l].map(x => `<li><span>${esc(x)}</span></li>`).join('')}</ol>
          <p class="pila">${esc(p.pila.join(', '))}</p>
        </div>
        ${nota}
      </div>
      ${p.imagen ? `<figure class="figura detalle__figura${p.imagen.vertical ? ' detalle__figura--vertical' : ''}"><img src="${p.imagen.src}" width="${p.imagen.ancho}" height="${p.imagen.alto}" alt="${esc(p.imagen.alt[l])}" decoding="async"><figcaption>${esc(p.imagen.pie[l])}</figcaption></figure>` : ''}
    </div>
    <div class="capitulos">
${caps.map(([k, titulo], i) => `      <section class="capitulo${k === 'limitaciones' ? ' capitulo--limites' : ''}" aria-labelledby="c-${k}"><h2 id="c-${k}"><span>${i + 1}</span>${titulo}</h2><div class="capitulo__texto">${cuerpo(d[k][l])}</div></section>`).join('\n')}
    </div>
    ${p.uso_de_ia ? `<p class="enlace-suelto" style="margin-top:32px"><a href="${p.uso_de_ia}">${L[l].usoIA}</a></p>` : ''}
    <section class="seccion" style="margin-top:72px" aria-labelledby="t-otros">
      <h2 class="seccion__titulo" id="t-otros">${L[l].otros}</h2>
      <ul class="otros">
${P.filter(x => x.slug !== p.slug).map(x => `        <li><a href="${ruta(l, x.slug)}"><b>${esc(t(x.nombre, l))}</b><span>${esc(t(x.pregunta, l))}</span></a></li>`).join('\n')}
      </ul>
      <p class="enlace-suelto" style="margin-top:24px"><a href="${ruta(l)}#proyectos">${L[l].volver}</a></p>
    </section>
  </div>
</main>
`;
  return h + pie(l);
}

function noEncontrada() {
  return cabeza('es', { titulo: `${L.es.noEncontrada} · ${S.nombreCorto}`, descripcion: S.descripcion.es }).replace('<meta name="viewport"', '<meta name="robots" content="noindex">\n<meta name="viewport"') + barra('es', null, true) + `
<main id="contenido">
  <div class="contenedor" style="padding:112px 16px">
    <p class="detalle__meta">404</p>
    <h1 class="detalle__titulo">${L.es.noEncontrada}</h1>
    <p class="detalle__pregunta">${L.es.noEncontradaTexto} <span lang="en">${L.en.noEncontradaTexto}</span></p>
    <div class="acciones"><a class="btn btn--primario" href="/">Ir al inicio</a><a class="btn" href="/en/" lang="en">Go to the English site</a></div>
  </div>
</main>
` + pie('es');
}

// ---------- validación de datos ----------
const errores = [];
for (const l of IDIOMAS) if (!S.titular?.[l]) errores.push(`sitio.json: falta titular.${l}`);
const destacadas = P.filter(p => p.metrica.destacada);
if (destacadas.length > 3) errores.push(`Hay ${destacadas.length} cifras destacadas; el máximo es 3.`);
for (const p of P) {
  for (const l of IDIOMAS) {
    if (!t(p.metrica.fuente, l) || !t(p.metrica.metodo, l)) errores.push(`${p.slug}: la cifra principal necesita fuente y método (${l}).`);
    for (const k of ['problema', 'datos', 'metodo', 'validacion', 'limitaciones']) if (!p.detalle?.[k]?.[l]?.length) errores.push(`${p.slug}: falta detalle.${k}.${l}`);
  }
  if (p.imagen && !fs.existsSync(path.join(RAIZ, p.imagen.src))) errores.push(`${p.slug}: no existe ${p.imagen.src}`);
  if (!p.enlaces?.codigo && !IDIOMAS.every(l => t(p.nota, l))) errores.push(`${p.slug}: sin enlaces.codigo, la nota (es y en) es obligatoria: explica por qué no hay código.`);
}
for (const p of P) if (!HISTORIAS[p.slug]) errores.push(`${p.slug}: falta su historia en historias/textos.mjs`);
for (const p of P) if (!PROBAR[p.slug]?.rt) errores.push(`${p.slug}: falta su parte interactiva o de resultados en historias/textos_probar.mjs`);
for (const s of Object.keys(HISTORIAS)) for (const l of IDIOMAS) if (!fs.existsSync(path.join(RAIZ, `assets/historias/${s}-${l}.png`))) errores.push(`${s}: falta la imagen (${l}); corre herramientas/carteles.mjs`);
if (new Set(P.map(p => p.slug)).size !== P.length) errores.push('Hay slugs repetidos.');
if (errores.length) { console.error('Errores en los datos:\n- ' + errores.join('\n- ')); process.exit(1); }

// ---------- escritura ----------
// Se generan todas las páginas en memoria y se revisan antes de escribir nada.
const paginas = [['404.html', noEncontrada()]];
for (const l of IDIOMAS) {
  paginas.push([archivo(l), inicio(l)]);
  for (const p of P) paginas.push([archivo(l, p.slug), detalle(p, l)]);
}
const rotas = paginas.filter(([, html]) => /undefined|="null"/.test(html)).map(([f]) => f);
if (rotas.length) { console.error('Valores sin definir en: ' + rotas.join(', ')); process.exit(1); }
for (const [f, html] of paginas) escribir(f, html);

// Direcciones antiguas: reenvían a la página actual para no romper enlaces ya compartidos.
const RENOMBRADOS = { 'factura-viva': 'billive', futbol: 'bet' };
for (const [viejo, nuevo] of Object.entries(RENOMBRADOS)) for (const l of IDIOMAS) {
  const u = ruta(l, nuevo);
  escribir(archivo(l, viejo), `<!doctype html>\n<html lang="${l}">\n<meta charset="utf-8">\n<title>${t(P.find(p => p.slug === nuevo).nombre, l)}</title>\n<meta name="robots" content="noindex">\n<link rel="canonical" href="${S.url + u}">\n<meta http-equiv="refresh" content="0; url=${u}">\n<a href="${u}">${S.url + u}</a>\n</html>\n`);
}

const urls = [null, ...P.map(p => p.slug)].flatMap(slug => IDIOMAS.map(l => `  <url>
    <loc>${S.url + ruta(l, slug)}</loc>
    <lastmod>${HOY}</lastmod>
${IDIOMAS.map(x => `    <xhtml:link rel="alternate" hreflang="${x}" href="${S.url + ruta(x, slug)}"/>`).join('\n')}
  </url>`));
escribir('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`);
escribir('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${S.url}/sitemap.xml\n`);
console.log(`Listo: ${IDIOMAS.length * (1 + P.length) + 1} páginas, sitemap.xml y robots.txt.`);
