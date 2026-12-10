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
  "lead": "En un gráfico de punto de cruz cada cuadro es una puntada, así que el patrón es una imagen en píxeles cuyo número de píxeles y de colores eliges tú a propósito. PixelSnap hace la primera mitad del trabajo en tu navegador: reduce una foto a la cuadrícula de puntadas que indiques y la limita a unos pocos colores. No imprime un gráfico con símbolos ni elige los números de hilo; en la última sección explicamos cómo seguir.",
  "body": [
   "<h2>Paso 1: elige el tamaño en puntadas</h2>",
   "<p>Ajusta el <b>Ancho en píxeles</b> al número de puntadas de ancho; la altura sigue la forma de tu foto. El tamaño final depende del conteo de la tela (puntadas por pulgada): tamaño en pulgadas = puntadas ÷ conteo, y se multiplica por 2,54 para pasar a centímetros. Si bordas sobre dos hilos de la tela en lino o tela de tejido regular, divide antes el conteo entre dos (el lino de 28 hilos bordado sobre dos hilos equivale a 14 puntadas por pulgada).</p>",
   "<table class=\"cmp\"><tr><th>Puntadas de ancho</th><th>Tela de 11</th><th>Tela de 14</th><th>Tela de 18</th></tr>",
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
   "<h2>Paso 5: qué hacer después de PixelSnap</h2>",
   "<p>La exportación es un PNG. Con <b>Ampliación al exportar ×1</b>, cada píxel de la imagen equivale exactamente a una puntada, que es el formato que suelen pedir los programas para crear gráficos: convierten cada píxel en un símbolo y asignan los hilos de una lista de marcas. También puedes exportar a ×4, imprimirlo, trazar una cuadrícula cada diez puntadas y leer los colores. PixelSnap no numera hilos DMC ni Anchor, no cuenta las puntadas por color ni dibuja símbolos: eso se hace en el programa de patrones. El pespunte de contorno se añade a mano al final.</p>"
  ],
  "faq": [
   [
    "¿Cuántas puntadas necesita un retrato?",
    "Entre 60 y 80 de ancho como mínimo si quieres ojos y boca reconocibles. En tela de 14, 70 puntadas son unos 12,7 cm. Para caras de dibujos sencillos bastan menos."
   ],
   [
    "¿Cuántos colores de hilo debo usar?",
    "Entre ocho y doce en la mayoría de los retratos, y dieciséis o más en paisajes con degradados de cielo. Cada color extra supone otra madeja y más cambios de hilo."
   ],
   [
    "¿PixelSnap me da los números de hilo DMC?",
    "No. Reduce la imagen a una paleta y te entrega la imagen en píxeles. Asignar los colores a una marca de hilo se hace en un programa de patrones o con una carta de colores."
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
  "preset": "width=56&palette=auto8&dither=none&scale=4"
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
   "<p>Exporta con <b>ampliación ×1</b> si quieres un píxel de imagen por bloque, o ×4 para un plano imprimible. Construye por secciones de 16 × 16 bloques, una fila o un color cada vez, de abajo hacia arriba, y marca cada décima fila con antorchas o con un bloque distinto mientras trabajas. PixelSnap no dibuja una cuadrícula ni cuenta los bloques por color; un editor de imágenes con cuadrícula superpuesta e histograma sí.</p>"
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
    "Ancho × alto, repartidos entre tus colores. Cuenta los colores del resultado con un histograma en un editor de imágenes."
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
 }
};
