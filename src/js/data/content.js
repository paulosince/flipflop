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
        "title": "O governo pagava por cobra morta.",
        "subtitle": "",
        "label": "Délhi · segundo a lenda",
        "alt": "Um homem entrega uma cobra e recebe moedas.",
        "image": new URL("../../assets/cobra-1.webp", import.meta.url).href
      },
      {
        "title": "Começaram a criar cobras para vender.",
        "subtitle": "",
        "label": "Délhi · segundo a lenda",
        "alt": "Um criador observa várias cobras num cercado.",
        "image": new URL("../../assets/cobra-2.webp", import.meta.url).href
      },
      {
        "title": "O governo parou de pagar. Soltaram as cobras.",
        "subtitle": "",
        "label": "Délhi · segundo a lenda",
        "alt": "Cobras saem de cestos abertos e se espalham pela rua.",
        "image": new URL("../../assets/cobra-3.webp", import.meta.url).href
      },
      {
        "title": "Em Hanói, a prefeitura pagava por rabo de rato.",
        "subtitle": "",
        "label": "Hanói · 1902",
        "alt": "Um funcionário oferece uma moeda por uma cauda de rato.",
        "image": new URL("../../assets/cobra-4.webp", import.meta.url).href
      },
      {
        "title": "Receberam o dinheiro. E o rato saiu vivo.",
        "subtitle": "",
        "label": "Hanói · 1902",
        "alt": "Um rato sem cauda corre pela rua.",
        "image": new URL("../../assets/cobra-5.webp", import.meta.url).href
      }
    ]
  }
];
