// Láminas de física en canvas 2D, sin librerías. Cada una se dibuja al entrar en pantalla, se queda
// quieta unos segundos y vuelve a empezar, mientras esté a la vista. Colores: quarks y hadrones en coral, leptones en hielo, bosones en oro.
// El azar lleva semilla fija: la lámina sale siempre igual.
(function () {
  'use strict';
  var lienzos = [].slice.call(document.querySelectorAll('[data-lamina]'));
  if (!lienzos.length || !window.IntersectionObserver || !window.ResizeObserver) return;
  var TAU = Math.PI * 2, C = {}, DIA = {}, NOCHE = {}, DATOS = window.DATOS_LAMINAS;

  function leerColores() {
    var e = getComputedStyle(document.documentElement);
    function v(n) { return e.getPropertyValue(n).trim(); }
    DIA = { quark: v('--c-quark'), lepton: v('--c-lepton'), boson: v('--c-boson'), tinta: v('--tinta'), lapiz: v('--lapiz'), mate: v('--f-mate'), sans: v('--f-sans') };
    // las escenas nocturnas son oscuras también en el tema claro
    NOCHE = { quark: '#FF6F5E', lepton: '#35C8E2', boson: '#E0AE3C', tinta: '#F1F3F6', lapiz: '#8C93A3', mate: DIA.mate, sans: DIA.sans };
  }
  function azar(s) {
    return function () {
      s = s + 0x6D2B79F5 | 0;
      var t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function normal(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r()); }
  function tramo(t, a, b) { return Math.max(0, Math.min(1, (t - a) / (b - a))); }

  // ---------- trazos ----------
  function linea(g, p, t, color, ancho, alfa) {
    if (t <= 0) return;
    var n = Math.min(p.length, Math.max(2, Math.ceil(p.length * t)));
    g.globalAlpha = alfa == null ? 1 : alfa; g.strokeStyle = color; g.lineWidth = ancho; g.beginPath();
    for (var i = 0; i < n; i++) { if (i) g.lineTo(p[i][0], p[i][1]); else g.moveTo(p[i][0], p[i][1]); }
    g.stroke(); g.globalAlpha = 1;
  }
  function recta(a, b) {
    var p = [];
    for (var i = 0; i <= 40; i++) p.push([a[0] + (b[0] - a[0]) * i / 40, a[1] + (b[1] - a[1]) * i / 40]);
    return p;
  }
  function arco(cx, cy, r, a, b) {
    var p = [];
    for (var i = 0; i <= 60; i++) { var u = a + (b - a) * i / 60; p.push([cx + r * Math.cos(u), cy + r * Math.sin(u)]); }
    return p;
  }
  // Fotón o W (onda) y gluon (rizo) a lo largo de un segmento.
  function onda(a, b, amp, paso, rizo) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, n = Math.max(1, Math.round(L / paso)), N = n * 16, p = [];
    for (var i = 0; i <= N; i++) {
      var f = i / N * n * TAU, s = L * i / N, o = amp * Math.sin(f);
      if (rizo) s += amp * .95 * (Math.cos(f) - 1) * Math.min(1, i / 8) * Math.min(1, (N - i) / 8);
      p.push([a[0] + ux * s - uy * o, a[1] + uy * s + ux * o]);
    }
    return p;
  }
  function flecha(g, p, donde, t, color) {
    if (t < donde) return;
    var i = Math.max(1, Math.round((p.length - 1) * donde)), a = p[i - 1], b = p[i], u = Math.atan2(b[1] - a[1], b[0] - a[0]), s = 8;
    g.fillStyle = color; g.beginPath(); g.moveTo(b[0] + s * Math.cos(u), b[1] + s * Math.sin(u));
    g.lineTo(b[0] + s * Math.cos(u + 2.4), b[1] + s * Math.sin(u + 2.4)); g.lineTo(b[0] + s * Math.cos(u - 2.4), b[1] + s * Math.sin(u - 2.4)); g.fill();
  }
  function trazo(g, p, t, color, o) {
    o = o || {};
    if (o.guion) g.setLineDash([9, 7]);
    linea(g, p, t, color, 2.2); g.setLineDash([]);
    if (o.flecha) flecha(g, p, o.flecha, t, color);
  }
  function punto(g, x, y, r, color, alfa) {
    g.globalAlpha = alfa == null ? 1 : alfa; g.fillStyle = color;
    g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); g.globalAlpha = 1;
  }
  function vertices(g, v, t) { if (t > 0) v.forEach(function (p) { punto(g, p[0], p[1], 4.5, C.tinta, t); }); }
  // Símbolo de partícula: base en cursiva, con subíndice y superíndice opcionales («ν_μ», «e^−»).
  function simbolo(g, s, x, y, t, color, cuerpo) {
    if (t <= 0) return;
    cuerpo = cuerpo || 20;
    var m = /^([^_^]+)(?:_([^^]+))?(?:\^(.+))?$/.exec(s);
    g.globalAlpha = Math.min(1, t); g.fillStyle = color || C.tinta; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'italic ' + cuerpo + 'px ' + C.mate; g.fillText(m[1], x, y);
    var w = g.measureText(m[1]).width / 2 + 1; g.textAlign = 'left'; g.font = Math.round(cuerpo * .68) + 'px ' + C.mate;
    if (m[2]) g.fillText(m[2], x + w, y + cuerpo * .3);
    if (m[3]) g.fillText(m[3], x + w + 3, y - cuerpo * .3);
    g.globalAlpha = 1;
  }
  function rotulo(g, s, x, y, t, lado, cuerpo) {
    if (t <= 0) return;
    g.globalAlpha = Math.min(1, t); g.fillStyle = C.tinta; g.font = (cuerpo || 14) + 'px ' + C.sans; g.textAlign = lado; g.textBaseline = 'middle';
    g.fillText(s, x, y); g.globalAlpha = 1;
  }

  var D = {};

  // ---------- cámara de niebla ----------
  // Campo magnético hacia dentro de la página: las cargas positivas giran en sentido antihorario.
  // El radio es proporcional al momento; al perder energía, la espiral se cierra.
  function curva(o) {
    var p = [], x = o.x, y = o.y, a = o.a, m = o.p, s = 0, ds = o.ds || 1;
    while (m > (o.fin || 4) && s < (o.max || 6000)) {
      p.push([x, y]); a -= o.q * ds / m; m -= ds * o.pierde * (1 + 5 / Math.max(m, 6));
      x += Math.cos(a) * ds; y += Math.sin(a) * ds; s += ds;
    }
    p.push([x, y]); p.a = a;
    return p;
  }
  function hoja(W, H, k) {
    var c = document.createElement('canvas'), g;
    c.width = Math.max(1, Math.round(W * k)); c.height = Math.max(1, Math.round(H * k));
    g = c.getContext('2d'); g.setTransform(c.width / W, 0, 0, c.height / H, 0, 0); g.lineCap = 'round';
    return { c: c, g: g };
  }
  // Ruido suave en dos dimensiones, para el vapor y la condensación irregular.
  function ruido(r) {
    var T = [], i;
    for (i = 0; i < 4096; i++) T.push(r());
    function v(x, y) { return T[(x & 63) * 64 + (y & 63)]; }
    return function (x, y) {
      var i = Math.floor(x), j = Math.floor(y), u = x - i, w = y - j;
      u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w);
      return (v(i, j) * (1 - u) + v(i + 1, j) * u) * (1 - w) + (v(i, j + 1) * (1 - u) + v(i + 1, j + 1) * u) * w;
    };
  }
  // Estelas de gotas finísimas bajo luz lateral. Se pintan una sola vez sobre una hoja aparte:
  // núcleo nítido, halo desenfocado (una hoja pequeña ampliada) y vapor de fondo.
  // Tinte de cada partícula: [gotas, halo]. Suave, para que siga pareciendo una foto.
  var TINTE = { menos: ['#CDEFFA', '#4FC3E8'], mas: ['#FFD3E4', '#F0719F'], muon: ['#DDF5D3', '#86CF77'], pion: ['#FFD6C6', '#FF8159'], alfa: ['#E4D8FF', '#A283F2'] };
  function prepararNiebla(W, H, G, d) {
    var r = azar(11), n = ruido(azar(2)), e = H / 420, amplio = W > 700, T = [], R = [], i;
    var f = hoja(W, H, Math.min(1, 220 / W)), w = f.c.width, h = f.c.height, im = f.g.getImageData(0, 0, w, h);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var X = x / w * W / 420, Y = y / h, b = n(X * 3, Y * 4 + 9) * .5 + n(X * 7 + 5, Y * 10) * .3 + n(X * 15, Y * 22 + 3) * .2;
      var luz = (.3 + .7 * Math.exp(-Math.pow((x / w - .3) / .42, 2))) * (.35 + .65 * Y), q = luz * (.22 + 1.1 * Math.max(0, b - .34)), k = (y * w + x) * 4;
      im.data[k] = 5 + 56 * q; im.data[k + 1] = 8 + 92 * q; im.data[k + 2] = 13 + 104 * q; im.data[k + 3] = 255;
    }
    f.g.putImageData(im, 0, 0);
    function mas(p, a, b, grosor, luz, tinte, vejez) { T.push({ c: tinte, p: p, a: a, b: b, s: grosor, l: luz, v: vejez || 0, i: 0, f: r() * 50 }); return p; }
    function electron(x, y, a, p, q, t0, t1) { return mas(curva({ x: x, y: y, a: a, p: p * e, q: q, pierde: .1 }), t0, t1, .95, 1, q > 0 ? TINTE.mas : TINTE.menos); }
    // muones cósmicos: casi rectos y tenues; uno viejo, ancho y difuso
    [[.07, 1.36], [.33, 1.72], [.64, 1.95], [.93, 1.5]].forEach(function (m, i) {
      mas(curva({ x: W * m[0], y: -8, a: m[1], p: 5200 * e, q: i % 2 ? 1 : -1, pierde: .02, max: H * 1.6 }), i * .08, .3 + i * .1, i === 1 ? 2.6 : .9, i === 1 ? .5 : .62, TINTE.muon, i === 1 ? 1 : 0);
    });
    function par(x, y, a, p1, p2, t0, t1, largo) {
      electron(x, y, a - .08, p1, 1, t0, t1); electron(x, y, a + .08, p2, -1, t0, t1);
      R.push([[x - Math.cos(a) * largo * e, y - Math.sin(a) * largo * e], [x, y], t0 - .18, t0]);
    }
    G.vx = W * (amplio ? .54 : .42); G.vy = H * .5; G.pi = null;
    par(G.vx, G.vy, 0, 122, 110, .25, .95, 190);
    if (amplio) {
      par(W * .83, H * .42, .45, 70, 80, .4, .95, 110);
      // un pion se detiene y decae en un muon; este, en un positrón
      var pi = mas(curva({ x: W * .12, y: H * 1.02, a: -.75, p: 430 * e, q: 1, pierde: .5, max: 240 * e }), .2, .42, 1.3, 1.5, TINTE.pion);
      var mu = mas(curva({ x: pi[pi.length - 1][0], y: pi[pi.length - 1][1], a: pi.a - 1.1, p: 130 * e, q: 1, pierde: .9, max: 56 * e }), .42, .5, 1.3, 1.6, TINTE.muon);
      electron(mu[mu.length - 1][0], mu[mu.length - 1][1], mu.a + 2.2, 88, 1, .5, .95);
      G.pi = pi[Math.round(pi.length * .45)]; G.mu = mu[mu.length >> 1];
    }
    // partículas alfa del radón del aire: cortas, gruesas y en cualquier dirección
    var A = amplio ? [[.37, .74, .5], [.435, .2, 2.5], [.68, .86, -.4], [.725, .22, 1.2], [.25, .2, -.7], [.96, .8, 2.2]] : [[.16, .8, -.5], [.86, .16, .9]];
    A.forEach(function (a, i) { mas(curva({ x: W * a[0], y: H * a[1], a: a[2], p: 900, q: 1, pierde: .1, max: (46 + r() * 16) * e }), .1 + i * .1, .16 + i * .1, 2.1, 5, TINTE.alfa); });
    G.alfa = [W * A[0][0], H * A[0][1]];
    // electrones sueltos, de muy baja energía: se enredan y se apagan
    for (i = 0; i < 7 * W / 1400; i++) {
      var p = [], u = r() * W, v = r() * H, g = r() * TAU, L = 70 + r() * 90;
      for (var j = 0; j < L; j++) { p.push([u, v]); g += normal(r) * .13 + .03; u += Math.cos(g); v += Math.sin(g); }
      mas(p, r() * .6, .7 + r() * .3, 1, .4, TINTE.menos);
    }
    G.T = T; G.R = R; G.n = n; G.r = r; G.fondo = f.c; G.nitida = hoja(W, H, d); G.halo = hoja(W, H, .2);
    G.nitida.g.fillStyle = '#E9F6F8';
    // niebla fina: gotas sueltas, más abajo que arriba
    for (i = 0; i < W * H / 90; i++) { G.nitida.g.globalAlpha = .03 + r() * .1; G.nitida.g.fillRect(r() * W, H * Math.sqrt(r()), .9, .9); }
  }
  D.niebla = function (g, W, H, t, G, d) {
    var clave = W + 'x' + H + 'x' + d;
    if (G.k !== clave || G.otra) { prepararNiebla(W, H, G, d); G.k = clave; G.otra = false; }
    var r = G.r, n = G.n, c = G.nitida.g, h = G.halo.g, e = H / 420;
    G.T.forEach(function (q) {
      var L = q.p.length, N = Math.floor(L * tramo(t, q.a, q.b));
      c.fillStyle = q.c[0]; h.strokeStyle = q.c[1];
      for (; q.i < N; q.i++) {
        var i = q.i, P = q.p[i], s = i + q.f * 99, cabo = Math.min(1, i / 6, (L - i) / 14);
        // el gas arrastra la estela: ondulación lenta y tramos más o menos densos
        var ox = (n(s * .012, q.f) - .5) * (4 + 12 * q.v), oy = (n(q.f, s * .012) - .5) * (4 + 12 * q.v), den = (.35 + 1.3 * n(s * .07, q.f + 7)) * cabo;
        var grumo = r() < .012 ? 3 : 1, k = Math.round(9 * q.l * den * (q.s > 2 ? 1.5 : 1)) * grumo;
        for (; k > 0; k--) {
          var z = r() < .7 ? q.s * .55 : q.s * 1.5 * Math.sqrt(grumo);
          c.globalAlpha = .07 + .26 * r(); c.fillRect(P[0] + ox + normal(r) * z, P[1] + oy + normal(r) * z, .5 + r() * .55, .5 + r() * .55);
        }
        if (i % 5 === 0 && i) {
          var B = q.p[i - 5]; h.globalAlpha = Math.min(.8, .3 * Math.sqrt(q.l) * den); h.lineWidth = 5 + q.s * 2.4;
          h.beginPath(); h.moveTo(B[0] + ox, B[1] + oy); h.lineTo(P[0] + ox, P[1] + oy); h.stroke();
        }
      }
    });
    g.imageSmoothingQuality = 'high'; g.drawImage(G.fondo, 0, 0, W, H);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; g.drawImage(G.halo.c, 0, 0, W, H); g.globalAlpha = 1; g.drawImage(G.nitida.c, 0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    var v = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .62); v.addColorStop(0, 'rgba(4,6,10,0)'); v.addColorStop(1, 'rgba(4,6,10,.72)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    g.setLineDash([2, 8]); G.R.forEach(function (x) { linea(g, recta(x[0], x[1]), tramo(t, x[2], x[3]), C.boson, 1.6, .85); }); g.setLineDash([]);
    var s = tramo(t, .6, .8);
    simbolo(g, 'γ', G.vx - 120 * e, G.vy - 18 * e, s, C.boson, 22); simbolo(g, 'e^+', G.vx + 130 * e, G.vy - 172 * e, s, '#FF9DBE', 22); simbolo(g, 'e^−', G.vx + 122 * e, G.vy + 158 * e, s, '#86DAF3', 22);
    if (G.pi) { simbolo(g, 'π^+', G.pi[0] + 24, G.pi[1] + 14, s, '#FFA485', 20); simbolo(g, 'μ^+', G.mu[0] - 4, G.mu[1] + 26, s, '#ABE39D', 20); simbolo(g, 'α', G.alfa[0] - 14, G.alfa[1] - 8, s, '#C3AEFA', 22); }
  };

  // ---------- cámara de burbujas ----------
  D.burbujas = function (g, W, H, t) {
    var r = azar(6), e = H / 210, i, vx = W * .34, vy = H * .56;
    function tr(o, color, ancho, a, b, alfa) { o.ds = .8; linea(g, curva(o), tramo(t, a, b), color, ancho, alfa); }
    for (i = 0; i < 7; i++) if (i !== 3) tr({ x: -4, y: H * (.12 + i * .13) + normal(r) * 3, a: -.02, p: 1500 * e, q: -1, pierde: .02, max: W * 1.1 }, C.tinta, .9, 0, .35, .4);
    tr({ x: -4, y: vy - 2, a: 0, p: 1500 * e, q: -1, pierde: .02, max: vx + 4 }, C.tinta, 1.5, 0, .25);
    [[-.5, 300, 1], [-.2, 420, -1], [.28, 340, 1], [.6, 210, -1]].forEach(function (k) { tr({ x: vx, y: vy, a: k[0], p: k[1] * e, q: k[2], pierde: .1, max: W }, C.quark, 1.5, .25, .6); });
    // una partícula neutra no deja traza; se ve cuando decae en dos cargadas
    var v0 = [vx + 62 * e, vy - 12 * e];
    g.setLineDash([2, 6]); linea(g, recta([vx, vy], v0), tramo(t, .3, .45), C.lapiz, 1.3); g.setLineDash([]);
    tr({ x: v0[0], y: v0[1], a: -.35, p: 160 * e, q: -1, pierde: .1, max: W }, C.quark, 1.3, .45, .75); tr({ x: v0[0], y: v0[1], a: -.1, p: 330 * e, q: 1, pierde: .1, max: W }, C.quark, 1.3, .45, .75);
    [[.16, .25, -.9, 34], [.6, .25, -1, 46], [.83, .77, .5, 30], [.5, .88, -.6, 20], [.9, .2, -.4, 17]].forEach(function (s, i) {
      tr({ x: W * s[0], y: H * s[1], a: s[2], p: s[3] * e, q: -1, pierde: .05, fin: 2 }, C.lepton, 1.4, .3 + i * .06, .8 + i * .04);
    });
    punto(g, vx, vy, 3, C.tinta, tramo(t, .2, .3));
  };

  // ---------- diagramas de Feynman ----------
  D.higgs = function (g, W, H, t) {
    var e = Math.min(H / 320, W / 640), cx = W / 2, cy = H * .5, borde = Math.min(390, W / 2 / e - 16);
    function X(x, y) { return [cx + x * e, cy + y * e]; }
    var a1 = X(-190, -78), a2 = X(-190, 78), a3 = X(-74, 0), b3 = X(74, 0), b1 = X(190, -78), b2 = X(190, 78);
    var A = tramo(t, 0, .28), B = tramo(t, .25, .5), M = tramo(t, .45, .62), K = tramo(t, .6, .82), F = tramo(t, .78, 1), o = { flecha: .55 };
    [-1, 1].forEach(function (s) {
      trazo(g, onda(X(-borde, 126 * s), s < 0 ? a1 : a2, 8 * e, 15 * e, true), A, C.boson);
      trazo(g, onda(s < 0 ? b1 : b2, X(borde, 126 * s), 8 * e, 23 * e), F, C.boson);
    });
    [[a1, a3], [a3, a2], [a2, a1]].forEach(function (x) { trazo(g, recta(x[0], x[1]), B, C.quark, o); });
    trazo(g, recta(a3, b3), M, C.tinta, { guion: true });
    [[b3, b1], [b1, b2], [b2, b3]].forEach(function (x) { trazo(g, recta(x[0], x[1]), K, C.quark, o); });
    vertices(g, [a1, a2, a3], B); vertices(g, [b1, b2, b3], K);
    var c = Math.max(19, 27 * e), m = (borde + 190) / 2;
    [[-m, -134, 'g', C.boson, A], [-m, 136, 'g', C.boson, A], [-216, 0, 't', C.quark, B], [-118, -66, 't', C.quark, B], [-118, 68, 't', C.quark, B], [0, -26, 'H', C.tinta, M],
      [216, 0, 't', C.quark, K], [118, -66, 't', C.quark, K], [118, 68, 't', C.quark, K], [m, -134, 'γ', C.boson, F], [m, 136, 'γ', C.boson, F]]
      .forEach(function (x) { var q = X(x[0], x[1]); simbolo(g, x[2], q[0], q[1], x[4], x[3], c); });
  };
  D.escotogenico = function (g, W, H, t) {
    // el bucle es un círculo; lo único que se alarga con el ancho son las líneas de los neutrinos
    var e = Math.min(H / 290, W / 480), cx = W / 2, cy = H * .78, R = 138, borde = W / 2 / e;
    function X(x, y) { return [cx + x * e, cy + y * e]; }
    var u = X(-R, 0), v = X(R, 0), c = X(0, -R), A = tramo(t, 0, .35), B = tramo(t, .3, .5), K = tramo(t, .45, .75), F = tramo(t, .7, .95);
    trazo(g, recta(X(-borde, 0), u), A, C.lepton, { flecha: .55 }); trazo(g, recta(X(borde, 0), v), A, C.lepton, { flecha: .55 });
    trazo(g, recta(u, v), B, C.tinta);
    trazo(g, arco(cx, cy, R * e, Math.PI, Math.PI * 1.5), K, C.boson, { guion: true }); trazo(g, arco(cx, cy, R * e, TAU, Math.PI * 1.5), K, C.boson, { guion: true });
    trazo(g, recta(c, X(-78, -R - 60)), F, C.tinta, { guion: true }); trazo(g, recta(c, X(78, -R - 60)), F, C.tinta, { guion: true });
    vertices(g, [u, v], B); vertices(g, [c], K);
    var z = Math.max(17, 27 * e), lado = (borde + R) / 2;
    [[-lado, 32, 'ν', C.lepton, A], [lado, 32, 'ν', C.lepton, A], [0, 32, 'N', C.tinta, B], [-R + 12, -R + 12, 'η', C.boson, K], [R - 12, -R + 12, 'η', C.boson, K],
      [-116, -R - 56, '⟨φ⟩', C.tinta, F], [116, -R - 56, '⟨φ⟩', C.tinta, F]]
      .forEach(function (x) { var q = X(x[0], x[1]); simbolo(g, x[2], q[0], q[1], x[4], x[3], z); });
  };
  D.beta = function (g, W, H, t) {
    var e = Math.min(H / 220, W / 310), A = tramo(t, 0, .4), B = tramo(t, .35, .65), F = tramo(t, .6, 1), o = { flecha: .55 };
    function X(x, y) { return [W / 2 + x * e, H / 2 + y * e]; }
    var v = X(-24, 44), w = X(34, -30);
    trazo(g, recta(X(-100, 88), X(100, 88)), A, C.quark, o); trazo(g, recta(X(-100, 66), X(100, 66)), A, C.quark, o);
    trazo(g, recta(X(-100, 44), v), A, C.quark, o); trazo(g, recta(v, X(100, 44)), tramo(t, .3, .6), C.quark, o);
    trazo(g, onda(v, w, 6 * e, 16 * e), B, C.boson); trazo(g, recta(w, X(100, -88)), F, C.lepton, o); trazo(g, recta(X(100, -26), w), F, C.lepton, o);
    vertices(g, [v], B); vertices(g, [w], F);
    [[-112, 43, 'd', C.quark, A], [-112, 65, 'u', C.quark, A], [-112, 87, 'd', C.quark, A], [112, 43, 'u', C.quark, F], [112, 65, 'u', C.quark, F], [112, 87, 'd', C.quark, F],
      [-26, -6, 'W^−', C.boson, B], [114, -92, 'e^−', C.lepton, F], [116, -26, 'ν̄', C.lepton, F], [-138, 65, 'n', C.tinta, A], [138, 65, 'p', C.tinta, F]]
      .forEach(function (x) { var q = X(x[0], x[1]); simbolo(g, x[2], q[0], q[1], x[4], x[3], 20); });
  };

  // ---------- cascada cósmica ----------
  // Cascada esquemática en 3D: un protón inclinado, aire que se hace más denso hacia abajo (exponencial,
  // 7,5 km) y las reglas básicas: el pion neutro da dos fotones, el cargado choca o decae en un muon,
  // y fotones y electrones se duplican hasta quedarse sin energía. Longitudes y ángulos, exagerados.
  var AIRE = 1030, ALTO = 25;
  function simular(W, Y0) {
    var r = azar(14), S = [], th = Math.min(.87, Math.atan(.6 * W / Y0)), Ec = 1 / 3200, gx = W * (W > 700 ? .46 : .4), suelo = [], i;
    function X(y) { return AIRE * Math.exp(-ALTO * (1 - y / Y0) / 7.5); }
    function avanzar(p, d, dX) {
      var x2 = X(p[1]) + dX * d[1], y2 = x2 >= AIRE ? Y0 : Y0 * (1 + 7.5 * Math.log(x2 / AIRE) / ALTO), L = (y2 - p[1]) / d[1];
      return [p[0] + d[0] * L, y2, p[2] + d[2] * L];
    }
    function desviar(d, s) {
      var v = [d[0] + normal(r) * s, d[1] + normal(r) * s * .5, d[2] + normal(r) * s], m = Math.hypot(v[0], v[1], v[2]);
      v[1] = Math.max(.22 * m, v[1]); return [v[0] / m, v[1] / m, v[2] / m];
    }
    function abre(E) { return Math.min(.42, .034 * Math.pow(E, -.3)); }
    function rama(p, d, E, tipo) {
      if (S.length > 15000) return;
      var corto = (tipo === 'e' || tipo === 'g') && E < Ec, k, n;
      var q = avanzar(p, d, tipo === 'm' ? 1e5 : tipo === 'h' ? -58 * Math.log(1 - r() * .95) + 8 : (corto ? 34 : 60) * (.45 + 1.1 * r()));
      S.push({ a: p, b: q, c: tipo, E: E });
      if (q[1] >= Y0) { suelo.push([q[0], q[2], tipo]); return; }
      if (corto || tipo === 'm') return;
      if (tipo === 'h') {
        if ((E < .022 && r() < .8) || E < .002) { rama(q, desviar(d, .05), E * .8, 'm'); return; }
        var f = [], tot = 0;
        n = 5 + Math.floor(r() * 4);
        for (k = 0; k < n; k++) { f.push(k ? -Math.log(1 - r() * .98) + .1 : n * .45); tot += f[k]; }
        f.forEach(function (x, k) {
          var E2 = E * x / tot, v = desviar(d, abre(E2) * 2);
          if (k && r() < .36) { rama(q, desviar(v, abre(E2) * .4), E2 / 2, 'g'); rama(q, desviar(v, abre(E2) * .4), E2 / 2, 'g'); } else rama(q, v, E2, 'h');
        });
      } else {
        k = .25 + .5 * r(); rama(q, desviar(d, abre(E * k)), E * k, 'e'); rama(q, desviar(d, abre(E * (1 - k))), E * (1 - k), tipo === 'g' ? 'e' : 'g');
      }
    }
    var d = [-Math.sin(th), Math.cos(th), 0], y1 = Y0 * .2, p1 = [gx + Math.tan(th) * (Y0 - y1), y1, 0];
    rama(p1, d, 1, 'h');
    var N = 60, perfil = { e: [], m: [], h: [] };
    for (i = 0; i <= N; i++) { perfil.e.push(0); perfil.m.push(0); perfil.h.push(0); }
    S.forEach(function (s) {
      // frente perpendicular al eje: marca cuándo empieza y cuándo termina cada tramo
      s.t0 = -(s.a[0] - p1[0]) * Math.sin(th) + (s.a[1] - p1[1]) * Math.cos(th);
      s.t1 = Math.max(s.t0 + .1, -(s.b[0] - p1[0]) * Math.sin(th) + (s.b[1] - p1[1]) * Math.cos(th));
      var f = s.c === 'm' ? perfil.m : s.c === 'h' ? perfil.h : perfil.e;
      for (var j = Math.ceil(s.a[1] / Y0 * N); j <= s.b[1] / Y0 * N; j++) f[j]++;
    });
    S.sort(function (a, b) { return a.t0 - b.t0; });
    return { S: S, p1: p1, d: d, suelo: suelo, perfil: perfil, N: N, fin: S.reduce(function (m, s) { return Math.max(m, s.t1); }, 0) };
  }
  D.cascada = function (g, W, H, t, G, d) {
    var Y0 = H * .84, e = H / 520, KZ = .2, amplio = W > 900, clave = W + 'x' + H + 'x' + d, i, x, f;
    var col = { h: C.quark, e: C.lepton, g: C.boson, m: C.tinta };
    if (G.k !== clave) {
      G.k = clave; G.q = simular(W, Y0); G.hechos = []; G.linea = hoja(W, H, d); G.brillo = hoja(W, H, .2);
    }
    if (G.otra) { G.otra = false; G.hechos = []; [G.linea, G.brillo].forEach(function (h) { h.g.clearRect(0, 0, W, H); }); }
    var q = G.q, r = azar(5), n = ruido(azar(8)), yh = Y0 - H * .07;
    // cielo, estrellas, montañas y suelo
    f = g.createLinearGradient(0, 0, 0, yh); f.addColorStop(0, '#05070D'); f.addColorStop(.6, '#0A1322'); f.addColorStop(1, '#1B3346');
    g.fillStyle = f; g.fillRect(0, 0, W, yh + 1);
    for (i = 0; i < W * H / 2600; i++) punto(g, r() * W, r() * yh * .85, .3 + r() * .6, C.tinta, .12 + r() * .35);
    [[26, .004, '#10202E'], [13, .011, '#0B1620']].forEach(function (m, k) {
      g.fillStyle = m[2]; g.beginPath(); g.moveTo(0, yh + 2);
      for (x = 0; x <= W + 4; x += 4) g.lineTo(x, yh + 1 - m[0] * e * (n(x * m[1] + k * 20, k) * 1.5 + n(x * m[1] * 5, 4) * .35));
      g.lineTo(W, yh + 2); g.fill();
    });
    f = g.createLinearGradient(0, yh, 0, H); f.addColorStop(0, '#0C1720'); f.addColorStop(1, '#070B11'); g.fillStyle = f; g.fillRect(0, yh, W, H - yh);
    // partículas
    var frente = t === 1 ? Infinity : q.fin * tramo(t, .1, .9), vivos = [];
    function pinta(c, s, k, gordo) {
      var ax = s.a[0], ay = s.a[1] + s.a[2] * KZ, alto = Math.min(1, Math.pow(s.E, .42) * 1.5), m = s.c === 'm';
      c.strokeStyle = col[s.c]; c.globalAlpha = gordo ? Math.min(.4, .02 + alto * .5) : m ? .3 : Math.min(.95, (s.c === 'g' ? .36 : .2) + alto); c.lineWidth = gordo ? 5 : m ? .75 : .55 + 1.9 * alto;
      c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + (s.b[0] - ax) * k, ay + (s.b[1] + s.b[2] * KZ - ay) * k); c.stroke();
    }
    for (i = 0; i < q.S.length && q.S[i].t0 < frente; i++) if (!G.hechos[i]) {
      if (q.S[i].t1 <= frente) { G.hechos[i] = true; pinta(G.linea.g, q.S[i], 1); if (q.S[i].c !== 'm') pinta(G.brillo.g, q.S[i], 1, true); }
      else vivos.push(q.S[i]);
    }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .3; g.drawImage(G.brillo.c, 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(G.linea.c, 0, 0, W, H);
    vivos.forEach(function (s) { pinta(g, s, (frente - s.t0) / (s.t1 - s.t0)); }); g.globalAlpha = 1;
    linea(g, recta([q.p1[0] - q.d[0] / q.d[1] * (q.p1[1] + 5), -5], q.p1), tramo(t, 0, .1), C.tinta, 2.6); punto(g, q.p1[0], q.p1[1], 4, C.tinta, tramo(t, .08, .12));
    // red de detectores: cada tanque brilla según lo que recibe
    var paso = 58 * e, luz = tramo(t, .82, 1);
    for (var j = 0; j < 5; j++) {
      var zf = (j - 1.2) * 86 * e, yf = Y0 + zf * KZ, tam = .8 + j * .09, a = 9 * e * tam, h = 6 * e * tam;
      for (x = (j % 2 ? paso / 2 : 0) + paso * .2; x < W; x += paso) {
        var hits = 0;
        q.suelo.forEach(function (s) { if (Math.abs(s[0] - x) < paso / 2 && Math.abs(s[1] - zf) < 43 * e) hits += s[2] === 'm' ? 1.5 : 1; });
        var b = luz * Math.min(1, hits / 5);
        if (b > 0) { f = g.createRadialGradient(x, yf, 0, x, yf, a * 3.4); f.addColorStop(0, C.lepton); f.addColorStop(1, 'transparent'); g.globalAlpha = b * .5; g.fillStyle = f; g.fillRect(x - a * 3.4, yf - a * 3.4, a * 6.8, a * 6.8); }
        g.globalAlpha = 1; g.fillStyle = '#1A2A37'; g.beginPath(); g.ellipse(x, yf, a, a * .34, 0, 0, Math.PI); g.lineTo(x - a, yf - h); g.lineTo(x + a, yf - h); g.fill();
        g.fillStyle = '#31485A'; g.beginPath(); g.ellipse(x, yf - h, a, a * .34, 0, 0, TAU); g.fill();
        if (b > 0) { g.globalAlpha = b; g.fillStyle = C.lepton; g.fill(); g.globalAlpha = 1; }
      }
    }
    // altura y, si hay sitio, cuántas partículas hay a cada altura
    var ex = amplio ? Math.max(24, (W - 1180) / 2 + 32) + 30 : 34, v = tramo(t, .1, .3);
    [5, 10, 15, 20].forEach(function (km) { var y = Y0 * (1 - km / ALTO); linea(g, [[ex, y], [ex + 7, y]], v, C.lapiz, 1); rotulo(g, String(km), ex - 6, y, v, 'right', 13); });
    linea(g, [[ex, Y0 * .12], [ex, yh - 4]], v, C.lapiz, 1); rotulo(g, 'km', ex - 6, Y0 * .12 + 2, v, 'right', 13);
    if (amplio) {
      var max = Math.max.apply(null, q.perfil.e), desde = Math.round(q.N * .2), hasta = Math.floor(q.N * yh / Y0), w = tramo(t, .15, .95);
      [['e', C.lepton], ['m', C.tinta], ['h', C.quark]].forEach(function (c) {
        linea(g, q.perfil[c[0]].map(function (v, i) { return [ex + 1 + 190 * v / max, i / q.N * Y0]; }).slice(desde, hasta), w, c[1], 1.8);
      });
      rotulo(g, document.documentElement.lang === 'en' ? 'Particles at each height' : 'Partículas a cada altura', ex + 14, Y0 * .12 + 2, v, 'left', 13);
    }
    simbolo(g, 'p', q.p1[0] - q.d[0] / q.d[1] * q.p1[1] * .5 + (amplio ? 20 : -18), q.p1[1] * .5 + (amplio ? 6 : -4), tramo(t, .05, .2), C.tinta, 24);
  };

  // ---------- ondas gravitacionales ----------
  D.ondas = function (g, W, H, t) {
    var ancho = W > 800, L = Math.min(1180, W) - (ancho ? 64 : 32), x0 = (W - L) / 2, cx = ancho ? x0 + L * .24 : W / 2, cy = ancho ? H * .46 : H * .3, R = ancho ? Math.min(L * .26, H * .78) : Math.min(W * .48, H * .5);
    // los agujeros negros se acercan y aceleran hasta fundirse (t = .84), a la vez que el pico de la señal
    var falta = Math.max(0, 1 - t / .84), fase = -13 * Math.pow(falta, .625) + 3 * Math.max(0, t - .84), A = .062 * R, i, j, f, p;
    // espiral de ondas vista en perspectiva: la amplitud baja con la distancia
    function en(r, f) {
      var z = A * Math.cos(2 * f + 13 * r / R - fase * 2.2) * Math.min(1, Math.pow(r / R * 4, 2)) / Math.sqrt(.25 + 3 * r / R) * (1 - Math.pow(r / R, 6));
      return [cx + r * Math.cos(f), cy + r * Math.sin(f) * .54 - z];
    }
    for (i = 3; i <= 34; i++) {
      for (p = [], j = 0; j <= 160; j++) p.push(en(R * i / 34, j / 160 * TAU));
      linea(g, p, 1, C.lepton, 1, (.75 - .6 * i / 34) * tramo(t, i * .012, .2 + i * .012));
    }
    for (j = 0; j < 48; j++) {
      for (p = [], f = j / 48 * TAU, i = 6; i <= 68; i++) p.push(en(R * i / 68, f));
      linea(g, p, tramo(t, .1, .6), C.lepton, .8, .22);
    }
    var sep = R * .13 * Math.pow(falta, .25);
    (falta ? [0, Math.PI] : [0]).forEach(function (o) {
      var a = fase * 1.1 + o + .4, x = cx + sep * Math.cos(a), y = cy + sep * Math.sin(a) * .54 - R * .02, m = R * (falta ? .05 : .068);
      punto(g, x, y, m, '#07080D'); g.strokeStyle = C.boson; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, m, 0, TAU); g.stroke();
    });
    // señal real
    var a0 = ancho ? x0 + L * .54 : x0, a1 = x0 + L, m0 = ancho ? H * .44 : H * .74, al = (ancho ? H * .3 : H * .15) / 125, w = tramo(t, .15, 1), es = document.documentElement.lang !== 'en';
    function senal(v) { return v.map(function (y, i) { return [a0 + (a1 - a0) * i / (v.length - 1), m0 - y * al]; }); }
    linea(g, [[a0, m0], [a1, m0]], 1, C.lapiz, 1, .45);
    linea(g, senal(DATOS.observada), w, C.lepton, 1.5, .85); linea(g, senal(DATOS.teorica), w, C.boson, 2.2);
    var yb = m0 + 125 * al + 8, u = (a1 - a0) / .21;
    linea(g, [[a0, yb], [a1, yb]], 1, C.lapiz, 1, .7);
    [.25, .3, .35, .4, .45].forEach(function (s) {
      var x = a0 + (s - .25) * u;
      linea(g, [[x, yb], [x, yb + 5]], 1, C.lapiz, 1, .7);
      rotulo(g, s.toFixed(2).replace('.', es ? ',' : '.') + (s === .45 ? ' s' : ''), x, yb + 15, 1, s === .25 ? 'left' : 'center', 13);
    });
  };

  // ---------- constelaciones: ascensión recta (h), declinación (°) y magnitud ----------
  var OTONO = {
    alp: [.14, 29.09, 2.06], del: [.655, 30.86, 3.27], mir: [1.162, 35.62, 2.06], alm: [2.065, 42.33, 2.26], mua: [.946, 38.5, 3.87], nua: [.83, 41.08, 4.53],
    mkb: [23.079, 15.21, 2.49], sch: [23.063, 28.08, 2.42], alg: [.221, 15.18, 2.83], hom: [22.691, 10.83, 3.4], bih: [22.17, 6.2, 3.53], eni: [21.736, 9.88, 2.39],
    mat: [22.717, 30.22, 2.94], mup: [22.833, 24.6, 3.48], iop: [22.117, 25.34, 3.76], kap: [21.744, 25.64, 4.13],
    den: [20.691, 45.28, 1.25], sad: [20.37, 40.26, 2.2], gie: [20.77, 33.97, 2.46], zet: [21.216, 30.23, 3.2], dec: [19.75, 45.13, 2.87], iot: [19.495, 51.73, 3.79], eta: [19.938, 35.08, 3.89], alb: [19.512, 27.96, 3.08]
  };
  var VIRGO = {
    nu: [11.764, 6.53, 4.03], bet: [11.845, 1.76, 3.61], eta: [12.332, -.67, 3.89], gam: [12.694, -1.45, 2.74], del: [12.927, 3.4, 3.38], eps: [13.036, 10.96, 2.83], the: [13.166, -5.54, 4.38],
    alp: [13.42, -11.16, .98], zet: [13.578, -.6, 3.37], tau: [14.027, 1.54, 4.26], cn: [14.771, 1.89, 3.72], kap: [14.215, -10.27, 4.19], iot: [14.267, -6, 4.08], mu: [14.718, -5.66, 3.88]
  };
  // Este a la izquierda, como se ve mirando al sur. o: centro (h, °), grados que deben caber y uniones.
  function cielo(g, W, H, t, E, o) {
    var es = Math.min(W / o.an, H / o.al), k = 15 * Math.cos(o.dec * Math.PI / 180) * es, talla = W > 700 ? 1.25 : .8, S = DATOS.cielo;
    function P(h, dec) { var u = h - o.ra; u -= 24 * Math.round(u / 24); return [W / 2 - u * k, H / 2 - (dec - o.dec) * es]; }
    var f = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * .6); f.addColorStop(0, '#0C1626'); f.addColorStop(1, '#05070D'); g.fillStyle = f; g.fillRect(0, 0, W, H);
    for (var i = 0; i < S.length; i += 3) { var p = P(S[i] / 150, S[i + 1] / 10), m = S[i + 2] / 10; punto(g, p[0], p[1], Math.max(.55, (5.6 - m) * .55 * talla), C.tinta, Math.max(.3, .95 - m * .12)); }
    o.une.split(',').forEach(function (c, n) {
      var q = c.split('-');
      for (var j = 1; j < q.length; j++) linea(g, recta(P.apply(0, E[q[j - 1]]), P.apply(0, E[q[j]])), tramo(t, .08 + n * .07 + j * .04, .2 + n * .07 + j * .04), C.lepton, 1.3, .8);
    });
    Object.keys(E).forEach(function (n) {
      var s = E[n], p = P(s[0], s[1]), R = Math.max(1.6, (5.3 - s[2]) * talla), h = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], R * 5);
      h.addColorStop(0, C.lepton); h.addColorStop(1, 'transparent'); g.globalAlpha = .4; g.fillStyle = h; g.beginPath(); g.arc(p[0], p[1], R * 5, 0, TAU); g.fill();
      punto(g, p[0], p[1], R, C.tinta);
      if (s[2] < 2.75) { linea(g, [[p[0] - R * 3.2, p[1]], [p[0] + R * 3.2, p[1]]], 1, C.tinta, 1, .75); linea(g, [[p[0], p[1] - R * 3.2], [p[0], p[1] + R * 3.2]], 1, C.tinta, 1, .75); }
    });
    return P;
  }
  function aro(g, p, r, z, color, ancho) { g.globalAlpha = z; g.strokeStyle = color; g.lineWidth = ancho; g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  D.otono = function (g, W, H, t) {
    var z = tramo(t, .75, 1), P = cielo(g, W, H, t, OTONO, { ra: 22.75, dec: 29, an: 97, al: 52, une: 'alp-del-mir-alm,mir-mua-nua,mkb-sch-alp-alg-mkb,mkb-hom-bih-eni,sch-mat,sch-mup-iop-kap,den-sad-eta-alb,sad-gie-zet,sad-dec-iot' });
    var m = P(.712, 41.27), x = P(19.973, 35.2);
    g.save(); g.translate(m[0], m[1]); g.rotate(-.9); g.globalAlpha = z; g.strokeStyle = C.boson; g.lineWidth = 1.6;
    [10, 5].forEach(function (a) { g.beginPath(); g.ellipse(0, 0, a, a * .36, 0, 0, TAU); g.stroke(); }); g.restore();
    aro(g, x, 8, z, C.quark, 1.8); rotulo(g, 'M31', m[0] - 14, m[1] - 10, z, 'right'); if (W > 700) rotulo(g, 'Cygnus X-1', x[0] + 16, x[1] + 12, z, 'left');
  };
  D.virgo = function (g, W, H, t) {
    var z = tramo(t, .7, 1), P = cielo(g, W, H, t, VIRGO, { ra: 13.2, dec: -5.5, an: 54, al: 42, une: 'nu-bet-eta-gam-the-alp-kap-iot-mu,gam-del-eps,del-zet-tau-cn' });
    var m = P(12.514, 12.39), n = P(13.163, -23.38), a = P(13.42, -11.16);
    // M87: anillo con el lado sur más brillante, como en la imagen de 2019
    aro(g, m, 7, z * .55, C.boson, 2); g.globalAlpha = z; g.strokeStyle = C.boson; g.lineWidth = 4; g.beginPath(); g.arc(m[0], m[1], 7, .1, 2.7); g.stroke(); g.globalAlpha = 1;
    [4, 10, 17, 25].forEach(function (r, i) { aro(g, n, r, tramo(t, .7 + i * .06, .82 + i * .06) * (1 - i * .22), C.quark, 1.5); });
    rotulo(g, 'M87', m[0] + 16, m[1], z, 'left'); rotulo(g, 'GW170817', n[0] - 34, n[1], z, 'right'); rotulo(g, document.documentElement.lang === 'en' ? 'Spica' : 'Espiga', a[0] + 18, a[1] + 14, z, 'left');
  };

  // ---------- láminas de proyecto ----------
  // Haz de neutrinos muónicos en el vacío: P = |Σ U_μk U_βk e^(-iΔm²L/2E)|², con los ángulos y las
  // diferencias de masa medidos y sin fase CP. Eje: L/E de 0 a 2300 km/GeV.
  D.oscilacion = function (g, W, H, t) {
    var s12 = Math.sqrt(.307), s13 = Math.sqrt(.022), s23 = Math.sqrt(.55), c12 = Math.sqrt(.693), c13 = Math.sqrt(.978), c23 = Math.sqrt(.45);
    var U = [[c12 * c13, s12 * c13, s13], [-s12 * c23 - c12 * s23 * s13, c12 * c23 - s12 * s23 * s13, s23 * c13], [s12 * s23 - c12 * c23 * s13, -c12 * s23 - s12 * c23 * s13, c23 * c13]];
    var M = [0, 7.5e-5, 2.5e-3], x0 = 8, x1 = W - 40, y0 = H - 16, y1 = 16, Q = [[], [], []], N = 240;
    for (var i = 0; i <= N; i++) for (var b = 0; b < 3; b++) {
      var re = 0, im = 0;
      for (var k = 0; k < 3; k++) { var f = 2.534 * M[k] * i / N * 2300; re += U[1][k] * U[b][k] * Math.cos(f); im += U[1][k] * U[b][k] * Math.sin(f); }
      Q[b].push([x0 + (x1 - x0) * i / N, y0 - (y0 - y1) * (re * re + im * im)]);
    }
    linea(g, recta([x0, y0], [x1, y0]), 1, C.lapiz, 1, .7);
    linea(g, Q[2], t, C.lepton, 2.6); linea(g, Q[1], t, C.tinta, 2.6); g.setLineDash([2, 6]); linea(g, Q[0], t, C.lepton, 2.2); g.setLineDash([]);
    var z = tramo(t, .85, 1);
    ['ν_e', 'ν_μ', 'ν_τ'].forEach(function (s, b) { simbolo(g, s, x1 + 13, Q[b][N][1], z, b === 1 ? C.tinta : C.lepton, 21); });
  };
  D.caminos = function (g, W, H, t) {
    var r = azar(8), a = [12, H * .74], b = [W - 12, H * .28], N = 90;
    for (var k = 0; k < 46; k++) {
      var w = [0], p = [], s = H * (.014 + .022 * r()), i;
      for (i = 1; i <= N; i++) w.push(w[i - 1] + normal(r));
      for (i = 0; i <= N; i++) p.push([a[0] + (b[0] - a[0]) * i / N, a[1] + (b[1] - a[1]) * i / N + s * (w[i] - w[N] * i / N)]);
      linea(g, p, tramo(t, k * .008, .55 + k * .008), C.lepton, 1, .34);
    }
    linea(g, recta(a, b), tramo(t, .65, 1), C.boson, 2.8); punto(g, a[0], a[1], 5.5, C.tinta); punto(g, b[0], b[1], 5.5, C.tinta);
  };
  D.octete = function (g, W, H, t) {
    var e = Math.min(H / 206, W / 270), z = tramo(t, .75, 1), o = [0, 0];
    function X(x, y) { return [W / 2 + x * e, H / 2 + y * e]; }
    var B = [['n', -46, -74], ['p', 46, -74], ['Σ^+', 92, 0], ['Ξ^0', 46, 74], ['Ξ^−', -46, 74], ['Σ^−', -92, 0]];
    B.forEach(function (s, i) {
      var n = B[(i + 1) % 6], a = X(s[1], s[2]);
      linea(g, recta(a, X(n[1], n[2])), tramo(t, i * .1, .2 + i * .1), C.quark, 1.8, .85); linea(g, recta(a, X(o[0], o[1])), tramo(t, .55, .85), C.quark, 1, .35);
    });
    B.forEach(function (s, i) {
      var p = X(s[1], s[2]), k = tramo(t, i * .1, .15 + i * .1), q = X(s[1] * (s[2] ? 1.62 : 1.3), s[2] * 1.12);
      punto(g, p[0], p[1], 7 * k, C.quark); simbolo(g, s[0], q[0], q[1], k, C.tinta, 21);
    });
    var c1 = X(-8, 0), c2 = X(8, 0), l = X(-30, 20), m = X(28, 20);
    punto(g, c1[0], c1[1], 6.5 * z, C.quark); punto(g, c2[0], c2[1], 6.5 * z, C.tinta); simbolo(g, 'Σ^0', l[0], l[1], z, C.tinta, 19); simbolo(g, 'Λ', m[0], m[1], z, C.tinta, 19);
  };
  D.colision = function (g, W, H, t) {
    var r = azar(21), x = W / 2, y = H / 2, R = Math.min(W, H) / 2 - 3, i;
    [.3, .58, .74, .97].forEach(function (f, k) { linea(g, arco(x, y, R * f, 0, TAU), 1, C.lapiz, k === 3 ? 2 : 1, .6); });
    function pista(a, curva, largo, color, ancho, t0) {
      var p = [], u = x, v = y;
      for (var j = 0; j <= 60; j++) { p.push([u, v]); a += curva / 60; u += Math.cos(a) * largo / 60; v += Math.sin(a) * largo / 60; }
      linea(g, p, tramo(t, t0, t0 + .45), color, ancho, .9);
    }
    for (i = 0; i < 46; i++) pista(i % 5 ? [.7, 3.6][i % 2] + normal(r) * .42 : r() * TAU, (r() - .5) * 2.4, R * (.42 + .15 * r()), i % 4 ? C.quark : C.lepton, 1.2, r() * .2);
    for (i = 0; i < 64; i++) {
      var an = i / 64 * TAU, d = Math.min(Math.abs(an - .7), Math.abs(an - 3.6)), al = R * (.02 + .17 * Math.exp(-d * d * 9) * (.5 + r())) * tramo(t, .4, .7), c = Math.cos(an), s = Math.sin(an);
      linea(g, [[x + c * R * .76, y + s * R * .76], [x + c * (R * .76 + al), y + s * (R * .76 + al)]], 1, C.boson, R * .05, .9);
    }
    pista(5.15, .16, R, C.tinta, 2.8, .5); pista(2.15, -.16, R, C.tinta, 2.8, .5);
    var z = tramo(t, .9, 1); simbolo(g, 'μ', x + R * .78, y - R * .8, z, C.tinta, 22); simbolo(g, 'μ', x - R * .8, y + R * .8, z, C.tinta, 22);
  };
  D.cherenkov = function (g, W, H, t) {
    var r = azar(4), s = 11, cx = W * .62, cy = H * .5, rx = H * .28, ry = H * .37, z = tramo(t, .4, .95), fila = 0, v = [W * .2, cy], k = tramo(t, .2, .5);
    linea(g, recta(v, [cx, cy - ry]), k, C.boson, 1.4, .8); linea(g, recta(v, [cx, cy + ry]), k, C.boson, 1.4, .8);
    for (var y = 6; y < H; y += s * .87, fila++) for (var x = W * .3 + (fila % 2 ? s / 2 : 0); x < W - 4; x += s) {
      var d = Math.hypot((x - cx) / rx, (y - cy) / ry) - 1, q = Math.exp(-d * d / .018) * (.55 + .6 * r()) + (r() < .015 ? .4 : 0);
      punto(g, x, y, 1.5, C.lapiz, .55);
      if (q > .12) punto(g, x, y, Math.min(4.8, 1.4 + 3.8 * q) * z, q > .85 ? C.tinta : C.lepton, Math.min(1, .35 + q) * z);
    }
    trazo(g, recta([4, cy], v), tramo(t, 0, .25), C.tinta, { flecha: .9 }); simbolo(g, 'μ', 18, cy - 20, tramo(t, .1, .3), C.tinta, 23);
  };
  D.rendija = function (g, W, H, t) {
    var r = azar(9), n = 0, N = 3000 * t * t, x0 = 4, an = W - 8, bajo = H * .72, p = [];
    function I(u) { var b = u * 4.2; return Math.pow(Math.cos(u * 21), 2) * (b ? Math.pow(Math.sin(b) / b, 2) : 1); }
    while (n < N) {
      var u = r() * 2 - 1, y = r(), a = r(), v = r();
      if (a < I(u)) { g.globalAlpha = .45 + .5 * v; g.fillStyle = v > .8 ? C.tinta : C.lepton; g.fillRect(x0 + an * (u + 1) / 2, 4 + (bajo - 10) * y, 1.8, 1.8); n++; }
    }
    g.globalAlpha = 1;
    for (var i = 0; i <= 300; i++) p.push([x0 + an * i / 300, H - 5 - (H - bajo - 12) * I(i / 150 - 1)]);
    linea(g, p, tramo(t, .3, 1), C.boson, 2);
  };

  // ---------- efecto túnel ----------
  // Paquete de onda contra una barrera más alta que su energía. Ecuación de Schrödinger en una dimensión,
  // resuelta con Crank-Nicolson (ħ = m = 1), que conserva la probabilidad. La barrera va de A0 a A1.
  var TUNEL = { L: 220, N: 881, A0: 110, A1: 112.5, V: .65, k: 1, x0: 58, s: 11, dt: .25, pasos: 430, cada: 5 };
  function resolverTunel() {
    var q = TUNEL, N = q.N, dx = q.L / (N - 1), a = new Float64Array(N), b = new Float64Array(N), V = new Float64Array(N), i, n, F = [];
    var u = new Float64Array(N), w = new Float64Array(N), cr = new Float64Array(N), ci = new Float64Array(N), dr = new Float64Array(N), di = new Float64Array(N), m = 0;
    for (i = 0; i < N; i++) {
      var x = i * dx, e = Math.exp(-Math.pow((x - q.x0) / q.s, 2) / 4);
      a[i] = e * Math.cos(q.k * x); b[i] = e * Math.sin(q.k * x); V[i] = x > q.A0 && x < q.A1 ? q.V : (x === q.A0 || x === q.A1 ? q.V / 2 : 0); m += e * e * dx;
    }
    for (i = 0, m = Math.sqrt(m); i < N; i++) { a[i] /= m; b[i] /= m; }
    a[0] = b[0] = a[N - 1] = b[N - 1] = 0;
    // (1 + i dt H/2) ψ' = (1 − i dt H/2) ψ, con H = −½ d²/dx² + V
    var r = q.dt / (4 * dx * dx);
    function guarda() { F.push([Float32Array.from(a), Float32Array.from(b)]); }
    guarda();
    for (n = 1; n <= q.pasos; n++) {
      for (i = 1; i < N - 1; i++) {
        var g = 2 * r + q.dt * V[i] / 2;                     // parte diagonal de dt H/2
        u[i] = a[i] + g * b[i] - r * (b[i - 1] + b[i + 1]); w[i] = b[i] - g * a[i] + r * (a[i - 1] + a[i + 1]);
      }
      cr[0] = ci[0] = dr[0] = di[0] = 0;
      for (i = 1; i < N - 1; i++) {                          // Thomas con números complejos: fuera de la diagonal, −i r
        var pr = 1 - r * ci[i - 1], pi = 2 * r + q.dt * V[i] / 2 + r * cr[i - 1];
        var h = pr * pr + pi * pi, nr = u[i] - r * di[i - 1], ni = w[i] + r * dr[i - 1];
        cr[i] = -r * pi / h; ci[i] = -r * pr / h; dr[i] = (nr * pr + ni * pi) / h; di[i] = (ni * pr - nr * pi) / h;
      }
      for (i = N - 2; i > 0; i--) { a[i] = dr[i] - (cr[i] * a[i + 1] - ci[i] * b[i + 1]); b[i] = di[i] - (cr[i] * b[i + 1] + ci[i] * a[i + 1]); }
      if (n % q.cada === 0) guarda();
    }
    var pasa = 0, total = 0;
    for (i = 0; i < N; i++) { var d = (a[i] * a[i] + b[i] * b[i]) * dx; total += d; if (i * dx > q.A1) pasa += d; }
    return { F: F, dx: dx, pasa: pasa, total: total };
  }
  D.tunel = function (g, W, H, t, G) {
    var q = TUNEL, R = G.q || (G.q = resolverTunel()), f = R.F[Math.min(R.F.length - 1, Math.round(t * (R.F.length - 1)))], cy = H * .52, i, x, y, m;
    var X = function (v) { return (v - 8) / (q.L - 16) * W; }, k = H * .44 / .36, arriba = [], abajo = [], onda = [];
    for (i = 0; i < q.N; i += 2) {
      x = X(i * R.dx); if (x < -2 || x > W + 2) continue;
      m = Math.hypot(f[0][i], f[1][i]) * k; arriba.push([x, cy - m]); abajo.push([x, cy + m]); onda.push([x, cy - f[0][i] * k]);
    }
    // barrera
    var b0 = X(q.A0) - 3, b1 = X(q.A1) + 3;
    g.fillStyle = C.boson; g.globalAlpha = .22; g.fillRect(b0, H * .06, b1 - b0, H * .92); g.globalAlpha = 1;
    linea(g, [[b0, H * .98], [b0, H * .06], [b1, H * .06], [b1, H * .98]], 1, C.boson, 1.8);
    // envolvente y onda
    g.fillStyle = C.lepton; g.globalAlpha = .2; g.beginPath(); arriba.concat(abajo.slice().reverse()).forEach(function (p, j) { if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.fill(); g.globalAlpha = 1;
    linea(g, arriba, 1, C.lepton, 1, .55); linea(g, abajo, 1, C.lepton, 1, .55); linea(g, onda, 1, C.lepton, 1.8);
    var v = tramo(t, .86, 1), P = Math.round(100 * R.pasa);
    rotulo(g, (document.documentElement.lang === 'en' ? 'bounces ' : 'rebota ') + (100 - P) + '\u00a0%', b0 - 12, H * .1, v, 'right'); rotulo(g, (document.documentElement.lang === 'en' ? 'gets through ' : 'pasa ') + P + '\u00a0%', b1 + 12, H * .1, v, 'left');
  };

  // ---------- entrelazamiento ----------
  // Pares en estado singlete medidos en el mismo eje: cada lado da arriba o abajo al azar, y siempre lo contrario del otro.
  D.entrelazado = function (g, W, H, t) {
    var r = azar(2), n = 9, S = [], i, y = H * .33, xa = 28, xb = W - 28, cx = W / 2, fase = Math.min(n - 1e-6, t * n), k = Math.floor(fase), u = fase - k;
    for (i = 0; i < n; i++) S.push(r() < .5 ? 1 : -1);
    function espin(x, y, s, L, color, alfa, ancho) {
      g.globalAlpha = alfa; g.strokeStyle = g.fillStyle = color; g.lineWidth = ancho; g.beginPath(); g.moveTo(x, y + s * L); g.lineTo(x, y - s * L * .5); g.stroke();
      g.beginPath(); g.moveTo(x, y - s * L * 1.15); g.lineTo(x - L * .42, y - s * L * .35); g.lineTo(x + L * .42, y - s * L * .35); g.fill(); g.globalAlpha = 1;
    }
    var col = function (s) { return s > 0 ? C.quark : C.lepton; }, viaje = Math.min(1, u / .62), medido = u >= .62 || t === 1, d = (xb - cx - 24) * viaje, l = cx - 8 - d, q = cx + 8 + d;
    // detectores
    [xa, xb].forEach(function (x, j) {
      var s = S[k] * (j ? -1 : 1);
      if (medido) { punto(g, x, y, 24, col(s), .16); espin(x, y, s, 12, col(s), 1, 3); }
      g.strokeStyle = medido ? col(s) : C.lapiz; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, 24, 0, TAU); g.stroke();
    });
    punto(g, cx, y, 3.5, C.boson); g.globalAlpha = .5; g.strokeStyle = C.boson; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, y, 9, 0, TAU); g.stroke(); g.globalAlpha = 1;
    if (!medido) {
      // el lazo que las une y, en cada una, las dos orientaciones a la vez
      var p = []; for (i = 0; i <= 160; i++) { var z = i / 160; p.push([l + (q - l) * z, y + Math.sin(z * TAU * 5 + u * 26) * 7 * Math.sin(Math.PI * z)]); }
      linea(g, p, 1, C.boson, 1.6, .9);
      [l, q].forEach(function (x, j) { var a = .5 + .4 * Math.sin(u * 40 + j * Math.PI); punto(g, x, y, 11, C.boson, .16); espin(x, y, 1, 8, col(1), a, 2); espin(x, y, -1, 8, col(-1), 1 - a, 2); });
    }
    // lo medido hasta ahora
    var hechos = k + (medido ? 1 : 0), an = Math.min(26, (W - 60) / n), x0 = cx - an * (n - 1) / 2, ya = H * .7, yb = H * .9;
    rotulo(g, 'A', x0 - an * .95, ya, 1, 'center', 13); rotulo(g, 'B', x0 - an * .95, yb, 1, 'center', 13);
    for (i = 0; i < n; i++) [ya, yb].forEach(function (Y, j) { if (i < hechos) espin(x0 + i * an, Y, S[i] * (j ? -1 : 1), 8, col(S[i] * (j ? -1 : 1)), 1, 2.4); else punto(g, x0 + i * an, Y, 1.8, C.lapiz, .7); });
    g.globalAlpha = 1;
  };

  // ---------- montaje ----------
  // Ciclo: se dibuja, espera y vuelve a empezar con un fundido. Solo avanzan las láminas a la vista.
  // Con movimiento reducido salen terminadas y quietas hasta que se pulse «Reanudar».
  var DURA = { tunel: 6000, entrelazado: 9000 };
  var ESPERA = 3500, FUNDIDO = 700, pausa = window.matchMedia('(prefers-reduced-motion: reduce)').matches, cuadro = 0, antes = 0;
  lienzos = lienzos.map(function (c) { return { c: c, t: pausa ? 1 : 0, guarda: {}, dura: DURA[c.dataset.lamina] || (c.hasAttribute('data-franja') ? 3600 : 2000), reloj: pausa ? 1e4 : 0, foto: null, visto: false, ojo: false }; });
  function pintar(x) {
    var c = x.c, d = Math.min(window.devicePixelRatio || 1, 2), W = c.clientWidth, H = c.clientHeight, g = c.getContext('2d');
    if (!W || !H) return;
    if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); x.foto = null; }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round'; g.lineJoin = 'round';
    C = c.hasAttribute('data-noche') ? NOCHE : DIA; D[c.dataset.lamina](g, W, H, x.t, x.guarda, d);
    if (x.foto && x.reloj < FUNDIDO) { g.globalAlpha = 1 - x.reloj / FUNDIDO; g.drawImage(x.foto, 0, 0, W, H); g.globalAlpha = 1; } else x.foto = null;
  }
  function repetir(x) {
    var f = document.createElement('canvas');
    f.width = x.c.width; f.height = x.c.height; f.getContext('2d').drawImage(x.c, 0, 0);
    x.foto = f; x.reloj = 0; x.guarda.otra = true;
  }
  function paso(ahora) {
    cuadro = 0; if (pausa) return;
    var dt = Math.min(50, ahora - antes); antes = ahora;
    lienzos.forEach(function (x) {
      if (!x.visto || !x.ojo) return;
      x.reloj += dt;
      if (x.reloj >= x.dura + ESPERA) repetir(x);
      var t = Math.max(.001, Math.min(1, x.reloj / x.dura));
      if (t === 1 && x.t === 1) return;
      x.t = t; pintar(x);
    });
    seguir();
  }
  function seguir() {
    if (cuadro || pausa || !lienzos.some(function (x) { return x.visto && x.ojo; })) return;
    if (performance.now() - antes > 100) antes = performance.now();
    cuadro = requestAnimationFrame(paso);
  }
  function de(c) { return lienzos.filter(function (x) { return x.c === c; })[0]; }
  function repintar(x) { if (x.t) pintar(x); }
  leerColores(); document.documentElement.classList.add('con-laminas');
  if (pausa) lienzos.forEach(pintar);
  // empieza cuando se ve al menos el 30 % y sigue mientras quede algo a la vista
  var ojo = new IntersectionObserver(function (es) {
    es.forEach(function (e) { var x = de(e.target); x.ojo = e.isIntersecting; if (e.intersectionRatio >= .3) x.visto = true; });
    seguir();
  }, { threshold: [0, .3] });
  var talla = new ResizeObserver(function (es) { es.forEach(function (e) { repintar(de(e.target)); }); });
  lienzos.forEach(function (x) { ojo.observe(x.c); talla.observe(x.c); });
  document.addEventListener('pausa', function (e) { pausa = e.detail; seguir(); });
  // en las páginas de proyecto cada lámina trae su propio botón de pausa
  [].forEach.call(document.querySelectorAll('[data-pausa-lamina]'), function (b) {
    function pon() { b.textContent = b.dataset[pausa ? 'mover' : 'parar']; }
    b.addEventListener('click', function () { pausa = !pausa; pon(); seguir(); }); b.hidden = false; pon();
  });
  new MutationObserver(function () { leerColores(); lienzos.forEach(function (x) { x.foto = null; repintar(x); }); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
