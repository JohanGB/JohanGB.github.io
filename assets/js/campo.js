// Campos cuánticos de la portada, en WebGL sin librerías: la pila de campos elegidos (hasta 4) y la
// gráfica que compara su oscilación.
// Cada malla es un corte 2D del espacio con un campo libre encima (aproximación escalar):
//   vacío      suma de modos con ω² = k² + m² y amplitud ∝ 1/√(2ω);
//   partícula  paquete de ondas que viaja a v = k/ω, con fase que gira a m²/ω;
//   fermiones  dos cuantos no ocupan el mismo estado: cada uno tiene el suyo y rebotan entre sí;
//   bosones    comparten estado: los cuantos se suman en el mismo paquete.
// La masa entra en escala logarítmica: de un neutrino a un top hay unos 12 órdenes de magnitud.
(function () {
  'use strict';
  var zona = document.querySelector('[data-campo]');
  if (!zona) return;
  var lienzo = zona.querySelector('.lienzo');
  var gl = lienzo.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false });
  if (!gl) return;                                        // sin WebGL queda la portada de texto

  var N = 110, LADO = 3.4, MAX = 4, MODOS = 9;
  var VS = 'attribute vec2 a;uniform mat4 M;uniform float t,m,y,kind;uniform vec3 K[' + MODOS + '];' +
    'uniform vec4 P[4];uniform vec4 Q[4];varying float h,r,d;' +
    'void main(){vec2 p=a*' + LADO.toFixed(2) + ';h=0.;' +
    'for(int i=0;i<' + MODOS + ';i++){float w=sqrt(dot(K[i].xy,K[i].xy)+m*m);h+=.13/sqrt(2.*w)*cos(dot(K[i].xy,p)-w*t+K[i].z);}' +
    'for(int i=0;i<4;i++){vec2 q=p-P[i].xy;h+=Q[i].y*exp(-dot(q,q)/.5)*cos(dot(P[i].zw,q)+Q[i].x);}' +
    'r=length(a);vec4 c=M*vec4(p.x,y+h,p.y,1.);d=c.w;gl_Position=c;}';
  var FS = 'precision mediump float;uniform vec3 base,brillo;uniform float alfa,cara;varying float h,r,d;' +
    'void main(){float e=clamp(abs(h)*2.4,0.,1.);float borde=1.-smoothstep(.62,1.,r);' +
    'gl_FragColor=vec4(mix(base,brillo,e),alfa*borde*mix(.62+.38*e,.04+.5*e*e,cara)*clamp(1.9-d*.1,.45,1.));}';

  function sombra(tipo, src) {
    var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }
  var v = sombra(gl.VERTEX_SHADER, VS), f = sombra(gl.FRAGMENT_SHADER, FS);
  if (!v || !f) return;
  var pr = gl.createProgram();
  gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  var U = {};
  ['M', 't', 'm', 'y', 'K', 'P', 'Q', 'base', 'brillo', 'alfa', 'cara'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });

  // Malla: los mismos vértices dan las líneas y las caras (que solo ocultan lo que queda detrás).
  var ver = [], lin = [], car = [], i, j;
  for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
    var n = j * N + i;
    ver.push(2 * i / (N - 1) - 1, 2 * j / (N - 1) - 1);
    if (i < N - 1 && j % 2 === 0) lin.push(n, n + 1);
    if (j < N - 1 && i % 2 === 0) lin.push(n, n + N);
    if (i < N - 1 && j < N - 1) car.push(n, n + 1, n + N, n + 1, n + N + 1, n + N);
  }
  function bufer(tipo, datos) { var b = gl.createBuffer(); gl.bindBuffer(tipo, b); gl.bufferData(tipo, datos, gl.STATIC_DRAW); return b; }
  bufer(gl.ARRAY_BUFFER, new Float32Array(ver));
  var a = gl.getAttribLocation(pr, 'a');
  gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  var bLin = bufer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(lin)), bCar = bufer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(car));
  gl.enable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  gl.polygonOffset(1.5, 2);

  // Campos: un botón, un campo.
  var botones = [].slice.call(zona.querySelectorAll('[data-m]'));
  var campos = botones.map(function (b, idx) {
    var mev = +b.dataset.m, modos = [];
    for (var q = 0; q < MODOS; q++) {
      var ang = (q * 2.399 + idx * .7), k = 1.6 + (q * .618 % 1) * 5;      // semilla fija: siempre igual
      modos.push(k * Math.cos(ang), k * Math.sin(ang), q * 1.7 + idx);
    }
    return { m: mev > 0 ? .4 + (Math.log(mev) / Math.LN10 + 7) / 12.3 * 4.4 : 0,
             boson: b.dataset.tipo === 'boson', familia: b.dataset.familia, modos: new Float32Array(modos), cuantos: [] };
  });
  function crear(c, vivo) {
    if (c.cuantos.length >= MAX) c.cuantos = [];
    var q = c.cuantos[0];
    if (c.boson && q) { c.cuantos.push({ x: q.x, z: q.z, kx: q.kx, kz: q.kz, f: q.f, a: vivo ? 0 : 1 }); return; }
    var l = c.cuantos.length, ang = .6 + l * 1.75, R = [.9, 1.25, 1.1, 1.3][l];
    c.cuantos.push({ x: -R * Math.cos(ang), z: -R * Math.sin(ang), kx: 4.2 * Math.cos(ang + .5), kz: 4.2 * Math.sin(ang + .5), f: 0, a: vivo ? 0 : 1 });
  }
  campos.forEach(function (c) { crear(c); crear(c); });

  function mover(c, dt) {
    c.cuantos.forEach(function (q) {
      var w = Math.sqrt(q.kx * q.kx + q.kz * q.kz + c.m * c.m), L = 1.75;
      q.x += q.kx / w * dt; q.z += q.kz / w * dt; q.f -= c.m * c.m / w * dt;
      if (q.x * q.kx > 0 && Math.abs(q.x) > L) q.kx *= -1;
      if (q.z * q.kz > 0 && Math.abs(q.z) > L) q.kz *= -1;
      q.a += (1 - q.a) * Math.min(1, dt * 3);
    });
    if (c.boson) return;
    for (var i = 0; i < c.cuantos.length; i++) for (var j = 0; j < i; j++) {
      var p = c.cuantos[i], q = c.cuantos[j], dx = p.x - q.x, dz = p.z - q.z;
      if (dx * dx + dz * dz < 1.2 && dx * (p.kx - q.kx) + dz * (p.kz - q.kz) < 0) {
        var kx = p.kx, kz = p.kz; p.kx = q.kx; p.kz = q.kz; q.kx = kx; q.kz = kz;
      }
    }
  }

  // Colores desde el CSS, para que el tema claro y el oscuro manden.
  var colores = {}, claro = false;
  function color(nombre) { return getComputedStyle(zona).getPropertyValue(nombre).trim(); }
  function leerColores() {
    claro = getComputedStyle(document.documentElement).colorScheme === 'light';
    ['quark', 'lepton', 'boson', 'brillo'].forEach(function (k) {
      var x = color('--c-' + k).slice(1);
      colores[k] = [0, 2, 4].map(function (p) { return parseInt(x.substr(p, 2), 16) / 255; });
    });
  }

  // El lienzo cubre la portada; la pila se coloca por su centro en píxeles.
  var ancho = 0, alto = 0, tiempo = 0, giro = 0, giroMeta = 0;
  var texto = zona.querySelector('.campo__texto'), panel = zona.querySelector('.campo__panel');
  function medir() {
    var d = Math.min(window.devicePixelRatio || 1, 1.5);
    ancho = lienzo.clientWidth; alto = lienzo.clientHeight;
    lienzo.width = Math.round(ancho * d); lienzo.height = Math.round(alto * d);
    gl.viewport(0, 0, lienzo.width, lienzo.height);
  }
  // cx, cy: centro en píxeles; foco: distancia focal en píxeles; I: inclinación de la cámara.
  function matriz(cx, cy, foco, I, A) {
    var ca = Math.cos(A), sa = Math.sin(A), ci = Math.cos(I), si = Math.sin(I), D = 9.4, n = 1, lej = 30;
    var fx = 2 * foco / ancho, fy = 2 * foco / alto, ox = 2 * cx / ancho - 1, oy = 1 - 2 * cy / alto;
    var A1 = (lej + n) / (n - lej), B1 = 2 * lej * n / (n - lej);
    var X = [ca, 0, sa], Y = [sa * si, ci, -ca * si], Z = [-sa * ci, si, ca * ci], M = new Float32Array(16);
    for (var c = 0; c < 3; c++) {
      M[c * 4] = fx * X[c] - ox * Z[c]; M[c * 4 + 1] = fy * Y[c] - oy * Z[c]; M[c * 4 + 2] = A1 * Z[c]; M[c * 4 + 3] = -Z[c];
    }
    M[12] = ox * D; M[13] = oy * D; M[14] = -A1 * D + B1; M[15] = D;
    return M;
  }
  function malla(c, M, y, alfa) {
    var P = new Float32Array(16), Q = new Float32Array(16);
    c.cuantos.forEach(function (q, k) { P.set([q.x, q.z, q.kx, q.kz], k * 4); Q.set([q.f, (c.boson ? .3 : .42) * q.a], k * 4); });
    gl.uniformMatrix4fv(U.M, false, M); gl.uniform1f(U.m, c.m); gl.uniform1f(U.y, y);
    gl.uniform3fv(U.K, c.modos); gl.uniform4fv(U.P, P); gl.uniform4fv(U.Q, Q);
    gl.uniform3fv(U.base, colores[c.familia]); gl.uniform1f(U.alfa, alfa);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    // Las caras dan el brillo de las crestas y, a la vez, la profundidad que oculta las líneas de atrás.
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bCar);
    gl.uniform1f(U.cara, 1); gl.drawElements(gl.TRIANGLES, car.length, gl.UNSIGNED_SHORT, 0); gl.uniform1f(U.cara, 0); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bLin); gl.drawElements(gl.LINES, lin.length, gl.UNSIGNED_SHORT, 0);
  }

  // Elegidos: en la pila, en el orden de la lista. y = altura en la pila, v = visibilidad (0 a 1).
  var elegidos = [], SEP = [0, 0, 2, 1.75, 1.3];
  campos.forEach(function (c) { c.y = 0; c.v = 0; });
  function ordenar() { return elegidos.slice().sort(function (p, q) { return p - q; }); }
  function destino(i) { var o = ordenar(), k = o.indexOf(i); return ((o.length - 1) / 2 - k) * SEP[o.length]; }
  function acomodar(paso) {
    campos.forEach(function (c, i) {
      var dentro = elegidos.indexOf(i) >= 0;
      if (dentro && c.v < .01) c.y = destino(i);
      if (dentro) c.y += (destino(i) - c.y) * paso;
      c.v += ((dentro ? 1 : 0) - c.v) * paso;
    });
  }

  function pintar(dt) {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.t, tiempo); gl.uniform3fv(U.brillo, colores.brillo);
    gl.blendFuncSeparate(gl.SRC_ALPHA, claro ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var A = .62 + giro + tiempo * .025, r0 = lienzo.getBoundingClientRect().top;
    var rt = texto.getBoundingClientRect(), rp = panel.getBoundingClientRect();
    var M = ancho >= 900 ? matriz(ancho * .72, (rt.top + rp.top) / 2 + 6 - r0, Math.min(980, ancho * .68), .5, A)
                         : matriz(ancho / 2, (rt.bottom + rp.top) / 2 - r0, Math.min(760, ancho * 1.25), .5, A);
    for (var i = campos.length - 1; i >= 0; i--) if (campos[i].v > .01) {
      malla(campos[i], M, campos[i].y, campos[i].v);
      if (dt) mover(campos[i], dt);
    }
    trazar();
  }

  // Gráfica: el mismo modo (mismo k) en cada campo elegido, en un punto fijo. ω = √(k² + m²).
  var K0 = 1.1, VENTANA = 12, filas = zona.querySelector('[data-filas]'), trazos = [];
  function trazar() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    trazos.forEach(function (x) {
      var W = x.lienzo.clientWidth, H = x.lienzo.clientHeight, g = x.g, c = campos[x.i], w = Math.sqrt(K0 * K0 + c.m * c.m);
      if (!W) return;
      if (x.lienzo.width !== Math.round(W * d)) { x.lienzo.width = Math.round(W * d); x.lienzo.height = Math.round(H * d); }
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
      g.strokeStyle = x.tenue; g.lineWidth = 1; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
      g.strokeStyle = x.color; g.fillStyle = x.color; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath();
      var fin = W - 7, A = H / 2 - 6, y;
      for (var px = 0; px <= fin; px += 1.5) { y = H / 2 - A * Math.cos(w * (tiempo - (fin - px) / W * VENTANA)); if (px) g.lineTo(px, y); else g.moveTo(px, y); }
      g.stroke(); g.beginPath(); g.arc(fin, H / 2 - A * Math.cos(w * tiempo), 4, 0, 7); g.fill();
    });
  }
  function nodo(etiqueta, clase, contenido) { var e = document.createElement(etiqueta); if (clase) e.className = clase; if (contenido) e.textContent = contenido; return e; }
  function cuantosDe(i) { var n = campos[i].cuantos.length; return n + ' ' + (n === 1 ? filas.dataset.uno : filas.dataset.varios); }
  function rotular() {
    botones.forEach(function (b, i) { b.setAttribute('aria-pressed', String(elegidos.indexOf(i) >= 0)); });
    filas.textContent = ''; trazos = [];
    ordenar().forEach(function (i) {
      var b = botones[i], li = nodo('li', 'fila'), s = nodo('span', 'fila__s'), q = nodo('div', 'fila__q'), n = nodo('p'), l = nodo('canvas'), mas = nodo('button', 'btn', cuantosDe(i) + ' +');
      li.dataset.familia = b.dataset.familia; s.innerHTML = b.innerHTML; s.setAttribute('aria-hidden', 'true');
      n.append(nodo('b', '', b.dataset.nombre)); q.append(n, nodo('p', 'fila__d', b.dataset.detalle));
      l.setAttribute('role', 'img'); l.setAttribute('aria-label', filas.dataset.grafica + ': ' + b.dataset.nombre);
      mas.type = 'button'; mas.setAttribute('aria-label', filas.dataset.crear + ': ' + b.dataset.nombre + ', ' + cuantosDe(i));
      mas.title = filas.dataset[campos[i].boson ? 'boson' : 'fermion'];
      mas.addEventListener('click', function () {
        crear(campos[i], !pausa); mas.textContent = cuantosDe(i) + ' +';
        mas.setAttribute('aria-label', filas.dataset.crear + ': ' + b.dataset.nombre + ', ' + cuantosDe(i)); refrescar();
      });
      li.append(s, q, l, mas); filas.append(li);
      trazos.push({ i: i, lienzo: l, g: l.getContext('2d'), color: color('--c-' + b.dataset.familia), tenue: color('--regla') });
    });
  }
  botones.forEach(function (b, i) {
    b.addEventListener('click', function () {
      var k = elegidos.indexOf(i);
      if (k >= 0) { if (elegidos.length > 1) elegidos.splice(k, 1); }       // siempre queda al menos uno
      else { elegidos.push(i); if (elegidos.length > MAX) elegidos.shift(); }
      rotular(); refrescar();
    });
    if (b.hasAttribute('data-inicial')) elegidos.push(i);
  });

  // Reloj: corre con la portada a la vista, la pestaña activa y sin pausa.
  var pausa = window.matchMedia('(prefers-reduced-motion: reduce)').matches, visible = true, cuadro = 0, antes = 0;
  function paso(ahora) {
    cuadro = 0;
    var dt = Math.min(.06, (ahora - antes) / 1000 || 0); antes = ahora;
    tiempo += dt * .6; giro += (giroMeta - giro) * Math.min(1, dt * 3);
    acomodar(Math.min(1, dt * 5)); pintar(dt * .6); seguir();
  }
  function seguir() { if (!cuadro && !pausa && visible && !document.hidden) cuadro = requestAnimationFrame(paso); }
  function refrescar() { if (pausa) { acomodar(1); pintar(0); } else seguir(); }

  var btnPausa = document.querySelector('[data-pausa]');
  function rotularPausa() {
    btnPausa.textContent = btnPausa.dataset[pausa ? 'mover' : 'parar'];
  }
  btnPausa.addEventListener('click', function () { pausa = !pausa; antes = performance.now(); rotularPausa(); refrescar(); });
  window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') giroMeta = (e.clientX / window.innerWidth - .5) * .5; }, { passive: true });
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; antes = performance.now(); seguir(); }).observe(zona);
  document.addEventListener('visibilitychange', function () { antes = performance.now(); seguir(); });
  new ResizeObserver(function () { medir(); pintar(0); }).observe(lienzo);
  new MutationObserver(function () { leerColores(); rotular(); pintar(0); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  lienzo.addEventListener('webglcontextlost', function () { pausa = true; document.documentElement.classList.remove('con-campos'); });

  document.documentElement.classList.add('con-campos');
  leerColores(); medir(); rotular(); rotularPausa(); acomodar(1); pintar(0); seguir();
})();
