export const categories = [
  { id: 'engineering', label: 'Engenharia', symbol: '⚙' },
  { id: 'politics', label: 'Política', symbol: '▥' },
  { id: 'psychology', label: 'Psicologia', symbol: '☻' },
  { id: 'art', label: 'Arte', symbol: '◌' },
  { id: 'sound', label: 'Sons', symbol: '♫' },
];

export const posts = [
{
  "id": "navio-de-teseu",
  "sound": "harbor",
  "visual": "teseu",
  "kind": "ideas",
  "creator": "Flip Flop",
  "avatar": "f",
  "avatarColor": "#eac47d",
  "category": "Filosofia",
  "time": "Atenas",
  "title": "O navio de Teseu",
  "caption": "O que faz de uma coisa a mesma coisa ao longo do tempo?",
  "tags": [
    "#Identidade"
  ],
  "reverseTitle": "Quem colocou o segundo navio na água?",
  "reverseKicker": "O navio de Teseu",
  "reverseCopy": "Plutarco conta que os atenienses conservaram o navio atribuído a Teseu por gerações. Os reparos já dividiam os filósofos. Séculos depois, Thomas Hobbes acrescentou a reconstrução com as peças antigas. Esse segundo barco pertence ao experimento mental.",
  "readings": [
    {
      "title": "Plutarco · Vida de Teseu, capítulo 23",
      "url": "https://penelope.uchicago.edu/Thayer/e/roman/texts/plutarch/lives/theseus%2A.html#23",
      "note": "O relato antigo descreve o costume ateniense de substituir a madeira e a divergência entre os filósofos."
    },
    {
      "title": "Hobbes · De Corpore, capítulo 11",
      "url": "https://rintintin.colorado.edu/~vancecd/phil1020/Hobbes.pdf",
      "note": "Neste trecho de 1655, Hobbes imagina alguém guardando as peças retiradas e remontando o navio."
    }
  ],
  "turnLabel": "bastidores",
  "slides": [
    {
      "title": "Você deixaria o navio de Teseu afundar por causa de uma tábua?",
      "subtitle": "Plutarco conta que os atenienses guardavam o barco em que Teseu voltara de Creta. Quando uma tábua apodrecia, tiravam a peça e punham madeira nova no lugar.",
      "alt": "Um carpinteiro retira uma tábua podre do casco.",
      "label": "O navio de Teseu",
      "image": new URL("../../assets/teseu-0.webp", import.meta.url).href
    },
    {
      "title": "Depois veio outra. E outra.",
      "subtitle": "Imagine o dia em que sai a última tábua original. Ontem você teria apontado para o cais e dito: “Ali está o navio de Teseu”. O que aconteceu hoje que faria você mudar de ideia?",
      "alt": "O navio restaurado flutua diante das tábuas antigas.",
      "label": "O navio de Teseu",
      "image": new URL("../../assets/teseu-1.webp", import.meta.url).href
    },
    {
      "title": "Só que alguém guardou a madeira.",
      "subtitle": "Séculos depois, o filósofo Thomas Hobbes propôs uma surpresa. Imagine que um carpinteiro recolheu cada peça retirada e montou todas na posição original. Agora há dois barcos no cais.",
      "alt": "Um carpinteiro reconstrói o segundo casco com as peças antigas.",
      "label": "O navio de Teseu",
      "image": new URL("../../assets/teseu-2.webp", import.meta.url).href
    },
    {
      "title": "Você tem uma placa. Em qual casco escreve «Navio de Teseu»?",
      "subtitle": "Um atravessou os anos, reparo por reparo. O outro tem a madeira que Teseu pisou. A escolha revela o que você queria preservar quando pediu que salvassem o navio. Se fosse a casa da sua infância, você escolheria do mesmo jeito?",
      "alt": "Dois navios lado a lado, um de madeira nova, outro de madeira antiga.",
      "label": "O navio de Teseu",
      "image": new URL("../../assets/teseu-3.webp", import.meta.url).href
    }
  ]
},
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
