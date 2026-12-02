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
    "time": "Délhi",
    "title": "Uma cobra morta, uma moeda",
    "caption": "O efeito cobra é o nome dado a um incentivo que agrava o problema que deveria resolver.",
    "rights": "A história de Délhi é uma anedota de comprovação incerta. Ilustrações geradas por IA.",
    "source": "https://static1.squarespace.com/static/5853093f579fb3e60fd680ba/t/5a876960c83025f59a3d98b2/1518823776453/Bounties%2C%2BGrants%2C%2Band%2BMarket%2BMaking%2BTIR%2BLucas.pdf",
    "reverseKicker": "O efeito cobra",
    "reverseTitle": "De onde vem essa história?",
    "reverseCopy": "Foi o economista alemão Horst Siebert quem deu nome ao efeito em 2001, no livro Der Kobra-Effekt. A história se passa em Délhi, na Índia britânica. Ainda é incerto se os moradores chegaram a criar e soltar cobras como conta a anedota.",
    "readings": [
      {"title":"A origem do termo e os incentivos","url":"https://www.independent.org/pdf/tir/tir_22_4_02_lucas.pdf","note":"Na primeira página, Lucas e Fuller explicam a dúvida histórica. Depois investigam como uma recompensa pode criar um mercado para o próprio problema."},
      {"title":"Uma investigação nos arquivos de Hanói","url":"https://journals.gmu.edu/index.php/whc/article/download/3804/2200?inline=1","note":"Em entrevista, o historiador Michael Vann conta como reconstruiu uma campanha de recompensas a partir de registros coloniais."}
    ],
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
        "title": "Até que alguém resolveu criar cobras.",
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
        "title": "A meta foi cumprida. A rua ficou mais perigosa.",
        "subtitle": "O governo queria menos cobras na rua, mas pagava por cobras entregues. Criar cobras virou um bom negócio. Antes de premiar uma meta, vale perguntar: como alguém poderia bater esse número e ainda piorar o problema?",
        "label": "O efeito cobra",
        "alt": "Uma cobra sai do cesto. Ao lado, ficaram as moedas da recompensa.",
        "image": new URL("../../assets/cobra.webp", import.meta.url).href
      }
    ]
  }
];
