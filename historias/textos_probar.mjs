// Textos de la pieza interactiva (probar) y de la gráfica de resultados de cada proyecto.
export const PROBAR = {
  futbol: {
    t: { es: 'Juega el mismo partido 100 veces', en: 'Play the same match 100 times' },
    g: { es: 'Una probabilidad no dice qué va a pasar: dice qué tan seguido pasaría. Elige un partido, juégalo y mira cuántas veces falla el favorito.', en: 'A probability does not say what will happen: it says how often it would. Pick a match, play it and see how often the favourite fails.' },
    rt: { es: 'En cuatro de cinco preguntas, el modelo sabe más que el promedio', en: 'On four out of five questions, the model knows more than the average' },
    rg: { es: 'Cuánto baja el error frente a usar solo las frecuencias de cada liga, en los 3.504 partidos de la prueba final. La barra vacía no pasó el examen.', en: 'How much the error drops compared with using only each league’s frequencies, over the 3,504 matches of the final test. The empty bar did not pass the exam.' } },
  'vektor-fx': {
    t: { es: '¿Cuánto te podría costar?', en: 'How much could it cost you?' },
    g: { es: 'Elige una moneda, cuánto necesitas y para cuándo. Mientras más lejos, más ancho es el rango: así se ve la incertidumbre.', en: 'Choose a currency, how much you need and when. The further away, the wider the range: that is what uncertainty looks like.' },
    rt: { es: 'Prometió acertar 95 de cada 100 veces, y casi siempre cumplió', en: 'It promised to be right 95 times in 100, and almost always delivered' },
    rg: { es: 'Porcentaje de veces que el valor real cayó dentro del rango entre 2020 y 2026. El punto grande es el dólar; los pequeños, las otras seis monedas. A seis meses y un año hay tan pocas comprobaciones que la cifra dice poco.', en: 'Share of times the real value fell inside the range between 2020 and 2026. The big dot is the dollar; the small ones, the other six currencies. At six months and one year there are so few checks that the figure says little.' } },
  'mercado-al-dia': {
    t: { es: 'Busca un producto de tu mercado', en: 'Look up a product from your groceries' },
    g: { es: 'Mira cinco años de precios mayoristas, en qué meses suele subir y entre qué valores puede estar en los tres siguientes.', en: 'See five years of wholesale prices, the months when it usually rises and the range it may have over the next three.' },
    rt: { es: 'Si algo vale $1.000, el pronóstico a un mes se desvía unos $97', en: 'If something is worth $1,000, the one-month forecast is off by about $97' },
    rg: { es: 'La línea marca el precio real y la franja, el error típico hacia cada lado. Medido con los 18 productos de la canasta, de noviembre de 2023 a septiembre de 2026. El rango debía acertar el 80 % de las veces.', en: 'The line marks the real price and the band, the typical error to each side. Measured on the 18 products in the basket, from November 2023 to September 2026. The range was meant to be right 80 % of the time.' } },
  billive: {
    t: { es: 'Daña la factura y mira si lo nota', en: 'Tamper with the invoice and see if it notices' },
    g: { es: 'Cambia cualquier valor. El programa solo suma la deducción cuando todo cuadra y el pago se puede probar.', en: 'Change any value. The program only counts the deduction when everything adds up and the payment can be proven.' },
    rt: { es: 'De cuatro archivos en el correo a lo que puedes deducir', en: 'From four files in the inbox to what you can deduct' },
    rg: { es: 'Lo que hizo el programa con la carpeta de ejemplo, con datos inventados: descartó la repetida, sumó la que cumple y dijo qué falta en las otras dos.', en: 'What the program did with the sample folder, using made-up data: it dropped the duplicate, counted the one that qualifies and said what is missing in the other two.' } },
  leaveby: {
    t: { es: 'Busca tu estación', en: 'Find your station' },
    g: { es: 'Elige una estación y mueve la hora. La silueta muestra a qué horas entra la gente un miércoles.', en: 'Pick a station and move the time. The outline shows when people come in on a Wednesday.' },
    rt: { es: 'Entre semana se cuentan 1,8 millones de entradas; el domingo, menos de la mitad', en: 'On weekdays 1.8 million entries are counted; on Sunday, fewer than half' },
    rg: { es: 'Millones de entradas a las estaciones troncales por día, en diciembre de 2026. El 17 llegó incompleto desde la fuente: el proyecto lo detecta y lo marca en vez de mostrarlo como un día flojo.', en: 'Millions of entries to trunk stations per day, December 2026. The file for the 17th came incomplete from the source: the project detects it and flags it instead of showing it as a slow day.' } },
  'nomina-clara': {
    t: { es: 'Arma un turno y mira cuánto suma', en: 'Build a shift and see what it adds' },
    g: { es: 'Mueve la hora, la duración y la fecha. El reloj pinta cada minuto con la regla que regía ese día.', en: 'Move the start time, the length and the date. The clock paints each minute with the rule in force that day.' },
    rt: { es: '63 de 67 reglas, comprobadas en el texto oficial', en: '63 of 67 rules, checked against the official text' },
    rg: { es: 'Cada cuadro es una versión de una regla laboral. Con visto, tiene enlace al texto oficial, fecha de consulta y cita. Sin él, el programa la usa y avisa que falta comprobarla.', en: 'Each square is one version of a labour rule. A tick means it has a link to the official text, a consultation date and a quote. Without it, the program uses the rule and warns that it is still unchecked.' } },
  mycents: {
    t: { es: 'Registra un gasto y ponlos a competir', en: 'Record an expense and run the race' },
    g: { es: 'Primero elige a qué bolsillo va: solo uno toca el presupuesto. Después lanza la búsqueda, que corre a la velocidad real medida.', en: 'First choose which pocket it goes to: only one touches the budget. Then launch the search, which runs at the real measured speed.' },
    rt: { es: 'Dos equipos, una copia y ningún dato pisado', en: 'Two devices, one copy and no data overwritten' },
    rg: { es: 'La moneda de la izquierda es tu equipo y la de la derecha, la copia en Drive. En color, la que cambió desde la última vez.', en: 'The coin on the left is your device and the one on the right, the copy in Drive. In colour, the one that changed since last time.' } },
  'seguimiento-de-mirada': {
    t: { es: 'Mueve la mirada por la pantalla', en: 'Move your gaze across the screen' },
    g: { es: 'Pasa el cursor o el dedo, como si fuera tu mirada, y cambia la postura. Los íconos encendidos son los que cada método podría confundir con el que miras.', en: 'Move the cursor or your finger as if it were your gaze, and change the posture. The lit icons are those each method could mistake for the one you are looking at.' },
    rt: { es: 'Al moverte, el método clásico se pierde y este resiste', en: 'When you move, the classic method gets lost and this one holds' },
    rg: { es: 'Error mediano en píxeles de una pantalla de 1920 × 1080, en el simulador del proyecto. En naranja, el método clásico; en verde, este.', en: 'Median error in pixels on a 1920 × 1080 screen, in the project’s simulator. In orange, the classic method; in green, this one.' } },
  huella: {
    t: { es: 'Provoca una fuga y mira si la detecta', en: 'Cause a leak and see if it catches it' },
    g: { es: 'Elige cómo se porta un programa y cuánto crece. El detector revisa tres señales al cabo de 30 minutos, con el mismo cálculo del proyecto.', en: 'Choose how a program behaves and how fast it grows. The detector checks three signs after 30 minutes, with the project’s own calculation.' },
    rt: { es: 'Avisa cuando debe y casi nunca de más', en: 'It alerts when it should and almost never when it should not' },
    rg: { es: 'Porcentaje de veces que avisó en 5.000 simulaciones de cada caso.', en: 'Share of alerts over 5,000 simulations of each case.' } },
  escotogenico: {
    t: { es: '¿Cuánto podría pesar la materia oscura?', en: 'How heavy could dark matter be?' },
    g: { es: 'Mueve la masa y mira cuántos escenarios de cada partícula dan la cantidad de materia oscura que se observa.', en: 'Move the mass and see how many scenarios of each particle give the amount of dark matter that is observed.' } },
};
// Pantallas reales añadidas en esta versión (las demás están en datos/proyectos.json)
