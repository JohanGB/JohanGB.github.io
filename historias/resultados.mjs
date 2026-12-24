// Una gráfica de resultados por proyecto. Igual que graficos.mjs: 1000 unidades de ancho en computador, 380 en celular.
import { num } from './graficos.mjs';

const r1 = x => Math.round(x * 10) / 10;
const esc = s => String(s).replace(/(\d) %/g, '$1\u00a0%').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const T = (x, y, t, c = '', e = '') => `<text x="${r1(x)}" y="${r1(y)}"${c ? ` class="${c}"` : ''}${e ? ' ' + e : ''}>${esc(t)}</text>`;
const B = (x, y, w, h, c) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" class="${c}"/>`;
const svg = (w, h, alt, s) => `<svg viewBox="0 0 ${w} ${r1(h)}" role="img" aria-label="${esc(alt).replace(/"/g, '&quot;')}">${s}</svg>`;
const fin = 'text-anchor="end"', med = 'text-anchor="middle"';

function futbol(D, l, a, alt) {
  const M = D.historias.futbol.mercados, W = a ? 1000 : 380, x0 = a ? 250 : 0, max = 9, paso = a ? 74 : 66, w = W - x0 - (a ? 90 : 56);
  const nom = l === 'es' ? { '1x2': 'Quién gana', tarjetas: 'Tarjetas', corners: 'Córners', goles: 'Más de 2,5 goles', ambos_marcan: 'Ambos marcan' } : { '1x2': 'Who wins', tarjetas: 'Cards', corners: 'Corners', goles: 'More than 2.5 goals', ambos_marcan: 'Both teams score' };
  let s = '';
  Object.keys(nom).forEach((k, i) => {
    const y = i * paso + (a ? 0 : 20), h = a ? 46 : 28, v = M[k].mejora, ok = M[k].p < .05, lw = v / max * w;
    s += a ? T(x0 - 20, y + h / 2 + 8, nom[k], 'r-et', fin) : T(0, y - 6, nom[k], 'r-et');
    s += B(x0, y, lw, h, ok ? 'r-fuerte' : 'r-hueco') + T(x0 + lw + (a ? 14 : 8), y + h / 2 + (a ? 10 : 6), `${num(l, v, 1)} %`, 'r-num');
    if (!ok) s += T(x0 + lw + (a ? 118 : 66), y + h / 2 + (a ? 7 : 5), l === 'es' ? 'puede ser casualidad' : 'could be chance', 'r-nota');
  });
  return svg(W, 5 * paso + (a ? -20 : 0), alt, s);
}

function vektor(D, l, a, alt) {
  const C = D.resultados.vektor, W = a ? 1000 : 380, H = a ? 360 : 300, x0 = a ? 70 : 44, y0 = a ? 20 : 14, h = H - (a ? 90 : 74), lo = 85, hi = 100.5;
  const Y = v => y0 + (hi - v) / (hi - lo) * h, plazos = l === 'es' ? ['1 día', '1 semana', '1 mes', '3 meses', '6 meses', '1 año'] : ['1 day', '1 week', '1 month', '3 months', '6 months', '1 year'], w = (W - x0) / 6;
  const n = C.USD.map(x => x[1]);
  let s = `<path class="r-meta" d="M${x0} ${r1(Y(95))}H${W}"/>`;
  for (const v of [85, 90, 95, 100]) s += T(x0 - (a ? 14 : 8), Y(v) + 6, String(v), 'r-eje', fin);
  plazos.forEach((p, i) => {
    const cx = x0 + (i + .5) * w, orden = Object.keys(C).filter(k => k !== 'USD');
    orden.forEach((k, j) => { s += `<circle class="r-otra" cx="${r1(cx + (j - 2.5) * (a ? 13 : 6))}" cy="${r1(Y(100 * C[k][i][0]))}" r="${a ? 6 : 3.4}"/>`; });
    s += `<circle class="r-usd" cx="${r1(cx)}" cy="${r1(Y(100 * C.USD[i][0]))}" r="${a ? 12 : 7}"/>`;
    s += T(cx, y0 + h + (a ? 40 : 28), a ? p : p.replace(l === 'es' ? /semana/ : /week/, l === 'es' ? 'sem.' : 'wk').replace(/meses|months/, 'm').replace(/^1 mes$|^1 month$/, '1 m'), 'r-et', med) + T(cx, y0 + h + (a ? 66 : 46), num(l, n[i]), 'r-eje', med);
  });
  s += T(0, H + (a ? 36 : 22), l === 'es' ? (a ? 'Línea punteada: lo prometido. Bajo cada plazo, cuántas veces se pudo comprobar.' : 'Punteada: lo prometido. Abajo: comprobaciones.') : (a ? 'Dashed line: what was promised. Under each horizon, how many times it could be checked.' : 'Dashed: the promise. Below: number of checks.'), 'r-nota');
  return svg(W, H + (a ? 42 : 28), alt, s);
}

function nowmarket(D, l, a, alt) {
  const E = D.resultados.nowmarket, W = a ? 1000 : 380, paso = a ? 116 : 104, bh = a ? 58 : 40, lado = a ? 200 : 0, w = (W - lado) / 1.25;
  const m = l === 'es' ? ['A 1 mes', 'A 2 meses', 'A 3 meses'] : ['1 month ahead', '2 months ahead', '3 months ahead'];
  let s = '';
  E.forEach(([e, c], i) => {
    const y = i * paso + (a ? 0 : 22), x = lado + w * (1 - e / 100), an = w * 2 * e / 100;
    s += a ? T(0, y + bh / 2 + 9, m[i], 'r-et') : T(0, y - 7, m[i], 'r-et');
    s += B(lado, y, w, bh, 'r-base') + B(x, y, an, bh, 'r-error') + `<path class="r-real" d="M${r1(lado + w)} ${y - 6}v${bh + 12}"/>` + T(lado + 14, y + bh / 2 + (a ? 8 : 5), l === 'es' ? 'vale $1.000' : 'worth $1,000', 'r-claro');
    s += T(lado, y + bh + (a ? 28 : 20), `${l === 'es' ? 'se desvía unos' : 'typically off by'} $${num(l, e * 10)}`, 'r-num') + T(W, y + bh + (a ? 27 : 20), `${l === 'es' ? 'el rango acertó' : 'the range was right'} ${num(l, c, 1)} %`, 'r-nota', fin);
  });
  return svg(W, 3 * paso + (a ? -6 : 6), alt, s);
}

function billive(D, l, a, alt) {
  const R = D.historias.billive.renta[0], es = l === 'es', W = a ? 1000 : 380, $ = v => '$' + num(l, v);
  const P = [
    { n: 4, t: es ? ['archivos ZIP', 'en el correo'] : ['ZIP files', 'in the inbox'], c: 'r-papel' },
    { n: 3, t: es ? ['facturas únicas:', 'una venía repetida'] : ['unique invoices:', 'one was repeated'], c: 'r-papel' },
    { n: 1, t: es ? ['ya cuenta: se pagó', 'con tarjeta débito'] : ['counts already: paid', 'by debit card'], c: 'r-oro', v: $(R.deduccion) },
    { n: 2, t: es ? ['falta probar que se', 'pagaron por banco'] : ['still need proof of', 'electronic payment'], c: 'r-borde', v: '+ ' + $(R.deduccion_potencial - R.deduccion) }];
  let s = '';
  const papel = (x, y, w, h, c) => `<path class="${c}" d="M${r1(x)} ${r1(y)}h${w}v${h}l${-w / 4} ${-h * .09}l${-w / 4} ${h * .09}l${-w / 4} ${-h * .09}l${-w / 4} ${h * .09}Z"/>`;
  P.forEach((p, i) => {
    const cw = a ? 250 : 190, x = a ? i * cw : (i % 2) * cw, y = a ? 0 : Math.floor(i / 2) * 190, pw = a ? 44 : 32, ph = a ? 62 : 45;
    for (let k = 0; k < p.n; k++) s += papel(x + k * (pw + (a ? 10 : 7)), y + 4, pw, ph, i === 1 || i !== 0 ? p.c : k === 3 ? 'r-borde' : p.c);
    s += T(x, y + ph + (a ? 62 : 46), String(p.n), 'r-gran') + p.t.map((t, j) => T(x, y + ph + (a ? 96 : 70) + j * (a ? 25 : 18), t, 'r-et')).join('');
    if (p.v) s += T(x, y + ph + (a ? 160 : 118), p.v, 'r-num') + T(x, y + ph + (a ? 186 : 138), es ? 'menos en tu renta gravable' : 'off your taxable income', 'r-nota');
  });
  return svg(W, a ? 262 : 384, alt, s);
}

function leaveby(D, l, a, alt) {
  const E = D.resultados.leaveby, es = l === 'es', W = a ? 1000 : 380, H = a ? 300 : 240, n = E.length, w = W / n, max = 2e6;
  const dias = es ? ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let s = '';
  E.forEach(([f, v], i) => {
    const d = new Date(f + 'T12:00:00Z'), h = v / max * H, x = i * w, malo = f === '2026-12-17', y = (a ? 34 : 24) + H - h;
    s += B(x + w * .08, y, w * .84, h, malo ? 'r-hueco' : 'r-fuerte') + T(x + w / 2, y - (a ? 10 : 6), num(l, v / 1e6, a ? 2 : 1), 'r-num', med);
    s += T(x + w / 2, H + (a ? 64 : 42), dias[d.getUTCDay()], 'r-et', med) + T(x + w / 2, H + (a ? 88 : 58), String(d.getUTCDate()), 'r-eje', med);
    if (malo && a) s += T(x + w / 2, y + 30, es ? 'archivo' : 'incomplete', 'r-nota', med) + T(x + w / 2, y + 52, es ? 'incompleto' : 'file', 'r-nota', med);
  });
  if (!a) s += T(0, H + 84, es ? 'Contorno: el archivo de ese día vino incompleto.' : 'Outline: that day’s file came incomplete.', 'r-nota');
  return svg(W, H + (a ? 96 : 92), alt, s);
}

function nomina(D, l, a, alt) {
  const R = [...D.resultados.nomina].sort((x, y) => y.ok - x.ok), es = l === 'es', W = a ? 1000 : 380, cols = a ? 23 : 12, c = (W + (a ? 10 : 6)) / cols, q = c - (a ? 10 : 6);
  const f = Math.ceil(R.length / cols);
  let s = R.map((r, i) => { const x = i % cols * c, y = Math.floor(i / cols) * c; return r.ok ? `<g>${B(x, y, q, q, 'r-fuerte')}<path class="r-visto" d="M${r1(x + q * .26)} ${r1(y + q * .52)}l${r1(q * .18)} ${r1(q * .18)}l${r1(q * .32)} ${r1(-q * .36)}"/></g>` : B(x + 1.5, y + 1.5, q - 3, q - 3, 'r-hueco'); }).join('');
  const y = f * c + (a ? 28 : 20), t = es ? ['Las 4 que faltan: el divisor de la hora mensual, el recargo dominical anterior a julio de 2025,', 'los meses de 30 días y los aportes del servicio doméstico.'] : ['The 4 still open: the monthly hour divisor, the Sunday surcharge before July 2025,', 'the 30-day month convention and contributions for domestic workers.'];
  const m = es ? ['Las 4 que faltan: el divisor de la hora mensual,', 'el recargo dominical anterior a julio de 2025,', 'los meses de 30 días y los aportes del servicio', 'doméstico.'] : ['The 4 still open: the monthly hour divisor, the', 'Sunday surcharge before July 2025, the 30-day', 'month and contributions for domestic workers.'];
  (a ? t : m).forEach((x, i) => { s += T(0, y + i * (a ? 26 : 19), x, 'r-et'); });
  return svg(W, y + (a ? 34 : 64), alt, s);
}

function mycents(D, l, a, alt) {
  const es = l === 'es', W = a ? 1000 : 380, cw = a ? 485 : 380, ch = a ? 130 : 104, g = a ? 30 : 14;
  const q = es ? [['Nada cambió', 'No hace nada.', 0, 0], ['Cambió tu equipo', 'Sube la copia a tu Drive.', 1, 0], ['Cambió la copia de Drive', 'La baja al abrir.', 0, 1], ['Cambiaron los dos', 'No pisa nada: tú eliges.', 1, 1]] : [['Nothing changed', 'It does nothing.', 0, 0], ['Your device changed', 'It uploads the copy to your Drive.', 1, 0], ['The Drive copy changed', 'It downloads it on opening.', 0, 1], ['Both changed', 'It overwrites nothing: you choose.', 1, 1]];
  let s = '';
  q.forEach(([t, d, x, y], i) => {
    const X = a ? (i % 2) * (cw + g) : 0, Y = (a ? Math.floor(i / 2) : i) * (ch + g), r = a ? 24 : 19, cx = X + (a ? 48 : 36), cy = Y + ch / 2;
    s += B(X, Y, cw, ch, i === 3 ? 'r-caja r-caja-s' : 'r-caja');
    s += `<circle class="${x ? 'r-mon' : 'r-mon0'}" cx="${cx}" cy="${cy}" r="${r}"/><circle class="${y ? 'r-mon' : 'r-mon0'}" cx="${cx + r * 2.5}" cy="${cy}" r="${r}"/>`;
    s += T(X + (a ? 156 : 122), cy - (a ? 6 : 4), t, 'r-num') + T(X + (a ? 156 : 122), cy + (a ? 24 : 18), d, 'r-et');
  });
  return svg(W, a ? 2 * ch + g : 4 * ch + 3 * g, alt, s);
}

function mirada(D, l, a, alt) {
  const es = l === 'es', W = a ? 1000 : 380, x0 = a ? 270 : 26, x1 = W - (a ? 70 : 40), paso = a ? 50 : 54, X = v => x0 + v / 600 * (x1 - x0);
  const F = [[es ? 'De frente' : 'Facing the screen', 49, 45], [es ? '10 cm a un lado' : '10 cm to one side', 224, 72], [es ? '6 cm más abajo' : '6 cm lower', 137, 56], [es ? '15 cm más cerca' : '15 cm closer', 209, 46], [es ? '20 cm más lejos' : '20 cm farther', 191, 86], [es ? 'Cabeza girada 20°' : 'Head turned 20°', 532, 87], [es ? 'Cabeza inclinada 12°' : 'Head tilted 12°', 289, 74], [es ? 'Todo a la vez' : 'All at once', 593, 167]];
  let s = '';
  F.forEach(([t, c, g], i) => {
    const y = i * paso + (a ? 20 : 32);
    s += a ? T(x0 - 24, y + 7, t, 'r-et', fin) : T(0, y - 15, t, 'r-et');
    s += `<path class="r-tramo" d="M${r1(X(g))} ${y}H${r1(X(c))}"/><circle class="r-antes" cx="${r1(X(c))}" cy="${y}" r="${a ? 10 : 7}"/><circle class="r-ahora" cx="${r1(X(g))}" cy="${y}" r="${a ? 10 : 7}"/>`;
    s += T(X(c) + (a ? 20 : 12), y + (a ? 7 : 5), num(l, c), 'r-eje') + (c - g > 30 ? T(X(g) - (a ? 20 : 12), y + (a ? 7 : 5), num(l, g), 'r-num', fin) : '');
  });
  return svg(W, 8 * paso, alt, s);
}

function quietwatch(D, l, a, alt) {
  const es = l === 'es', W = a ? 1000 : 380, x0 = a ? 430 : 0, w = W - x0 - (a ? 100 : 62), paso = a ? 54 : 56;
  const F = [[es ? 'Fuga de 3 a 4 MB por minuto' : 'Leak of 3 to 4 MB per minute', 99.4, 1], [es ? 'Fuga a escalones' : 'Leak in steps', 100, 1], [es ? 'Fuga que sube y baja' : 'Leak with ups and downs', 100, 1], [es ? 'Estable, caché o un solo escalón' : 'Stable, cache or a single step', 0, 0], [es ? 'Memoria al azar, suave' : 'Random memory, mild', 2.3, 0], [es ? 'Memoria al azar, brusca' : 'Random memory, wild', 6.1, 0]];
  let s = '';
  F.forEach(([t, v, f], i) => {
    const y = i * paso + (i > 2 ? (a ? 56 : 44) : 0) + (a ? 34 : 44), h = a ? 28 : 18;
    if (i === 0) s += T(0, a ? 14 : 14, es ? 'Debía avisar, y avisó' : 'It should alert, and it did', 'r-tit');
    if (i === 3) s += T(0, y - (a ? 20 : 30), es ? 'Debía callar, y avisó' : 'It should stay silent, and it alerted', 'r-tit');
    s += T(0, a ? y + h / 2 + 7 : y - 6, t, 'r-et') + B(x0, y, w, h, 'r-base') + (v ? B(x0, y, w * v / 100, h, f ? 'r-fuerte' : 'r-mal') : '') + T(x0 + w + (a ? 14 : 8), y + h / 2 + (a ? 7 : 5), `${num(l, v, v % 1 ? 1 : 0)} %`, 'r-num');
  });
  return svg(W, 6 * paso + (a ? 76 : 72), alt, s);
}

export const RESULTADOS = { futbol, vektor, nowmarket, billive, leaveby, nomina, mycents, mirada, quietwatch };
