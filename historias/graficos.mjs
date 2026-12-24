// Una gráfica por proyecto. Cada función recibe (datos, idioma, ancha) y devuelve un SVG.
// ancha: 1000 unidades de ancho. Si no, 380, para celulares.
import zlib from 'node:zlib';

const r1 = x => Math.round(x * 10) / 10;
export const num = (l, x, d = 0) => {
  const [e, f] = Math.abs(x).toFixed(d).split('.');
  const miles = e.replace(/\B(?=(\d{3})+$)/g, l === 'es' ? '.' : ',');
  return (x < 0 ? '−' : '') + miles + (f ? (l === 'es' ? ',' : '.') + f : '');
};
const esc = s => String(s).replace(/(\d) %/g, '$1\u00a0%').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const T = (x, y, t, c = '', extra = '') => `<text x="${r1(x)}" y="${r1(y)}"${c ? ` class="${c}"` : ''}${extra ? ' ' + extra : ''}>${esc(t)}</text>`;
const svg = (w, h, alt, cuerpo) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt).replace(/"/g, '&quot;')}">${cuerpo}</svg>`;
const linea = pts => 'M' + pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L');
const es = l => l === 'es';

// ------------------------------------------------------------------ Fútbol: la cancha es la gráfica
function futbol(D, l, a, alt) {
  const W = a ? 1000 : 380, m = a ? { x: 92, y: 26, w: 880, h: 570 } : { x: 44, y: 14, w: 324, h: 300 };
  const X = p => m.x + p * m.w, Y = p => m.y + (1 - p) * m.h, g = a ? 3 : 1.6;
  let s = '';
  for (let i = 0; i < 10; i++) s += `<rect x="${r1(X(i / 10))}" y="${m.y}" width="${r1(m.w / 10 + .5)}" height="${m.h}" class="${i % 2 ? 'pasto-b' : 'pasto-a'}"/>`;
  const cx = m.x + m.w / 2, cy = m.y + m.h / 2, R = m.h * .135, ah = m.h * .593, aw = m.w * .157, ch = m.h * .27, cw = m.w * .052;
  s += `<g class="cal" stroke-width="${g * .8}"><rect x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}"/><path d="M${cx} ${m.y}v${m.h}"/><circle cx="${cx}" cy="${cy}" r="${r1(R)}"/>`
    + `<rect x="${m.x}" y="${r1(cy - ah / 2)}" width="${r1(aw)}" height="${r1(ah)}"/><rect x="${r1(m.x + m.w - aw)}" y="${r1(cy - ah / 2)}" width="${r1(aw)}" height="${r1(ah)}"/>`
    + `<rect x="${m.x}" y="${r1(cy - ch / 2)}" width="${r1(cw)}" height="${r1(ch)}"/><rect x="${r1(m.x + m.w - cw)}" y="${r1(cy - ch / 2)}" width="${r1(cw)}" height="${r1(ch)}"/></g>`
    + `<path class="ideal" stroke-width="${g * 1.5}" d="M${m.x} ${m.y + m.h}L${m.x + m.w} ${m.y}"/>`;
  const balon = (x, y, r) => {
    const v = k => `${r1(x + r * .42 * Math.sin(k * 1.2566))} ${r1(y - r * .42 * Math.cos(k * 1.2566))}`;
    let c = `<circle class="balon" cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"/><path class="costura" d="M${[0, 1, 2, 3, 4].map(v).join('L')}Z"/>`;
    for (let k = 0; k < 5; k++) c += `<path class="hilo" stroke-width="${r1(Math.max(1, r * .07))}" d="M${v(k)}L${r1(x + r * .97 * Math.sin(k * 1.2566))} ${r1(y - r * .97 * Math.cos(k * 1.2566))}"/>`;
    return c;
  };
  const q = D.calibracion.filter(b => b[2] >= 50);
  for (const [d, p, n] of q) s += balon(X(d), Y(p), (a ? 13 : 7) + Math.sqrt(n / 4000) * (a ? 24 : 11));
  const b = q[7], bx = X(b[0]), by = Y(b[1]);
  const pct = x => `${num(l, 100 * x)} %`;
  s += a ? `<path class="guia" d="M${r1(bx)} ${r1(by + 24)}V${r1(by + 92)}"/>` + T(bx, by + 124, es(l) ? `Dijo ${pct(b[0])}` : `It said ${pct(b[0])}`, 'marca', 'text-anchor="middle"') + T(bx, by + 160, es(l) ? `y pasó el ${pct(b[1])}` : `it happened ${pct(b[1])}`, 'marca', 'text-anchor="middle"')
    : T(m.x + 14, m.y + 30, es(l) ? `Dijo ${pct(b[0])}` : `It said ${pct(b[0])}`, 'marca') + T(m.x + 14, m.y + 52, es(l) ? `y pasó el ${pct(b[1])}` : `it happened ${pct(b[1])}`, 'marca') + `<path class="guia" d="M${m.x + 150} ${m.y + 34}L${r1(bx - 14)} ${r1(by - 4)}"/>`;
  for (const p of a ? [0, .2, .4, .6, .8, 1] : [0, .5, 1]) {
    s += T(X(p), m.y + m.h + (a ? 34 : 20), pct(p), 'eje', `text-anchor="${p === 1 ? 'end' : p ? 'middle' : 'start'}"`);
    if (p && (a || p === 1)) s += T(m.x - (a ? 12 : 6), Y(p) + (p === 1 ? (a ? 14 : 10) : 6), pct(p), 'eje', 'text-anchor="end"');
  }
  const H = m.y + m.h + (a ? 76 : 42);
  s += T(cx, H - (a ? 8 : 5), es(l) ? 'Probabilidad que dio el modelo' : 'Probability the model gave', 'eje-t', 'text-anchor="middle"');
  s += T(a ? 24 : 11, cy, es(l) ? 'Veces que ocurrió' : 'How often it happened', 'eje-t', `text-anchor="middle" transform="rotate(-90 ${a ? 24 : 11} ${cy})"`);
  return svg(W, H, alt, s);
}

// ------------------------------------------------------------- Vektor FX: el abanico, como un billete
function vektor(D, l, a, alt) {
  const W = a ? 1000 : 380, H = a ? 560 : 560, top = a ? 24 : 210, pie = a ? 506 : 520;
  const xi = a ? 10 : 6, xh = a ? 420 : 122, xf = a ? 862 : 372, lo = 2550, hi = 5600;
  const Y = v => pie - (v - lo) / (hi - lo) * (pie - top), h = D.historia, n = h.length;
  const XH = i => xi + i / (n - 1) * (xh - xi), XF = d => xh + Math.sqrt(d / 252) * (xf - xh);
  const hs = Object.keys(D.rangos).map(Number), niveles = 25;
  const cuantil = (q, u) => { const k = [0, .25, .75, 1], i = u <= .25 ? 0 : u <= .75 ? 1 : 2; return q[i] + (u - k[i]) / (k[i + 1] - k[i]) * (q[i + 1] - q[i]); };
  let s = '';
  for (let j = 0; j < niveles; j++) {
    const u = j / (niveles - 1), centro = u >= .25 && u <= .75;
    s += `<path class="${centro ? 'hilo-c' : 'hilo-e'}" d="${linea([[xh, Y(D.nivel)], ...hs.map(d => [XF(d), Y(cuantil(D.rangos[d], u))])])}"/>`;
  }
  s += `<path class="trm" d="${linea(h.map(([, v], i) => [XH(i), Y(v)]))}"/><circle class="hoy" cx="${xh}" cy="${r1(Y(D.nivel))}" r="${a ? 7 : 5}"/>`;
  const $ = v => '$' + num(l, v), mes = D.rangos[21], anio = D.rangos[252];
  const yp = Y(Math.min(...h.map(x => x[1]))) + 62;
  if (a) s += `<path class="corchete" d="M${xh} ${r1(Y(D.nivel) + 12)}V${r1(yp + 30)}"/>`;
  s += a ? T(xh - 14, yp, $(D.nivel), 'nivel', 'text-anchor="end"') + T(xh - 14, yp + 28, es(l) ? 'un dólar, el 22 dic 2026' : 'one dollar, 22 Dec 2026', 'rot', 'text-anchor="end"')
    : T(xi, yp - 26, $(D.nivel), 'nivel') + T(xi, yp - 8, es(l) ? 'un dólar, 22 dic' : 'one dollar, 22 Dec', 'rot');
  const x21 = XF(21), y1 = Y(mes[3]), y0 = Y(mes[0]);
  s += `<path class="corchete" d="M${r1(x21)} ${r1(y1)}V${r1(y0)}"/>`;
  s += a ? T(x21, y0 + 34, es(l) ? 'En un mes' : 'In a month', 'rot', 'text-anchor="middle"') + T(x21, y0 + 58, `${$(mes[0])} ${es(l) ? 'a' : 'to'} ${$(mes[3])}`, 'dato', 'text-anchor="middle"')
    : T(x21 + 4, y0 + 24, es(l) ? 'En un mes' : 'In a month', 'rot', 'text-anchor="middle"') + T(x21 + 4, y0 + 42, `${$(mes[0])} ${es(l) ? 'a' : 'to'} ${$(mes[3])}`, 'dato', 'text-anchor="middle"');
  s += a ? T(xf + 10, Y(anio[3]) + 16, $(anio[3]), 'dato') + T(xf + 10, Y(anio[0]) + 2, $(anio[0]), 'dato') + T(xf + 10, Y((anio[0] + anio[3]) / 2) - 6, es(l) ? 'En un año' : 'In a year', 'rot') + T(xf + 10, Y((anio[0] + anio[3]) / 2) + 18, es(l) ? '95 de 100' : '95 in 100', 'rot') + T(xf + 10, Y((anio[0] + anio[3]) / 2) + 42, es(l) ? 'escenarios' : 'scenarios', 'rot')
    : T(xf, Y(anio[3]) - 24, es(l) ? 'En un año' : 'In a year', 'rot', 'text-anchor="end"') + T(xf, Y(anio[3]) - 6, `${$(anio[0])} ${es(l) ? 'a' : 'to'} ${$(anio[3])}`, 'dato', 'text-anchor="end"');
  // Semáforo: 7 monedas por 6 plazos
  const sx = a ? 62 : 52, sy = a ? 92 : 50, px = a ? 50 : 50, py = a ? 27 : 20;
  s += T(a ? 10 : 6, sy - (a ? 56 : 32), es(l) ? '42 preguntas, 6 respuestas respaldadas' : '42 questions, 6 backed answers', 'dato');
  const plazos = es(l) ? ['1 día', '5', '21', '63', '126', '252'] : ['1 day', '5', '21', '63', '126', '252'];
  plazos.forEach((t, i) => { s += T(sx + 22 + i * px, sy - (a ? 20 : 12), t, 'mini', 'text-anchor="middle"'); });
  Object.entries(D.semaforo).forEach(([k, f], j) => {
    s += T(a ? 10 : 6, sy + j * py + 5, k, 'mini');
    f.forEach((ok, i) => { s += `<circle class="${ok ? 'luz' : 'sinluz'}" cx="${sx + 22 + i * px}" cy="${sy + j * py}" r="${a ? 8 : 6}"/>`; });
  });
  return svg(W, H, alt, s);
}

// ------------------------------------------------------------------ NowMarket: carteles de la plaza
const EN_PROD = { 'Cebolla junca Aquitania': 'Spring onion', Zanahoria: 'Carrot', Remolacha: 'Beetroot', 'Papa parda pastusa': 'Pastusa potato', Habichuela: 'Green beans', 'Mango Tommy': 'Tommy mango' };
function nowmarket(D, l, a, alt) {
  const W = a ? 1000 : 380, cols = a ? 3 : 2, cw = a ? 312 : 180, ch = a ? 186 : 142, gx = a ? 32 : 20, gy = a ? 26 : 16;
  const giro = [-1.6, 1.1, -.7, 1.3, -1.2, .9];
  let s = '';
  D.productos.forEach((p, i) => {
    const x = (i % cols) * (cw + gx), y = 12 + Math.floor(i / cols) * (ch + gy), b = p.estado === 'barato';
    const nombre = es(l) ? p.nombre.replace(' junca Aquitania', ' junca').replace(' parda pastusa', ' pastusa') : EN_PROD[p.nombre];
    const dif = `${num(l, Math.abs(100 * p.var12))} % ${b ? (es(l) ? 'más barato' : 'cheaper') : (es(l) ? 'más caro' : 'dearer')}`;
    const f = a ? [40, 34, 116, 146] : [20, 28, 84, 108];
    s += `<g transform="rotate(${giro[i]} ${x + cw / 2} ${y + ch / 2})"><rect class="cartel-papel" x="${x}" y="${y}" width="${cw}" height="${ch}"/>`
      + T(x + 16, y + (a ? 42 : 30), nombre, 'prod') + T(x + 14, y + (a ? 112 : 82), '$' + num(l, p.precio), 'precio')
      + T(x + cw - 14, y + (a ? 112 : 30), es(l) ? (a ? 'el kilo' : 'kilo') : (a ? 'per kg' : 'kg'), 'kilo', 'text-anchor="end"')
      + `<rect class="${b ? 'cinta-v' : 'cinta-r'}" x="${x}" y="${y + ch - (a ? 48 : 36)}" width="${cw}" height="${a ? 48 : 36}"/>` + T(x + 16, y + ch - (a ? 15 : 12), dif, 'dif') + '</g>';
  });
  const y0 = 12 + Math.ceil(6 / cols) * (ch + gy) + (a ? 34 : 30);
  s += T(0, y0, es(l) ? '¿Y el próximo mes?' : 'And next month?', 'sub');
  s += a ? T(0, y0 + 30, es(l) ? 'Un modelo solo reemplaza a la regla simple si toda su barra queda a la derecha.' : 'A model only replaces the simple rule if its whole bar sits on the right.', 'apunte')
    : T(0, y0 + 22, es(l) ? 'Para reemplazar a la regla simple, toda la' : 'To replace the simple rule, the whole bar', 'apunte') + T(0, y0 + 40, es(l) ? 'barra debe quedar a la derecha.' : 'must sit on the right.', 'apunte');
  const x0 = a ? 250 : 8, x1 = a ? 980 : 372, X = v => x0 + (v + .26) / .37 * (x1 - x0), yb = y0 + (a ? 92 : 90), alto = a ? 46 : 58;
  const nombres = { lightgbm: 'LightGBM', sarimax: 'SARIMAX', nbeats: es(l) ? 'Red neuronal N-BEATS' : 'N-BEATS neural net' };
  s += `<path class="valla" d="M${r1(X(0))} ${yb - 26}V${yb + 3 * alto - 8}"/>` + T(X(0), yb + 3 * alto + (a ? 18 : 10), es(l) ? 'regla simple: «sigue igual»' : 'simple rule: “it stays put”', 'apunte', `text-anchor="${a ? 'middle' : 'end'}"`);
  D.candidatos.forEach((c, i) => {
    const y = yb + i * alto;
    s += T(a ? 0 : 8, a ? y + 6 : y - 14, nombres[c.modelo], 'comp') + `<path class="barra-ic" d="M${r1(X(c.ic90[0]))} ${y}H${r1(X(c.ic90[1]))}"/><circle class="punto-ic" cx="${r1(X(c.mejora))}" cy="${y}" r="${a ? 9 : 7}"/>`;
  });
  return svg(W, yb + 3 * alto + (a ? 30 : 20), alt, s);
}

// ------------------------------------------------------------------ Billive: una factura que se revisa sola
function billive(D, l, a, alt) {
  const f = D.factura, $ = v => '$' + num(l, v), W = a ? 1000 : 380;
  const rw = a ? 400 : 330, rx = a ? 24 : 25, k = a ? 1 : .84;
  const EN = { 'Arroz 5 kg': 'Rice 5 kg', 'Detergente 3 L': 'Detergent 3 L', 'Leche caja x 6': 'Milk, box of 6' };
  let y = 0, t = '';
  const fila = (i, d, c = 'tiq') => { t += T(24 * k, y, i, c) + T(rw - 24 * k, y, d, c, 'text-anchor="end"'); y += 34 * k; };
  const raya = () => { t += `<path class="corte" d="M${24 * k} ${y - 20 * k}H${rw - 24 * k}"/>`; y += 14 * k; };
  y = 52 * k; t += T(rw / 2, y, 'SUPERMERCADO', 'tiq-b', 'text-anchor="middle"'); y += 28 * k; t += T(rw / 2, y, 'LA CANASTA S.A.S', 'tiq-b', 'text-anchor="middle"');
  y += 32 * k; t += T(rw / 2, y, es(l) ? 'Factura electrónica SUP1001' : 'Electronic invoice SUP1001', 'tiq', 'text-anchor="middle"'); y += 48 * k; raya();
  for (const x of D.lineas) fila((x.cantidad > 1 ? x.cantidad + ' × ' : '') + (es(l) ? x.descripcion : EN[x.descripcion]), $(x.valor_sin_impuestos));
  fila(es(l) ? 'IVA 19 %' : 'VAT 19 %', $(f.impuestos)); y += 8 * k; raya(); y += 6 * k;
  t += T(24 * k, y, 'TOTAL', 'tiq-t') + T(rw - 24 * k, y, $(f.total_pagar), 'tiq-t', 'text-anchor="end"'); y += 38 * k;
  t += T(24 * k, y, es(l) ? 'Pagó con tarjeta débito' : 'Paid by debit card', 'tiq'); y += 34 * k;
  const rh = y, z = []; const dientes = 20;
  for (let i = 0; i <= dientes; i++) z.push(`${r1(rw - i * rw / dientes)} ${r1(rh + (i % 2 ? 11 : 0) * k)}`);
  let s = `<g transform="translate(${rx} 16) rotate(-1.6 ${rw / 2} ${rh / 2})"><path class="tiquete" d="M0 0H${rw}L${z.join('L')}Z"/>${t}</g>`;
  const ch = es(l) ? ['Las líneas suman lo que dice', 'Subtotal más impuestos da el total', 'Descuentos y cargos cuadran', 'Cantidad por precio da cada línea', 'El impuesto de cada línea coincide', 'El IVA está bien calculado', 'No falta ninguna línea', 'El código único es válido', 'La DIAN la validó']
    : ['Lines add up to what it says', 'Subtotal plus tax gives the total', 'Discounts and charges balance', 'Quantity times price gives each line', 'Tax on every line matches', 'VAT is computed right', 'No line is missing', 'The unique code is valid', 'The tax authority validated it'];
  const cx = a ? 500 : 26, cy = a ? 40 : rh + 78, paso = a ? 38 : 29;
  ch.forEach((c, i) => { const yy = cy + i * paso; s += `<path class="visto" d="M${cx} ${yy - 7}l${a ? 8 : 6} ${a ? 9 : 7} ${a ? 15 : 11} ${a ? -19 : -15}"/>` + T(cx + (a ? 42 : 30), yy + 1, c, 'chequeo'); });
  const ty = cy + 9 * paso + (a ? 2 : 4), tw = a ? 476 : 330, th = a ? 118 : 100;
  s += `<rect class="talon" x="${cx}" y="${ty}" width="${tw}" height="${th}"/><path class="perfora" d="M${cx + tw * .47} ${ty}v${th}"/>`
    + T(cx + 18, ty + th / 2 + (a ? 20 : 15), $(D.renta[0].deduccion), 'talon-n') + T(cx + tw * .47 + 18, ty + th / 2 - 6, es(l) ? 'que esta compra resta' : 'this purchase takes', 'talon-t') + T(cx + tw * .47 + 18, ty + th / 2 + (a ? 22 : 16), es(l) ? 'de tu renta gravable' : 'off your taxable income', 'talon-t');
  return svg(W, a ? Math.max(ty + th, rh + 44) + 8 : ty + th + 8, alt, s);
}

// ------------------------------------------------------------------ LeaveBy: el día de cada estación
function png(m, [R, G, B]) {          // blanco con transparencia según el valor de 0 a 99
  const h = m.length, w = m[0].length, crudo = Buffer.alloc(h * (w * 4 + 1));
  m.forEach((f, j) => f.forEach((v, i) => { const o = j * (w * 4 + 1) + 1 + i * 4; crudo[o] = R; crudo[o + 1] = G; crudo[o + 2] = B; crudo[o + 3] = Math.round(255 * Math.pow(v / 99, 1.15)); }));
  const crc = b => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xEDB88320 : c >>> 1; } return ~c >>> 0; };
  const parte = (t, d) => { const c = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(d.length + 12); o.writeUInt32BE(d.length); c.copy(o, 4); o.writeUInt32BE(crc(c), d.length + 8); return o; };
  const cab = Buffer.alloc(13); cab.writeUInt32BE(w); cab.writeUInt32BE(h, 4); cab[8] = 8; cab[9] = 6;
  return 'data:image/png;base64,' + Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), parte('IHDR', cab), parte('IDAT', zlib.deflateSync(crudo, { level: 9 })), parte('IEND', Buffer.alloc(0))]).toString('base64');
}
function leaveby(D, l, a, alt) {
  const W = a ? 1000 : 380, x0 = 0, w = W, yc = a ? 150 : 110, hm = a ? 470 : 400, n = D.franjas.length;
  const X = i => x0 + i / n * w, max = Math.max(...D.suma), pico = D.suma.indexOf(max), manana = D.suma.indexOf(Math.max(...D.suma.slice(0, 32)));
  let s = `<path class="ola" d="M0 ${yc}L${D.suma.map((v, i) => `${r1(X(i + .5))} ${r1(yc - v / max * (yc - (a ? 44 : 34)))}`).join('L')}L${W} ${yc}Z"/>`;
  s += `<image href="${png(D.matriz, [255, 255, 255])}" x="0" y="${yc + 8}" width="${W}" height="${hm}" preserveAspectRatio="none" style="image-rendering:pixelated"/>`;
  const hora = f => { const [h, m] = f.split(':').map(Number); return es(l) ? `${h > 12 ? h - 12 : h}:${String(m).padStart(2, '0')} ${h < 12 ? 'a. m.' : 'p. m.'}` : `${h > 12 ? h - 12 : h}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
  for (const i of [manana, pico]) s += `<path class="tic" d="M${r1(X(i + .5))} ${a ? 34 : 26}V${yc + 8 + hm}"/>` + T(X(i + .5) + (a ? 8 : 5), a ? 26 : 18, hora(D.franjas[i]), 'pico');
  for (const h of a ? [5, 8, 11, 14, 17, 20] : [5, 9, 13, 17, 21]) s += T(X((h - 4) * 4), yc + hm + (a ? 38 : 28), es(l) ? `${h > 12 ? h - 12 : h} ${h < 12 ? 'a. m.' : 'p. m.'}` : `${h > 12 ? h - 12 : h} ${h < 12 ? 'am' : 'pm'}`, 'eje', `text-anchor="${h === 5 && !a ? 'start' : h === 21 ? 'end' : 'middle'}"`);
  return svg(W, yc + hm + (a ? 48 : 36), alt, s);
}

// ------------------------------------------------------------------ Nómina Clara: cuatro relojes
function nomina(D, l, a, alt) {
  const W = a ? 1000 : 380, R = a ? 88 : 66, cols = a ? 4 : 2, paso = W / cols;
  const arco = (cx, cy, r, h0, h1) => { const p = h => [cx + r * Math.sin(h / 12 * Math.PI), cy - r * Math.cos(h / 12 * Math.PI)], [x0, y0] = p(h0), [x1, y1] = p(h1); return `M${r1(x0)} ${r1(y0)}A${r} ${r} 0 ${h1 - h0 > 12 ? 1 : 0} 1 ${r1(x1)} ${r1(y1)}`; };
  const meses = es(l) ? ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'] : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let s = '';
  const alto = a ? 380 : 290;
  D.casos.forEach((c, i) => {
    const cx = paso * (i % cols + .5), cy = (a ? 132 : 98) + Math.floor(i / cols) * alto, [dia, noc] = c.lineas, corte = 14 + dia.horas, [y, m, d] = c.dia.split('-').map(Number);
    const g = x => (a ? 34 : 26) * x;       // grosor proporcional al recargo
    s += `<circle class="esfera" cx="${cx}" cy="${cy}" r="${R}"/>` + `<path class="noche" d="${arco(cx, cy, R, corte, 30)}"/>`;
    s += `<path class="dia" stroke-width="${r1(g(dia.recargo))}" d="${arco(cx, cy, R, 14, corte)}"/><path class="nocturno" stroke-width="${r1(g(noc.recargo))}" d="${arco(cx, cy, R, corte, 22)}"/>`;
    s += T(cx, cy - R - (a ? 24 : 19), es(l) ? 'medianoche' : 'midnight', 'hora', 'text-anchor="middle"') + T(cx, cy + R + (a ? 38 : 28), es(l) ? 'mediodía' : 'noon', 'hora', 'text-anchor="middle"');
    s += T(cx, cy + (a ? 10 : 7), '$' + num(l, c.total), 'pago', 'text-anchor="middle"');
    s += T(cx, cy + R + (a ? 84 : 58), es(l) ? `${d} ${meses[m - 1]} ${y}` : `${d} ${meses[m - 1]} ${y}`, 'fecha', 'text-anchor="middle"');
    s += T(cx, cy + R + (a ? 112 : 78), es(l) ? `día +${num(l, 100 * dia.recargo)} %` : `day +${num(l, 100 * dia.recargo)} %`, 'rec-d', 'text-anchor="middle"') + T(cx, cy + R + (a ? 138 : 96), es(l) ? `noche +${num(l, 100 * noc.recargo)} %` : `night +${num(l, 100 * noc.recargo)} %`, 'rec-n', 'text-anchor="middle"');
  });
  return svg(W, a ? 372 : 290 + 266, alt, s);
}

// ------------------------------------------------------------------ MyCents: diez años de monedas
function mycents(D, l, a, alt) {
  const W = a ? 1000 : 380, cols = a ? 20 : 12, filas = 120 / cols, pw = W / cols, ph = a ? 58 : 36, y0 = a ? 40 : 30, sel = a ? 72 : 66;
  let s = '<defs><g id="pila' + (a ? 'A' : 'B') + '">' + [4, 3, 2, 1, 0].reverse().map(k => { const y = (a ? 20 : 13) - k * (a ? 7 : 4.6), rx = a ? 19 : 12, ry = a ? 6.5 : 4.2, g = a ? 7 : 4.6; return `<path d="M${-rx} ${y}v${g}a${rx} ${ry} 0 0 0 ${2 * rx} 0v${-g}"/><ellipse cx="0" cy="${y}" rx="${rx}" ry="${ry}"/>`; }).join('') + '</g></defs>';
  for (let i = 0; i < 120; i++) s += `<use href="#pila${a ? 'A' : 'B'}" x="${r1((i % cols + .5) * pw)}" y="${r1(y0 + Math.floor(i / cols) * ph)}" class="${i === sel ? 'pila-sel' : 'pila'}"/>`;
  const sx = (sel % cols + .5) * pw, sy = y0 + Math.floor(sel / cols) * ph, yb = y0 + filas * ph + (a ? 46 : 34);
  s += `<circle class="lupa" cx="${r1(sx)}" cy="${r1(sy + (a ? 6 : 4))}" r="${a ? 35 : 23}"/>`;
  s += T(0, yb, es(l) ? 'Buscar un mes entre un millón de gastos' : 'Finding one month among a million expenses', 'rot-b');
  const esc1 = (W - (a ? 0 : 0)) / 1133, h = a ? 40 : 30, y1 = yb + (a ? 24 : 18), y2 = y1 + h + (a ? 62 : 46);
  s += `<rect class="lento" x="0" y="${y1}" width="${W}" height="${h}"/>` + T(a ? 14 : 10, y1 + h / 2 + (a ? 7 : 5), es(l) ? `Abrir todo el archivo: ${num(l, 1133)} ms` : `Opening the whole file: ${num(l, 1133)} ms`, 'en-barra');
  s += `<rect class="rapido" x="0" y="${y2 - (a ? 32 : 24)}" width="${r1(11 * esc1)}" height="${h}"/>` + T(11 * esc1 + (a ? 16 : 10), y2 - (a ? 32 : 24) + h / 2 + (a ? 9 : 6), 'MyCents: 11 ms', 'rap-t');
  return svg(W, y2 + (a ? 22 : 16), alt, s);
}

// ------------------------------------------------------------------ Mirada: el error, a escala en la pantalla
function mirada(D, l, a, alt) {
  const W = a ? 1000 : 380, e = W / 1920, H = 1080 * e, cx = W / 2, cy = H / 2;
  const G = 532 * e, C = 87 * e;
  let s = `<rect class="pantalla" x="0" y="0" width="${W}" height="${r1(H)}" rx="${a ? 14 : 7}"/>`;
  for (let k = 0; k < 90; k++) { const t = k / 90 * 2 * Math.PI, r = C * 1.25 + (k % 3) * G * .02; s += `<path class="fibra" d="M${r1(cx + r * Math.cos(t))} ${r1(cy + r * Math.sin(t))}L${r1(cx + G * (.9 + .08 * ((k * 7) % 5) / 5) * Math.cos(t + .05))} ${r1(cy + G * (.9 + .08 * ((k * 7) % 5) / 5) * Math.sin(t + .05))}"/>`; }
  s += `<circle class="antes" cx="${cx}" cy="${r1(cy)}" r="${r1(G)}"/><circle class="ahora" cx="${cx}" cy="${r1(cy)}" r="${r1(C)}"/>`;
  const nube = (q, c, r) => q.filter((_, i) => i % (a ? 1 : 2) === 0).map(([x, y]) => (x > 0 && x < 1920 && y > 0 && y < 1080 ? `<circle class="${c}" cx="${r1(x * e)}" cy="${r1(y * e)}" r="${r}"/>` : '')).join('');
  s += nube(D.clasico, 'n-antes', a ? 5 : 3) + nube(D.geometria, 'n-ahora', a ? 5 : 3);
  const z = a ? 13 : 7; s += `<path class="blanco" d="M${cx - z} ${r1(cy)}h${2 * z}M${cx} ${r1(cy - z)}v${2 * z}"/>`;
  s += a ? T(28, 48, es(l) ? 'Antes: 532 píxeles de error' : 'Before: 532 pixels off', 't-antes') + T(W - 28, 48, es(l) ? 'Ahora: 87 píxeles' : 'Now: 87 pixels', 't-ahora', 'text-anchor="end"') + T(cx, cy + 82, es(l) ? 'aquí miraba' : 'actual gaze', 't-blanco', 'text-anchor="middle"')
    : T(0, H + 28, es(l) ? 'Antes: 532 píxeles de error' : 'Before: 532 pixels off', 't-antes') + T(0, H + 54, es(l) ? 'Ahora: 87 píxeles' : 'Now: 87 pixels', 't-ahora') + T(0, H + 78, es(l) ? 'La cruz marca hacia dónde miraba.' : 'The cross marks the actual gaze.', 't-blanco');
  return svg(W, r1(a ? H : H + 86), alt, s);
}

// ------------------------------------------------------------------ Quietwatch: la fuga y la falsa alarma
function quietwatch(D, l, a, alt) {
  const W = a ? 1000 : 380, w = a ? 460 : 380, h = a ? 330 : 190, sep = a ? 80 : 0, min = 0, max = 860;
  let s = '';
  const panel = (k, x0, y0) => {
    const q = D[k].serie, X = i => x0 + i / 29 * (w - (a ? 20 : 12)), Y = v => y0 + h - (v - min) / (max - min) * h;
    let c = `<path class="piso" d="M${x0} ${r1(Y(0))}h${w}"/><path class="propio" d="M${x0} ${r1(Y(22.6))}h${w - (a ? 20 : 12)}"/><path class="${k}" d="${linea(q.map((v, i) => [X(i), Y(v)]))}"/>`;
    const y = Y(q[29]);
    c += D[k].alerta ? `<circle class="aviso" cx="${r1(X(29))}" cy="${r1(y)}" r="${a ? 12 : 9}"/><circle class="aviso-o" cx="${r1(X(29))}" cy="${r1(y)}" r="${a ? 24 : 17}"/>` : `<circle class="calma" cx="${r1(X(29))}" cy="${r1(y)}" r="${a ? 7 : 5}"/>`;
    const tt = k === 'fuga' ? (es(l) ? ['Crece y no para: avisa', `de ${num(l, q[0])} a ${num(l, q[29])} MB en media hora`] : ['It keeps growing: alert', `from ${num(l, q[0])} to ${num(l, q[29])} MB in half an hour`]) : (es(l) ? ['Crece y se estabiliza: calla', `de ${num(l, q[0])} a ${num(l, q[29])} MB, y ahí se queda`] : ['It grows and settles: silence', `from ${num(l, q[0])} to ${num(l, q[29])} MB, then stays`]);
    c += T(x0, y0 - (a ? 62 : 40), tt[0], k === 'fuga' ? 'tit-f' : 'tit-c') + T(x0, y0 - (a ? 34 : 20), tt[1], 'rot');
    c += T(x0, Y(22.6) - (a ? 12 : 8), es(l) ? 'Quietwatch: 22,6 MB' : 'Quietwatch: 22.6 MB', 'rot-p') + T(x0, Y(0) + (a ? 26 : 18), es(l) ? 'minuto 0' : 'minute 0', 'mini') + T(x0 + w - (a ? 20 : 12), Y(0) + (a ? 26 : 18), es(l) ? 'minuto 30' : 'minute 30', 'mini', 'text-anchor="end"');
    return c;
  };
  const y0 = a ? 92 : 58;
  s = panel('fuga', 0, y0) + panel('cache', a ? w + sep : 0, a ? y0 : y0 + h + 112);
  return svg(W, a ? y0 + h + 36 : y0 + 2 * h + 112 + 26, alt, s);
}

// ------------------------------------------------------------------ Tesis: escenarios como estrellas
function escotogenico(D, l, a, alt) {
  const W = a ? 1000 : 380, m = a ? { x: 0, y: 40, w: 1000, h: 480 } : { x: 0, y: 30, w: 380, h: 400 };
  const X = v => m.x + (v - 90) / (910 - 90) * m.w, Y = o => m.y + m.h - (o - .108) / (.132 - .108) * m.h;
  const p = [[], [], []];
  D.puntos.forEach(([x, o, c], i) => { if (o >= .108 && o <= .132 && (a || i % 2)) p[c].push(`M${Math.round(X(x) * 10) / 10} ${r1(Y(o))}h0`); });
  const b1 = Y(.1211), b0 = Y(.1187);
  let s = `<rect class="banda" x="0" y="${r1(b1)}" width="${W}" height="${r1(b0 - b1)}"/>`;
  p.forEach((d, c) => { s += `<path class="est e${c}" d="${d.join('')}"/>`; });
  s += `<path class="borde" d="M0 ${r1(b1)}H${W}M0 ${r1(b0)}H${W}"/>` + T(W - (a ? 8 : 4), b1 - (a ? 12 : 8), es(l) ? 'Cantidad observada en el universo' : 'Amount observed in the universe', 'banda-t', 'text-anchor="end"');
  for (const v of a ? [100, 300, 500, 700, 900] : [100, 500, 900]) s += T(X(v), m.y + m.h + (a ? 32 : 22), num(l, v), 'eje', `text-anchor="${v === 100 ? 'start' : v === 900 ? 'end' : 'middle'}"`);
  s += T(W / 2, m.y + m.h + (a ? 62 : 42), es(l) ? 'Masa de la partícula (GeV; un protón pesa cerca de 1)' : 'Particle mass (GeV; a proton weighs about 1)', 'eje', 'text-anchor="middle"');
  return svg(W, m.y + m.h + (a ? 74 : 50), alt, s);
}

export const GRAFICOS = { futbol, vektor, nowmarket, billive, leaveby, nomina, mycents, mirada, quietwatch, escotogenico };
