// Guias em português do Brasil (2026-12-10). Links use {{L}} for the language prefix.
export default {
 "image-to-pixel-art": {
  "t": "Imagem para pixel art: as configurações que realmente importam",
  "d": "Converta uma foto ou ilustração em pixel art no navegador. Valores iniciais de largura, paleta e dithering por tipo de imagem, e como a conversão funciona.",
  "h": "Converter imagem em pixel art: as configurações que realmente importam",
  "lead": "Transformar uma imagem em pixel art se resume a três decisões: quantos pixels de largura o resultado terá, quais cores ele pode usar e o que fazer com os tons intermediários. O resto é questão de gosto. Os valores abaixo são pontos de partida para os casos mais comuns.",
  "body": [
   "<h2>Passo a passo</h2>",
   "<ol>",
   "<li>Abra a <a href=\"{{L}}/app\">ferramenta do PixelSnap</a> e solte uma imagem ou cole uma com Ctrl+V. Nada é enviado.</li>",
   "<li>Deixe desativada a <b>correção de grade para pixel art de IA</b>. Essa opção serve para imagens que já imitam pixel art (como as geradas por IA). Em fotos e ilustrações comuns, a largura é você quem escolhe.</li>",
   "<li>Arraste a <b>Largura em pixels</b>. A altura segue a proporção da sua imagem, então recorte antes se precisar de um tamanho exato.</li>",
   "<li>Escolha uma paleta, depois um dithering, e compare os dois painéis.</li>",
   "<li>Escolha a ampliação ao exportar (×4 é um bom valor inicial) e exporte o PNG.</li>",
   "</ol>",
   "<h2>Valores iniciais por tipo de imagem</h2>",
   "<table class=\"cmp\"><tr><th>Imagem</th><th>Largura</th><th>Paleta</th><th>Dithering</th><th>Por quê</th></tr>",
   "<tr><td>Retrato ou avatar</td><td>48</td><td>Auto 8</td><td>Bayer</td><td>Com cerca de 48 px dá para ler olhos e boca; os degradês da pele precisam de dithering para não formar faixas.</td></tr>",
   "<tr><td>Paisagem</td><td>64</td><td>Auto 8 (Pro: Auto 16)</td><td>Bayer</td><td>O céu é um grande degradê: sem dithering ele vira listras chapadas.</td></tr>",
   "<tr><td>Logotipo ou ilustração chapada</td><td>32–48</td><td>PICO-8</td><td>Nenhum</td><td>Cores chapadas dispensam dithering, e uma paleta fixa deixa as cores nítidas.</td></tr>",
   "<tr><td>Personagem ou item</td><td>32</td><td>PICO-8 (Pro: Endesga 32)</td><td>Nenhum</td><td>Sprites pequenos ficam mais legíveis com poucas cores e contornos limpos.</td></tr>",
   "<tr><td>Visual de portátil</td><td>64</td><td>Game Boy</td><td>Bayer</td><td>São só quatro tons, então o dithering ordenado leva os tons médios.</td></tr>",
   "</table>",
   "<p>A versão grátis chega a 64 px de largura e ampliação ×4. O Pro vai até 256 px e ×16.</p>",
   "<h2>Como a conversão funciona</h2>",
   "<p>Primeiro a imagem é reduzida a no máximo 1024 px no lado maior. Cada pixel de saída passa a ser a cor média do bloco de pixels de origem que ele cobre (áreas transparentes continuam transparentes). Depois, cada pixel é associado à cor mais próxima da paleta por uma distância de cor ponderada pela percepção e, se você escolheu um dithering, o erro é distribuído entre os pixels vizinhos. Tirar a média deixa as fotos suaves, mas enfraquece linhas finas: um desenho de traço muito fino pode pedir uma largura maior.</p>",
   "<h2>Como obter um resultado melhor</h2>",
   "<ul>",
   "<li><b>Simplifique a imagem de origem antes.</b> Recorte o assunto e tire fundos poluídos. Um PNG transparente continua transparente.</li>",
   "<li><b>Escolha a largura pelo menor detalhe que quer manter.</b> Um olho precisa de pelo menos 2 pixels.</li>",
   "<li><b>Compare paletas antes de aplicar dithering.</b> Se a paleta combina com a imagem, muitas vezes nem é preciso dithering.</li>",
   "<li><b>A mesma imagem com as mesmas configurações dá as mesmas cores.</b> A paleta automática usa uma semente fixa, então o resultado pode ser reproduzido exatamente.</li>",
   "</ul>"
  ],
  "faq": [
   [
    "Minha imagem é enviada para algum lugar?",
    "Não. A conversão roda no seu navegador. O servidor só conta as exportações, usando identificadores com hash."
   ],
   [
    "Quais tipos de arquivo funcionam?",
    "Qualquer um que o seu navegador consiga abrir como imagem, como PNG, JPEG e WebP. Um GIF animado entra só com o primeiro quadro; para converter uma animação, exporte os quadros como imagens separadas e use o lote de sprite sheet (Pro)."
   ],
   [
    "Por que meu resultado fica com aspecto sujo?",
    "Quase sempre a largura é pequena demais para o detalhe, ou a paleta tem poucas cores para uma foto. Aumente primeiro a largura e depois o número de cores."
   ],
   [
    "Posso usar o resultado comercialmente?",
    "O resultado é seu, desde que você tenha os direitos da imagem original."
   ]
  ],
  "rel": [
   "photo-to-cross-stitch-pixel-pattern",
   "photo-to-pixel-art-minecraft"
  ],
  "cta": "Converter uma imagem",
  "preset": "width=48&palette=auto8&dither=bayer"
 },
 "photo-to-cross-stitch-pixel-pattern": {
  "t": "Foto para gráfico de ponto cruz: pontos, cores e tamanho final",
  "d": "Transforme uma foto em um gráfico de ponto cruz em pixels: escolha o número de pontos, limite as cores de linha, evite pontos soltos e calcule o tamanho final.",
  "h": "De foto a gráfico de ponto cruz: pontos, cores e tamanho final",
  "lead": "Em um gráfico de ponto cruz, cada quadradinho é um ponto, então o gráfico é uma imagem em pixels cujo número de pixels e de cores você escolhe de propósito. O PixelSnap faz a primeira metade do trabalho no seu navegador: reduz a foto à grade de pontos que você definir e a limita a poucas cores. Com o Pro, ele ainda exporta um gráfico em PDF para imprimir, com um símbolo por cor e o número de pontos de cada uma. Ele não escolhe números de linha de nenhuma marca; a última seção explica o que fazer depois.",
  "body": [
   "<h2>Passo 1: escolha o tamanho em pontos</h2>",
   "<p>Ajuste a <b>Largura em pixels</b> para o número de pontos na horizontal; a altura segue o formato da foto. O tamanho final depende da contagem do tecido (pontos por polegada): tamanho em polegadas = pontos ÷ contagem, e multiplicando por 2,54 você obtém centímetros. Se você borda sobre dois fios do tecido em linho ou tecido de trama regular, divida antes a contagem por dois (linho de 28 fios bordado sobre dois fios equivale a 14 pontos por polegada).</p>",
   "<table class=\"cmp\"><tr><th>Pontos de largura</th><th>Etamine 11</th><th>Etamine 14</th><th>Etamine 18</th></tr>",
   "<tr><td>32</td><td>7,4 cm</td><td>5,8 cm</td><td>4,5 cm</td></tr>",
   "<tr><td>48</td><td>11,1 cm</td><td>8,7 cm</td><td>6,8 cm</td></tr>",
   "<tr><td>64 (limite grátis)</td><td>14,8 cm</td><td>11,6 cm</td><td>9,0 cm</td></tr>",
   "<tr><td>100 (Pro)</td><td>23,1 cm</td><td>18,1 cm</td><td>14,1 cm</td></tr>",
   "<tr><td>150 (Pro)</td><td>34,6 cm</td><td>27,2 cm</td><td>21,2 cm</td></tr></table>",
   "<p>Deixe alguns centímetros de tecido de sobra em cada lado para a moldura.</p>",
   "<h2>Passo 2: limite as cores de linha</h2>",
   "<p>Cada cor é mais uma meada para comprar, separar e passar na agulha. O Auto 8 dá oito cores de graça; o Pro escolhe automaticamente de 2 a 64. Como regra prática, de 8 a 12 cores bastam para um retrato e 16 ou mais para uma paisagem. Menos cores deixam o gráfico mais barato e fácil de bordar, mas também mais chapado.</p>",
   "<h2>Passo 3: desligue o dithering</h2>",
   "<p>O dithering mistura duas cores em pixels alternados para imitar uma terceira. No gráfico, isso vira pontos isolados de linhas diferentes, o chamado confete, que são lentos de bordar e ficam bagunçados no tecido. Deixe o dithering em <b>Nenhum</b> para que as cores formem áreas sólidas.</p>",
   "<h2>Passo 4: prepare a foto</h2>",
   "<ul>",
   "<li>Recorte rente ao assunto; um rosto deve ocupar a maior parte do quadro.</li>",
   "<li>Aumente um pouco o contraste, porque paletas pequenas achatam os tons médios.</li>",
   "<li>Troque um fundo poluído por uma cor lisa ou desfoque-o antes. As áreas chapadas grandes são a parte mais gostosa de bordar.</li>",
   "<li>Em um retrato, dê ao rosto pelo menos 60 pontos de largura para que os olhos possam ter dois pontos.</li>",
   "</ul>",
   "<h2>Passo 5: imprima o gráfico (Pro) ou leve o PNG para outro programa</h2>",
   "<p>A exportação gratuita é um PNG. Com <b>Ampliação ao exportar ×1</b>, cada pixel da imagem equivale exatamente a um ponto, que é o formato que a maioria dos programas de gráficos espera. O <b>Pro</b> acrescenta a exportação <b>Gráfico de ponto cruz (PDF)</b>: um PDF A4 com uma legenda de cores (símbolo, HEX, RGB e número de pontos de cada cor), o tamanho final em tecido de 11, 14 e 18 ct e o gráfico dividido em páginas de 30 × 45 pontos, com uma linha grossa a cada 10 pontos e um mapa de páginas quando há mais de uma. O Pro também exporta uma <b>Lista de cores (CSV)</b> com as mesmas contagens. O gráfico aceita até 64 cores e deixa em branco os pixels transparentes. As cores aparecem como valores HEX e RGB: o PixelSnap não as associa a números DMC, Anchor nem de qualquer outra marca de linha, então escolha você mesmo os tons mais próximos com uma cartela de cores ou em um programa de gráficos que faça isso. O contorno em ponto atrás (backstitch) é acrescentado à mão no fim.</p>"
  ],
  "faq": [
   [
    "Quantos pontos um retrato precisa ter?",
    "De 60 a 80 de largura, no mínimo, se você quer olhos e boca reconhecíveis. A versão grátis chega a 64; de 65 a 80 exige o Pro. Em etamine 14, 70 pontos dão cerca de 12,7 cm. Rostos de desenho simples aceitam menos."
   ],
   [
    "Quantas cores de linha devo usar?",
    "De oito a doze na maioria dos retratos, e dezesseis ou mais em paisagens com degradê de céu. Cada cor extra é outra meada e mais trocas de linha."
   ],
   [
    "O PixelSnap me dá os números de linha DMC?",
    "Não. O PDF do gráfico Pro lista cada cor com símbolo, valores HEX e RGB e número de pontos, mas o PixelSnap não associa as cores a números DMC, Anchor nem de outra marca. Faça isso com uma cartela de cores ou em um programa de gráficos."
   ],
   [
    "O mesmo método serve para outros projetos pixel a pixel?",
    "Sim. Funciona igual para miçangas de fusão ou para construir no Minecraft: um pixel é uma miçanga ou um bloco. Veja o guia de pixel art para Minecraft."
   ]
  ],
  "rel": [
   "image-to-pixel-art",
   "photo-to-pixel-art-minecraft"
  ],
  "cta": "Criar um gráfico de pontos",
  "preset": "width=56&palette=auto8&dither=none&scale=4&format=stitch"
 },
 "photo-to-pixel-art-minecraft": {
  "t": "Foto para pixel art de Minecraft: largura, cores e construção",
  "d": "Planeje um pixel art de Minecraft a partir de uma foto: escolha a largura em blocos, limite as cores aos blocos que você tem e saiba o que o PixelSnap faz e não faz.",
  "h": "Foto para pixel art de Minecraft: largura em blocos, cores e plano de obra",
  "lead": "No pixel art de Minecraft, um pixel é um bloco, então a planta da obra é simplesmente uma imagem pequena com poucas cores. O PixelSnap cria essa imagem: reduz a foto ao número de blocos que você escolher e limita as cores. Ele não conhece as cores dos blocos do jogo, então o último passo, associar cores a blocos, fica por sua conta. Veja como fazer isso rápido.",
  "body": [
   "<h2>Passo 1: escolha a largura em blocos</h2>",
   "<p>Ajuste a <b>Largura em pixels</b> para o número de blocos na horizontal. A altura segue o formato da foto: uma foto 3:2 com 64 de largura tem 43 blocos de altura. O tempo de construção cresce com a área, então comece pequeno.</p>",
   "<table class=\"cmp\"><tr><th>Largura</th><th>Total de blocos (quadrado)</th><th>Bom para</th></tr>",
   "<tr><td>32</td><td>1.024</td><td>Um logotipo, um rosto ou um item; uma noite de construção.</td></tr>",
   "<tr><td>48</td><td>2.304</td><td>Um retrato em uma parede.</td></tr>",
   "<tr><td>64</td><td>4.096</td><td>O limite grátis; um quadro de parede com bastante detalhe.</td></tr>",
   "<tr><td>128 (Pro)</td><td>16.384</td><td>O tamanho de um mapa no zoom mais próximo.</td></tr></table>",
   "<h2>Passo 2: decida quantas cores de bloco você tem</h2>",
   "<p>Blocos como lã e concreto vêm em uma família de 16 cores de corante, além de blocos naturais como pedra, areia ou tábuas. Liste os tipos de bloco que você topa coletar: esse número é a sua quantidade de cores. O Auto 8 (grátis) funciona para muitas imagens. O Pro permite escolher automaticamente de 2 a 64.</p>",
   "<h2>Passo 3: associe cores a blocos</h2>",
   "<p>O PixelSnap tira as cores da sua imagem, não do Minecraft. Há duas maneiras de associá-las:</p>",
   "<ul>",
   "<li><b>A olho.</b> Coloque o resultado ao lado de uma captura de tela dos seus blocos e associe cada cor da imagem ao bloco mais parecido.</li>",
   "<li><b>Com uma paleta personalizada (Pro).</b> Tire uma captura dos seus blocos, leia a cor de cada um com um conta-gotas em um editor de imagens, cole os valores HEX em <b>HEX personalizado</b> e converta. O resultado usa só as cores dos seus blocos.</li>",
   "</ul>",
   "<p>A arte em mapas, os pixels planos exibidos em um mapa, segue a tabela de cores própria do jogo, que o PixelSnap não emula.</p>",
   "<h2>Passo 4: dithering e detalhes</h2>",
   "<p>Na primeira construção, deixe o dithering desligado. Blocos alternados podem imitar tons extras de longe, mas multiplicam as trocas de bloco, e cada troca custa tempo. Imagens simples com áreas sólidas são construídas mais rápido e muitas vezes ficam melhores.</p>",
   "<h2>Passo 5: construa a partir da exportação</h2>",
   "<p>Exporte com <b>ampliação ×1</b> se quiser um pixel de imagem por bloco, ou ×4 para uma planta imprimível. Construa em seções de 16 × 16 blocos, uma fileira ou uma cor por vez, de baixo para cima, e marque a cada décima fileira com tochas ou com outro bloco enquanto trabalha. Com o Pro, a lista de cores (CSV) mostra o número de blocos por cor e o molde de miçangas (PDF) traz uma planta quadriculada com um símbolo por cor e uma linha grossa a cada 10 blocos, dividida em quadrados de 29 × 29. Ambos identificam as cores pelo valor HEX, não por bloco do Minecraft, então a escolha do bloco continua sendo sua. A versão gratuita entrega apenas a imagem.</p>"
  ],
  "faq": [
   [
    "Qual o melhor tamanho de foto para pixel art de Minecraft?",
    "Entre 32 e 64 blocos de largura para um quadro de parede. Maior que isso leva muitas horas; 128 blocos equivalem ao tamanho de um mapa."
   ],
   [
    "O PixelSnap escolhe por mim as cores dos blocos?",
    "Não diretamente. Ele reduz a imagem a uma quantidade de cores, ou a uma lista HEX personalizada (Pro) que você preenche com as cores dos seus blocos."
   ],
   [
    "Quantos blocos vou precisar?",
    "Largura × altura, divididos entre as suas cores. Com o Pro, a lista de cores (CSV) mostra o número exato de blocos por cor; a versão gratuita não conta, mas o histograma de um editor de imagens conta."
   ],
   [
    "A imagem é enviada para algum lugar?",
    "Não. Ela é processada no seu navegador e nunca é enviada."
   ]
  ],
  "rel": [
   "image-to-pixel-art",
   "photo-to-cross-stitch-pixel-pattern"
  ],
  "cta": "Planejar uma construção",
  "preset": "width=48&palette=auto8&dither=none&scale=4"
 },
 "photo-to-perler-bead-pattern": {
  "t": "Foto para molde de Hama Beads e Perler: placa e cores",
  "d": "Transforme uma foto em um molde de miçangas de fusão que caiba nas suas placas: escolha 29 miçangas ou um múltiplo, limite as cores ao seu estoque e evite o dithering.",
  "h": "Da foto ao molde de Hama Beads e Perler: tamanho da placa e cores",
  "lead": "Um molde de miçangas é uma imagem em pixels em que cada pixel é uma miçanga em um pino. Assim a pergunta do tamanho fica concreta: quantos pinos de largura, em quantas placas. O PixelSnap reduz a foto exatamente a essa grade e limita o número de cores; com o Pro, ele ainda exporta um molde imprimível com um símbolo por cor e o número de miçangas de cada placa de 29 × 29. Colocar as miçangas e passar o ferro fica por sua conta.",
  "body": [
   "<h2>Comece pela placa</h2>",
   "<p>A placa quadrada grande mais comum para miçangas padrão de 5 mm (Perler e Hama Midi) tem 29 × 29 pinos. Confira a sua e ajuste a <b>Largura em pixels</b> para o número de pinos na largura. As placas podem ser unidas com conectores, então uma imagem maior é um múltiplo de uma placa. Cada miçanga tem 5 mm, por isso a largura final é o número de miçangas vezes 5 mm. <a href=\"{{L}}/app?width=29&amp;palette=auto8&amp;dither=none&amp;scale=4\">Com esta predefinição</a> você já começa com 29 miçangas de largura.</p>",
   "<table class=\"cmp\"><tr><th>Disposição</th><th>Miçangas de largura</th><th>Largura final</th><th>Ferramenta</th></tr>",
   "<tr><td>1 placa</td><td>29</td><td>cerca de 14,5 cm</td><td>Grátis</td></tr>",
   "<tr><td>2 placas lado a lado</td><td>58</td><td>cerca de 29 cm</td><td>Grátis (até 64)</td></tr>",
   "<tr><td>3 placas lado a lado</td><td>87</td><td>cerca de 43,5 cm</td><td>Pro (acima de 64)</td></tr></table>",
   "<p>A altura segue a proporção da foto. Se você quer um quadrado, corte a foto em formato quadrado antes de converter. Com várias placas, divida a imagem pronta a cada 29 miçangas nas duas direções e monte uma placa de cada vez.</p>",
   "<h2>Limite as cores ao seu estoque de miçangas</h2>",
   "<p>Os kits de miçangas vêm com uma gama de cores fixa. Converta com <b>Auto 8</b> se o desenho for simples, ou use a quantidade automática de cores do Pro (de 2 a 64) para igualar o número de cores que você tem. Menos cores também significa menos tempo separando. O PixelSnap não conhece marcas de miçangas nem nomes de cores: cada cor do resultado você associa, a olho, à miçanga mais parecida.</p>",
   "<h2>Sem dithering</h2>",
   "<p>Miçangas soltas de duas cores alternadas parecem manchas depois de passadas a ferro. Deixe o dithering em <b>Nenhum</b> e deixe as cores formarem áreas contínuas, que também são mais fáceis de encaixar.</p>",
   "<h2>Desenhe para miçangas, não para fotos</h2>",
   "<ul>",
   "<li><b>Um detalhe ocupa pelo menos uma miçanga.</b> Um olho é uma única miçanga, então escolha motivos simples e de alto contraste.</li>",
   "<li><b>Pixels transparentes ficam vazios.</b> Se o seu PNG tem fundo transparente, os pinos dessa área ficam livres. A opção Contorno acrescenta uma borda escura de um pixel em volta do motivo, o que ajuda a destacá-lo.</li>",
   "<li><b>Miçangas são redondas.</b> Diagonais viram escadinhas, então evite diagonais finas.</li>",
   "<li><b>Contraste primeiro.</b> Aumente o contraste da foto antes de converter; miçangas são cores chapadas e opacas, e parecem mais escuras depois de fundidas.</li>",
   "</ul>",
   "<h2>Da imagem às miçangas</h2>",
   "<p>Com o Pro você exporta um <b>Molde de miçangas (PDF)</b>: um PDF A4 com uma legenda de cores que informa o número de miçangas de cada cor, um mapa das placas e uma página por placa de 29 × 29, com um símbolo em cada célula, uma linha grossa a cada 10 miçangas e a contagem de miçangas daquela placa. Aceita até 64 cores, deixa vazios os pixels transparentes e mostra as cores como valores HEX e RGB, não como números de uma marca de miçangas. No plano gratuito, exporte o PNG com ampliação ×4 ou maior e imprima, ou deixe no tablet, e trace você mesmo uma linha a cada dez miçangas. Coloque as miçangas cor por cor. Na hora de passar o ferro, use o papel e a temperatura que o fabricante das miçangas recomenda. O PixelSnap não associa as cores a Perler, Hama nem a qualquer outra marca de miçangas.</p>"
  ],
  "faq": [
   [
    "Qual é o tamanho de uma placa Perler ou Hama?",
    "A placa quadrada grande mais comum tem 29 × 29 pinos. Placas pequenas e redondas são diferentes, então confira a sua antes de escolher a largura."
   ],
   [
    "Quantas cores devo usar?",
    "Quantas você tiver em miçangas. Com oito cores já sai um retrato claro; menos, se quiser separar menos."
   ],
   [
    "O PixelSnap diz quantas miçangas de cada cor preciso?",
    "Com o Pro, sim: o Molde de miçangas (PDF) informa quantas miçangas de cada cor há na imagem inteira e em cada placa, e a Lista de cores (CSV) traz os mesmos totais. No plano gratuito, conte cada cor no resultado ou use um contador de cores em um editor de imagens. A contagem é por cor HEX, não por marca de miçangas."
   ],
   [
    "Posso fazer um molde maior que uma placa?",
    "Pode. Use um múltiplo do tamanho da placa, como 58 miçangas para duas placas de largura, e una as placas com conectores."
   ]
  ],
  "rel": [
   "photo-to-cross-stitch-pixel-pattern",
   "image-to-pixel-art"
  ],
  "cta": "Criar um molde de miçangas",
  "preset": "width=29&palette=auto8&dither=none&scale=4&format=bead"
 },
 "image-to-8-bit": {
  "t": "Imagem em 8 bits: transforme uma foto em visual de console retrô",
  "d": "Transforme uma foto em arte de 8 bits: o que o termo realmente significa, quais larguras e paletas dão o visual de NES ou Game Boy e quando o dithering ajuda.",
  "h": "Imagem em 8 bits: o que significa e quais ajustes dão o visual",
  "lead": "Quem pesquisa “8 bits” quer dizer três coisas diferentes: o visual dos jogos da era NES, uma paleta bem pequena ou simplesmente pixels grandes. Este guia separa as três, para você escolher os ajustes de propósito e não por tentativa e erro.",
  "body": [
   "<h2>A que “8 bits” realmente se refere</h2>",
   "<p>O termo vem dos processadores dos consoles e computadores domésticos dos anos 1980, como NES, Master System e Game Boy, que tratavam os dados em blocos de oito bits. Ele não diz nada sobre cores. Na linguagem das placas de vídeo, “cor de 8 bits” significa 256 cores por pixel, o que é outra coisa. O que os consoles tinham em comum era uma paleta pequena e fixa e uma resolução baixa: o NES desenhava 256×240 pixels, o Game Boy 160×144 pixels em quatro tons de verde.</p>",
   "<h2>Escolha uma largura que combine com uma tela real</h2>",
   "<p>A imagem parece autêntica quando a largura divide exatamente a largura da tela do console e você exporta com a ampliação correspondente. Assim cada célula de origem equivale ao mesmo número de pixels de tela que na máquina original.</p>",
   "<table class=\"cmp\"><tr><th>Visual</th><th>Largura</th><th>Paleta</th><th>Dithering</th><th>Exportação</th></tr>",
   "<tr><td>Tela do NES (256 px de largura)</td><td>64</td><td>NES (Pro) ou Auto 8</td><td>Bayer</td><td>×4 = 256 px</td></tr>",
   "<tr><td>Tela do Game Boy (160 px de largura)</td><td>40</td><td>Game Boy</td><td>Bayer</td><td>×4 = 160 px</td></tr>",
   "<tr><td>Sprite grosso</td><td>32</td><td>Auto 8 ou PICO-8</td><td>Nenhum</td><td>×4 (×8 com Pro)</td></tr></table>",
   "<p>Experimente direto: <a href=\"{{L}}/app?width=64&amp;palette=auto8&amp;dither=bayer&amp;scale=4\">imagem do tamanho do NES com 8 cores automáticas</a> (grátis), <a href=\"{{L}}/app?width=40&amp;palette=gameboy&amp;dither=bayer&amp;scale=4\">tela do Game Boy</a> (grátis), <a href=\"{{L}}/app?width=64&amp;palette=nes&amp;dither=bayer&amp;scale=4\">paleta do NES</a> (prévia grátis, exportar exige o Pro).</p>",
   "<h2>Prepare a foto antes</h2>",
   "<ul>",
   "<li><b>Aumente o contraste e a saturação.</b> Paletas pequenas achatam os tons médios, então comece com uma imagem mais forte do que você acha necessário.</li>",
   "<li><b>Simplifique o fundo.</b> Corte rente ao motivo ou desfoque o fundo antes; um fundo carregado devora os seus poucos pixels.</li>",
   "<li><b>Rostos precisam de espaço.</b> Abaixo de uns 48 px de largura um rosto perde os olhos. Prefira um enquadramento mais fechado a uma largura menor.</li>",
   "</ul>",
   "<h2>Dithering: do jeito retrô</h2>",
   "<p>Os artistas das máquinas antigas simulavam tons extras com padrões fixos e repetidos, que é exatamente o que faz o dithering ordenado (Bayer). Ruído de aspecto aleatório é um hábito moderno. Use Bayer em fotos com degradês suaves, como céu e pele, e Nenhum em ilustrações chapadas e logotipos. O Floyd–Steinberg (Pro) dá um resultado mais suave e menos retrô.</p>",
   "<h2>O que é grátis e o que exige o Pro</h2>",
   "<p>Grátis: larguras de até 64 px, ampliação até ×4, as paletas Auto 8, PICO-8 e Game Boy e dithering Bayer. Pro: larguras de até 256 px, as paletas NES, CGA e Endesga 32, uma lista HEX própria e qualquer quantidade de cores automáticas. A paleta NES pode ser vista de graça na prévia, mas exportá-la exige o Pro.</p>"
  ],
  "faq": [
   [
    "8 bits é o mesmo que 256 cores?",
    "Não. “Cor de 8 bits” significa 256 cores por pixel na linguagem das placas de vídeo. Nos consoles, 8 bits descreve o processador, e as máquinas mostravam muito menos cores ao mesmo tempo."
   ],
   [
    "Qual paleta parece mais 8 bits?",
    "A do NES para o visual de console, o Game Boy para o verde do portátil, a PICO-8 para o visual vivo de 16 cores de um console de fantasia. A Auto 8 monta a paleta a partir da sua imagem e dá as cores mais fiéis."
   ],
   [
    "Qual a largura de uma imagem em tela cheia?",
    "64 px com ×4 dão 256 px, a largura de uma tela do NES. 40 px com ×4 dão 160 px, a largura de uma tela do Game Boy."
   ],
   [
    "Por que minha foto fica borrada e suja?",
    "Em geral a largura é pequena demais para o detalhe ou a paleta é pequena demais para a foto. Aumente primeiro o contraste, depois a largura e, por fim, experimente o dithering Bayer."
   ]
  ],
  "rel": [
   "image-to-pixel-art",
   "photo-to-cross-stitch-pixel-pattern",
   "photo-to-pixel-art-minecraft"
  ],
  "cta": "Criar uma imagem de 8 bits",
  "preset": "width=64&palette=auto8&dither=bayer&scale=4"
 }
};
