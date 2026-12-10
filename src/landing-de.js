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
   "<tr><td>Logo oder flache Illustration</td><td>32–48</td><td>PICO-8</td><td>Ohne</td><td>Flächige Farben brauchen kein Dithering, und eine feste Palette hält die Farben knackig.</td></tr>",
   "<tr><td>Figur oder Gegenstand</td><td>32</td><td>PICO-8 (Pro: Endesga 32)</td><td>Ohne</td><td>Kleine Sprites wirken mit wenigen Farben und sauberen Kanten am klarsten.</td></tr>",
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
  "lead": "In einem Kreuzstich-Muster ist jedes Kästchen ein Stich. Ein Muster ist also ein Pixelbild, dessen Pixel- und Farbanzahl du bewusst festlegst. PixelSnap erledigt die erste Hälfte dieser Arbeit in deinem Browser: Es verkleinert ein Foto auf das gewählte Stichraster und reduziert es auf wenige Farben. Mit Pro exportiert es außerdem ein druckbares Muster als PDF, mit einem Symbol je Farbe und der Stichzahl jeder Farbe. Garnnummern einer Marke wählt es nicht aus; wie es danach weitergeht, steht im letzten Abschnitt.",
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
   "<h2>Schritt 5: Muster drucken (Pro) oder das PNG woanders weiterverwenden</h2>",
   "<p>Der kostenlose Export ist ein PNG. Mit <b>Export-Vergrößerung ×1</b> entspricht jeder Bildpixel genau einem Stich; das ist das Format, das die meisten Programme für Stickmuster als Eingabe erwarten. <b>Pro</b> bringt zusätzlich den Export <b>Kreuzstich-Muster (PDF)</b>: ein A4-PDF mit einer Farblegende (Symbol, HEX, RGB und Stichzahl je Farbe), der Endgröße auf 11-, 14- und 18-ct-Stoff und dem Muster in Seiten zu 30 × 45 Stichen, mit einer dicken Linie alle 10 Stiche und, ab mehr als einer Seite, einer Seitenübersicht. Ebenfalls in Pro: eine <b>Farbliste (CSV)</b> mit denselben Zahlen. Das Muster unterstützt bis zu 64 Farben und lässt transparente Pixel leer. Die Farben stehen als HEX- und RGB-Werte da: PixelSnap ordnet sie weder DMC- noch Anchor- noch anderen Garnnummern zu. Such die nächsten Töne selbst mit einer Farbkarte oder in einer Mustersoftware, die das kann. Konturen im Rückstich kommen zum Schluss von Hand dazu.</p>"
  ],
  "faq": [
   [
    "Wie viele Stiche braucht ein Porträt?",
    "Mindestens 60 bis 80 in der Breite, wenn Augen und Mund erkennbar sein sollen. Die kostenlose Version endet bei 64, alles darüber braucht Pro. Auf 14-ct-Stoff sind 70 Stiche etwa 12,7 cm. Für einfache Comic-Gesichter reichen weniger."
   ],
   [
    "Wie viele Garnfarben soll ich verwenden?",
    "Acht bis zwölf bei den meisten Porträts, sechzehn oder mehr bei Landschaften mit Himmelsverlauf. Jede zusätzliche Farbe bedeutet ein weiteres Garn und mehr Fadenwechsel."
   ],
   [
    "Liefert PixelSnap mir DMC-Garnnummern?",
    "Nein. Das Muster-PDF in Pro listet jede Farbe mit Symbol, HEX- und RGB-Wert und Stichzahl auf, aber PixelSnap ordnet Farben keinen DMC-, Anchor- oder anderen Garnnummern zu. Das erledigst du mit einer Farbkarte oder in einer Mustersoftware."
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
  "preset": "width=56&palette=auto8&dither=none&scale=4&format=stitch"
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
   "<tr><td>128 (Pro)</td><td>16.384</td><td>Die Größe einer Karte in der nächstgelegenen Zoomstufe (Stufe 0).</td></tr></table>",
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
   "<p>Exportiere mit <b>Vergrößerung ×1</b>, wenn ein Bildpixel einem Block entsprechen soll, oder mit ×4 für einen druckbaren Plan. Baue in Abschnitten von 16 × 16 Blöcken, eine Reihe oder eine Farbe nach der anderen, von unten nach oben, und markiere dabei jede zehnte Reihe mit Fackeln oder einem anderen Block. Mit Pro liefert die Farbliste (CSV) die Blockzahl pro Farbe, und die Perlenvorlage (PDF) einen Rasterplan mit einem Symbol je Farbe und einer dicken Linie alle 10 Blöcke, aufgeteilt in Felder von 29 × 29. Beide nennen die Farben als HEX-Wert, nicht als Minecraft-Block; die Wahl der Blöcke bleibt also deine. Die kostenlose Version liefert nur das Bild.</p>"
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
    "Breite × Höhe, aufgeteilt auf deine Farben. Mit Pro zeigt die Farbliste (CSV) die genaue Blockzahl je Farbe; die kostenlose Version zählt nicht, aber das Histogramm eines Bildeditors kann es."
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
 },
 "photo-to-perler-bead-pattern": {
  "t": "Foto zu Bügelperlen-Vorlage: Steckplatte und Farben",
  "d": "Verwandle ein Foto in eine Bügelperlen-Vorlage für deine Steckplatten: 29 Perlen oder ein Vielfaches wählen, Farben auf deinen Vorrat begrenzen, ohne Dithering.",
  "h": "Vom Foto zur Bügelperlen-Vorlage (Perler, Hama): Steckplatte und Farben",
  "lead": "Eine Bügelperlen-Vorlage ist ein Pixelbild, in dem jedes Pixel eine Perle auf einem Stift ist. Damit wird die Größenfrage greifbar: Wie viele Stifte breit, auf wie vielen Platten? PixelSnap verkleinert ein Foto auf genau dieses Raster und begrenzt die Farbanzahl; mit Pro exportiert es außerdem eine druckbare Vorlage mit einem Symbol je Farbe und der Perlenzahl jeder 29×29-Platte. Perlen stecken und bügeln musst du selbst.",
  "body": [
   "<h2>Von der Steckplatte ausgehen</h2>",
   "<p>Die verbreitete große quadratische Steckplatte für Standard-Bügelperlen mit 5 mm (Perler und Hama Midi) hat 29 × 29 Stifte. Prüfe deine eigene Platte und stelle die <b>Pixelbreite</b> auf die Zahl der Stifte in der Breite ein. Platten lassen sich mit Verbindern zusammenstecken, ein größeres Bild ist also ein Vielfaches einer Platte. Eine Perle ist 5 mm breit, die fertige Breite ist daher die Perlenzahl mal 5 mm. <a href=\"{{L}}/app?width=29&amp;palette=auto8&amp;dither=none&amp;scale=4\">Mit dieser Voreinstellung</a> startest du direkt bei 29 Perlen Breite.</p>",
   "<table class=\"cmp\"><tr><th>Aufbau</th><th>Perlen in der Breite</th><th>Fertige Breite</th><th>Tool</th></tr>",
   "<tr><td>1 Platte</td><td>29</td><td>etwa 14,5 cm</td><td>Kostenlos</td></tr>",
   "<tr><td>2 Platten nebeneinander</td><td>58</td><td>etwa 29 cm</td><td>Kostenlos (bis 64)</td></tr>",
   "<tr><td>3 Platten nebeneinander</td><td>87</td><td>etwa 43,5 cm</td><td>Pro (über 64)</td></tr></table>",
   "<p>Die Höhe ergibt sich aus der Form deines Fotos. Willst du ein Quadrat, schneide das Foto vor dem Umwandeln quadratisch zu. Bei mehreren Platten teilst du das fertige Bild in beiden Richtungen alle 29 Perlen und steckst eine Platte nach der anderen.</p>",
   "<h2>Farben auf deinen Perlenvorrat begrenzen</h2>",
   "<p>Perlensets gibt es in einer festen Farbauswahl. Wandle mit <b>Auto 8</b> um, wenn das Motiv einfach ist, oder stimme mit der automatischen Farbanzahl von Pro (2 bis 64) die Zahl der Farben auf deinen Vorrat ab. Weniger Farben bedeuten außerdem weniger Sortierarbeit. PixelSnap kennt weder Perlenmarken noch Farbnamen: Jede Farbe im Ergebnis ordnest du nach Augenmaß der ähnlichsten Perle zu.</p>",
   "<h2>Kein Dithering</h2>",
   "<p>Einzelne Perlen zweier Farben im Wechsel sehen nach dem Bügeln wie Sprenkel aus. Lass das Dithering auf <b>Ohne</b> und gönn den Farben zusammenhängende Flächen; die lassen sich auch viel leichter stecken.</p>",
   "<h2>Für Perlen gestalten, nicht für Fotos</h2>",
   "<ul>",
   "<li><b>Ein Detail ist mindestens eine Perle.</b> Ein Auge ist eine einzige Perle, wähle also einfache Motive mit hohem Kontrast.</li>",
   "<li><b>Transparente Pixel bleiben leer.</b> Hat dein PNG einen transparenten Hintergrund, bleiben die Stifte dort frei. Die Option Umriss legt einen dunklen Rand von einem Pixel um das Motiv, der es besser hervorhebt.</li>",
   "<li><b>Perlen sind rund.</b> Diagonalen werden zu Treppen, meide also dünne Schrägen.</li>",
   "<li><b>Erst der Kontrast.</b> Erhöhe den Kontrast des Fotos vor dem Umwandeln; Perlen sind deckende, flache Farben und wirken verschmolzen dunkler.</li>",
   "</ul>",
   "<h2>Vom Bild zu den Perlen</h2>",
   "<p>Mit Pro exportierst du eine <b>Perlenvorlage (PDF)</b>: ein A4-PDF mit einer Farblegende samt Perlenzahl je Farbe, einer Plattenübersicht und einer Seite pro 29×29-Platte, mit einem Symbol in jedem Feld, einer dicken Linie alle 10 Perlen und der Perlenzahl dieser Platte. Es unterstützt bis zu 64 Farben, lässt transparente Pixel leer und gibt die Farben als HEX- und RGB-Werte an, nicht als Nummern einer Perlenmarke. Im kostenlosen Tarif exportierst du das PNG mit Vergrößerung ×4 oder mehr und druckst es aus, oder behältst es auf dem Tablet, und zeichnest alle zehn Perlen selbst eine Linie. Stecke die Perlen Farbe für Farbe. Beim Bügeln nimmst du das Bügelpapier und die Temperatur, die der Hersteller der Perlen empfiehlt. PixelSnap ordnet die Farben weder Perler noch Hama noch einer anderen Perlenmarke zu.</p>"
  ],
  "faq": [
   [
    "Wie groß ist eine Steckplatte für Perler oder Hama?",
    "Die verbreitete große quadratische Platte hat 29 × 29 Stifte. Kleine und runde Platten sind anders, prüfe deine also, bevor du die Breite wählst."
   ],
   [
    "Wie viele Farben soll ich nehmen?",
    "So viele, wie du Perlen besitzt. Schon acht Farben ergeben ein klares Porträt; weniger, wenn du weniger sortieren willst."
   ],
   [
    "Sagt mir PixelSnap, wie viele Perlen jeder Farbe ich brauche?",
    "Mit Pro ja: Die Perlenvorlage (PDF) nennt die Perlenzahl je Farbe für das ganze Bild und für jede Platte, und die Farbliste (CSV) enthält dieselben Summen. Im kostenlosen Tarif zählst du die Farben im Ergebnis, zum Beispiel mit einem Farbzähler in einem Bildeditor. Gezählt wird nach HEX-Farbe, nicht nach Perlenmarke."
   ],
   [
    "Kann ich eine Vorlage größer als eine Platte machen?",
    "Ja. Nimm ein Vielfaches der Plattengröße, etwa 58 Perlen für zwei Platten nebeneinander, und verbinde die Platten mit Verbindern."
   ]
  ],
  "rel": [
   "photo-to-cross-stitch-pixel-pattern",
   "image-to-pixel-art"
  ],
  "cta": "Perlenvorlage erstellen",
  "preset": "width=29&palette=auto8&dither=none&scale=4&format=bead"
 },
 "image-to-8-bit": {
  "t": "Bild in 8-Bit-Optik: Foto im Retro-Konsolen-Look",
  "d": "Foto in 8-Bit-Pixelbild verwandeln: was der Begriff wirklich bedeutet, welche Breiten und Paletten nach NES oder Game Boy aussehen und wann Dithering hilft.",
  "h": "Bild in 8 Bit umwandeln: was der Begriff bedeutet und welche Einstellungen den Look treffen",
  "lead": "Wer nach „8-Bit“ sucht, meint drei verschiedene Dinge: den Look der NES-Ära, eine winzige Palette oder einfach grobe Pixel. Diese Anleitung trennt die drei, damit du deine Einstellungen gezielt wählst, statt zu probieren.",
  "body": [
   "<h2>Was „8-Bit“ eigentlich meint</h2>",
   "<p>Der Begriff stammt von den Prozessoren der Konsolen und Heimcomputer der 1980er wie NES, Master System und Game Boy, die Daten in Acht-Bit-Einheiten verarbeiteten. Über Farben sagt er nichts. „8-Bit-Farbe“ bedeutet in der Grafikkartensprache 256 Farben pro Pixel, das ist etwas anderes. Gemeinsam hatten die Konsolen eine kleine, feste Palette und eine niedrige Auflösung: Das NES zeichnete 256×240 Pixel, der Game Boy 160×144 Pixel in vier Grüntönen.</p>",
   "<h2>Eine Breite wählen, die zu einem echten Bildschirm passt</h2>",
   "<p>Ein Bild wirkt echt, wenn die Breite ein Teiler der Bildschirmbreite der Konsole ist und du mit der passenden Vergrößerung exportierst. Dann entspricht jede Quellzelle derselben Anzahl Bildschirmpixel wie auf dem Gerät.</p>",
   "<table class=\"cmp\"><tr><th>Look</th><th>Breite</th><th>Palette</th><th>Dithering</th><th>Export</th></tr>",
   "<tr><td>NES-Bildschirm (256 px breit)</td><td>64</td><td>NES (Pro) oder Auto 8</td><td>Bayer</td><td>×4 = 256 px</td></tr>",
   "<tr><td>Game-Boy-Bildschirm (160 px breit)</td><td>40</td><td>Game Boy</td><td>Bayer</td><td>×4 = 160 px</td></tr>",
   "<tr><td>Grober Sprite-Look</td><td>32</td><td>Auto 8 oder PICO-8</td><td>Ohne</td><td>×4 (×8 mit Pro)</td></tr></table>",
   "<p>Probiere es direkt aus: <a href=\"{{L}}/app?width=64&amp;palette=auto8&amp;dither=bayer&amp;scale=4\">Bild in NES-Größe mit 8 automatischen Farben</a> (kostenlos), <a href=\"{{L}}/app?width=40&amp;palette=gameboy&amp;dither=bayer&amp;scale=4\">Game-Boy-Bildschirm</a> (kostenlos), <a href=\"{{L}}/app?width=64&amp;palette=nes&amp;dither=bayer&amp;scale=4\">NES-Palette</a> (Vorschau kostenlos, Export braucht Pro).</p>",
   "<h2>Das Foto vorbereiten</h2>",
   "<ul>",
   "<li><b>Kontrast und Sättigung erhöhen.</b> Kleine Paletten ebnen die Mitteltöne ein, starte also mit einem kräftigeren Bild, als du denkst zu brauchen.</li>",
   "<li><b>Den Hintergrund vereinfachen.</b> Schneide eng auf das Motiv zu oder weichzeichne den Hintergrund vorher; ein unruhiger Hintergrund frisst deine wenigen Pixel.</li>",
   "<li><b>Gesichter brauchen Platz.</b> Unter etwa 48 px Breite verliert ein Gesicht die Augen. Wähle lieber einen engeren Ausschnitt als eine kleinere Breite.</li>",
   "</ul>",
   "<h2>Dithering: die Retro-Methode</h2>",
   "<p>Die Grafiker der alten Geräte täuschten zusätzliche Abstufungen mit festen, sich wiederholenden Mustern vor, genau das tut geordnetes Dithering (Bayer). Zufälliges Rauschen ist eine moderne Gewohnheit. Nimm Bayer für Fotos mit weichen Verläufen wie Himmel und Haut und Ohne für flache Illustrationen und Logos. Floyd–Steinberg (Pro) liefert ein weicheres, weniger retro wirkendes Ergebnis.</p>",
   "<h2>Was kostenlos ist und was Pro braucht</h2>",
   "<p>Kostenlos: Breiten bis 64 px, Vergrößerung bis ×4, die Paletten Auto 8, PICO-8 und Game Boy sowie Bayer-Dithering. Pro: Breiten bis 256 px, die Paletten NES, CGA und Endesga 32, eine eigene HEX-Liste und beliebig viele automatische Farben. Die NES-Palette kannst du kostenlos in der Vorschau ansehen, für den Export brauchst du Pro.</p>"
  ],
  "faq": [
   [
    "Ist 8-Bit dasselbe wie 256 Farben?",
    "Nein. „8-Bit-Farbe“ heißt in der Grafikkartensprache 256 Farben pro Pixel. Bei Konsolen beschreibt 8 Bit den Prozessor, und die Geräte zeigten gleichzeitig weit weniger Farben."
   ],
   [
    "Welche Palette wirkt am meisten nach 8 Bit?",
    "Die NES-Palette für den Konsolen-Look, Game Boy für das grüne Handheld, PICO-8 für den bunten 16-Farben-Look einer Fantasy-Konsole. Auto 8 baut die Palette aus deinem Bild und gibt die treuesten Farben."
   ],
   [
    "Wie breit sollte ein bildschirmfüllendes Bild sein?",
    "64 px bei ×4 ergeben 256 px, die Breite eines NES-Bildschirms. 40 px bei ×4 ergeben 160 px, die Breite eines Game-Boy-Bildschirms."
   ],
   [
    "Warum sieht mein Foto matschig aus?",
    "Meist ist die Breite zu klein für die Details oder die Palette zu klein für das Foto. Erhöhe zuerst den Kontrast, dann die Breite und probiere dann Bayer-Dithering."
   ]
  ],
  "rel": [
   "image-to-pixel-art",
   "photo-to-cross-stitch-pixel-pattern",
   "photo-to-pixel-art-minecraft"
  ],
  "cta": "8-Bit-Bild erstellen",
  "preset": "width=64&palette=auto8&dither=bayer&scale=4"
 }
};
