// Long-tail landing pages (English), added 2026-12-10. Data only; rendering lives in pages.js.
export default {
 "pixel-art-converter-for-sprites": {
  "en": {
   "t": "Pixel Art Converter for Sprites: Size, Outline, Palette",
   "d": "Convert a character, enemy, item or icon into a game sprite: pick 16, 24, 32 or 48 px, keep the background transparent, add an outline and share one palette.",
   "h": "Pixel art converter for sprites: size, outline and palette",
   "lead": "A sprite is not just a small picture. It has to sit on a tile grid, read at a glance next to dozens of others and share a palette with everything around it. This guide shows how to turn a character, enemy, item or icon into a game-ready sprite with PixelSnap, and which setting does which job.",
   "body": [
    "<h2>1. Choose the sprite size before anything else</h2>",
    "<p>The <b>Pixel width</b> slider sets the width of the whole canvas; the height follows the aspect ratio of your image. Crop the source to the shape you want first (square for most sprites), then pick a width from the role the sprite plays:</p>",
    "<table class=\"cmp\"><tr><th>Role</th><th>Width</th><th>Notes</th></tr>",
    "<tr><td>Item, pickup, UI icon</td><td>16</td><td>Two or three colours per object. An outline is usually too heavy at this size.</td></tr>",
    "<tr><td>Enemy or small character</td><td>24</td><td>Room for a 2×2 px eye and a silhouette you can recognise.</td></tr>",
    "<tr><td>Player character</td><td>32</td><td>About two tiles tall in a game with 16 px tiles.</td></tr>",
    "<tr><td>NPC or large enemy</td><td>48</td><td>Enough for hands, hair and a held item.</td></tr>",
    "<tr><td>Boss or portrait</td><td>64</td><td>The free limit. Pro goes up to 256 px.</td></tr></table>",
    "<p>Pick one size family and stay in it. A 32 px hero next to a 40 px slime looks like two different games, however nicely each one is drawn.</p>",
    "<h2>2. Start from a transparent PNG</h2>",
    "<p>PixelSnap does not cut out backgrounds, so remove the background in any editor first and save a PNG with transparency. During conversion each output pixel takes the opacity-weighted average colour of the source pixels it covers. If more than half of that block was opaque the pixel becomes fully opaque, otherwise it becomes fully transparent. You get hard one-pixel edges and no half-transparent fringe, which is what an engine using nearest-neighbour filtering expects.</p>",
    "<h2>3. Outline, and the one-pixel margin</h2>",
    "<p>The <b>Outline</b> option paints a one-pixel border on every transparent pixel that touches the sprite from above, below, left or right. The border uses the darkest colour of the palette (black when the palette is unlimited). It is drawn inside the existing canvas and does not enlarge it, so if your subject touches the edge of the picture the outline is clipped there. Leave a little empty space around the subject in the source before converting.</p>",
    "<h2>4. Palette: share one across the whole set</h2>",
    "<ul>",
    "<li><b>Auto 8</b> (free) builds an eight-colour palette from the image itself. Fine for one sprite, but two sprites converted separately get different palettes.</li>",
    "<li><b>PICO-8</b> (16 colours) and <b>Game Boy</b> (4 colours) are fixed and free: every sprite converted with them matches the others.</li>",
    "<li><b>Pro</b>: Endesga 32, Sweetie 16 through the custom HEX list, or your own project palette. The sprite sheet batch converts all frames of an animation with one shared palette.</li>",
    "</ul>",
    "<h2>5. Dither or not?</h2>",
    "<p>For sprites, almost always not. Dithering exists for gradients, and a 32 px sprite has too few pixels for a pattern to look intentional: it reads as noise. Keep dithering off, and try Bayer only on a large shaded area such as a cape.</p>",
    "<h2>6. Export size</h2>",
    "<p><b>Export upscale</b> turns every pixel into an n×n block so the file stays crisp. Use ×1 when your engine scales sprites itself (the usual choice for a game: import at 1× and scale in the engine with nearest-neighbour filtering), and ×8 or higher for previews and store art (anything above ×4 is a Pro feature). Free exports go up to ×4, Pro up to ×16. For animations see <a href=\"/sprite-sheet-maker\">making a sprite sheet</a> and <a href=\"/godot-4-spriteframes-import\">importing it into Godot 4</a>.</p>",
    "<h2>7. Palette files, indexed PNG and SVG (Pro)</h2>",
    "<p>Pro can also export the palette itself: a ZIP with <b>.gpl</b> (GIMP, Aseprite, Krita), <b>.hex</b> (one HEX per line) and <b>.pal</b> (JASC) files, so the next sprite you draw by hand uses exactly the same colours. For a fixed palette such as PICO-8 the files list all of its colours in the original order; with an automatic palette they list the colours in use. <b>Indexed PNG</b> saves the sprite at its real pixel size (×1, up to 256 colours) with an exact colour table, and index 0 is transparent when the sprite has transparent pixels; editors that read indexed PNGs, Aseprite among them, keep that palette. PixelSnap does not write .aseprite files. <b>SVG</b> gives a crisp vector copy, and <b>Colour list (CSV)</b> gives the pixel count of every colour. These formats work on one image at a time; the sprite sheet batch has its own ZIP.</p>"
   ],
   "faq": [
    [
     "What size should my game sprites be?",
     "Match your tile size. With 16 px tiles, characters of 16 to 32 px work well; with 32 px tiles, 32 to 64 px. What matters most is that every sprite uses the same on-screen pixel size."
    ],
    [
     "Why is my outline cut off at the edge?",
     "The outline is drawn inside the canvas and cannot add pixels beyond it. Add a few percent of empty margin around the subject in the source image before converting."
    ],
    [
     "Can I convert a whole walk cycle at once?",
     "Yes. Select all frames in the sprite sheet batch (Pro). They share one palette and one size, and you download a ZIP with the PNG sheet, Aseprite JSON, a Godot 4 .tres and Unity slice settings."
    ],
    [
     "Does PixelSnap remove the background?",
     "No. Give it a PNG that is already transparent. Cells that are less than half covered by the subject become transparent, the others fully opaque."
    ]
   ],
   "rel": [
    "png-to-pixel-art-32x32",
    "sprite-sheet-maker",
    "pixel-art-canvas-sizes",
    "pixel-art-integer-scaling"
   ],
   "cta": "Convert a sprite",
   "preset": "width=24&palette=auto8&dither=none&outline=1&scale=4"
  }
 },
 "image-to-8-bit": {
  "en": {
   "t": "Image to 8-Bit Art: Convert a Photo to a Retro Console Look",
   "d": "Turn a photo into 8-bit art: what the term really means, which widths and palettes give an NES or Game Boy look, and when dithering helps.",
   "h": "Image to 8-bit: what it means and the settings that get the look",
   "lead": "People who search for “8-bit” mean three different things: the look of NES-era games, a very small palette, or simply chunky pixels. This guide separates them, so you can choose settings on purpose instead of by trial and error.",
   "body": [
    "<h2>What “8-bit” actually refers to</h2>",
    "<p>The word comes from the processors in 1980s consoles and home computers such as the NES, Master System and Game Boy, which handled data eight bits at a time. It says nothing about colours. “8-bit colour” in graphics-card terms means 256 colours per pixel, which is a different thing. What the consoles really shared was a small, fixed palette and a low screen resolution: the NES drew 256×240 pixels, the Game Boy 160×144 pixels in four shades of green.</p>",
    "<h2>Pick a width that matches a real screen</h2>",
    "<p>The trick that makes a picture feel authentic is to choose a width that divides the console's screen width evenly, then export with the matching upscale. Every source cell then equals the same number of screen pixels, as it would on the machine.</p>",
    "<table class=\"cmp\"><tr><th>Look</th><th>Width</th><th>Palette</th><th>Dithering</th><th>Export</th></tr>",
    "<tr><td>NES screen (256 px wide)</td><td>64</td><td>NES (Pro) or Auto 8</td><td>Bayer</td><td>×4 = 256 px</td></tr>",
    "<tr><td>Game Boy screen (160 px wide)</td><td>40</td><td>Game Boy</td><td>Bayer</td><td>×4 = 160 px</td></tr>",
    "<tr><td>Chunky sprite look</td><td>32</td><td>Auto 8 or PICO-8</td><td>None</td><td>×4 (×8 with Pro)</td></tr></table>",
    "<p>Try them directly: <a href=\"/app?width=64&amp;palette=auto8&amp;dither=bayer&amp;scale=4\">NES-sized picture, 8 automatic colours</a> (free), <a href=\"/app?width=40&amp;palette=gameboy&amp;dither=bayer&amp;scale=4\">Game Boy screen</a> (free), <a href=\"/app?width=64&amp;palette=nes&amp;dither=bayer&amp;scale=4\">NES palette</a> (preview free, export needs Pro).</p>",
    "<h2>Prepare the photo first</h2>",
    "<ul>",
    "<li><b>Contrast and saturation up.</b> Small palettes flatten midtones, so start with a punchier picture than you think you need.</li>",
    "<li><b>Simplify the background.</b> Crop tight on the subject or blur the background beforehand; busy backgrounds eat your few pixels.</li>",
    "<li><b>Faces need room.</b> Below about 48 px wide a face loses its eyes. Choose a closer crop rather than a smaller width.</li>",
    "</ul>",
    "<h2>Dithering: the retro way</h2>",
    "<p>Old hardware artists faked extra shades with fixed repeating patterns, which is exactly what ordered (Bayer) dithering does. Random-looking noise is a modern habit. Use Bayer for photos with smooth gradients such as skies and skin, and none for flat illustrations and logos. Floyd–Steinberg (Pro) gives a smoother, less retro result.</p>",
    "<h2>What is free and what needs Pro</h2>",
    "<p>Free: widths up to 64 px, ×4 upscale, Auto 8, PICO-8 and Game Boy palettes, Bayer dithering. Pro: widths up to 256 px, the NES, CGA and Endesga 32 palettes, a custom HEX list and any number of automatic colours. The NES palette can be previewed for free, but exporting it needs Pro.</p>"
   ],
   "faq": [
    [
     "Is 8-bit the same as 256 colours?",
     "No. “8-bit colour” means 256 colours per pixel in graphics-card language. In console talk, 8-bit describes the processor, and the machines used far fewer colours at once."
    ],
    [
     "Which palette looks most 8-bit?",
     "The NES palette for a console look, Game Boy for handheld green, PICO-8 for a bright 16-colour fantasy-console look. Auto 8 builds a palette from your picture and gives the most faithful colours."
    ],
    [
     "How wide should a full-screen picture be?",
     "64 px at ×4 gives 256 px, the width of an NES screen. 40 px at ×4 gives 160 px, the width of a Game Boy screen."
    ],
    [
     "Why does my photo look muddy?",
     "Usually the width is too small for the detail or the palette too small for the photo. Raise the contrast first, then the width, then try Bayer dithering."
    ]
   ],
   "rel": [
    "nes-palette-pixel-art",
    "game-boy-pixel-art-converter",
    "cga-palette-pixel-art",
    "pixel-art-dithering"
   ],
   "cta": "Make an 8-bit image",
   "preset": "width=64&palette=auto8&dither=bayer&scale=4"
  }
 },
 "photo-to-cross-stitch-pixel-pattern": {
  "en": {
   "t": "Photo to Cross-Stitch Pattern: Stitch Count, Colours, Size",
   "d": "Turn a photo into a cross-stitch pixel pattern: choose the stitch count, limit the thread colours, avoid confetti stitches and work out the finished size.",
   "h": "Photo to cross-stitch pattern: stitch count, colours and finished size",
   "lead": "In a cross-stitch chart every square is one stitch, so a pattern is a pixel picture whose pixel count and colour count you choose on purpose. PixelSnap does that first half of the job in your browser: it shrinks a photo to the stitch grid you pick and reduces it to a handful of colours. With Pro it can then export a printable chart PDF with a symbol for every colour and a stitch count per colour. It does not choose thread brand numbers; the last section explains what that means.",
   "body": [
    "<h2>Step 1: choose the size in stitches</h2>",
    "<p>Set <b>Pixel width</b> to the number of stitches across; the height follows the shape of your photo. The finished size depends on the fabric count (stitches per inch): size in inches = stitches ÷ count. Multiply by 2.54 for centimetres. If you stitch over two fabric threads on evenweave or linen, halve the fabric count first (28-count linen over two threads behaves like 14-count).</p>",
    "<table class=\"cmp\"><tr><th>Stitches wide</th><th>11 count</th><th>14 count</th><th>18 count</th></tr>",
    "<tr><td>32</td><td>2.9 in</td><td>2.3 in</td><td>1.8 in</td></tr>",
    "<tr><td>48</td><td>4.4 in</td><td>3.4 in</td><td>2.7 in</td></tr>",
    "<tr><td>64 (free limit)</td><td>5.8 in</td><td>4.6 in</td><td>3.6 in</td></tr>",
    "<tr><td>100 (Pro)</td><td>9.1 in</td><td>7.1 in</td><td>5.6 in</td></tr>",
    "<tr><td>150 (Pro)</td><td>13.6 in</td><td>10.7 in</td><td>8.3 in</td></tr></table>",
    "<p>Allow a margin of a few inches of fabric on every side for framing.</p>",
    "<h2>Step 2: limit the thread colours</h2>",
    "<p>Every colour is a separate skein to buy, sort and thread. Auto 8 gives you eight colours for free; Pro can choose any number from 2 to 64 automatically. As a rule of thumb, 8 to 12 colours are enough for a portrait and 16 or more for a landscape. Fewer colours make a cheaper, easier but flatter pattern.</p>",
    "<h2>Step 3: turn dithering off</h2>",
    "<p>Dithering mixes two colours in alternating pixels to imitate a third. On a chart that becomes single isolated stitches of different threads, often called confetti, which are slow to stitch and look messy on fabric. Keep dithering at <b>None</b> so colours form solid areas.</p>",
    "<h2>Step 4: prepare the photo</h2>",
    "<ul>",
    "<li>Crop tightly on the subject; a face should fill most of the frame.</li>",
    "<li>Raise the contrast a little; small palettes flatten midtones.</li>",
    "<li>Replace a busy background with a flat colour or blur it first. Large flat areas are the most satisfying part to stitch.</li>",
    "<li>For a portrait, give the face at least 60 stitches of width so the eyes can be two stitches wide.</li>",
    "</ul>",
    "<h2>Step 5: print a chart (Pro) or take the PNG elsewhere</h2>",
    "<p>The free export is a PNG. With <b>Export upscale ×1</b> every image pixel is exactly one stitch, which is the form most chart-making software wants as input. <b>Pro</b> adds a <b>Cross-stitch chart (PDF)</b> export: an A4 PDF with a colour legend (symbol, HEX, RGB and the number of stitches per colour), the finished size on 11, 14 and 18 count fabric, and the chart split into pages of 30 × 45 stitches with a heavy line every 10 stitches and a page map when there is more than one page. Pro also exports a <b>Colour list (CSV)</b> with the same counts. The chart supports up to 64 colours and leaves transparent pixels blank. Colours are given as HEX and RGB values: PixelSnap does not match them to DMC, Anchor or any other thread brand, so pick the nearest shades yourself from a shade card or in chart software that does brand matching. Backstitch outlines are added by hand afterwards.</p>"
   ],
   "faq": [
    [
     "How many stitches should a portrait have?",
     "At least 60 to 80 across if you want recognisable eyes and mouth. The free plan stops at 64, so 65 to 80 stitches needs Pro. With 14-count fabric, 70 stitches is five inches. Smaller grids work for simple cartoon faces."
    ],
    [
     "How many thread colours should I use?",
     "Eight to twelve for most portraits, sixteen or more for landscapes with sky gradients. Each extra colour is another skein and more changes of thread."
    ],
    [
     "Can PixelSnap give me DMC thread numbers?",
     "No. The Pro chart PDF lists every colour as a HEX and RGB value with a symbol and a stitch count, but PixelSnap does not match colours to DMC, Anchor or any other thread numbers. Do that with a shade card or in pattern software."
    ],
    [
     "Does the same method work for bead patterns?",
     "Yes, see the guide to bead patterns for Perler and Hama pegboards, where one pixel is one bead."
    ]
   ],
   "rel": [
    "photo-to-perler-bead-pattern",
    "image-to-pixel-art",
    "pixel-art-canvas-sizes",
    "pixel-art-dithering"
   ],
   "cta": "Make a stitch pattern",
   "preset": "width=56&palette=auto8&dither=none&scale=4&format=stitch"
  }
 },
 "photo-to-perler-bead-pattern": {
  "en": {
   "t": "Photo to Perler Bead Pattern: Pegboard Size and Colours",
   "d": "Convert a photo to a fuse bead pattern that fits your pegboards: choose 29 or multiples of 29 beads, limit the colours to what you own and skip dithering.",
   "h": "Photo to Perler and Hama bead pattern: pegboard size and colours",
   "lead": "A bead pattern is a pixel picture in which every pixel is one bead on a peg. That makes the size question concrete: how many pegs wide, on how many boards. PixelSnap shrinks a photo to exactly that grid and limits the number of colours; with Pro it also exports a printable bead chart with a symbol per colour and bead counts for each 29 × 29 board. Placing the beads and ironing are up to you.",
   "body": [
    "<h2>Start from the pegboard</h2>",
    "<p>The common large square pegboard for standard 5 mm fuse beads (Perler and Hama Midi) has 29 × 29 pegs. Check your own board and set <b>Pixel width</b> to the number of pegs across. Boards can be joined with connectors, so a bigger picture is a multiple of one board. Beads are 5 mm across, so the finished width is the bead count times 5 mm.</p>",
    "<table class=\"cmp\"><tr><th>Layout</th><th>Beads wide</th><th>Finished width</th><th>Tool</th></tr>",
    "<tr><td>1 board</td><td>29</td><td>about 14.5 cm</td><td>Free</td></tr>",
    "<tr><td>2 boards side by side</td><td>58</td><td>about 29 cm</td><td>Free (up to 64)</td></tr>",
    "<tr><td>3 boards side by side</td><td>87</td><td>about 43.5 cm</td><td>Pro (over 64)</td></tr></table>",
    "<p>The height follows the photo's shape. If you want a square, crop the photo to a square before converting. For several boards, split the finished picture every 29 beads in each direction and bead one board at a time.</p>",
    "<h2>Limit colours to your bead stock</h2>",
    "<p>Bead sets come with a fixed range of colours. Convert with <b>Auto 8</b> for a simple picture, or use Pro's automatic colour count to match the number of bead colours you own. Fewer colours also means less sorting. PixelSnap does not know bead brands or colour names, so you match each colour in the result to the nearest bead by eye.</p>",
    "<h2>No dithering</h2>",
    "<p>Alternating single beads of two colours look like speckle once ironed. Leave dithering at <b>None</b> and let colours form solid areas, which are also easier to place.</p>",
    "<h2>Design for beads, not for photos</h2>",
    "<ul>",
    "<li><b>A feature is at least one bead.</b> An eye is a single bead, so choose simple, high-contrast subjects.</li>",
    "<li><b>Transparent pixels stay empty.</b> If your PNG has a transparent background, the empty pegs remain bare. The Outline option adds a dark one-pixel border around such a subject, which helps it stand out.</li>",
    "<li><b>Beads are round.</b> Diagonal lines turn into staircases, so avoid thin diagonals.</li>",
    "<li><b>Contrast first.</b> Raise the contrast of the photo before converting; beads are opaque, flat colours and look darker when fused.</li>",
    "</ul>",
    "<h2>From picture to beads</h2>",
    "<p>Pro users can export a <b>Bead chart (PDF)</b>: an A4 PDF with a colour legend that gives the number of beads per colour, a map of the boards, and one page per 29 × 29 board with a symbol in every cell, a heavy line every 10 beads and the bead count for that board. It supports up to 64 colours, leaves transparent pixels empty and gives colours as HEX and RGB values, not as bead brand numbers. On the free plan, export the PNG at ×4 or higher and print it, or keep it on a tablet, and draw a line every ten beads yourself. Place beads one colour at a time. When you iron, use the ironing paper and heat setting that the bead maker recommends. PixelSnap does not match colours to Perler, Hama or any other bead brand.</p>"
   ],
   "faq": [
    [
     "What size is a Perler or Hama pegboard?",
     "The common large square board has 29 × 29 pegs. Small and round boards are different, so check yours before choosing the width."
    ],
    [
     "How many colours should I use?",
     "As many as you have beads for. Eight colours already make a clear portrait; fewer if you want less sorting."
    ],
    [
     "Does PixelSnap tell me how many beads of each colour I need?",
     "With Pro, yes: the Bead chart (PDF) lists the number of beads per colour for the whole picture and for each board, and the Colour list (CSV) has the same totals. On the free plan, count each colour on the result or with a colour counter in an image editor. The counts are by HEX colour, not by bead brand."
    ],
    [
     "Can I make a pattern bigger than one board?",
     "Yes. Use a multiple of the board size, such as 58 beads for two boards across, and join the boards with connectors."
    ]
   ],
   "rel": [
    "photo-to-cross-stitch-pixel-pattern",
    "image-to-pixel-art",
    "pixel-art-canvas-sizes",
    "png-to-pixel-art-32x32"
   ],
   "cta": "Make a bead pattern",
   "preset": "width=29&palette=auto8&dither=none&scale=4&format=bead"
  }
 },
 "photo-to-pixel-art-minecraft": {
  "en": {
   "t": "Photo to Minecraft Pixel Art: Block Width, Colours, Building",
   "d": "Plan Minecraft pixel art from a photo: choose the width in blocks, limit the colours to the blocks you have, and see what PixelSnap does and does not do.",
   "h": "Photo to Minecraft pixel art: width in blocks, colours and building plan",
   "lead": "In Minecraft pixel art one pixel is one block, so a build plan is simply a small picture with few colours. PixelSnap makes that picture: it shrinks a photo to the number of blocks you choose and reduces the colours. It does not know Minecraft's block colours, so the last step, matching colours to blocks, is yours. This guide shows how to do it quickly.",
   "body": [
    "<h2>Step 1: choose the width in blocks</h2>",
    "<p>Set <b>Pixel width</b> to the number of blocks across. The height follows the shape of the photo, so a 3:2 photo at 64 wide is 43 blocks tall. Build time grows with the area, so start small.</p>",
    "<table class=\"cmp\"><tr><th>Width</th><th>Blocks in total (square)</th><th>Good for</th></tr>",
    "<tr><td>32</td><td>1,024</td><td>A logo, face or item; an evening of building.</td></tr>",
    "<tr><td>48</td><td>2,304</td><td>A portrait wall.</td></tr>",
    "<tr><td>64</td><td>4,096</td><td>The free limit; a detailed wall picture.</td></tr>",
    "<tr><td>128 (Pro)</td><td>16,384</td><td>The size of one map item at its closest zoom.</td></tr></table>",
    "<h2>Step 2: decide how many block colours you have</h2>",
    "<p>Blocks such as wool and concrete come in a family of 16 dye colours, plus natural blocks like stone, sand or planks. List the block types you are willing to collect; that number is your colour count. Auto 8 (free) works for many pictures. Pro lets you choose any number from 2 to 64 automatically.</p>",
    "<h2>Step 3: match colours to blocks</h2>",
    "<p>PixelSnap picks the colours from your picture, not from Minecraft. Two ways to match them:</p>",
    "<ul>",
    "<li><b>By eye.</b> Place the result next to a screenshot of your blocks and assign each colour of the picture to the nearest block.</li>",
    "<li><b>With a custom palette (Pro).</b> Take a screenshot of your blocks, read each block's colour with a colour picker in an image editor, paste the HEX values into <b>Custom HEX</b> and convert. The result then uses only your blocks' colours.</li>",
    "</ul>",
    "<p>Map art, flat pixels shown on a map item, follows the game's own map colour table, which PixelSnap does not emulate.</p>",
    "<h2>Step 4: dithering and detail</h2>",
    "<p>Leave dithering off for a first build. Alternating blocks can imitate extra shades from a distance, but they multiply the number of block swaps, and every swap costs time. Simple pictures with solid areas are faster to build and often look better.</p>",
    "<h2>Step 5: build from the export</h2>",
    "<p>Export with <b>upscale ×1</b> if you want one image pixel per block, or ×4 for a printable plan. Build in sections of 16 × 16 blocks, one row or colour at a time, from the bottom, and mark every tenth row with torches or a different block while you work. With Pro, the Colour list (CSV) gives the number of blocks per colour, and the bead chart (PDF) gives a gridded plan with a symbol for every colour and a heavy line every 10 blocks, divided into 29 × 29 squares. Both name colours by HEX value, not by Minecraft block, so the choice of block stays yours. The free tool only gives you the picture.</p>"
   ],
   "faq": [
    [
     "What is the best photo size for Minecraft pixel art?",
     "Between 32 and 64 blocks wide for a wall picture. Anything larger takes many hours; 128 blocks matches the size of a map item."
    ],
    [
     "Can PixelSnap pick Minecraft block colours for me?",
     "Not directly. It reduces the picture to a number of colours, or to a custom HEX list (Pro) that you fill with your blocks' colours."
    ],
    [
     "How many blocks will I need?",
     "Width × height, split across your colours. With Pro, the Colour list (CSV) shows the exact number of blocks per colour; the free tool does not count them, but the histogram of an image editor does."
    ],
    [
     "Does the image upload anywhere?",
     "No. It is processed in your browser and never uploaded."
    ]
   ],
   "rel": [
    "photo-to-cross-stitch-pixel-pattern",
    "photo-to-perler-bead-pattern",
    "image-to-pixel-art",
    "pixel-art-canvas-sizes"
   ],
   "cta": "Plan a Minecraft build",
   "preset": "width=48&palette=auto8&dither=none&scale=4"
  }
 },
 "pixel-art-profile-picture": {
  "en": {
   "t": "Pixel Art Profile Picture Maker: Photo to Avatar, Free",
   "d": "Turn a selfie or character into a pixel art avatar: pick a size that survives the circle crop, keep the face readable and export a crisp PNG.",
   "h": "Pixel art profile picture: from a photo to a crisp avatar",
   "lead": "A pixel avatar has to survive three things: a round crop, a tiny display size and a platform that may resample your upload. The settings below make the face readable and the pixels sharp, and they all run in your browser, so your selfie is never uploaded.",
   "body": [
    "<h2>Crop for the circle first</h2>",
    "<p>Most platforms crop avatars to a circle, which removes the corners. Crop the source to a square with the face centred and the eyes about a third of the way down. Keep important details, such as hair or a hat, inside the central circle.</p>",
    "<h2>Pick a size and a look</h2>",
    "<table class=\"cmp\"><tr><th>Look</th><th>Width</th><th>Palette</th><th>Dithering</th></tr>",
    "<tr><td>Flat cartoon</td><td>40</td><td>Auto 8</td><td>None</td></tr>",
    "<tr><td>Retro console</td><td>48</td><td>PICO-8</td><td>Bayer</td></tr>",
    "<tr><td>Handheld green</td><td>56</td><td>Game Boy</td><td>Bayer</td></tr>",
    "<tr><td>Detailed portrait (Pro)</td><td>96</td><td>Auto 16</td><td>Bayer</td></tr></table>",
    "<p>A face needs room: below about 40 px wide the eyes shrink to one pixel and the expression disappears. Above 64 px you have to be on Pro. Try the <a href=\"/app?width=48&amp;palette=pico8&amp;dither=bayer&amp;scale=4\">retro console</a> and <a href=\"/app?width=56&amp;palette=gameboy&amp;dither=bayer&amp;scale=4\">handheld green</a> looks directly.</p>",
    "<h2>Make the background easy</h2>",
    "<p>A flat background colour keeps the face as the focus and gives the palette more colours for the skin. Replace the background before converting, or use a transparent PNG and put your own colour behind it in the platform's editor. The Outline option works only on transparent images and adds a dark border around the subject.</p>",
    "<h2>Export so it stays crisp</h2>",
    "<p>Every pixel becomes a block of <b>Export upscale</b> × <b>Export upscale</b> screen pixels. At 48 px and ×4 the file is 192 px square; that is enough for many avatars, but if the platform asks for a larger image, use a higher upscale (Pro goes to ×16) rather than letting the platform stretch it. Platforms resample uploads with smoothing, so a pixel image whose size is a clean multiple of its pixel grid and that is at least as large as the display size stays sharpest.</p>",
    "<h2>Check it small</h2>",
    "<p>Before uploading, view the result at the size where people will see it, often below 100 px. If the face is not clear there, crop closer to the face, raise the contrast or drop the colour count by one or two.</p>"
   ],
   "faq": [
    [
     "What size should a pixel art avatar be?",
     "A grid of 40 to 64 pixels wide, exported with a whole-number upscale. 48 × 48 at ×4 gives 192 px; ×8 (384 px) needs Pro."
    ],
    [
     "Is my photo uploaded?",
     "No. The conversion runs in your browser."
    ],
    [
     "Why does my avatar look blurry on the platform?",
     "The platform resampled it. Upload a larger export with a whole-number upscale of your pixel grid, so edges stay hard."
    ],
    [
     "Can I turn my character art into a pixel avatar?",
     "Yes. Use the same settings. If the artwork already imitates pixel art and looks blurry, turn on the AI pixel art grid fix first."
    ]
   ],
   "rel": [
    "image-to-pixel-art",
    "png-to-pixel-art-32x32",
    "pico-8-palette-converter",
    "game-boy-pixel-art-converter"
   ],
   "cta": "Make a pixel avatar",
   "preset": "width=40&palette=auto8&dither=none&scale=4"
  }
 },
 "cga-palette-pixel-art": {
  "en": {
   "t": "CGA Palette Pixel Art Converter: the 16-Colour RGBI Look",
   "d": "Convert images to the 16-colour CGA palette with exact hex values, and learn how the real 4-colour CGA modes differ and how to approximate them.",
   "h": "CGA palette pixel art: the 16 colours, and the real 4-colour modes",
   "lead": "CGA, IBM's 1981 Color Graphics Adapter, is the look of early PC games: cyan, magenta, white and black, or green, red and brown. PixelSnap includes the 16-colour CGA palette, and this page explains the difference between that palette and what a real CGA screen could show at once.",
   "body": [
    "<h2>The 16 colours</h2>",
    "<p>CGA colours come from four bits: red, green, blue and intensity (RGBI). Each of the 16 combinations is one colour. In the colour at index 6 the monitor circuitry halved the green, which turns dark yellow into the brown <code>#AA5500</code>.</p>",
    "{{swatches:cga}}",
    "<h2>What a real CGA screen could do</h2>",
    "<ul>",
    "<li><b>320 × 200, four colours:</b> the classic graphics mode. The background colour could be any of the 16, and the other three came from a fixed palette: cyan, magenta and white, or green, red and brown, each in a normal or a bright version.</li>",
    "<li><b>640 × 200, two colours:</b> black and one other colour.</li>",
    "<li><b>Text mode, 16 colours:</b> the full palette, but only for characters.</li>",
    "</ul>",
    "<p>Pixels in the 320 × 200 mode were slightly taller than wide on a 4:3 monitor (about 1.2 : 1), a detail that gives old screenshots their proportions.</p>",
    "<h2>Settings for the 16-colour look</h2>",
    "<p>Use <a href=\"/app?width=64&amp;palette=cga&amp;dither=bayer&amp;scale=4\">width 64, the CGA palette and Bayer dithering</a>. Ordered dithering is true to the era, because games on four colours used it constantly to fake shades. The CGA palette is a Pro palette: you can preview it for free, but exporting needs Pro.</p>",
    "<h2>Approximating the four-colour modes</h2>",
    "<p>PixelSnap's CGA palette allows all 16 colours in one picture, which a real screen could not do. To get the true four-colour look, enter the four colours in <b>Custom HEX</b> (Pro):</p>",
    "<ul>",
    "<li><a href=\"/app?width=80&amp;palette=custom&amp;custom=000000-55ffff-ff55ff-ffffff&amp;dither=bayer&amp;scale=4\">Black, bright cyan, bright magenta, white</a></li>",
    "<li><a href=\"/app?width=80&amp;palette=custom&amp;custom=000000-00aaaa-aa00aa-aaaaaa&amp;dither=bayer&amp;scale=4\">Black, cyan, magenta, light grey</a></li>",
    "<li><a href=\"/app?width=80&amp;palette=custom&amp;custom=000000-55ff55-ff5555-ffff55&amp;dither=bayer&amp;scale=4\">Black, bright green, bright red, yellow</a></li>",
    "<li><a href=\"/app?width=80&amp;palette=custom&amp;custom=000000-00aa00-aa0000-aa5500&amp;dither=bayer&amp;scale=4\">Black, green, red, brown</a></li>",
    "</ul>",
    "<p>A width of 80 at ×4 gives 320 px, the horizontal resolution of the mode. Widths above 64 need Pro as well.</p>",
    "<h2>Tips</h2>",
    "<p>Choose a picture with strong shapes and little detail: CGA art relies on silhouettes and dithered gradients. Increase the contrast before converting, and test both bright and dark variants of the same palette.</p>"
   ],
   "faq": [
    [
     "How many colours does CGA have?",
     "16 in the palette, but a graphics screen showed at most four at once (two in the high-resolution mode)."
    ],
    [
     "Why is one colour brown?",
     "The monitor treated dark yellow specially and reduced its green, producing the brown #AA5500."
    ],
    [
     "Is the CGA palette free in PixelSnap?",
     "You can preview it for free. Export needs Pro, as for NES and Endesga 32."
    ],
    [
     "What is the difference from EGA?",
     "EGA can show 16 colours at once from a palette of 64. PixelSnap's CGA palette is the fixed 16 above."
    ]
   ],
   "rel": [
    "nes-palette-pixel-art",
    "image-to-8-bit",
    "pixel-art-dithering",
    "game-boy-pixel-art-converter"
   ],
   "cta": "Convert with the CGA palette",
   "preset": "width=64&palette=cga&dither=bayer&scale=4"
  }
 },
 "sweetie-16-palette-pixel-art": {
  "en": {
   "t": "Sweetie 16 Palette Pixel Art Converter: Hex Codes and Link",
   "d": "Convert images to the Sweetie 16 palette: all 16 hex values, how its colour ramps work for sprites, and a one-click link that loads it into PixelSnap.",
   "h": "Sweetie 16 palette: the hex values and how to convert with it",
   "lead": "Sweetie 16 is a 16-colour palette by GrafxKid, also the default palette of the TIC-80 fantasy console. It is popular because it has ready-made colour ramps and no harsh pure black or white. PixelSnap has no built-in Sweetie 16 button, but the link on this page loads it into the custom palette for you.",
   "body": [
    "<h2>The 16 colours</h2>",
    "{{swatches:sweetie16}}",
    "<h2>How the palette is built</h2>",
    "<p>Reading the list in order shows its ramps:</p>",
    "<ul>",
    "<li><b>Warm ramp:</b> <code>#5D275D</code> purple, <code>#B13E53</code> red, <code>#EF7D57</code> orange, <code>#FFCD75</code> yellow. Skin, fire and autumn.</li>",
    "<li><b>Green ramp:</b> <code>#A7F070</code> lime, <code>#38B764</code> green, <code>#257179</code> teal. Grass, leaves, water edges.</li>",
    "<li><b>Blue ramp:</b> <code>#29366F</code>, <code>#3B5DC9</code>, <code>#41A6F6</code>, <code>#73EFF7</code> from deep blue to cyan. Sky and water.</li>",
    "<li><b>Grey-blue ramp:</b> <code>#F4F4F4</code>, <code>#94B0C2</code>, <code>#566C86</code>, <code>#333C57</code>, <code>#1A1C2C</code>. Stone, metal, shadows and the outline colour.</li>",
    "</ul>",
    "<p>The darkest colour is a blue-black and the lightest a soft white, so pictures keep a slightly cool, low-glare look. For a harder contrast, use PICO-8 instead.</p>",
    "<h2>Convert with it in one click</h2>",
    "<p><a href=\"/app?width=48&amp;palette=custom&amp;custom=1a1c2c-5d275d-b13e53-ef7d57-ffcd75-a7f070-38b764-257179-29366f-3b5dc9-41a6f6-73eff7-f4f4f4-94b0c2-566c86-333c57&amp;dither=none&amp;scale=4\">Open PixelSnap with Sweetie 16 loaded</a>. The tool switches the palette to <b>Custom HEX</b> and fills in the sixteen values, so you only need to add your picture. The custom palette is a Pro feature: you can preview freely, and exporting needs Pro. The free palettes (Auto 8, PICO-8, Game Boy) work without it.</p>",
    "<h2>Settings that suit it</h2>",
    "<table class=\"cmp\"><tr><th>Picture</th><th>Width</th><th>Dithering</th></tr>",
    "<tr><td>Character or item</td><td>24–32</td><td>None</td></tr>",
    "<tr><td>Portrait</td><td>48</td><td>None or Bayer</td></tr>",
    "<tr><td>Landscape</td><td>64</td><td>Bayer</td></tr></table>",
    "<p>Because the palette is small and well sorted, hand-painted corrections after conversion are easy: change one ramp step, not a whole colour.</p>"
   ],
   "faq": [
    [
     "Who made the Sweetie 16 palette?",
     "GrafxKid. It is the default palette of the TIC-80 fantasy computer."
    ],
    [
     "Is it a built-in palette in PixelSnap?",
     "No. Use the link on this page or paste the 16 hex values into Custom HEX. That needs Pro to export."
    ],
    [
     "How does it differ from PICO-8?",
     "Sweetie 16 has smoother ramps and no pure black or white. PICO-8 has more saturated, higher-contrast colours."
    ],
    [
     "Can I use it for a game?",
     "Palettes like this are widely used in games. Check the author's page for the current terms and credit GrafxKid if you like."
    ]
   ],
   "rel": [
    "pico-8-palette-converter",
    "endesga-32-palette-pixel-art",
    "pixel-art-converter-for-sprites",
    "pixel-art-dithering"
   ],
   "cta": "Convert with Sweetie 16",
   "preset": "width=48&palette=custom&custom=1a1c2c-5d275d-b13e53-ef7d57-ffcd75-a7f070-38b764-257179-29366f-3b5dc9-41a6f6-73eff7-f4f4f4-94b0c2-566c86-333c57&dither=none&scale=4"
  }
 }
};
