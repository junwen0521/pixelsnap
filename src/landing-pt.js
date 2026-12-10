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
  "lead": "Em um gráfico de ponto cruz, cada quadradinho é um ponto, então o gráfico é uma imagem em pixels cujo número de pixels e de cores você escolhe de propósito. O PixelSnap faz a primeira metade do trabalho no seu navegador: reduz a foto à grade de pontos que você definir e a limita a poucas cores. Ele não gera um gráfico com símbolos nem escolhe números de linha; a última seção explica o que fazer depois.",
  "body": [
   "<h2>Passo 1: escolha o tamanho em pontos</h2>",
   "<p>Ajuste a <b>Largura em pixels</b> para o número de pontos na horizontal; a altura segue o formato da foto. O tamanho final depende da contagem do tecido (pontos por polegada): tamanho em polegadas = pontos ÷ contagem, e multiplicando por 2,54 você obtém centímetros. Se você borda sobre dois fios do tecido em linho ou tecido de trama regular, divida antes a contagem por dois (linho de 28 fios bordado sobre dois fios equivale a 14 pontos por polegada).</p>",
   "<table class=\"cmp\"><tr><th>Pontos de largura</th><th>Tecido 11</th><th>Tecido 14</th><th>Tecido 18</th></tr>",
   "<tr><td>32</td><td>7,4 cm</td><td>5,8 cm</td><td>4,5 cm</td></tr>",
   "<tr><td>48</td><td>11,1 cm</td><td>8,7 cm</td><td>6,8 cm</td></tr>",
   "<tr><td>64 (limite grátis)</td><td>14,8 cm</td><td>11,6 cm</td><td>9,0 cm</td></tr>",
   "<tr><td>100 (Pro)</td><td>23,1 cm</td><td>18,1 cm</td><td>14,1 cm</td></tr>",
   "<tr><td>150 (Pro)</td><td>34,6 cm</td><td>27,2 cm</td><td>21,2 cm</td></tr></table>",
   "<p>Deixe alguns centímetros de tecido de sobra em cada lado para a moldura.</p>",
   "<h2>Passo 2: limite as cores de linha</h2>",
   "<p>Cada cor é mais um novelo para comprar, separar e passar na agulha. O Auto 8 dá oito cores de graça; o Pro escolhe automaticamente de 2 a 64. Como regra prática, de 8 a 12 cores bastam para um retrato e 16 ou mais para uma paisagem. Menos cores deixam o gráfico mais barato e fácil de bordar, mas também mais chapado.</p>",
   "<h2>Passo 3: desligue o dithering</h2>",
   "<p>O dithering mistura duas cores em pixels alternados para imitar uma terceira. No gráfico, isso vira pontos isolados de linhas diferentes, o chamado confete, que são lentos de bordar e ficam bagunçados no tecido. Deixe o dithering em <b>Nenhum</b> para que as cores formem áreas sólidas.</p>",
   "<h2>Passo 4: prepare a foto</h2>",
   "<ul>",
   "<li>Recorte rente ao assunto; um rosto deve ocupar a maior parte do quadro.</li>",
   "<li>Aumente um pouco o contraste, porque paletas pequenas achatam os tons médios.</li>",
   "<li>Troque um fundo poluído por uma cor lisa ou desfoque-o antes. As áreas chapadas grandes são a parte mais gostosa de bordar.</li>",
   "<li>Em um retrato, dê ao rosto pelo menos 60 pontos de largura para que os olhos possam ter dois pontos.</li>",
   "</ul>",
   "<h2>Passo 5: o que fazer depois do PixelSnap</h2>",
   "<p>A exportação é um PNG. Com <b>Ampliação ao exportar ×1</b>, cada pixel da imagem equivale exatamente a um ponto, que é o formato que a maioria dos programas de gráficos espera: eles transformam cada pixel em um símbolo e associam as linhas de uma lista de marcas. Você também pode exportar em ×4, imprimir, traçar uma grade a cada dez pontos e ler as cores. O PixelSnap não numera linhas DMC ou Anchor, não conta pontos por cor nem desenha símbolos: isso é feito no programa de gráficos. O contorno em ponto atrás (backstitch) é acrescentado à mão no fim.</p>"
  ],
  "faq": [
   [
    "Quantos pontos um retrato precisa ter?",
    "De 60 a 80 de largura, no mínimo, se você quer olhos e boca reconhecíveis. Em tecido 14, 70 pontos dão cerca de 12,7 cm. Rostos de desenho simples aceitam menos."
   ],
   [
    "Quantas cores de linha devo usar?",
    "De oito a doze na maioria dos retratos, e dezesseis ou mais em paisagens com degradê de céu. Cada cor extra é outro novelo e mais trocas de linha."
   ],
   [
    "O PixelSnap me dá os números de linha DMC?",
    "Não. Ele reduz a imagem a uma paleta e entrega a imagem em pixels. Associar as cores a uma marca de linha é feito em um programa de gráficos ou com uma cartela de cores."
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
  "preset": "width=56&palette=auto8&dither=none&scale=4"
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
   "<p>Exporte com <b>ampliação ×1</b> se quiser um pixel de imagem por bloco, ou ×4 para uma planta imprimível. Construa em seções de 16 × 16 blocos, uma fileira ou uma cor por vez, de baixo para cima, e marque a cada décima fileira com tochas ou com outro bloco enquanto trabalha. O PixelSnap não desenha grade nem conta blocos por cor; um editor de imagens com grade sobreposta e histograma faz isso.</p>"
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
    "Largura × altura, divididos entre as suas cores. Conte as cores do resultado com um histograma em um editor de imagens."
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
 }
};
