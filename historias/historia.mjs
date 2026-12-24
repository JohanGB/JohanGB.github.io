// Arma el bloque de una historia: lo usan las páginas (construir.mjs) y las imágenes (herramientas/carteles.mjs).
import { GRAFICOS } from './graficos.mjs';
import { HISTORIAS } from './textos.mjs';
import { PROBAR } from './textos_probar.mjs';
import { RESULTADOS } from './resultados.mjs';

const esc = s => String(s).replace(/(\d) %/g, '$1\u00a0%').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const ROT = { es: ['Qué es', 'Cómo funciona', 'A qué se llegó'], en: ['What it is', 'How it works', 'Where it got to'] };

export function historia(slug, D, l, { cartel = false } = {}) {
  const h = HISTORIAS[slug];
  if (!h) return '';
  const g = GRAFICOS[h.grafico], d = D[h.grafico], alt = `${h.titulo[l]}. ${h.pie[l]}`;
  const figura = `<figure class="historia__fig">
      <div class="historia__ancha">${g(d, l, true, alt)}</div>${cartel ? '' : `
      <div class="historia__alta">${g(d, l, false, alt)}</div>`}
      ${h.leyenda ? `<ul class="historia__ley">${h.leyenda[l].map((x, i) => `<li class="l${i}">${esc(x)}</li>`).join('')}</ul>` : ''}<figcaption>${esc(h.pie[l])}</figcaption>
    </figure>`;
  const cabeza = `<div class="historia__cab">
      <h2 class="historia__titulo" id="h-${slug}">${esc(h.titulo[l])}</h2>
      <p class="historia__entrada">${esc(h.entrada[l])}</p>
    </div>`;
  const actos = `<div class="historia__actos">${[h.que, h.como, h.logro].map((t, i) => `<div><h3>${ROT[l][i]}</h3><p>${esc(t[l])}</p></div>`).join('')}</div>`;
  const limite = `<p class="historia__limite">${esc(h.limite[l])}${cartel ? ` <span>johangb.github.io</span>` : ''}</p>`;
  return `<section class="historia historia--${h.forma} h-${h.grafico}${cartel ? ' historia--cartel' : ''}" aria-labelledby="h-${slug}">
  <div class="historia__in">${cartel ? `
    <p class="historia__marca">${esc(h.nombre[l])}</p>` : ''}
    ${cabeza}
    ${figura}
    ${actos}
    ${limite}
  </div>
</section>`;
}
// Datos de cada pieza interactiva: direcciones en orden; la siguiente se usa si la anterior falla
const DATOS = {
  futbol: 'https://raw.githubusercontent.com/JohanGB/futbol/main/pronosticos/web.json /demo/futbol-datos.json',
  vektor: '/assets/datos/vektor-fx.json', nowmarket: '/assets/datos/mercado-al-dia.json', leaveby: '/assets/datos/leaveby.json',
  nomina: '/assets/datos/nomina-clara.json', escotogenico: '/assets/datos/escotogenico.json', billive: '', mycents: '', mirada: '', quietwatch: '',
};
const SIN_JS = { es: 'Esta parte necesita JavaScript.', en: 'This part needs JavaScript.' };

export function probar(slug, l) {
  const p = PROBAR[slug], g = HISTORIAS[slug].grafico;
  return `<section class="probar h-${g}" aria-labelledby="p-${slug}">
  <div class="historia__in">
    <h2 class="historia__titulo" id="p-${slug}">${esc(p.t[l])}</h2>
    <p class="historia__entrada">${esc(p.g[l])}</p>
    <div class="probar__caja" data-probar="${g}"${DATOS[g] ? ` data-datos="${DATOS[g]}"` : ''}><noscript>${SIN_JS[l]}</noscript></div>
  </div>
</section>`;
}

export function resultados(slug, D, l) {
  const p = PROBAR[slug], g = HISTORIAS[slug].grafico, f = RESULTADOS[g], alt = `${p.rt[l]}. ${p.rg[l]}`;
  return `<section class="resultados h-${g}" aria-labelledby="r-${slug}">
  <div class="historia__in">
    <h2 class="historia__titulo" id="r-${slug}">${esc(p.rt[l])}</h2>
    <figure class="historia__fig"><div class="historia__ancha">${f(D, l, true, alt)}</div><div class="historia__alta">${f(D, l, false, alt)}</div><figcaption>${esc(p.rg[l])}</figcaption></figure>
  </div>
</section>`;
}
export { HISTORIAS, PROBAR };
