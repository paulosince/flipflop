const art = (name) => new URL(`../../assets/edition-b/${name}.webp`, import.meta.url).href;

export const editionB = [
  {
    slug: 'fosbury-colchao', title: 'O salto de costas começa no colchão.',
    lead: 'Na Olimpíada de 1968, Dick Fosbury passou de costas por cima do sarrafo e ganhou o ouro. A foto que todo mundo queria era a do corpo no ar. Uma parte decisiva da história estava no chão.',
    turn: 'Antes de mudar o salto, mudou a queda.',
    lesson: 'Os novos colchões de espuma davam ao atleta um lugar mais seguro para cair de costas. Outros saltadores também experimentavam passar de cabeça. Uma mudança no equipamento abriu espaço para reinventar um gesto que parecia decidido havia anos.',
    themes: ['Esporte', 'Design', 'História'], sourceType: 'fontes', author: 'World Athletics',
    work: '50 years since the day Dick Fosbury revolutionised the high jump',
    url: 'https://worldathletics.org/heritage/news/dick-fosbury-flop',
    excerpt: 'helped by advances in landing pits to much safer all-foam beds',
    about: 'A federação internacional reconstitui a final de 1968 e os anos de experimentação de Fosbury e de outros atletas. A fotografia mostra a técnica em uma competição escolar posterior.',
    image: art('salto'), alt: 'Atleta arqueia as costas sobre o sarrafo. Fotografia de KevyMulchers, CC BY-SA 4.0.', cover: art('wa'),
    credit: 'Fotografia de KevyMulchers · CC BY-SA 4.0', imageSource: 'https://commons.wikimedia.org/wiki/File:High_School_Track_and_Field_Athlete_in_the_High_Jump.jpg', imageLicense: 'https://creativecommons.org/licenses/by-sa/4.0/'
  },
  {
    slug: 'terra-reflexo-voyager', title: 'Naquela faixa de luz cabe todo mundo que você conhece.',
    lead: 'Pouco antes de desligar as câmeras, a Voyager 1 olhou para casa. Na fotografia, a Terra quase desaparece. Quem olha depressa vê primeiro uma faixa luminosa atravessando o escuro.',
    turn: 'O pontinho é a Terra. A faixa nasceu dentro da câmera.',
    lesson: 'Luz do Sol se espalhou pela óptica e cruzou a posição da Terra na foto. O planeta estava lá. A faixa conta outra história, a de como a fotografia foi feita. Até uma imagem do espaço guarda algo de quem a tirou.',
    themes: ['Astronomia', 'Fotografia', 'Física'], sourceType: 'fontes', author: 'NASA / JPL-Caltech',
    work: 'Pale Blue Dot Revisited', url: 'https://www.jpl.nasa.gov/news/pale-blue-dot-revisited/',
    excerpt: 'Rays of sunlight scattered within the camera optics stretch across the scene',
    about: 'Ao publicar uma nova versão da fotografia de 1990, o Laboratório de Propulsão a Jato explicou a posição da Voyager e a origem das faixas luminosas.',
    image: art('terra'), alt: 'A Terra surge como um ponto minúsculo sobre uma faixa clara na foto da Voyager 1.', cover: art('nasa'),
    credit: 'NASA/JPL-Caltech'
  },
  {
    slug: 'jacquard-desenho-em-furos', title: 'Para guardar uma flor, o tecelão guardava os furos.',
    lead: 'Imagine uma flor desenhada no tecido. Para repeti-la em outro pano, seria preciso saber quais fios levantar a cada passada. O mecanismo de Jacquard permitiu deixar essa memória pendurada no tear.',
    turn: 'Cada cartão guardava uma fileira do desenho.',
    lesson: 'O tear lia a sequência de furos para selecionar os fios. Ao conservar os cartões na ordem certa, a oficina podia tecer o motivo outra vez. Quando uma instrução ganha um suporte próprio, o desenho pode viajar separado da máquina que o executa.',
    themes: ['Design', 'Computação', 'História'], sourceType: 'fontes', author: 'Smithsonian Institution',
    work: 'Punch Cards', url: 'https://www.si.edu/spotlight/punch-cards',
    excerpt: 'one for each row of the weave',
    about: 'A coleção acompanha os cartões perfurados dos teares às máquinas de processamento de dados. A flor é um exemplo imaginado para seguir o percurso de um desenho.',
    image: art('tear'), alt: 'Cartões perfurados pendem de um tear Jacquard no Museu Nacional da Escócia. Foto de Stephencdickson, CC BY-SA 4.0.', cover: art('si'),
    credit: 'Fotografia de Stephencdickson · CC BY-SA 4.0', imageSource: 'https://commons.wikimedia.org/wiki/File:A_Jacquard_loom_showing_information_punchcards,_National_Museum_of_Scotland.jpg', imageLicense: 'https://creativecommons.org/licenses/by-sa/4.0/'
  },
  {
    slug: 'onda-fuji', title: 'Você viu a onda. Conseguiu achar a montanha?',
    lead: 'Siga a espuma até a curva da onda. Lá no fundo, entre a água e o céu, aparece um triângulo de cume branco. É o monte Fuji. Hokusai incluiu esta gravura numa série inteira dedicada a ele.',
    turn: 'O Fuji cabe debaixo de uma onda.',
    lesson: 'A montanha ocupa tão pouco papel que quase se confunde com outra crista de espuma. A perspectiva permite a Hokusai dar à onda o tamanho que ela teria para quem está nos barcos. Tente olhar de novo a partir dali.',
    themes: ['Arte', 'Design', 'Percepção'], sourceType: 'fontes', author: 'The Metropolitan Museum of Art',
    work: 'Under the Wave off Kanagawa', url: 'https://www.metmuseum.org/art/collection/search/45434',
    excerpt: 'Thirty-six Views of Mount Fuji',
    about: 'A ficha do museu identifica a obra, a série e a técnica de impressão em madeira. O trecho citado é o nome da série em inglês.',
    secondImage: art('onda-fuji'), secondAlt: 'Detalhe da gravura com o pequeno monte Fuji ao fundo e a proa de um barco em primeiro plano.',
    image: art('onda'), alt: 'A Grande Onda de Hokusai, com três barcos e o monte Fuji ao fundo.', cover: art('met'),
    credit: 'Katsushika Hokusai · The Metropolitan Museum of Art, domínio público'
  },
  {
    slug: 'marte-unidade-perdida', title: 'Nove meses de viagem. Um número sem a unidade certa.',
    lead: 'Em setembro de 1999, a Mars Climate Orbiter chegou a Marte para estudar sua atmosfera. A equipe perdeu o contato justamente quando esperava colocá-la em órbita. Um dado usado para calcular a trajetória tinha mudado de significado entre dois sistemas.',
    turn: 'Um sistema entregava o valor. O outro entendia outra coisa.',
    lesson: 'O cálculo esperava unidades métricas e recebeu valores em unidades inglesas. O erro levou a sonda perto demais de Marte. Quando dois sistemas trocam uma medida, conferir os algarismos resolve só metade do problema. Falta testar o que aqueles algarismos significam dos dois lados.',
    themes: ['Engenharia', 'Computação', 'Astronomia'], sourceType: 'fontes', author: 'NASA',
    work: 'Mars Climate Orbiter', url: 'https://science.nasa.gov/mission/mars-climate-orbiter/',
    excerpt: 'The discrepancy caused errors in trajectory calculations',
    about: 'O histórico da missão descreve seu objetivo científico, o último contato e a incompatibilidade de unidades. A imagem é uma concepção artística da sonda.',
    image: art('marte'), alt: 'Ilustração da Mars Climate Orbiter, com sua antena voltada para fora e Marte logo abaixo.', cover: art('nasa'),
    credit: 'Ilustração da NASA/JPL-Caltech'
  },
  {
    slug: 'cavalo-entre-passos', title: 'Em qual quadro o cavalo perde o chão?',
    lead: 'Passe o dedo pelos quadros e acompanhe os cascos de Sallie Gardner. A égua correu diante das câmeras de Eadweard Muybridge em 1878. Aqui dá para interromper a corrida justo no instante que o olho costuma perder.',
    turn: 'Procure os cascos recolhidos sob a barriga.',
    lesson: 'Nesse instante, as quatro patas estão no ar. Quem olhasse apenas a pose de pernas esticadas poderia procurar a resposta no lugar errado. A sequência permite testar a impressão de movimento quadro a quadro.',
    themes: ['Fotografia', 'Esporte', 'Tecnologia'], sourceType: 'fontes', author: 'Eadweard Muybridge · Library of Congress',
    work: 'The Horse in Motion', url: 'https://www.loc.gov/pictures/resource/ppmsca.06607/',
    excerpt: 'running at a 1:40 gait over the Palo Alto track',
    about: 'A ficha da biblioteca identifica Sallie Gardner, a pista e a data da tomada. O trecho vem da legenda histórica da prancha.',
    secondImage: art('cavalo-suspenso'), secondAlt: 'Detalhe do terceiro quadro da prancha: todos os cascos estão suspensos acima do solo.',
    image: art('cavalo'), alt: 'Prancha de fotografias de Sallie Gardner em estágios sucessivos do galope, por Eadweard Muybridge.', cover: art('loc'),
    credit: 'Eadweard Muybridge · prancha de 1878, domínio público'
  },
  {
    slug: 'som-canal-profundo', title: 'Do outro navio, a 1.450 km, eles ouviram o pulso.',
    lead: 'Durante a Segunda Guerra, uma equipe baixou um microfone no Atlântico. Outro navio produziu um pulso sonoro na profundidade escolhida para o teste. Os pesquisadores queriam descobrir se o próprio oceano conseguiria conduzir o som até eles.',
    turn: 'O caminho era uma camada de água.',
    lesson: 'Temperatura e pressão fazem a velocidade do som variar com a profundidade. Em certas camadas, as ondas se curvam de volta para o interior do canal, o que permite a sons graves atravessar grandes distâncias. Quem quer saber até onde um som chega precisa conhecer o caminho que ele percorre.',
    themes: ['Som', 'Oceanografia', 'Física'], sourceType: 'fontes', author: 'NOAA Ocean Service',
    work: 'What is SOFAR?', url: 'https://oceanservice.noaa.gov/facts/sofar.html',
    excerpt: 'scientists tested a theory that low-frequency sound could travel long distances in the deep ocean',
    about: 'A agência oceânica americana reconta o teste entre dois navios e ilustra o canal acústico submarino. As 900 milhas do relato correspondem a aproximadamente 1.450 km.',
    image: art('som'), alt: 'Ilustração da NOAA mostra os caminhos percorridos pelo som dentro do oceano.', cover: art('noaa'), credit: 'NOAA Ocean Service'
  },
  {
    slug: 'mercator-mapa-viagem', title: 'O mapa que orienta o navio também aumenta a Groenlândia.',
    lead: 'No mapa de Mercator, trace uma reta sobre o oceano. Ela cruza os meridianos sempre no mesmo ângulo, uma propriedade valiosa para quem navega com um rumo constante. Agora use o mesmo mapa para comparar a Groenlândia com os países do equador.',
    turn: 'Perto dos polos, o papel estica o mundo.',
    lesson: 'Para preservar os ângulos, essa projeção amplia as regiões de alta latitude. Se a pergunta é qual território ocupa mais espaço, procure um mapa que preserve áreas. A projeção certa depende da pergunta que você vai fazer.',
    themes: ['Matemática', 'Geografia', 'Design'], sourceType: 'fontes', author: 'U.S. Geological Survey',
    work: 'How are different map projections used?', url: 'https://www.usgs.gov/faqs/how-are-different-map-projections-used',
    excerpt: "distances and areas on Mercator projection maps are grossly distorted near the map's polar regions",
    about: 'O serviço geológico dos Estados Unidos explica quais propriedades geométricas diferentes projeções conservam e em quais regiões a distorção aumenta.',
    image: art('mapa'), alt: 'Mapa-múndi de Mercator com meridianos paralelos e regiões polares ampliadas. Mapa de Strebe, CC BY-SA 3.0.', cover: art('usgs'),
    credit: 'Mapa de Strebe · CC BY-SA 3.0', imageSource: 'https://commons.wikimedia.org/wiki/File:Mercator_projection_SW_lo-res.JPG', imageLicense: 'https://creativecommons.org/licenses/by-sa/3.0/'
  },
  {
    slug: 'lua-pena-martelo', title: 'Ele levou uma pena de falcão para a Lua.',
    lead: 'David Scott tinha uma pena em uma mão e um martelo de geólogo na outra. Perto do fim da última caminhada da Apollo 15, ele os soltou diante da câmera. Na Terra, dava para apostar qual deles chegaria por último.',
    turn: 'Na Lua, os dois tocaram o chão juntos.',
    lesson: 'Aqui, a resistência do ar freia muito mais a pena. Na Lua, sem uma atmosfera apreciável, essa diferença desapareceu. Para descobrir o que o ar fazia, Scott repetiu um gesto familiar num lugar onde praticamente não havia ar.',
    themes: ['Física', 'Ciência', 'História'], sourceType: 'pesquisa', author: 'NASA · Apollo 15',
    work: 'The Apollo 15 Hammer-Feather Drop', url: 'https://science.nasa.gov/resource/the-apollo-15-hammer-feather-drop/',
    excerpt: 'the objects were observed to undergo the same acceleration',
    about: 'A NASA reúne a filmagem e o relato do relatório científico preliminar da missão. O registro descreve a precisão com que os objetos foram soltos e observados.',
    videoUrl: 'https://www.youtube.com/watch?v=oYEgdZ3iEKA',
    image: art('lua'), alt: 'Registro da demonstração da Apollo 15 na superfície da Lua.', cover: art('nasa'), credit: 'NASA · Apollo 15'
  },
  {
    slug: 'estrelas-atras-da-poeira', title: 'Quantas estrelas cabem no escuro desta nuvem?',
    lead: 'Na foto em luz visível, os Pilares da Criação lembram penhascos escuros recortados no céu. O Hubble apontou para a mesma região em infravermelho próximo. Onde a primeira foto mostrava uma parede de poeira, apareceram estrelas.',
    turn: 'O céu ficou mais povoado sem ganhar uma estrela.',
    lesson: 'A poeira bloqueia muito da luz visível, enquanto o infravermelho próximo atravessa parte dela. Assim surgem estrelas que estão dentro da nuvem e atrás dela. Antes de contar o que há numa imagem, vale perguntar o que aquele instrumento consegue enxergar.',
    themes: ['Astronomia', 'Tecnologia', 'Fotografia'], sourceType: 'fontes', author: 'NASA / ESA · Hubble',
    work: 'Pillars of Creation: Visible and Infrared Views', url: 'https://science.nasa.gov/asset/hubble/pillars-of-creation-visible-and-infrared-views/',
    excerpt: 'This reveals the stars within and behind the cloud.',
    about: 'O registro alterna duas observações do Hubble para revelar a estrutura dos pilares de gás e poeira na Nebulosa da Águia.',
    secondImage: art('pilares-ir'), secondAlt: 'Em infravermelho próximo, as colunas são translúcidas e se destacam contra um campo repleto de estrelas.',
    image: art('pilares'), alt: 'Em luz visível, três colunas escuras de poeira recortam o gás luminoso da Nebulosa da Águia.', cover: art('nasa'),
    credit: 'NASA, ESA e Hubble Heritage Team (STScI/AURA)'
  }
];
