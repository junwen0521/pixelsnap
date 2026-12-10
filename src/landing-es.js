// Guías en español (2026-12-10). Links use {{L}} for the language prefix.
export default {
 "image-to-pixel-art": {
  "t": "Imagen a pixel art: los ajustes que de verdad importan | PixelSnap",
  "d": "Convierte una foto o ilustración en pixel art desde el navegador. Valores de partida para ancho, paleta y tramado según el tipo de imagen, y cómo funciona la conversión.",
  "h": "Convertir una imagen en pixel art: los ajustes que de verdad importan",
  "lead": "Convertir una imagen en pixel art se reduce a tres decisiones: cuántos píxeles de ancho tendrá el resultado, qué colores puede usar y qué hacer con los tonos intermedios. Lo demás es cuestión de gusto. Los valores de abajo son puntos de partida para los casos más habituales.",
  "body": [
   "<h2>Paso a paso</h2>",
   "<ol>",
   "<li>Abre la <a href=\"{{L}}/app\">herramienta de PixelSnap</a> y suelta una imagen, o pega una con Ctrl+V. No se sube nada.</li>",
   "<li>Deja desactivada la <b>corrección de cuadrícula para pixel art de IA</b>. Esa opción es para imágenes que ya imitan el pixel art (por ejemplo, las generadas por IA). Con fotos e ilustraciones normales, el ancho lo eliges tú.</li>",
   "<li>Mueve el control <b>Ancho en píxeles</b>. La altura sigue la proporción de tu imagen, así que recorta antes si necesitas un tamaño exacto.</li>",
   "<li>Elige una paleta, luego un tramado, y compara los dos paneles.</li>",
   "<li>Elige la ampliación al exportar (×4 es un buen valor inicial) y exporta el PNG.</li>",
   "</ol>",
   "<h2>Valores de partida según el tipo de imagen</h2>",
   "<table class=\"cmp\"><tr><th>Imagen</th><th>Ancho</th><th>Paleta</th><th>Tramado</th><th>Por qué</th></tr>",
   "<tr><td>Retrato o avatar</td><td>48</td><td>Auto 8</td><td>Bayer</td><td>Con unos 48 px se leen los ojos y la boca; los degradados de la piel necesitan tramado para no formar bandas.</td></tr>",
   "<tr><td>Paisaje</td><td>64</td><td>Auto 8 (Pro: Auto 16)</td><td>Bayer</td><td>El cielo es un gran degradado: sin tramado se convierte en franjas planas.</td></tr>",
   "<tr><td>Logotipo o ilustración plana</td><td>32–48</td><td>PICO-8</td><td>Ninguno</td><td>Los colores planos no necesitan tramado, y una paleta fija mantiene los colores nítidos.</td></tr>",
   "<tr><td>Personaje u objeto</td><td>32</td><td>PICO-8 (Pro: Endesga 32)</td><td>Ninguno</td><td>Los sprites pequeños se leen mejor con pocos colores y bordes limpios.</td></tr>",
   "<tr><td>Aspecto de consola portátil</td><td>64</td><td>Game Boy</td><td>Bayer</td><td>Solo hay cuatro tonos, así que el tramado ordenado aporta los tonos medios.</td></tr>",
   "</table>",
   "<p>La versión gratuita llega a 64 px de ancho y ampliación ×4. Pro llega a 256 px y ×16.</p>",
   "<h2>Cómo funciona la conversión</h2>",
   "<p>Primero se reduce la imagen a un máximo de 1024 px en su lado más largo. Cada píxel de salida es el color medio del bloque de píxeles de origen que cubre (las zonas transparentes siguen siendo transparentes). Después, cada píxel se asigna al color de la paleta más cercano con una distancia de color ponderada según la percepción y, si elegiste un tramado, el error se reparte entre los píxeles vecinos. Promediar suaviza las fotos, pero atenúa las líneas finas: un dibujo de líneas muy delgadas puede necesitar un ancho mayor.</p>",
   "<h2>Para conseguir un mejor resultado</h2>",
   "<ul>",
   "<li><b>Simplifica primero la imagen de origen.</b> Recorta al sujeto y quita los fondos recargados. Un PNG transparente sigue siendo transparente.</li>",
   "<li><b>Elige el ancho según el detalle más pequeño que quieras conservar.</b> Un ojo necesita al menos 2 píxeles.</li>",
   "<li><b>Compara paletas antes de tramar.</b> Si la paleta encaja con la imagen, muchas veces ni siquiera hace falta tramado.</li>",
   "<li><b>La misma imagen con los mismos ajustes da los mismos colores.</b> La paleta automática usa una semilla fija, así que el resultado se puede reproducir exactamente.</li>",
   "</ul>"
  ],
  "faq": [
   [
    "¿Se sube mi imagen a algún sitio?",
    "No. La conversión se ejecuta en tu navegador. El servidor solo cuenta las exportaciones, con identificadores cifrados mediante hash."
   ],
   [
    "¿Qué formatos de archivo funcionan?",
    "Cualquiera que tu navegador pueda abrir como imagen, como PNG, JPEG y WebP. Un GIF animado aporta solo su primer fotograma; para convertir una animación, exporta sus fotogramas como imágenes separadas y usa el lote de hoja de sprites (Pro)."
   ],
   [
    "¿Por qué mi resultado se ve apagado o turbio?",
    "Casi siempre el ancho es demasiado pequeño para el detalle, o la paleta tiene muy pocos colores para una foto. Sube primero el ancho y luego la cantidad de colores."
   ],
   [
    "¿Puedo usar el resultado con fines comerciales?",
    "El resultado es tuyo, siempre que tengas los derechos de la imagen original."
   ]
  ],
  "rel": [
   "photo-to-cross-stitch-pixel-pattern",
   "photo-to-pixel-art-minecraft"
  ],
  "cta": "Convertir una imagen",
  "preset": "width=48&palette=auto8&dither=bayer"
 },
 "photo-to-cross-stitch-pixel-pattern": {
  "t": "Foto a patrón de punto de cruz: puntadas, colores y tamaño",
  "d": "Convierte una foto en un patrón de punto de cruz en píxeles: elige el número de puntadas, limita los colores de hilo, evita los puntos sueltos y calcula el tamaño final.",
  "h": "De foto a patrón de punto de cruz: puntadas, colores y tamaño final",
  "lead": "En un gráfico de punto de cruz cada cuadro es una puntada, así que el patrón es una imagen en píxeles cuyo número de píxeles y de colores eliges tú a propósito. PixelSnap hace la primera mitad del trabajo en tu navegador: reduce una foto a la cuadrícula de puntadas que indiques y la limita a unos pocos colores. Con Pro, además, exporta un patrón imprimible en PDF con un símbolo por color y el número de puntadas de cada uno. No elige los números de hilo de ninguna marca; en la última sección explicamos cómo seguir.",
  "body": [
   "<h2>Paso 1: elige el tamaño en puntadas</h2>",
   "<p>Ajusta el <b>Ancho en píxeles</b> al número de puntadas de ancho; la altura sigue la forma de tu foto. El tamaño final depende del conteo de la tela (puntadas por pulgada): tamaño en pulgadas = puntadas ÷ conteo, y se multiplica por 2,54 para pasar a centímetros. Si bordas sobre dos hilos de la tela en lino o tela de tejido regular, divide antes el conteo entre dos (el lino de 28 hilos bordado sobre dos hilos equivale a 14 puntadas por pulgada).</p>",
   "<table class=\"cmp\"><tr><th>Puntadas de ancho</th><th>Aida de 11</th><th>Aida de 14</th><th>Aida de 18</th></tr>",
   "<tr><td>32</td><td>7,4 cm</td><td>5,8 cm</td><td>4,5 cm</td></tr>",
   "<tr><td>48</td><td>11,1 cm</td><td>8,7 cm</td><td>6,8 cm</td></tr>",
   "<tr><td>64 (límite gratuito)</td><td>14,8 cm</td><td>11,6 cm</td><td>9,0 cm</td></tr>",
   "<tr><td>100 (Pro)</td><td>23,1 cm</td><td>18,1 cm</td><td>14,1 cm</td></tr>",
   "<tr><td>150 (Pro)</td><td>34,6 cm</td><td>27,2 cm</td><td>21,2 cm</td></tr></table>",
   "<p>Deja unos centímetros de tela de sobra por cada lado para enmarcar.</p>",
   "<h2>Paso 2: limita los colores de hilo</h2>",
   "<p>Cada color es una madeja más que comprar, ordenar y enhebrar. Auto 8 te da ocho colores gratis; Pro puede elegir automáticamente de 2 a 64. Como regla general, de 8 a 12 colores bastan para un retrato y 16 o más para un paisaje. Menos colores dan un patrón más barato y fácil, pero también más plano.</p>",
   "<h2>Paso 3: desactiva el tramado</h2>",
   "<p>El tramado mezcla dos colores en píxeles alternos para imitar un tercero. En el gráfico eso se convierte en puntadas sueltas de distintos hilos, lo que se suele llamar confeti: tardan mucho en bordarse y quedan desordenadas sobre la tela. Deja el tramado en <b>Ninguno</b> para que los colores formen zonas sólidas.</p>",
   "<h2>Paso 4: prepara la foto</h2>",
   "<ul>",
   "<li>Recorta bien alrededor del sujeto; una cara debería ocupar la mayor parte del encuadre.</li>",
   "<li>Sube un poco el contraste, porque las paletas pequeñas aplanan los tonos medios.</li>",
   "<li>Sustituye un fondo recargado por un color liso o desenfócalo antes. Las zonas planas grandes son la parte más agradecida de bordar.</li>",
   "<li>En un retrato, dale a la cara al menos 60 puntadas de ancho para que los ojos puedan medir dos puntadas.</li>",
   "</ul>",
   "<h2>Paso 5: imprime el patrón (Pro) o lleva el PNG a otro programa</h2>",
   "<p>La exportación gratuita es un PNG. Con <b>Ampliación al exportar ×1</b>, cada píxel de la imagen equivale exactamente a una puntada, que es el formato que suelen pedir los programas para crear gráficos. <b>Pro</b> añade la exportación <b>Patrón de punto de cruz (PDF)</b>: un PDF A4 con una leyenda de colores (símbolo, HEX, RGB y número de puntadas de cada color), el tamaño final en tela de 11, 14 y 18 ct y el patrón dividido en páginas de 30 × 45 puntadas, con una línea gruesa cada 10 puntadas y un mapa de páginas cuando hay más de una. Pro también exporta una <b>Lista de colores (CSV)</b> con los mismos recuentos. El patrón admite hasta 64 colores y deja en blanco los píxeles transparentes. Los colores se dan como valores HEX y RGB: PixelSnap no los asocia a números de DMC, Anchor ni de ninguna otra marca de hilo, así que elige tú los tonos más cercanos con una carta de colores o en un programa de patrones que sí lo haga. El pespunte de contorno se añade a mano al final.</p>"
  ],
  "faq": [
   [
    "¿Cuántas puntadas necesita un retrato?",
    "Entre 60 y 80 de ancho como mínimo si quieres ojos y boca reconocibles. La versión gratuita llega a 64; de 65 a 80 hace falta Pro. En Aida de 14, 70 puntadas son unos 12,7 cm. Para caras de dibujos sencillos bastan menos."
   ],
   [
    "¿Cuántos colores de hilo debo usar?",
    "Entre ocho y doce en la mayoría de los retratos, y dieciséis o más en paisajes con degradados de cielo. Cada color extra supone otra madeja y más cambios de hilo."
   ],
   [
    "¿PixelSnap me da los números de hilo DMC?",
    "No. El PDF del patrón Pro enumera cada color con símbolo, valor HEX y RGB y número de puntadas, pero PixelSnap no asigna los colores a números de DMC, Anchor ni de otra marca. Hazlo con una carta de colores o en un programa de patrones."
   ],
   [
    "¿Sirve el mismo método para otros planos píxel a píxel?",
    "Sí. Funciona igual para cuentas termofusibles o para construir en Minecraft: un píxel es una cuenta o un bloque. Consulta la guía de pixel art para Minecraft."
   ]
  ],
  "rel": [
   "image-to-pixel-art",
   "photo-to-pixel-art-minecraft"
  ],
  "cta": "Crear un patrón de puntadas",
  "preset": "width=56&palette=auto8&dither=none&scale=4&format=stitch"
 },
 "photo-to-pixel-art-minecraft": {
  "t": "De foto a pixel art de Minecraft: ancho, colores y construcción",
  "d": "Planifica pixel art de Minecraft a partir de una foto: elige el ancho en bloques, limita los colores a los bloques que tienes y entiende qué hace y qué no hace PixelSnap.",
  "h": "De foto a pixel art de Minecraft: ancho en bloques, colores y plan de obra",
  "lead": "En el pixel art de Minecraft un píxel es un bloque, así que el plano de obra es simplemente una imagen pequeña con pocos colores. PixelSnap crea esa imagen: reduce una foto al número de bloques que elijas y limita los colores. No conoce los colores de los bloques del juego, así que el último paso, asignar colores a bloques, lo haces tú. Aquí tienes cómo hacerlo rápido.",
  "body": [
   "<h2>Paso 1: elige el ancho en bloques</h2>",
   "<p>Ajusta el <b>Ancho en píxeles</b> al número de bloques de ancho. La altura sigue la forma de la foto: una foto 3:2 con 64 de ancho tiene 43 bloques de alto. El tiempo de construcción crece con la superficie, así que empieza por algo pequeño.</p>",
   "<table class=\"cmp\"><tr><th>Ancho</th><th>Bloques en total (cuadrado)</th><th>Ideal para</th></tr>",
   "<tr><td>32</td><td>1.024</td><td>Un logotipo, una cara o un objeto; una tarde de construcción.</td></tr>",
   "<tr><td>48</td><td>2.304</td><td>Un retrato en una pared.</td></tr>",
   "<tr><td>64</td><td>4.096</td><td>El límite gratuito; un cuadro de pared con bastante detalle.</td></tr>",
   "<tr><td>128 (Pro)</td><td>16.384</td><td>El tamaño de un mapa con el zoom más cercano.</td></tr></table>",
   "<h2>Paso 2: decide cuántos colores de bloque tienes</h2>",
   "<p>Bloques como la lana y el hormigón vienen en una familia de 16 colores de tinte, además de bloques naturales como piedra, arena o tablones. Haz una lista de los tipos de bloque que estés dispuesto a reunir: ese número es tu cantidad de colores. Auto 8 (gratis) funciona con muchas imágenes. Pro permite elegir automáticamente de 2 a 64.</p>",
   "<h2>Paso 3: asigna colores a bloques</h2>",
   "<p>PixelSnap saca los colores de tu imagen, no de Minecraft. Hay dos maneras de asignarlos:</p>",
   "<ul>",
   "<li><b>A ojo.</b> Pon el resultado junto a una captura de tus bloques y asigna cada color de la imagen al bloque más parecido.</li>",
   "<li><b>Con una paleta personalizada (Pro).</b> Haz una captura de tus bloques, lee el color de cada uno con un cuentagotas en un editor de imágenes, pega los valores HEX en <b>HEX personalizado</b> y convierte. El resultado solo usa los colores de tus bloques.</li>",
   "</ul>",
   "<p>El arte en mapas, los píxeles planos que se ven en un mapa, usa la tabla de colores propia del juego, que PixelSnap no emula.</p>",
   "<h2>Paso 4: tramado y detalle</h2>",
   "<p>En la primera construcción deja el tramado desactivado. Los bloques alternados pueden imitar tonos extra desde lejos, pero multiplican los cambios de bloque, y cada cambio cuesta tiempo. Las imágenes sencillas con zonas sólidas se construyen más rápido y suelen verse mejor.</p>",
   "<h2>Paso 5: construye a partir de la exportación</h2>",
   "<p>Exporta con <b>ampliación ×1</b> si quieres un píxel de imagen por bloque, o ×4 para un plano imprimible. Construye por secciones de 16 × 16 bloques, una fila o un color cada vez, de abajo hacia arriba, y marca cada décima fila con antorchas o con un bloque distinto mientras trabajas. Con Pro, la lista de colores (CSV) da el número de bloques por color y el patrón de cuentas (PDF) da un plano cuadriculado con un símbolo por color y una línea gruesa cada 10 bloques, dividido en cuadrados de 29 × 29. Ambos nombran los colores por su valor HEX, no por bloque de Minecraft, así que la elección del bloque sigue siendo tuya. La versión gratuita solo te da la imagen.</p>"
  ],
  "faq": [
   [
    "¿Qué tamaño de foto es mejor para pixel art de Minecraft?",
    "Entre 32 y 64 bloques de ancho para un cuadro de pared. Más grande lleva muchas horas; 128 bloques equivalen al tamaño de un mapa."
   ],
   [
    "¿Puede PixelSnap elegir por mí los colores de los bloques?",
    "No directamente. Reduce la imagen a una cantidad de colores, o a una lista HEX personalizada (Pro) que tú rellenas con los colores de tus bloques."
   ],
   [
    "¿Cuántos bloques necesitaré?",
    "Ancho × alto, repartidos entre tus colores. Con Pro, la lista de colores (CSV) muestra el número exacto de bloques por color; la versión gratuita no los cuenta, pero el histograma de un editor de imágenes sí."
   ],
   [
    "¿La imagen se sube a algún sitio?",
    "No. Se procesa en tu navegador y nunca se sube."
   ]
  ],
  "rel": [
   "image-to-pixel-art",
   "photo-to-cross-stitch-pixel-pattern"
  ],
  "cta": "Planificar una construcción",
  "preset": "width=48&palette=auto8&dither=none&scale=4"
 },
 "photo-to-perler-bead-pattern": {
  "t": "Foto a patrón de cuentas Hama y Perler: placa y colores",
  "d": "Convierte una foto en un patrón de cuentas para planchar que encaje en tus placas: elige 29 cuentas o un múltiplo, limita los colores a tu stock y evita el tramado.",
  "h": "De foto a patrón de cuentas Hama y Perler: tamaño de la placa y colores",
  "lead": "Un patrón de cuentas es una imagen en píxeles en la que cada píxel es una cuenta en una clavija. Así la pregunta del tamaño se vuelve concreta: cuántas clavijas de ancho y en cuántas placas. PixelSnap reduce la foto a esa cuadrícula exacta y limita el número de colores; con Pro, además, exporta un patrón de cuentas imprimible con un símbolo por color y el número de cuentas de cada placa de 29 × 29. Colocar las cuentas y plancharlas depende de ti.",
  "body": [
   "<h2>Parte de la placa</h2>",
   "<p>La placa cuadrada grande más habitual para cuentas estándar de 5 mm (Perler y Hama Midi) tiene 29 × 29 clavijas. Mira la tuya y ajusta el <b>Ancho en píxeles</b> al número de clavijas de ancho. Las placas se pueden unir con conectores, así que una imagen mayor es un múltiplo de una placa. Cada cuenta mide 5 mm, de modo que el ancho final es el número de cuentas por 5 mm. <a href=\"{{L}}/app?width=29&amp;palette=auto8&amp;dither=none&amp;scale=4\">Con este ajuste</a> empiezas directamente con 29 cuentas de ancho.</p>",
   "<table class=\"cmp\"><tr><th>Disposición</th><th>Cuentas de ancho</th><th>Ancho final</th><th>Herramienta</th></tr>",
   "<tr><td>1 placa</td><td>29</td><td>unos 14,5 cm</td><td>Gratis</td></tr>",
   "<tr><td>2 placas una al lado de otra</td><td>58</td><td>unos 29 cm</td><td>Gratis (hasta 64)</td></tr>",
   "<tr><td>3 placas una al lado de otra</td><td>87</td><td>unos 43,5 cm</td><td>Pro (más de 64)</td></tr></table>",
   "<p>La altura sigue la forma de la foto. Si quieres un cuadrado, recorta la foto en cuadrado antes de convertirla. Con varias placas, divide la imagen final cada 29 cuentas en ambas direcciones y completa una placa cada vez.</p>",
   "<h2>Limita los colores a tu stock de cuentas</h2>",
   "<p>Los sets de cuentas traen una gama de colores fija. Convierte con <b>Auto 8</b> si el motivo es sencillo, o usa el número automático de colores de Pro (de 2 a 64) para ajustarlo a los colores que tienes. Menos colores también significa menos tiempo clasificando. PixelSnap no conoce marcas de cuentas ni nombres de colores: cada color del resultado lo asocias tú, a ojo, con la cuenta más parecida.</p>",
   "<h2>Sin tramado</h2>",
   "<p>Cuentas sueltas de dos colores alternadas parecen motas una vez planchadas. Deja el tramado en <b>Ninguno</b> y deja que los colores formen zonas continuas, que además son más fáciles de colocar.</p>",
   "<h2>Diseña para cuentas, no para fotos</h2>",
   "<ul>",
   "<li><b>Un detalle ocupa al menos una cuenta.</b> Un ojo es una sola cuenta, así que elige motivos sencillos y de mucho contraste.</li>",
   "<li><b>Los píxeles transparentes quedan vacíos.</b> Si tu PNG tiene fondo transparente, las clavijas de esa zona quedan libres. La opción Contorno añade un borde oscuro de un píxel alrededor del motivo, que ayuda a que destaque.</li>",
   "<li><b>Las cuentas son redondas.</b> Las diagonales se convierten en escaleras, así que evita las diagonales finas.</li>",
   "<li><b>Primero el contraste.</b> Sube el contraste de la foto antes de convertirla; las cuentas son colores planos y opacos, y al fundirse se ven más oscuras.</li>",
   "</ul>",
   "<h2>De la imagen a las cuentas</h2>",
   "<p>Con Pro puedes exportar un <b>Patrón de cuentas (PDF)</b>: un PDF A4 con una leyenda de colores que indica el número de cuentas de cada color, un mapa de las placas y una página por placa de 29 × 29 con un símbolo en cada celda, una línea gruesa cada 10 cuentas y el recuento de cuentas de esa placa. Admite hasta 64 colores, deja vacíos los píxeles transparentes y da los colores como valores HEX y RGB, no como números de una marca de cuentas. En el plan gratuito, exporta el PNG con ampliación ×4 o más e imprímelo, o déjalo en una tableta, y traza tú mismo una línea cada diez cuentas. Coloca las cuentas color por color. Al planchar, usa el papel de planchado y la temperatura que recomiende el fabricante. PixelSnap no asocia los colores a Perler, Hama ni a ninguna otra marca de cuentas.</p>"
  ],
  "faq": [
   [
    "¿Qué tamaño tiene una placa Perler o Hama?",
    "La placa cuadrada grande habitual tiene 29 × 29 clavijas. Las placas pequeñas y las redondas son distintas, así que mira la tuya antes de elegir el ancho."
   ],
   [
    "¿Cuántos colores debo usar?",
    "Tantos como cuentas tengas. Con ocho colores ya sale un retrato claro; menos si quieres clasificar menos."
   ],
   [
    "¿PixelSnap me dice cuántas cuentas de cada color necesito?",
    "Con Pro, sí: el Patrón de cuentas (PDF) indica cuántas cuentas de cada color hay en toda la imagen y en cada placa, y la Lista de colores (CSV) tiene los mismos totales. En el plan gratuito, cuenta cada color en el resultado o con un contador de colores en un editor de imágenes. El recuento es por color HEX, no por marca de cuentas."
   ],
   [
    "¿Puedo hacer un patrón más grande que una placa?",
    "Sí. Usa un múltiplo del tamaño de la placa, por ejemplo 58 cuentas para dos placas de ancho, y une las placas con conectores."
   ]
  ],
  "rel": [
   "photo-to-cross-stitch-pixel-pattern",
   "image-to-pixel-art"
  ],
  "cta": "Crear un patrón de cuentas",
  "preset": "width=29&palette=auto8&dither=none&scale=4&format=bead"
 },
 "image-to-8-bit": {
  "t": "Imagen a 8 bits: convierte una foto en estilo consola retro",
  "d": "Convierte una foto en arte de 8 bits: qué significa de verdad el término, qué anchos y paletas dan el aspecto de NES o Game Boy y cuándo ayuda el tramado.",
  "h": "Imagen a 8 bits: qué significa y qué ajustes dan el aspecto",
  "lead": "Quien busca «8 bits» se refiere a tres cosas distintas: el aspecto de los juegos de la era NES, una paleta muy pequeña o, simplemente, píxeles grandes. Esta guía las separa para que elijas los ajustes a propósito y no a base de ensayo y error.",
  "body": [
   "<h2>A qué se refiere realmente «8 bits»</h2>",
   "<p>El término viene de los procesadores de las consolas y ordenadores domésticos de los años ochenta, como NES, Master System y Game Boy, que manejaban los datos de ocho en ocho bits. No dice nada de los colores. En el lenguaje de las tarjetas gráficas, «color de 8 bits» significa 256 colores por píxel, que es otra cosa. Lo que compartían las consolas era una paleta pequeña y fija y una resolución baja: la NES dibujaba 256×240 píxeles y la Game Boy 160×144 píxeles en cuatro tonos de verde.</p>",
   "<h2>Elige un ancho que coincida con una pantalla real</h2>",
   "<p>La imagen resulta auténtica cuando el ancho divide exactamente el ancho de pantalla de la consola y exportas con la ampliación correspondiente. Así cada celda de origen equivale al mismo número de píxeles de pantalla que en la máquina original.</p>",
   "<table class=\"cmp\"><tr><th>Aspecto</th><th>Ancho</th><th>Paleta</th><th>Tramado</th><th>Exportación</th></tr>",
   "<tr><td>Pantalla de NES (256 px de ancho)</td><td>64</td><td>NES (Pro) o Auto 8</td><td>Bayer</td><td>×4 = 256 px</td></tr>",
   "<tr><td>Pantalla de Game Boy (160 px de ancho)</td><td>40</td><td>Game Boy</td><td>Bayer</td><td>×4 = 160 px</td></tr>",
   "<tr><td>Sprite grueso</td><td>32</td><td>Auto 8 o PICO-8</td><td>Ninguno</td><td>×4 (×8 con Pro)</td></tr></table>",
   "<p>Pruébalos directamente: <a href=\"{{L}}/app?width=64&amp;palette=auto8&amp;dither=bayer&amp;scale=4\">imagen del tamaño de NES con 8 colores automáticos</a> (gratis), <a href=\"{{L}}/app?width=40&amp;palette=gameboy&amp;dither=bayer&amp;scale=4\">pantalla de Game Boy</a> (gratis), <a href=\"{{L}}/app?width=64&amp;palette=nes&amp;dither=bayer&amp;scale=4\">paleta de NES</a> (vista previa gratis, exportar requiere Pro).</p>",
   "<h2>Prepara antes la foto</h2>",
   "<ul>",
   "<li><b>Sube el contraste y la saturación.</b> Las paletas pequeñas aplanan los tonos medios, así que empieza con una imagen más contundente de lo que crees necesario.</li>",
   "<li><b>Simplifica el fondo.</b> Recorta ajustado al motivo o desenfoca el fondo de antemano; un fondo recargado se come tus pocos píxeles.</li>",
   "<li><b>Las caras necesitan espacio.</b> Por debajo de unos 48 px de ancho una cara pierde los ojos. Mejor un encuadre más cerrado que un ancho menor.</li>",
   "</ul>",
   "<h2>Tramado: a la manera retro</h2>",
   "<p>Los artistas de las máquinas antiguas simulaban tonos intermedios con patrones fijos y repetidos, que es justo lo que hace el tramado ordenado (Bayer). El ruido de aspecto aleatorio es una costumbre moderna. Usa Bayer en fotos con degradados suaves, como cielos y piel, y Ninguno en ilustraciones planas y logotipos. Floyd–Steinberg (Pro) da un resultado más suave y menos retro.</p>",
   "<h2>Qué es gratis y qué necesita Pro</h2>",
   "<p>Gratis: anchos de hasta 64 px, ampliación hasta ×4, las paletas Auto 8, PICO-8 y Game Boy, y tramado Bayer. Pro: anchos de hasta 256 px, las paletas NES, CGA y Endesga 32, una lista HEX propia y cualquier número de colores automáticos. La paleta NES se puede ver gratis en la vista previa, pero exportarla requiere Pro.</p>"
  ],
  "faq": [
   [
    "¿8 bits es lo mismo que 256 colores?",
    "No. «Color de 8 bits» significa 256 colores por píxel en el lenguaje de las tarjetas gráficas. En las consolas, 8 bits describe el procesador, y las máquinas mostraban muchos menos colores a la vez."
   ],
   [
    "¿Qué paleta parece más de 8 bits?",
    "La de NES para el aspecto de consola, Game Boy para el verde de la portátil, PICO-8 para el estilo vivo de 16 colores de una consola de fantasía. Auto 8 crea la paleta a partir de tu imagen y da los colores más fieles."
   ],
   [
    "¿Qué ancho debe tener una imagen a pantalla completa?",
    "64 px con ×4 dan 256 px, el ancho de una pantalla de NES. 40 px con ×4 dan 160 px, el ancho de una pantalla de Game Boy."
   ],
   [
    "¿Por qué mi foto se ve borrosa y sucia?",
    "Normalmente el ancho es demasiado pequeño para el detalle o la paleta demasiado pequeña para la foto. Sube primero el contraste, luego el ancho y después prueba el tramado Bayer."
   ]
  ],
  "rel": [
   "image-to-pixel-art",
   "photo-to-cross-stitch-pixel-pattern",
   "photo-to-pixel-art-minecraft"
  ],
  "cta": "Crear una imagen de 8 bits",
  "preset": "width=64&palette=auto8&dither=bayer&scale=4"
 }
};
