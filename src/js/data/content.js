export const categories = [
  { id: 'engineering', label: 'Engenharia', symbol: '⚙' },
  { id: 'politics', label: 'Política', symbol: '▥' },
  { id: 'psychology', label: 'Psicologia', symbol: '☻' },
  { id: 'art', label: 'Arte', symbol: '◌' },
  { id: 'sound', label: 'Sons', symbol: '♫' },
];

export const posts = [
  {
    "id": "efeito-cobra",
    "visual": "cobra",
    "kind": "ideas",
    "creator": "Flip Flop",
    "avatar": "f",
    "avatarColor": "#daa95e",
    "category": "História",
    "time": "Índia e Vietnã",
    "title": "Quem pagou pelo criadouro de cobras?",
    "caption": "A história que deu nome ao efeito cobra se passa em Délhi, na Índia britânica. O episódio dos criadouros tem comprovação incerta. Em Hanói, o historiador Michael G. Vann encontrou nos arquivos coloniais um caso parecido, envolvendo ratos.",
    "rights": "Entrevista com Michael G. Vann sobre os arquivos de Hanói. Capa ilustrativa gerada por IA.",
    "source": "https://journals.gmu.edu/index.php/whc/article/download/3804/2200?inline=1",
    "reverseKicker": "O efeito cobra",
    "reverseTitle": "De onde vem essa história?",
    "reverseCopy": "O caso de Délhi circula como anedota. Para o caso de Hanói, há registros da campanha francesa de 1902. Na entrevista abaixo, Michael G. Vann conta como os encontrou.",
    "turnLabel": "bastidores",
    "tags": [
      "#EfeitoCobra"
    ],
    "slides": [
      {
        "title": "Uma cobra morta, uma moeda.",
        "subtitle": "Conta-se que, quando os britânicos governavam Délhi, quiseram livrar a cidade das cobras. Ofereceram uma recompensa a quem trouxesse uma morta. Cada moeda paga parecia significar uma cobra a menos na rua.",
        "label": "Délhi · segundo a lenda",
        "alt": "Um homem entrega uma cobra e recebe moedas.",
        "image": new URL("../../assets/cobra-1.webp", import.meta.url).href
      },
      {
        "title": "Até que alguém guardou duas vivas.",
        "subtitle": "Para ganhar a próxima moeda, um caçador teria de sair à procura de outra cobra. Um criador só precisava esperar pela próxima ninhada. Logo havia gente criando em casa o bicho que o governo queria eliminar.",
        "label": "Délhi · segundo a lenda",
        "alt": "Um criador observa várias cobras num cercado.",
        "image": new URL("../../assets/cobra-2.webp", import.meta.url).href
      },
      {
        "title": "Foi aí que abriram os cestos.",
        "subtitle": "Quando as autoridades descobriram os criadouros, cortaram a recompensa. Sem comprador, os criadores soltaram as cobras. É assim que termina a lenda de Délhi: com as cobras das ruas e, agora, as que tinham nascido nos cestos.",
        "label": "Délhi · segundo a lenda",
        "alt": "Cobras saem de cestos abertos e se espalham pela rua.",
        "image": new URL("../../assets/cobra-3.webp", import.meta.url).href
      },
      {
        "title": "Em Hanói, bastava trazer a cauda.",
        "subtitle": "Essa história deixou registros. Em 1902, as autoridades francesas queriam acabar com os ratos da cidade. Para poupar a prefeitura de receber pilhas de ratos mortos, aceitaram uma prova mais prática. As caudas começaram a chegar aos milhares.",
        "label": "Hanói · 1902",
        "alt": "Um funcionário oferece uma moeda por uma cauda de rato.",
        "image": new URL("../../assets/cobra-4.webp", import.meta.url).href
      },
      {
        "title": "Então alguém viu um rato sem cauda.",
        "subtitle": "E ele ia muito bem, obrigado. Os caçadores tinham descoberto que podiam cortar a cauda, embolsar a recompensa e deixar o rato escapar. Na prefeitura, ele já entrara na conta dos mortos.",
        "label": "Hanói · 1902",
        "alt": "Um rato sem cauda corre pela rua.",
        "image": new URL("../../assets/cobra-5.webp", import.meta.url).href
      }
    ]
  }
];
