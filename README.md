# JohanGB.github.io

Portafolio de Johan Esteban García Bautista, publicado con GitHub Pages en <https://johangb.github.io>.
Sitio estático bilingüe (español en `/`, inglés en `/en/`), sin frameworks ni dependencias.

*Portfolio of Johan Esteban García Bautista. Static, bilingual (Spanish at `/`, English at `/en/`), no framework.*

## Cómo está hecho

| Carpeta | Contenido |
|---|---|
| `datos/proyectos.json` | Un objeto por proyecto: pregunta, cifra principal con fuente y método, comprobaciones, pila y detalle (problema → datos → método → validación → limitaciones) |
| `datos/sitio.json` | Perfil (con el titular de la portada), método de trabajo, investigación, experiencia y contacto |
| `datos/campos.json` | Los 17 campos que se pueden elegir en la portada |
| `datos/laminas.json` | Nombre y texto de las láminas de física, y los créditos del pie |
| `historias/` | La historia visual de cada proyecto: `textos.mjs` (es y en), `graficos.mjs` (una gráfica distinta por proyecto, para computador y celular) e `historia.mjs` (las une) |
| `historias/resultados.mjs`, `historias/textos_probar.mjs` | La gráfica de resultados de cada proyecto y los textos de su pieza interactiva |
| `assets/js/probar.js` | Las diez piezas interactivas, sin librerías. Los cálculos de Nómina Clara y Quietwatch repiten los de sus repositorios: si cambian allá, hay que cambiarlos aquí |
| `assets/datos/`, `datos/resultados.json` | Datos de esas piezas y gráficas, sacados de los repositorios con `herramientas/datos_probar.py` |
| `datos/historias.json` | Cifras de esas gráficas. Las reúne `herramientas/datos_historias.py` desde cada repositorio, sin escribir ninguna a mano |
| `herramientas/carteles.mjs` | Exporta las historias a `assets/historias/`: imagen para el README de cada repositorio, portada del inicio e imagen para compartir |
| `herramientas/construir.mjs` | Genera las páginas HTML, `404.html`, `sitemap.xml` y `robots.txt` a partir de los JSON |
| `assets/` | CSS (notas al margen, tema claro y oscuro), JS (tema, campos de la portada en `campo.js`, láminas en `laminas.js` y sus datos en `datos-laminas.js`), fuentes autoalojadas e imágenes |
| `cv/` | CV en español e inglés |
| `demo/` | Páginas publicadas: precios (NowMarket), rangos (Vektor FX) y pronósticos de fútbol (Bet) |

Las páginas generadas (`index.html`, `en/`, `proyectos/`) se versionan para que GitHub Pages las sirva tal cual.

## Diseño

Cada cifra lleva una llamada numerada y su nota al margen con la fuente y el método (columna derecha en
pantallas anchas, debajo de la cifra en el celular). Tema oscuro por defecto, con opción clara.
Tipografías IBM Plex Sans (títulos y texto) y Newsreader (notas).

La portada muestra en 3D hasta cuatro campos cuánticos a la vez y compara cómo oscilan (modelo escalar
simplificado, ω² = k² + m²). El resto de la página lleva láminas de física dibujadas en canvas, sin
librerías: quarks y hadrones en coral, leptones en azul, bosones en dorado. Se dibujan al entrar
en pantalla y se repiten mientras estén a la vista, siempre iguales (semilla fija). El botón «Pausar» las
detiene, y respetan la opción de reducir el movimiento. Sin JavaScript,
el contenido se lee completo y las láminas no aparecen.

## Agregar un proyecto

1. Copia un objeto de `datos/proyectos.json` y cambia los textos en `es` y `en`.
2. La cifra principal necesita `fuente` y `metodo`; si no los tienes, no la publiques. Se muestra
   con una nota al margen numerada (fuente, método y enlace al repositorio), siempre visible.
   Si el código aún no es público, deja `"enlaces": {}` y explica el motivo en `nota` (es y en):
   la nota reemplaza el botón «Código». Si no hay CI, `"ci": false` cambia «pruebas en CI» por «pruebas locales».
3. Si tiene imagen, ponla en `assets/img/` en WebP e indica `ancho` y `alto`.
4. Agrega su historia en `historias/textos.mjs` y su gráfica en `historias/graficos.mjs`; su pieza interactiva en `assets/js/probar.js`, su gráfica de resultados en `historias/resultados.mjs` y los textos de ambas en `historias/textos_probar.mjs`; y ejecuta `node herramientas/carteles.mjs` (necesita Playwright).
5. Ejecuta `node herramientas/construir.mjs`. El script se detiene si falta algún dato obligatorio.

## Probar en local

```powershell
node herramientas/construir.mjs
npx serve .        # o cualquier servidor estático; las rutas empiezan por /
```

## Créditos

Las láminas se dibujan con código propio; no se copió ninguna imagen. Datos de terceros:

- Señal GW150914 en Hanford: [GWOSC](https://gwosc.org/events/GW150914/) (LIGO), CC BY 4.0, submuestreada.
- Estrellas: [Yale Bright Star Catalogue](http://tdc-www.harvard.edu/catalogs/bsc5.html), 5.ª ed. (Hoffleit y Warren, 1991).

Títulos de las historias: Saira Condensed, Bodoni Moda, Lilita One, Courier Prime, Overpass, Zilla Slab, Baloo 2, Unbounded y Jost,
todas con licencia SIL OFL (textos en `assets/fonts/historias/`).

Tipografías [Newsreader](https://github.com/productiontype/Newsreader) e [IBM Plex Sans](https://github.com/IBM/plex),
ambas con licencia SIL Open Font License 1.1 (textos en `assets/fonts/`). Newsreader está instanciada y
recortada a latín para este sitio; IBM Plex Sans se usa sin modificar porque "Plex" es un nombre reservado.
