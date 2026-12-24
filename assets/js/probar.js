/* Piezas interactivas de cada proyecto. Sin librerías. Los datos llegan de /assets/datos/<proyecto>.json.
   Cada función recibe la caja, los datos y el idioma; todo se maneja con teclado, dedo o ratón. */
(() => {
  'use strict';
  const en = document.documentElement.lang === 'en', T = (a, b) => (en ? b : a);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const n = (x, d = 0) => { const [e, f] = Math.abs(x).toFixed(d).split('.'); return (x < 0 && +Math.abs(x).toFixed(d) ? '−' : '') + e.replace(/\B(?=(\d{3})+$)/g, en ? ',' : '.') + (f ? (en ? '.' : ',') + f : ''); };
  const pct = (x, d = 0) => n(100 * x, d) + '\u00a0%', pesos = x => '$' + n(x);
  const SVG = 'http://www.w3.org/2000/svg';
  const h = (tag, at = {}, ...hijos) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(at)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : v != null && e.setAttribute(k, v); e.append(...hijos.filter(x => x != null)); return e; };
  const s = (tag, at = {}, txt) => { const e = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); if (txt != null) e.textContent = txt; return e; };
  const lienzo = (w, a, et) => s('svg', { viewBox: `0 0 ${w} ${a}`, role: 'img', 'aria-label': et });
  const estrecho = el => el.clientWidth < 620;         // en celular los dibujos se hacen más altos, no más pequeños
  let id = 0;
  const campo = (et, control, valor) => { const i = 'p' + ++id; control.id = i; return h('div', { class: 'p-campo' }, h('label', { for: i }, et, valor), control); };
  const desliza = (et, min, max, paso, val, fmt, al) => {
    const o = h('output', { class: 'p-val' }, fmt(val)), c = h('input', { type: 'range', min, max, step: paso, value: val, oninput: () => { o.textContent = fmt(+c.value); c.setAttribute('aria-valuetext', fmt(+c.value)); al(+c.value); } });
    c.setAttribute('aria-valuetext', fmt(val)); const d = campo(et, c, o); d.poner = v => { c.value = v; o.textContent = fmt(+c.value); c.setAttribute('aria-valuetext', fmt(+c.value)); }; return d;
  };
  const elige = (et, ops, al) => { const c = h('select', { onchange: () => al(c.value) }, ...ops.map(([v, t]) => (Array.isArray(t) ? h('optgroup', { label: v }, ...t.map(([a, b]) => h('option', { value: a }, b))) : h('option', { value: v }, t)))); return campo(et, c); };
  const botones = (et, ops, ini, al) => { const g = h('div', { class: 'p-botones', role: 'group', 'aria-label': et }); const poner = v => [...g.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v))); ops.forEach(([v, t]) => g.append(h('button', { type: 'button', 'data-v': v, onclick: () => { poner(v); al(v); } }, t))); poner(ini); return g; };
  const boton = (t, al, c) => h('button', { type: 'button', class: 'p-accion ' + (c || ''), onclick: al }, t);
  const dice = c => h('p', { class: 'p-dice ' + (c || ''), 'aria-live': 'polite' });
  const rico = (e, ...x) => e.replaceChildren(...x.map(y => (Array.isArray(y) ? h('strong', {}, y[0]) : y)));
  const mes = (i, largo) => new Date(Date.UTC(2020, i, 15)).toLocaleDateString(en ? 'en' : 'es', { month: largo ? 'long' : 'short', timeZone: 'UTC' }).replace('.', '');
  const fecha = f => new Date(f + 'T12:00:00Z').toLocaleDateString(en ? 'en-GB' : 'es-CO', { day: 'numeric', month: 'long', timeZone: 'UTC' });

  // ---------------------------------------------------------------- Fútbol
  function futbol(el, D) {
    const LIG = en ? { 'premier-league': 'England', 'la-liga': 'Spain', 'serie-a': 'Italy', bundesliga: 'Germany', 'ligue-1': 'France' } : { 'premier-league': 'Inglaterra', 'la-liga': 'España', 'serie-a': 'Italia', bundesliga: 'Alemania', 'ligue-1': 'Francia' };
    const P = D.partidos.filter(p => p.goles_local == null), x = P.length ? P : D.partidos;
    let p = x[0], reloj;
    const col = estrecho(el) ? 10 : 20, W = col * 50, A = estrecho(el) ? 640 : 420, fil = 100 / col, g = lienzo(W, A, T('Resultado de cada partido jugado', 'Result of each match played')), bolas = [], tx = dice(), cu = h('div', { class: 'p-cuentas' });
    for (let i = 0; i < col; i++) g.append(s('rect', { x: i * 50, y: 0, width: 51, height: A, class: i % 2 ? 'pasto-b' : 'pasto-a' }));
    g.append(s('path', { class: 'p-cal', d: col === 20 ? 'M2 2H998V418H2ZM500 2V418M2 110H130V310H2M998 110H870V310H998' : 'M2 2H498V638H2ZM2 320H498M120 2V95H380V2M120 638V545H380V638' }), s('circle', { class: 'p-cal', cx: W / 2, cy: A / 2, r: 60 }));
    for (let i = 0; i < 100; i++) { const c = s('circle', { cx: 25 + (i % col) * 50, cy: (Math.floor(i / col) + .5) * A / fil, r: 19, class: 'p-bola' }); bolas.push(c); g.append(c); }
    const nom = () => [[p.local, p.p_local, 'L'], [T('Empate', 'Draw'), p.p_empate, 'E'], [p.visitante, p.p_visitante, 'V']];
    const contar = (r, hechos) => cu.replaceChildren(...nom().map(([t, q, k]) => h('div', {}, h('i', { class: 'p-' + k }), h('b', {}, String(r[k])), h('span', {}, t), h('small', {}, T('esperado: ', 'expected: ') + n(q * hechos)))));
    const limpiar = () => { clearInterval(reloj); bolas.forEach(b => b.setAttribute('class', 'p-bola')); contar({ L: 0, E: 0, V: 0 }, 100); const f = nom().filter(z => z[2] !== 'E').sort((a, b) => b[1] - a[1])[0]; rico(tx, T('El favorito es ', 'The favourite is '), [f[0]], T(`, con ${pct(f[1])}. ¿Cuántas veces crees que falla?`, `, with ${pct(f[1])}. How many times do you think it fails?`)); };
    const jugar = () => {
      limpiar(); const r = { L: 0, E: 0, V: 0 }; let i = 0;
      const uno = () => { const u = Math.random(), k = u < p.p_local ? 'L' : u < p.p_local + p.p_empate ? 'E' : 'V'; r[k]++; bolas[i++].setAttribute('class', 'p-bola p-f' + k); };
      const final = () => { contar(r, 100); const f = p.p_local >= p.p_visitante ? 'L' : 'V'; rico(tx, T('El favorito no ganó en ', 'The favourite did not win in '), [String(100 - r[f])], T(' de los 100 partidos. El modelo esperaba unos ', ' of the 100 matches. The model expected about '), [n(100 * (1 - (f === 'L' ? p.p_local : p.p_visitante)))], T('. Vuelve a jugar: la cuenta cambia, pero se queda cerca.', '. Play again: the count changes but stays close.')); };
      if (quieto) { while (i < 100) uno(); return final(); }
      reloj = setInterval(() => { uno(); contar(r, 100); if (i === 100) { clearInterval(reloj); final(); } }, 18);
    };
    const gr = Object.entries(LIG).map(([k, t]) => [t, x.map((q, i) => [i, q]).filter(([, q]) => q.liga === k).map(([i, q]) => [i, `${q.local} – ${q.visitante}`])]).filter(z => z[1].length);
    p = x[gr[0][1][0][0]];
    el.append(h('div', { class: 'p-mandos' }, elige(T('Partido', 'Match'), gr, v => { p = x[v]; limpiar(); }), boton(T('Jugar 100 veces', 'Play 100 times'), jugar)), cu, g, tx);
    limpiar();
  }

  // ---------------------------------------------------------------- Vektor FX
  function vektor(el, D) {
    const N = en ? { USD: 'US dollar', EUR: 'Euro', MXN: 'Mexican peso', JPY: 'Yen', CNY: 'Yuan', CHF: 'Swiss franc', BRL: 'Real' } : { USD: 'Dólar', EUR: 'Euro', MXN: 'Peso mexicano', JPY: 'Yen', CNY: 'Yuan', CHF: 'Franco suizo', BRL: 'Real' };
    const PL = T(['mañana', 'en una semana', 'en un mes', 'en tres meses', 'en un año'], ['tomorrow', 'in a week', 'in a month', 'in three months', 'in a year']), dias = [1, 5, 21, 63, 252];
    let k = 'USD', i = 2, monto = 1000;
    const W = estrecho(el) ? 540 : 1000, g = lienzo(W, 400, T('Historia reciente y rango futuro', 'Recent history and future range')), tx = dice(), nota = dice('p-chica');
    const ent = h('input', { type: 'number', min: 1, step: 'any', value: monto, inputmode: 'decimal', oninput: () => { monto = Math.max(0, +ent.value || 0); pintar(); } });
    const pintar = () => {
      const m = D.monedas[k], q = m.rangos, todos = [...m.historia, ...q[4]], lo = Math.min(...todos) * .98, hi = Math.max(...todos) * 1.02;
      const Y = v => 390 - (v - lo) / (hi - lo) * 380, x0 = W * .4, XH = j => 10 + j / (m.historia.length - 1) * (x0 - 10), XF = d => x0 + Math.sqrt(d / 252) * W * .58;
      const banda = (a, b, c) => s('path', { class: c, d: `M${x0} ${Y(m.nivel)}` + dias.map((d, j) => `L${XF(d)} ${Y(q[j][b])}`).join('') + dias.map((d, j) => `L${XF(d)} ${Y(q[j][a])}`).reverse().join('') + 'Z' });
      const [a, b, c, d] = q[i], x = XF(dias[i]), dec = m.nivel < 100 ? 2 : 0, f = v => '$' + n(v, dec), izq = x > W * .7;
      g.replaceChildren(banda(0, 3, 'p-banda1'), banda(1, 2, 'p-banda2'), s('path', { class: 'trm', d: 'M' + m.historia.map((v, j) => `${XH(j)} ${Y(v)}`).join('L') }), s('path', { class: 'p-corte', d: `M${x} ${Y(d)}V${Y(a)}` }), ...[a, d].map(v => s('circle', { class: 'p-punta', cx: x, cy: Y(v), r: 8 })), ...[[d, -14], [a, 30]].map(([v, dy]) => s('text', { class: 'p-cota', x: izq ? x - 16 : Math.max(x, 60), y: izq ? Y(v) + (dy < 0 ? 4 : 10) : Math.min(395, Math.max(24, Y(v) + dy)), 'text-anchor': izq ? 'end' : 'middle' }, f(v))));
      rico(tx, `${n(monto, monto % 1 ? 2 : 0)} ${k} ${PL[i]} ${T('te costarían entre', 'would cost you between')} `, [pesos(monto * a)], T(' y ', ' and '), [pesos(monto * d)], T(` en 95 de cada 100 escenarios. Hoy cuestan ${pesos(monto * m.nivel)}.`, ` in 95 out of 100 scenarios. Today they cost ${pesos(monto * m.nivel)} (Colombian pesos).`));
      nota.textContent = m.respaldado[i] ? T('A un día hay un modelo que superó a la regla simple en una prueba escrita de antemano.', 'At one day there is a model that beat the simple rule in a test written beforehand.') : T('Aquí ningún modelo superó a la regla simple, así que se da el rango y ningún número central.', 'Here no model beat the simple rule, so you get the range and no central number.');
    };
    el.append(botones(T('Moneda', 'Currency'), Object.entries(N), k, v => { k = v; pintar(); }), h('div', { class: 'p-mandos' }, campo(T('Cuánto necesitas', 'How much you need'), ent), desliza(T('Para cuándo', 'By when'), 0, 4, 1, i, v => PL[v], v => { i = v; pintar(); })), g, tx, nota);
    pintar();
  }

  // ---------------------------------------------------------------- NowMarket
  function nowmarket(el, D) {
    const W = estrecho(el) ? 540 : 1000, g = lienzo(W, 380, T('Precio mensual', 'Monthly price')), b = lienzo(W, 150, T('Efecto de la temporada por mes', 'Seasonal effect by month')), tx = dice(), tt = dice('p-chica'), sub = h('h3', { class: 'p-sub' }, T('En qué meses suele estar más caro', 'When it is usually dearer'));
    let p = D.productos.find(x => x.es.startsWith('Papa parda')) || D.productos[0], geo;
    const nombre = q => (en ? q.en : q.es), ym = i => `${mes(i % 12)} ${Math.floor(i / 12)}`;
    const pintar = () => {
      const N = p.v.length + 3, vals = p.v.filter(v => v != null), hi = Math.max(...vals, p.pron[2][2]) * 1.06, X = i => 10 + i / (N - 1) * (W - 100), Y = v => 340 - v / hi * 320, u = p.v.length - 1, uv = p.v[u];
      geo = { X, Y, N };
      let d = '', abre = true; p.v.forEach((v, i) => { if (v == null) { abre = true; return; } d += `${abre ? 'M' : 'L'}${X(i)} ${Y(v)}`; abre = false; });
      const gr = [s('path', { class: 'p-eje', d: `M10 340H${W - 88}` })];
      for (let i = 0; i < p.v.length; i++) if ((p.ini + i) % 12 === 0) gr.push(s('text', { class: 'p-tick', x: X(i), y: 370, 'text-anchor': 'middle' }, String((p.ini + i) / 12)));
      gr.push(s('path', { class: 'p-abanico', d: `M${X(u)} ${Y(uv)}` + p.pron.map((q, j) => `L${X(u + j + 1)} ${Y(q[2])}`).join('') + p.pron.map((q, j) => `L${X(u + j + 1)} ${Y(q[0])}`).reverse().join('') + 'Z' }), s('path', { class: 'p-linea', d }), s('circle', { class: 'p-hoy', cx: X(u), cy: Y(uv), r: 9 }));
      gr.push(s('text', { class: 'p-cota', x: W - 2, y: Y(p.pron[2][2]) + 4, 'text-anchor': 'end' }, pesos(p.pron[2][2])), s('text', { class: 'p-cota', x: W - 2, y: Y(p.pron[2][0]) + 14, 'text-anchor': 'end' }, pesos(p.pron[2][0])));
      g.replaceChildren(...gr, cruz);
      const e = p.temporada, m = (p.ini + u) % 12;
      sub.hidden = b.style.display = '';
      if (e) {
        const mx = Math.max(...e.map(Math.abs)); b.style.display = sub.hidden = '';
        b.replaceChildren(s('path', { class: 'p-eje', d: `M0 62H${W}` }), ...e.flatMap((v, i) => { const a = Math.abs(v) / mx * 52; return [s('rect', { x: (i + .1) * W / 12, y: v > 0 ? 62 - a : 62, width: W / 15, height: Math.max(a, 1), class: v > 0 ? 'cinta-r' : 'cinta-v' }), s('text', { class: 'p-tick', x: (i + .5) * W / 12, y: 144, 'text-anchor': 'middle' }, W < 600 ? mes(i)[0].toUpperCase() : mes(i))]; }));
      } else { b.style.display = 'none'; sub.hidden = true; }
      const uni = p.unidad === 'kg' ? T('el kilo', 'per kg') : T('cada uno', 'each'), dif = p.var12;
      rico(tx, [nombre(p)], T(`: ${pesos(uv)} ${uni} en ${mes(m, 1)}, `, `: ${pesos(uv)} ${uni} in ${mes(m, 1)}, `), [Math.abs(dif) < .1 ? T('un precio normal', 'a normal price') : `${pct(Math.abs(dif))} ${dif < 0 ? T('más barato', 'cheaper') : T('más caro', 'dearer')}`], T(' frente a su último año. ', ' against its past year. '), ...(e ? [T('Suele estar más caro en ', 'It is usually dearest in '), [mes(e.indexOf(Math.max(...e)), 1)], T(' y más barato en ', ' and cheapest in '), [mes(e.indexOf(Math.min(...e)), 1)], '. '] : []), T(`En ${mes((p.ini + u + 3) % 12, 1)} podría estar entre `, `In ${mes((p.ini + u + 3) % 12, 1)} it could be between `), [pesos(p.pron[2][0])], T(' y ', ' and '), [pesos(p.pron[2][2])], '.');
      tt.textContent = T('Pasa el dedo o el cursor por la línea para ver cada mes. Precios mayoristas: en la tienda se paga más.', 'Move over the line to see each month. Wholesale prices: shops charge more.');
    };
    const cruz = s('g', { class: 'p-cruz' }), lin = s('path', {}), pt = s('circle', { r: 7 }), lab = s('text', { class: 'p-cota', y: 24 }); cruz.append(lin, pt, lab); cruz.style.display = 'none';
    g.addEventListener('pointermove', ev => { const r = g.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * W, i = Math.max(0, Math.min(p.v.length - 1, Math.round((x - 10) / (W - 100) * (geo.N - 1)))), v = p.v[i]; if (v == null) return; cruz.style.display = ''; const X = geo.X(i); lin.setAttribute('d', `M${X} 34V340`); pt.setAttribute('cx', X); pt.setAttribute('cy', geo.Y(v)); lab.setAttribute('x', X); lab.setAttribute('text-anchor', X < 120 ? 'start' : X > W - 140 ? 'end' : 'middle'); lab.textContent = `${ym(p.ini + i)}: ${pesos(v)}`; });
    g.addEventListener('pointerleave', () => { cruz.style.display = 'none'; });
    const c = elige(T('Producto', 'Product'), D.productos.map((q, i) => [i, nombre(q)]), v => { p = D.productos[v]; pintar(); }); c.querySelector('select').value = D.productos.indexOf(p);
    el.append(h('div', { class: 'p-mandos' }, c), g, tx, sub, b, tt); pintar();
  }

  // ---------------------------------------------------------------- Billive
  function billive(el) {
    const base = { a: 20000, d: 60000, m: 3800, s: 83800, i: 11400, t: 95200, n: 3, pago: 'debito' }; let v = { ...base };
    const C = {}, campoN = (k, et) => { const c = h('input', { type: 'number', step: 100, value: v[k], inputmode: 'numeric', 'aria-label': et, oninput: () => { v[k] = +c.value || 0; pintar(); } }); C[k] = c; return h('div', { class: 'p-reng' }, h('span', {}, et), h('span', { class: 'p-peso' }, '$', c)); };
    const li = h('ul', { class: 'p-lista' }), sello = h('div', { class: 'p-sello', 'aria-live': 'polite' });
    const cheq = () => { const ls = [v.a, v.d, v.m], q = [
      [ls.reduce((x, y) => x + y, 0) === v.s, T('Las líneas suman el subtotal', 'Lines add up to the subtotal'), pesos(ls.reduce((x, y) => x + y, 0)), pesos(v.s)],
      [v.s + v.i === v.t, T('Subtotal más IVA da el total', 'Subtotal plus VAT gives the total'), pesos(v.s + v.i), pesos(v.t)],
      [Math.abs(v.d * .19 - v.i) <= 1, T('El IVA es el 19 % del detergente', 'VAT is 19 % of the detergent'), pesos(v.d * .19), pesos(v.i)]]; return q; };
    const pintar = () => {
      const q = cheq(), ok = q.every(x => x[0]), prob = v.pago === 'debito';
      li.replaceChildren(...q.map(([b, t, e, o]) => h('li', { class: b ? 'si' : 'no' }, h('b', {}, t), h('span', {}, b ? T('cuadra', 'matches') : T(`debía dar ${e} y dice ${o}`, `should be ${e} but says ${o}`)))), h('li', { class: prob ? 'si' : 'no' }, h('b', {}, T('El pago se puede probar', 'The payment can be proven')), h('span', {}, prob ? T('tarjeta débito', 'debit card') : T('en efectivo no aplica la deducción', 'cash does not qualify'))));
      sello.className = 'p-sello ' + (ok && prob ? 'si' : 'no');
      rico(sello, [ok && prob ? pesos(v.t * .01) : ok ? T('Por probar', 'Needs proof') : T('A revisión', 'To review')], ok && prob ? T('menos en tu renta gravable: el 1 % de la compra', 'off your taxable income: 1 % of the purchase') : ok ? T('la factura está bien, pero falta demostrar un pago electrónico', 'the invoice is fine, but an electronic payment must be shown') : T('no suma nada hasta que alguien la mire: el programa no adivina', 'nothing is counted until someone looks: the program does not guess'));
    };
    const poner = x => { v = { ...x }; for (const k in C) C[k].value = v[k]; pintar(); };
    const danar = () => { const x = { ...base, pago: v.pago }, k = ['a', 'm', 's', 'i', 't'][Math.floor(Math.random() * 5)]; x[k] += [1000, -1000, 900, -500][Math.floor(Math.random() * 4)]; poner(x); };
    el.append(h('div', { class: 'p-dos' }, h('div', { class: 'p-tiquete' }, h('p', {}, 'SUPERMERCADO LA CANASTA'), campoN('a', T('Arroz 5 kg', 'Rice 5 kg')), campoN('d', T('2 × Detergente 3 L', '2 × Detergent 3 L')), campoN('m', T('Leche caja x 6', 'Milk, box of 6')), h('hr'), campoN('s', 'Subtotal'), campoN('i', T('IVA 19 %', 'VAT 19 %')), campoN('t', 'TOTAL')), h('div', {}, botones(T('Medio de pago', 'Payment method'), [['debito', T('Tarjeta débito', 'Debit card')], ['efectivo', T('Efectivo', 'Cash')]], 'debito', x => { v.pago = x; pintar(); }), li, sello, h('div', { class: 'p-mandos' }, boton(T('Meter un error al azar', 'Add a random error'), danar), boton(T('Dejarla como estaba', 'Restore it'), () => poner({ ...base, pago: v.pago }), 'p-suave')))), h('p', { class: 'p-chica' }, T('Versión reducida: tres de los nueve chequeos y la regla del pago. Factura inventada.', 'Reduced version: three of the nine checks plus the payment rule. Made-up invoice.')));
    pintar();
  }

  // ---------------------------------------------------------------- LeaveBy
  function leaveby(el, D) {
    const E = Object.keys(D.estaciones), F = D.franjas, W = estrecho(el) ? 540 : 1000, X = i => i / F.length * W; let k = E.find(x => /Portal Norte/.test(x)) || E[0], i = 10;
    const tot = F.map((_, j) => E.reduce((a, e) => a + D.estaciones[e][j], 0)), mt = Math.max(...tot);
    const hora = j => { const [a, b] = F[j].split(':').map(Number); return `${a > 12 ? a - 12 : a}:${String(b).padStart(2, '0')} ${a < 12 ? T('a. m.', 'am') : T('p. m.', 'pm')}`; };
    const g = lienzo(W, 340, T('Entradas cada quince minutos', 'Entries every fifteen minutes')), tx = dice(), t2 = dice('p-chica');
    const sil = (v, m) => `M0 300` + v.map((x, j) => `L${X(j + .5)} ${300 - x / m * 270}`).join('') + `L${W} 300Z`;
    const pintar = () => {
      const v = D.estaciones[k], m = Math.max(...v), p = v.indexOf(m), sum = v.reduce((a, b) => a + b, 0), am = v.slice(0, 32).reduce((a, b) => a + b, 0) / sum, x = X(i + .5);
      g.replaceChildren(s('path', { class: 'p-sil', d: sil(v, m) }), s('path', { class: 'p-ref', d: sil(tot, mt).replace('Z', '') }), s('path', { class: 'p-hora', d: `M${x} 0V300` }), s('circle', { class: 'p-horap', cx: x, cy: 300 - v[i] / m * 270, r: 11 }), ...(W < 600 ? [6, 12, 18] : [5, 8, 11, 14, 17, 20]).map(q => s('text', { class: 'p-tick', x: X((q - 4) * 4), y: 330, 'text-anchor': 'middle' }, q === 12 ? T('12 m.', 'noon') : `${q > 12 ? q - 12 : q} ${q < 12 ? T('a. m.', 'am') : T('p. m.', 'pm')}`)));
      rico(tx, T('En los quince minutos desde las ', 'In the fifteen minutes from '), [hora(i)], T(' hubo ', ' there were '), [n(v[i])], T(` entradas, el ${pct(v[i] / m)} de su momento más lleno, que fue a las `, ` entries, ${pct(v[i] / m)} of its busiest moment, which was at `), [hora(p)], en ? '.' : '');
      t2.textContent = (am > .55 ? T('Es una estación de donde se sale por la mañana: ', 'People leave from this station in the morning: ') : am < .35 ? T('Es una estación desde donde se regresa por la tarde: ', 'People return from this station in the evening: ') : T('Se usa parejo durante el día: ', 'It is used evenly through the day: ')) + T(`${pct(am)} de sus ${n(sum)} entradas fueron antes del mediodía. La línea fina es el promedio de todas.`, `${pct(am)} of its ${n(sum)} entries were before noon. The thin line is the average of all stations.`);
    };
    const c = elige(T('Estación', 'Station'), E.map(e => [e, e]), v => { k = v; pintar(); }); c.querySelector('select').value = k;
    const d = desliza(T('Hora', 'Time'), 0, F.length - 1, 1, i, hora, v => { i = v; pintar(); });
    const mover = ev => { const r = g.getBoundingClientRect(); i = Math.max(0, Math.min(F.length - 1, Math.floor((ev.clientX - r.left) / r.width * F.length))); d.poner(i); pintar(); };
    g.addEventListener('pointermove', mover); g.addEventListener('pointerdown', mover);
    el.append(h('div', { class: 'p-mandos' }, c, d), g, tx, t2); pintar();
  }

  // ---------------------------------------------------------------- Nómina Clara
  const vigente = (serie, f) => serie.filter(([d]) => d <= f).pop()[1];
  function recargo(R, salario, ini, horas) {            // ini: Date en UTC. Solo horas ordinarias y días no festivos
    const r = { dia: 0, noche: 0, total: 0, tramos: [] };
    for (let m = 0; m < horas * 60; m++) {
      const t = new Date(ini.getTime() + m * 6e4), f = t.toISOString().slice(0, 10), hh = t.getUTCHours(), noc = hh >= vigente(R.noche_desde, f) || hh < 6, dom = t.getUTCDay() === 0;
      const q = (noc ? vigente(R.nocturno, f) : 0) + (dom ? vigente(R.dominical, f) : 0), v = salario / (vigente(R.jornada, f) * R.factor) / 60 * q;
      r.total += v; r[noc ? 'noche' : 'dia']++; const u = r.tramos[r.tramos.length - 1]; u && u.noc === noc && u.q === q ? u.m++ : r.tramos.push({ noc, q, m: 1 });
    }
    return r;
  }
  function nomina(el, R) {
    let ini = 14, dur = 8, dom = true, me = 23, sal = 1750905;     // me: meses desde enero de 2025
    const g = lienzo(460, 400, T('Reloj de 24 horas', '24-hour clock')), tx = dice(), t2 = dice('p-chica'), hh = x => `${x % 12 || 12}${x % 12 === 0 ? (x % 24 ? ' m.' : ` ${T('a. m.', 'am')}`) : ` ${x % 24 < 12 ? T('a. m.', 'am') : T('p. m.', 'pm')}`}`;
    const hm = x => (en ? `${x % 12 || 12} ${x % 24 < 12 ? 'am' : 'pm'}` : x % 24 === 12 ? '12 m.' : `${x % 12 || 12} ${x % 24 < 12 ? 'a. m.' : 'p. m.'}`);
    const dia = q => { const d = new Date(Date.UTC(2025, q, 1, ini)); while (d.getUTCDay() !== (dom ? 0 : 3)) d.setUTCDate(d.getUTCDate() + 1); return d; };
    const arco = (r, a, b) => { const p = x => [230 + r * Math.sin(x / 12 * Math.PI), 200 - r * Math.cos(x / 12 * Math.PI)], [x, y] = p(a), [z, w] = p(b); return `M${x} ${y}A${r} ${r} 0 ${b - a > 12 ? 1 : 0} 1 ${z} ${w}`; };
    const pintar = () => {
      const d = dia(me), r = recargo(R, sal, d, dur), a = recargo(R, sal, dia(0), dur), noche = vigente(R.noche_desde, d.toISOString().slice(0, 10)); let x = ini;
      g.replaceChildren(s('circle', { class: 'esfera', cx: 230, cy: 200, r: 132 }), s('path', { class: 'noche', d: arco(132, noche, 30) }), ...r.tramos.map(t => { const e = s('path', { class: t.noc ? 'nocturno' : 'dia', 'stroke-width': 8 + 46 * t.q, d: arco(132, x, x + t.m / 60) }); x += t.m / 60; return e; }), s('text', { class: 'pago', x: 230, y: 210, 'text-anchor': 'middle' }, pesos(r.total)), s('text', { class: 'hora', x: 230, y: 30, 'text-anchor': 'middle' }, T('medianoche', 'midnight')), s('text', { class: 'hora', x: 230, y: 392, 'text-anchor': 'middle' }, T('mediodía', 'noon')));
      const mm = `${mes(me % 12, 1)} ${T('de ', '')}${2025 + Math.floor(me / 12)}`;
      rico(tx, T(`En ${mm}, este turno de ${hm(ini)} a ${hm(ini + dur)} suma `, `In ${mm}, this shift from ${hm(ini)} to ${hm(ini + dur)} adds `), [pesos(r.total)], T(' en recargos. ', ' in surcharges. '), ...(me ? [T('En enero de 2025 sumaba ', 'In January 2025 it added '), [pesos(a.total)], '.'] : []));
      t2.textContent = r.tramos.map(t => `${n(t.m / 60, t.m % 60 ? 1 : 0)} h ${t.noc ? T('de noche', 'at night') : T('de día', 'by day')}: ${t.q ? '+' + pct(t.q) : T('sin recargo', 'no surcharge')}`).join('; ') + '. ' + T(`La noche empezaba a las ${noche - 12} p. m. No incluye festivos ni horas extra.`, `Night started at ${noche - 12} pm. Holidays and overtime not included.`);
    };
    const S = h('input', { type: 'number', min: 0, step: 1000, value: sal, inputmode: 'numeric', oninput: () => { sal = Math.max(0, +S.value || 0); pintar(); } });
    el.append(h('div', { class: 'p-dos p-reloj' }, g, h('div', {}, botones(T('Día', 'Day'), [['d', T('Domingo', 'Sunday')], ['s', T('Miércoles', 'Wednesday')]], 'd', v => { dom = v === 'd'; pintar(); }), desliza(T('Empieza', 'Starts'), 0, 23, 1, ini, hm, v => { ini = v; pintar(); }), desliza(T('Dura', 'Lasts'), 1, 8, 1, dur, v => `${v} h`, v => { dur = v; pintar(); }), desliza(T('Fecha', 'Date'), 0, 35, 1, me, v => `${mes(v % 12)} ${2025 + Math.floor(v / 12)}`, v => { me = v; pintar(); }), campo(T('Salario mensual', 'Monthly salary'), S), tx, t2))); pintar();
  }

  // ---------------------------------------------------------------- MyCents
  function mycents(el) {
    const TOPE = 1500000, N = { p: T('Presupuesto', 'Budget'), s: T('Servicios', 'Utilities'), e: T('Extras', 'Extras') }; let v = { p: 860000, s: 214000, e: 0 }, gasto = 80000, reloj;
    const bol = {}, bar = h('i'), tx = dice(), caja = h('div', { class: 'p-bolsillos' });
    const pintar = que => { for (const k in N) bol[k].textContent = pesos(v[k]); bar.style.width = Math.min(100, 100 * v.p / TOPE) + '%'; bar.className = v.p > TOPE ? 'pasado' : '';
      rico(tx, ...(que && que !== 'p' ? [T(`El gasto quedó en ${N[que]} y el presupuesto no se movió. `, `The expense went to ${N[que]} and the budget did not move. `)] : []), v.p > TOPE ? T('Te pasaste por ', 'You are over by ') : T('Te quedan ', 'You have '), [pesos(Math.abs(TOPE - v.p))], v.p > TOPE ? '.' : T(` de ${pesos(TOPE)}.`, ` left of ${pesos(TOPE)}.`)); };
    for (const k in N) { bol[k] = h('b'); caja.append(h('button', { type: 'button', onclick: () => { v[k] += gasto; pintar(k); } }, h('span', {}, N[k]), bol[k], h('small', {}, T('Agregar aquí', 'Add here')))); }
    const l1 = h('i'), l2 = h('i'), o1 = h('output', {}, '0 ms'), o2 = h('output', {}, '0 ms'), fin = dice();
    const correr = () => { cancelAnimationFrame(reloj); const t0 = performance.now(); fin.textContent = ''; const paso = t => { const d = Math.max(0, t - t0), a = Math.min(1, d / 1133), b = Math.min(1, d / 11); l1.style.width = 100 * a + '%'; l2.style.width = 100 * b + '%'; o1.textContent = n(1133 * a) + ' ms'; o2.textContent = n(11 * b) + ' ms'; if (a < 1) reloj = requestAnimationFrame(paso); else rico(fin, T('Cuando la barra oscura terminó, MyCents ya habría encontrado el mes ', 'By the time the dark bar finished, MyCents would have found the month '), [T('103 veces', '103 times')], '.'); }; reloj = requestAnimationFrame(paso); };
    el.append(desliza(T('Valor del gasto', 'Amount'), 10000, 400000, 10000, gasto, pesos, x => { gasto = x; }), caja, h('div', { class: 'p-tope' }, bar), tx, h('h3', { class: 'p-sub' }, T('Buscar un mes entre un millón de gastos', 'Finding one month among a million expenses')), h('div', { class: 'p-carrera' }, h('span', {}, T('Abrir todo el archivo', 'Opening the whole file')), h('div', {}, l1), o1, h('span', {}, 'MyCents'), h('div', { class: 'cobre' }, l2), o2), h('div', { class: 'p-mandos' }, boton(T('Buscar', 'Search'), correr)), fin); pintar();
  }

  // ---------------------------------------------------------------- Seguimiento de mirada
  function mirada(el) {
    const F = T([['De frente', 49, 45], ['A un lado', 224, 72], ['Más cerca', 209, 46], ['Más lejos', 191, 86], ['Cabeza girada', 532, 87], ['Cabeza inclinada', 289, 74], ['Todo a la vez', 593, 167]], [['Facing it', 49, 45], ['To one side', 224, 72], ['Closer', 209, 46], ['Farther', 191, 86], ['Head turned', 532, 87], ['Head tilted', 289, 74], ['All at once', 593, 167]]);
    let f = 4, x = 1115, y = 620; const g = lienzo(1920, 1080, T('Pantalla con íconos', 'Screen with icons')), ic = [], tx = dice();
    g.setAttribute('tabindex', '0'); g.append(s('rect', { class: 'pantalla', width: 1920, height: 1080 }));
    for (let r = 0; r < 6; r++) for (let c = 0; c < 11; c++) { const e = s('rect', { x: 110 + c * 160, y: 95 + r * 160, width: 90, height: 90, rx: 22, class: 'p-ico' }); ic.push([155 + c * 160, 140 + r * 160, e]); g.append(e); }
    const a = s('circle', { class: 'antes' }), b = s('circle', { class: 'p-ahora' }), z = s('path', { class: 'blanco' }); g.append(a, b, z);
    const pintar = () => { const [t, c, m] = F[f]; for (const [e, r] of [[a, c], [b, m]]) { e.setAttribute('cx', x); e.setAttribute('cy', y); e.setAttribute('r', r); } z.setAttribute('d', `M${x - 24} ${y}h48M${x} ${y - 24}v48`); let nc = 0, nm = 0; for (const [u, v, e] of ic) { const d = Math.hypot(u - x, v - y), i1 = d <= c, i2 = d <= m; nc += i1; nm += i2; e.setAttribute('class', 'p-ico' + (i2 ? ' p-ico2' : i1 ? ' p-ico1' : '')); }
      rico(tx, T('Con el método clásico, tu mirada podría estar en ', 'With the classic method, your gaze could be on any of '), [n(nc)], T(` ícono${nc === 1 ? '' : 's'}. Con este, en `, ` icon${nc === 1 ? '' : 's'}. With this one, `), [n(nm)], T(`. Error mediano: ${c} y ${m} píxeles.`, `. Median error: ${c} and ${m} pixels.`)); };
    const mover = ev => { const r = g.getBoundingClientRect(); x = Math.max(0, Math.min(1920, (ev.clientX - r.left) / r.width * 1920)); y = Math.max(0, Math.min(1080, (ev.clientY - r.top) / r.height * 1080)); pintar(); };
    g.addEventListener('pointermove', mover); g.addEventListener('pointerdown', mover);
    g.addEventListener('keydown', ev => { const d = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -40], ArrowDown: [0, 40] }[ev.key]; if (!d) return; ev.preventDefault(); x = Math.max(0, Math.min(1920, x + d[0])); y = Math.max(0, Math.min(1080, y + d[1])); pintar(); });
    el.append(botones(T('Postura', 'Posture'), F.map((q, i) => [i, q[0]]), f, v => { f = +v; pintar(); }), g, tx); pintar();
  }

  // ---------------------------------------------------------------- Quietwatch
  const mediana = v => { const o = [...v].sort((a, b) => a - b), m = o.length >> 1; return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; };
  function detectar(q) {                                 // mismo cálculo de anomalies.is_leaking
    const N = q.length, crece = q[N - 1] - q[0], pend = []; let sc = 0;
    for (let i = 0; i < N - 1; i++) for (let j = i + 1; j < N; j++) { const d = q[j] - q[i]; pend.push(d / (j - i)); sc += Math.sign(d); }
    const p = mediana(pend), tau = sc / (N * (N - 1) / 2), c = q.slice(N - Math.max(3, Math.floor(N / 3))), pc = []; for (let i = 0; i < c.length - 1; i++) for (let j = i + 1; j < c.length; j++) pc.push((c[j] - c[i]) / (j - i));
    const s1 = crece >= 64 && q[0] > 0 && crece / q[0] * 100 >= 10, s2 = p > 0 && tau >= .7, s3 = p > 0 && mediana(pc) >= p * .33;
    return { crece, tau, s1, s2, s3, alerta: s1 && s2 && s3 };
  }
  function quietwatch(el) {
    const P = T([['fuga', 'Fuga'], ['cache', 'Caché que se llena'], ['escalon', 'Un solo salto'], ['sierra', 'Sube y baja'], ['azar', 'Al azar']], [['fuga', 'Leak'], ['cache', 'Cache filling up'], ['escalon', 'A single jump'], ['sierra', 'Up and down'], ['azar', 'Random']]);
    let k = 'fuga', mb = 4, ru = 4, q, reloj; const W = estrecho(el) ? 540 : 1000, g = lienzo(W, 360, T('Memoria durante 30 minutos', 'Memory over 30 minutes')), li = h('ul', { class: 'p-lista p-tres' }), sello = h('div', { class: 'p-sello', 'aria-live': 'polite' });
    const nor = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
    const serie = () => { let x = 0, z = 500; return Array.from({ length: 30 }, (_, i) => { x = .8 * x + nor() * ru; if (k === 'azar') return z += nor() * ru * 2; return 500 + x + ({ fuga: mb * i, cache: mb * 30 / (1 + Math.exp(-(i - 8) / 2.5)), escalon: i > 12 ? mb * 30 : 0, sierra: mb * 12 * ((i % 8) / 8) })[k]; }); };
    const mostrar = m => {
      const hi = Math.max(700, ...q) * 1.05, X = i => 10 + i / 29 * (W - 60), Y = v => 325 - v / hi * 300, d = detectar(q), fin = m >= 30;
      g.replaceChildren(s('path', { class: 'piso', d: `M10 325H${W - 10}` }), s('path', { class: 'propio', d: `M10 ${Y(22.6)}H${W - 50}` }), s('text', { class: 'p-tick', x: 10, y: Y(22.6) - 12 }, T('Quietwatch: 22,6 MB', 'Quietwatch: 22.6 MB')), s('path', { class: fin && d.alerta ? 'fuga' : 'cache', d: 'M' + q.slice(0, m).map((v, i) => `${X(i)} ${Y(v)}`).join('L') }), s('circle', { class: fin && d.alerta ? 'aviso' : 'calma', cx: X(m - 1), cy: Y(q[m - 1]), r: fin && d.alerta ? 14 : 8 }), s('text', { class: 'p-tick', x: 10, y: 353 }, T('minuto 0', 'minute 0')), s('text', { class: 'p-tick', x: W - 50, y: 353, 'text-anchor': 'end' }, T('minuto 30', 'minute 30')));
      if (!fin) { sello.className = 'p-sello'; rico(sello, [T(`Minuto ${m}`, `Minute ${m}`)], T('mirando en silencio', 'watching in silence')); li.style.visibility = 'hidden'; return; }
      li.style.visibility = ''; li.replaceChildren(...[[d.s1, T('Creció lo suficiente', 'It grew enough'), T(`${n(d.crece)} MB; se piden 64 y al menos 10 %`, `${n(d.crece)} MB; 64 and at least 10 % required`)], [d.s2, T('Subió sin retroceder', 'It rose steadily'), T(`constancia ${n(d.tau, 2)}; se pide 0,70`, `steadiness ${n(d.tau, 2)}; 0.70 required`)], [d.s3, T('No se está aplanando', 'It is not levelling off'), d.s3 ? T('al final seguía subiendo', 'it was still rising at the end') : T('al final ya no subía', 'it had stopped rising at the end')]].map(([b, t, e]) => h('li', { class: b ? 'si' : 'no' }, h('b', {}, t), h('span', {}, e))));
      sello.className = 'p-sello ' + (d.alerta ? 'no' : 'si'); rico(sello, [d.alerta ? T('Avisa', 'Alert') : T('Calla', 'Silence')], d.alerta ? T('se cumplen las tres señales: parece una fuga', 'all three signs are met: it looks like a leak') : T('falta al menos una señal: no te molesta', 'at least one sign is missing: it does not bother you'));
    };
    const correr = anima => { clearInterval(reloj); q = serie(); if (!anima || quieto) return mostrar(30); let m = 2; mostrar(m); reloj = setInterval(() => { mostrar(++m); if (m >= 30) clearInterval(reloj); }, 55); };
    const pot = { fuga: T('Crece por minuto', 'Growth per minute') };
    el.append(botones(T('Comportamiento', 'Behaviour'), P, k, v => { k = v; correr(true); }), h('div', { class: 'p-mandos' }, desliza(T('Intensidad', 'Strength'), 0, 10, .5, mb, v => `${n(v, v % 1 ? 1 : 0)} MB/min`, v => { mb = v; correr(false); }), desliza(T('Ruido', 'Noise'), 0, 25, 1, ru, v => `${v} MB`, v => { ru = v; correr(false); }), boton(T('Otra media hora', 'Another half hour'), () => correr(true))), g, sello, li); correr(false);
  }

  // ---------------------------------------------------------------- Tesis
  function escotogenico(el, D) {
    const N = T(['Fermión N₁', 'Escalar φ₁', 'Escalar η'], ['Fermion N₁', 'Scalar φ₁', 'Scalar η']); let i = 8;
    const W = estrecho(el) ? 540 : 1000, g = lienzo(W, 330, T('Escenarios que dan la cantidad observada, por masa', 'Scenarios giving the observed amount, by mass')), tx = dice(), mx = Math.max(...D.dentro.flat()), nb = D.bordes.length - 1, ley = h('ul', { class: 'historia__ley' }, ...N.map((t, c) => h('li', { class: 'l' + c }, t)));
    const pintar = () => {
      const w = W / nb; g.replaceChildren(s('rect', { class: 'p-sel', x: i * w, y: 0, width: w, height: 300 }), ...D.dentro.flatMap((v, c) => v.map((q, j) => { const a = q ? Math.max(3, Math.sqrt(q / mx) * 290) : 0; return s('rect', { x: j * w + 5 + c * (w - 10) / 3, y: 300 - a, width: (w - 14) / 3, height: a, class: 'b' + c + (j === i ? ' sel' : '') }); })), ...D.bordes.filter((_, j) => j % 4 === 0).map(b => s('text', { class: 'p-tick', x: (b - 100) / 800 * W, y: 326, 'text-anchor': b === 100 ? 'start' : b === 900 ? 'end' : 'middle' }, b + ' GeV')));
      const v = D.dentro.map(q => q[i]), t = v.reduce((a, b) => a + b, 0), m = v.indexOf(Math.max(...v));
      rico(tx, T(`Si pesara entre ${D.bordes[i]} y ${D.bordes[i + 1]} GeV, `, `If it weighed between ${D.bordes[i]} and ${D.bordes[i + 1]} GeV, `), [n(t)], T(` escenario${t === 1 ? '' : 's'} darían la cantidad observada: `, ` scenario${t === 1 ? '' : 's'} would give the observed amount: `), v.map((q, c) => `${N[c]}, ${n(q)}`).join('; ') + '. ', ...(t ? [T('Domina ', 'The leader is '), [N[m]], '.'] : []));
    };
    const d = desliza(T('Masa', 'Mass'), 0, nb - 1, 1, i, v => `${D.bordes[v]}–${D.bordes[v + 1]} GeV`, v => { i = v; pintar(); });
    g.addEventListener('pointermove', ev => { const r = g.getBoundingClientRect(); i = Math.max(0, Math.min(nb - 1, Math.floor((ev.clientX - r.left) / r.width * nb))); d.poner(i); pintar(); });
    el.append(d, g, ley, tx, h('p', { class: 'p-chica' }, T('La altura usa raíz cuadrada para que se vean también los grupos pequeños. El barrido buscaba a propósito zonas prometedoras, así que la cantidad de escenarios no es una probabilidad.', 'Heights use a square root so small groups can be seen too. The scan looked for promising areas on purpose, so the number of scenarios is not a probability.'))); pintar();
  }

  const PIEZAS = { futbol, vektor, nowmarket, billive, leaveby, nomina, mycents, mirada, quietwatch, escotogenico };
  const traer = u => fetch(u).then(r => (r.ok ? r.json() : Promise.reject(r.status)));
  const cargar = el => {
    const { probar, datos } = el.dataset, us = datos ? datos.split(' ') : [];
    (us.length ? us.reduce((p, u) => p.catch(() => traer(u)), Promise.reject()) : Promise.resolve()).then(d => { el.replaceChildren(); PIEZAS[probar](el, d); el.classList.add('listo'); })
      .catch(e => { console.error(e); el.textContent = T('No se pudo cargar esta parte. Recarga la página para intentarlo de nuevo.', 'This part could not be loaded. Reload the page to try again.'); });
  };
  if (typeof window.__pruebas === 'object') Object.assign(window.__pruebas, { recargo, detectar });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); cargar(e.target); } }), { rootMargin: '600px' });
  document.querySelectorAll('[data-probar]').forEach(e => io.observe(e));
})();
