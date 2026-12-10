// Anleitungen auf Deutsch (2026-12-10). Links use {{L}} for the language prefix.
export default {
 "image-to-pixel-art": {
  "t": "Bild in Pixel Art umwandeln: die Einstellungen, auf die es ankommt",
  "d": "Wandle ein Foto oder eine Illustration im Browser in Pixel Art um. Startwerte für Breite, Palette und Dithering je nach Bildtyp und wie die Umwandlung funktioniert.",
  "h": "Bild in Pixel Art umwandeln: die Einstellungen, auf die es wirklich ankommt",
  "lead": "Ein Bild in Pixel Art zu verwandeln, läuft auf drei Entscheidungen hinaus: wie viele Pixel breit das Ergebnis wird, welche Farben es verwenden darf und was mit den Zwischentönen passiert. Alles andere ist Geschmackssache. Die Werte unten sind Startpunkte für die häufigsten Fälle.",
  "body": [
   "<h2>Schritt für Schritt</h2>",
   "<ol>",
   "<li>Öffne das <a href=\"{{L}}/app\">PixelSnap-Tool</a> und ziehe ein Bild hinein oder füge eines mit Strg+V ein. Es wird nichts hochgeladen.</li>",
   "<li>Lass die <b>Rasterkorrektur für KI-Pixel-Art</b> ausgeschaltet. Diese Option ist für Bilder gedacht, die Pixel Art nur nachahmen (zum Beispiel KI-generierte). Bei Fotos und normalen Zeichnungen bestimmst du die Breite selbst.</li>",
   "<li>Verschiebe den Regler <b>Pixelbreite</b>. Die Höhe ergibt sich aus dem Seitenverhältnis deines Bildes. Schneide das Bild also vorher zu, wenn du ein exaktes Format brauchst.</li>",
   "<li>Wähle eine Palette, dann ein Dithering, und vergleiche die beiden Ansichten.</li>",
   "<li>Wähle die Export-Vergrößerung (×4 ist ein guter Startwert) und exportiere das PNG.</li>",
   "</ol>",
   "<h2>Startwerte nach Bildtyp</h2>",
   "<table class=\"cmp\"><tr><th>Bild</th><th>Breite</th><th>Palette</th><th>Dithering</th><th>Warum</th></tr>",
   "<tr><td>Porträt oder Avatar</td><td>48</td><td>Auto 8</td><td>Bayer</td><td>Bei etwa 48 px bleiben Augen und Mund lesbar; Hautverläufe brauchen Dithering, damit keine Streifen entstehen.</td></tr>",
   "<tr><td>Landschaftsfoto</td><td>64</td><td>Auto 8 (Pro: Auto 16)</td><td>Bayer</td><td>Der Himmel ist ein großer Verlauf: ohne Dithering wird er zu flachen Streifen.</td></tr>",
   "<tr><td>Logo oder flache Illustration</td><td>32–48</td><td>PICO-8</td><td>Kein</td><td>Flächige Farben brauchen kein Dithering, und eine feste Palette hält die Farben knackig.</td></tr>",
   "<tr><td>Figur oder Gegenstand</td><td>32</td><td>PICO-8 (Pro: Endesga 32)</td><td>Kein</td><td>Kleine Sprites wirken mit wenigen Farben und sauberen Kanten am klarsten.</td></tr>",
   "<tr><td>Handheld-Look</td><td>64</td><td>Game Boy</td><td>Bayer</td><td>Es gibt nur vier Töne, deshalb übernimmt geordnetes Dithering die Mitteltöne.</td></tr>",
   "</table>",
   "<p>Die kostenlose Version geht bis 64 px Breite und Vergrößerung ×4. Pro reicht bis 256 px und ×16.</p>",
   "<h2>So funktioniert die Umwandlung</h2>",
   "<p>Zuerst wird das Bild auf höchstens 1024 px an der längsten Seite verkleinert. Jeder Ausgabepixel ist dann die Durchschnittsfarbe des Blocks aus Quellpixeln, den er abdeckt (transparente Bereiche bleiben transparent). Anschließend wird jeder Pixel mit einem wahrnehmungsgewichteten Farbabstand der nächsten Palettenfarbe zugeordnet. Wenn du ein Dithering gewählt hast, wird der Fehler auf die Nachbarpixel verteilt. Die Mittelung macht Fotos weich, schwächt aber feine Linien ab: Sehr feine Strichzeichnungen brauchen unter Umständen eine größere Breite.</p>",
   "<h2>Bessere Ergebnisse</h2>",
   "<ul>",
   "<li><b>Vereinfache das Ausgangsbild zuerst.</b> Schneide auf das Motiv zu und entferne unruhige Hintergründe. Ein transparentes PNG bleibt transparent.</li>",
   "<li><b>Wähle die Breite nach dem kleinsten Detail, das erhalten bleiben soll.</b> Ein Auge braucht mindestens 2 Pixel.</li>",
   "<li><b>Vergleiche Paletten, bevor du Dithering einsetzt.</b> Passt die Palette zum Bild, ist oft gar kein Dithering nötig.</li>",
   "<li><b>Gleiches Bild, gleiche Einstellungen, gleiche Farben.</b> Die automatische Palette arbeitet mit einem festen Startwert, das Ergebnis lässt sich also exakt reproduzieren.</li>",
   "</ul>"
  ],
  "faq": [
   [
    "Wird mein Bild irgendwohin hochgeladen?",
    "Nein. Die Umwandlung läuft in deinem Browser. Der Server zählt nur Exporte, anhand von Kennungen, die per Hash verschlüsselt sind."
   ],
   [
    "Welche Dateitypen funktionieren?",
    "Alles, was dein Browser als Bild öffnen kann, etwa PNG, JPEG und WebP. Ein animiertes GIF liefert nur das erste Bild; um eine Animation umzuwandeln, exportiere ihre Frames als einzelne Bilder und nutze den Sprite-Sheet-Stapel (Pro)."
   ],
   [
    "Warum sieht mein Ergebnis matschig aus?",
    "Meist ist die Breite für das Detail zu klein oder die Palette für ein Foto zu klein. Erhöhe zuerst die Breite, dann die Farbanzahl."
   ],
   [
    "Darf ich das Ergebnis kommerziell nutzen?",
    "Das Ergebnis gehört dir, sofern du die Rechte am Ausgangsbild hast."
   ]
  ],
  "rel": [
   "photo-to-cross-stitch-pixel-pattern",
   "photo-to-pixel-art-minecraft"
  ],
  "cta": "Bild umwandeln",
  "preset": "width=48&palette=auto8&dither=bayer"
 },
 "photo-to-cross-stitch-pixel-pattern": {
  "t": "Foto zu Kreuzstich-Muster: Stichzahl, Farben und Endgröße",
  "d": "Mach aus einem Foto ein Kreuzstich-Muster in Pixeln: Stichzahl wählen, Garnfarben begrenzen, einzelne Streupunkte vermeiden und die Endgröße ausrechnen.",
  "h": "Vom Foto zum Kreuzstich-Muster: Stichzahl, Farben und Endgröße",
  "lead": "In einem Kreuzstich-Muster ist jedes Kästchen ein Stich. Ein Muster ist also ein Pixelbild, dessen Pixel- und Farbanzahl du bewusst festlegst. PixelSnap erledigt die erste Hälfte dieser Arbeit in deinem Browser: Es verkleinert ein Foto auf das gewählte Stichraster und reduziert es auf wenige Farben. Ein Symbolmuster druckt es nicht, und Garnnummern wählt es auch nicht aus; wie es danach weitergeht, steht im letzten Abschnitt.",
  "body": [
   "<h2>Schritt 1: Größe in Stichen festlegen</h2>",
   "<p>Stelle die <b>Pixelbreite</b> auf die Zahl der Stiche in der Breite ein; die Höhe ergibt sich aus der Form deines Fotos. Die Endgröße hängt von der Stoffzahl (Stiche pro Zoll) ab: Größe in Zoll = Stiche ÷ Stoffzahl, mal 2,54 ergibt Zentimeter. Stickst du auf Leinen oder Zählstoff über zwei Fäden, halbiere die Stoffzahl vorher (Leinen mit 28 Fäden über zwei Fäden entspricht 14 Stichen pro Zoll).</p>",
   "<table class=\"cmp\"><tr><th>Stiche in der Breite</th><th>11 ct</th><th>14 ct</th><th>18 ct</th></tr>",
   "<tr><td>32</td><td>7,4 cm</td><td>5,8 cm</td><td>4,5 cm</td></tr>",
   "<tr><td>48</td><td>11,1 cm</td><td>8,7 cm</td><td>6,8 cm</td></tr>",
   "<tr><td>64 (Grenze der kostenlosen Version)</td><td>14,8 cm</td><td>11,6 cm</td><td>9,0 cm</td></tr>",
   "<tr><td>100 (Pro)</td><td>23,1 cm</td><td>18,1 cm</td><td>14,1 cm</td></tr>",
   "<tr><td>150 (Pro)</td><td>34,6 cm</td><td>27,2 cm</td><td>21,2 cm</td></tr></table>",
   "<p>Rechne an jeder Seite einige Zentimeter Stoff für den Rahmen dazu.</p>",
   "<h2>Schritt 2: Garnfarben begrenzen</h2>",
   "<p>Jede Farbe ist ein weiteres Garn, das du kaufen, sortieren und einfädeln musst. Auto 8 liefert dir acht Farben kostenlos; Pro wählt automatisch zwischen 2 und 64. Als Faustregel reichen 8 bis 12 Farben für ein Porträt und 16 oder mehr für eine Landschaft. Weniger Farben machen das Muster günstiger und leichter zu sticken, aber auch flacher.</p>",
   "<h2>Schritt 3: Dithering ausschalten</h2>",
   "<p>Dithering mischt zwei Farben in abwechselnden Pixeln, um eine dritte vorzutäuschen. Im Muster werden daraus einzelne, vereinzelte Stiche verschiedener Garne, oft „Konfetti“ genannt. Sie sind mühsam zu sticken und wirken auf dem Stoff unruhig. Lass das Dithering auf <b>Kein</b>, damit die Farben zusammenhängende Flächen bilden.</p>",
   "<h2>Schritt 4: Foto vorbereiten</h2>",
   "<ul>",
   "<li>Schneide eng auf das Motiv zu; ein Gesicht sollte den größten Teil des Bildes füllen.</li>",
   "<li>Erhöhe den Kontrast etwas, denn kleine Paletten ebnen die Mitteltöne ein.</li>",
   "<li>Ersetze einen unruhigen Hintergrund vorher durch eine einfarbige Fläche oder weichzeichne ihn. Große einfarbige Flächen machen beim Sticken am meisten Freude.</li>",
   "<li>Gib einem Gesicht in einem Porträt mindestens 60 Stiche Breite, damit die Augen zwei Stiche breit sein können.</li>",
   "</ul>",
   "<h2>Schritt 5: Was nach PixelSnap kommt</h2>",
   "<p>Der Export ist ein PNG. Mit <b>Export-Vergrößerung ×1</b> entspricht jeder Bildpixel genau einem Stich. Das ist das Format, das die meisten Programme für Stickmuster als Eingabe erwarten: Sie machen aus jedem Pixel ein Symbol und ordnen Garne aus einer Markenliste zu. Alternativ exportierst du in ×4, druckst das Bild aus, zeichnest alle zehn Stiche eine Linie und liest die Farben ab. PixelSnap nummeriert keine DMC- oder Anchor-Garne, zählt keine Stiche pro Farbe und zeichnet keine Symbole; das erledigst du in der Mustersoftware. Konturen im Rückstich kommen zum Schluss von Hand dazu.</p>"
  ],
  "faq": [
   [
    "Wie viele Stiche braucht ein Porträt?",
    "Mindestens 60 bis 80 in der Breite, wenn Augen und Mund erkennbar sein sollen. Auf 14-ct-Stoff sind 70 Stiche etwa 12,7 cm. Für einfache Comic-Gesichter reichen weniger."
   ],
   [
    "Wie viele Garnfarben soll ich verwenden?",
    "Acht bis zwölf bei den meisten Porträts, sechzehn oder mehr bei Landschaften mit Himmelsverlauf. Jede zusätzliche Farbe bedeutet ein weiteres Garn und mehr Fadenwechsel."
   ],
   [
    "Liefert PixelSnap mir DMC-Garnnummern?",
    "Nein. Es reduziert das Bild auf eine Palette und gibt dir das Pixelbild. Die Zuordnung der Farben zu einer Garnmarke erfolgt in Mustersoftware oder mit einer Farbkarte."
   ],
   [
    "Funktioniert die Methode auch für andere Pixel-für-Pixel-Pläne?",
    "Ja. Sie funktioniert genauso für Bügelperlen oder für Bauten in Minecraft: Ein Pixel ist eine Perle oder ein Block. Siehe die Anleitung zu Minecraft-Pixel-Art."
   ]
  ],
  "rel": [
   "image-to-pixel-art",
   "photo-to-pixel-art-minecraft"
  ],
  "cta": "Stickmuster erstellen",
  "preset": "width=56&palette=auto8&dither=none&scale=4"
 },
 "photo-to-pixel-art-minecraft": {
  "t": "Foto zu Minecraft-Pixel-Art: Breite, Farben und Bauplan",
  "d": "Plane Minecraft-Pixel-Art nach einem Foto: Breite in Blöcken wählen, Farben auf deine Blöcke begrenzen und wissen, was PixelSnap kann und was nicht.",
  "h": "Foto zu Minecraft-Pixel-Art: Breite in Blöcken, Farben und Bauplan",
  "lead": "Bei Pixel Art in Minecraft ist ein Pixel ein Block. Der Bauplan ist also einfach ein kleines Bild mit wenigen Farben. PixelSnap erzeugt dieses Bild: Es verkleinert ein Foto auf die gewählte Blockzahl und reduziert die Farben. Die Blockfarben des Spiels kennt es nicht, den letzten Schritt, nämlich Farben den Blöcken zuzuordnen, machst du selbst. So geht das am schnellsten.",
  "body": [
   "<h2>Schritt 1: Breite in Blöcken wählen</h2>",
   "<p>Stelle die <b>Pixelbreite</b> auf die Zahl der Blöcke in der Breite ein. Die Höhe ergibt sich aus der Form des Fotos: Ein Foto im Format 3:2 hat bei Breite 64 eine Höhe von 43 Blöcken. Die Bauzeit wächst mit der Fläche, fang also klein an.</p>",
   "<table class=\"cmp\"><tr><th>Breite</th><th>Blöcke insgesamt (quadratisch)</th><th>Geeignet für</th></tr>",
   "<tr><td>32</td><td>1.024</td><td>Ein Logo, ein Gesicht oder ein Gegenstand; ein Abend Bauzeit.</td></tr>",
   "<tr><td>48</td><td>2.304</td><td>Ein Porträt an der Wand.</td></tr>",
   "<tr><td>64</td><td>4.096</td><td>Die Grenze der kostenlosen Version; ein Wandbild mit viel Detail.</td></tr>",
   "<tr><td>128 (Pro)</td><td>16.384</td><td>Die Größe einer Karte in der nächsten Zoomstufe.</td></tr></table>",
   "<h2>Schritt 2: Entscheide, wie viele Blockfarben du hast</h2>",
   "<p>Blöcke wie Wolle und Beton gibt es in einer Familie von 16 Farbstofffarben, dazu natürliche Blöcke wie Stein, Sand oder Bretter. Liste die Blocksorten auf, die du sammeln willst: Diese Zahl ist deine Farbanzahl. Auto 8 (kostenlos) passt für viele Bilder. Pro wählt automatisch zwischen 2 und 64.</p>",
   "<h2>Schritt 3: Farben den Blöcken zuordnen</h2>",
   "<p>PixelSnap nimmt die Farben aus deinem Bild, nicht aus Minecraft. Es gibt zwei Wege, sie zuzuordnen:</p>",
   "<ul>",
   "<li><b>Nach Augenmaß.</b> Lege das Ergebnis neben einen Screenshot deiner Blöcke und ordne jede Farbe des Bildes dem ähnlichsten Block zu.</li>",
   "<li><b>Mit einer eigenen Palette (Pro).</b> Mache einen Screenshot deiner Blöcke, lies mit der Pipette in einem Bildeditor die Farbe jedes Blocks aus, füge die HEX-Werte unter <b>Eigene HEX-Liste</b> ein und wandle um. Das Ergebnis verwendet dann nur die Farben deiner Blöcke.</li>",
   "</ul>",
   "<p>Kartenkunst, also flache Pixel auf einer Karte, folgt der eigenen Farbtabelle des Spiels, die PixelSnap nicht nachbildet.</p>",
   "<h2>Schritt 4: Dithering und Detail</h2>",
   "<p>Lass das Dithering beim ersten Bau ausgeschaltet. Abwechselnde Blöcke können aus der Ferne zusätzliche Töne vortäuschen, vervielfachen aber die Blockwechsel, und jeder Wechsel kostet Zeit. Einfache Bilder mit festen Flächen sind schneller gebaut und sehen oft besser aus.</p>",
   "<h2>Schritt 5: Nach dem Export bauen</h2>",
   "<p>Exportiere mit <b>Vergrößerung ×1</b>, wenn ein Bildpixel einem Block entsprechen soll, oder mit ×4 für einen druckbaren Plan. Baue in Abschnitten von 16 × 16 Blöcken, eine Reihe oder eine Farbe nach der anderen, von unten nach oben, und markiere dabei jede zehnte Reihe mit Fackeln oder einem anderen Block. PixelSnap zeichnet kein Raster und zählt keine Blöcke pro Farbe; ein Bildeditor mit Rasterüberlagerung und Histogramm kann das.</p>"
  ],
  "faq": [
   [
    "Welche Fotogröße ist für Minecraft-Pixel-Art am besten?",
    "Zwischen 32 und 64 Blöcken Breite für ein Wandbild. Größer dauert viele Stunden; 128 Blöcke entsprechen der Größe einer Karte."
   ],
   [
    "Kann PixelSnap die Blockfarben für mich auswählen?",
    "Nicht direkt. Es reduziert das Bild auf eine Anzahl von Farben oder auf eine eigene HEX-Liste (Pro), die du mit den Farben deiner Blöcke füllst."
   ],
   [
    "Wie viele Blöcke brauche ich?",
    "Breite × Höhe, aufgeteilt auf deine Farben. Zähle die Farben im Ergebnis mit einem Histogramm in einem Bildeditor."
   ],
   [
    "Wird das Bild irgendwohin hochgeladen?",
    "Nein. Es wird in deinem Browser verarbeitet und nie hochgeladen."
   ]
  ],
  "rel": [
   "image-to-pixel-art",
   "photo-to-cross-stitch-pixel-pattern"
  ],
  "cta": "Bau planen",
  "preset": "width=48&palette=auto8&dither=none&scale=4"
 }
};
