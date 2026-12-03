import { bookPosts } from './books.js';
export const categories = [
  { id: 'engineering', label: 'Engenharia', symbol: '⚙' },
  { id: 'politics', label: 'Política', symbol: '▥' },
  { id: 'psychology', label: 'Psicologia', symbol: '☻' },
  { id: 'art', label: 'Arte', symbol: '◌' },
  { id: 'sound', label: 'Sons', symbol: '♫' },
];

export const posts = [
  {
    id: 'balkh-nome-na-receita',
    kind: 'ideas',
    visual: 'reportagem',
    format: 'noticia',
    category: 'Política',
    tags: ['#politica', '#direitos-das-mulheres', '#afeganistao'],
    title: 'Nome da paciente: “esposa do engenheiro”.',
    caption: 'Em Balkh, no Afeganistão, uma receita médica identifica a paciente pela profissão do marido.',
    turnLabel: 'fontes',
    reverseKicker: 'Política · Afeganistão',
    reverseTitle: 'O que está escrito na receita',
    reverseCopy: 'Em 1º de dezembro de 2026, o Afghanistan International publicou a imagem de uma receita de Balkh. No campo do nome da paciente, lê-se “esposa do engenheiro”, em tradução para o português. Uma paciente também contou à reportagem que sua receita trazia o nome e a profissão do marido no lugar do nome dela.',
    readings: [{
      title: 'Ver a receita e ler os depoimentos',
      url: 'https://www.afintl.com/en/202612013091',
      note: 'Seis profissionais de saúde relataram a aplicação da ordem por autoridades do Talibã em hospitais públicos e privados da província. A reportagem registrou diferenças entre hospitais.'
    }],
    slides: [{
      title: 'Nome da paciente: “esposa do engenheiro”.',
      subtitle: 'Foi assim que preencheram uma receita médica em Balkh, no Afeganistão. Ela entrou no consultório com um nome. No papel, coube até a profissão do marido. O nome dela, não.',
      label: 'Política · Balkh',
      alt: 'Ilustração editorial de uma mão segurando uma receita no balcão de uma clínica.',
      image: new URL('../../assets/balkh.webp', import.meta.url).href
    }]
  },
  ...bookPosts.slice().reverse(),
  {
    "id": "hangar-vazio",
    "visual": "wald",
    "kind": "ideas",
    "creator": "Flip Flop",
    "avatar": "f",
    "avatarColor": "#9aacae",
    "category": "Decisões",
    "time": "Segunda Guerra Mundial",
    "title": "O avião que faltava",
    "caption": "Quem teve a chance de entrar na sua amostra?",
    "tags": [
      "#ViésDeSobrevivência"
    ],
    "turnLabel": "bastidores",
    "reverseKicker": "Viés de sobrevivência",
    "reverseTitle": "O que Wald realmente estudou?",
    "reverseCopy": "Durante a Segunda Guerra Mundial, Abraham Wald estudou como estimar a vulnerabilidade dos aviões a partir dos que retornavam. Os danos dos aparelhos perdidos eram desconhecidos. Por isso, para interpretar a distribuição dos furos, era preciso fazer hipóteses sobre a distribuição dos impactos. Esse problema de seleção ficou conhecido como um exemplo de viés de sobrevivência.",
    "readings": [
      {
        "title": "Mangel e Samaniego · O trabalho de Abraham Wald",
        "url": "https://doi.org/10.1080/01621459.1984.10478038",
        "note": "O artigo de 1984 reconstrói o problema, as hipóteses e os métodos que costumam desaparecer das versões populares."
      }
    ],
    "slides": [
      {
        "title": "Eles queriam que mais tripulações voltassem para casa.",
        "subtitle": "Durante a Segunda Guerra, uma das perguntas era onde reforçar os aviões. Cobrir tudo de blindagem os deixaria pesados demais. Os aparelhos que pousavam depois das missões traziam uma pista na própria fuselagem.",
        "alt": "Aviões avariados chegam a um hangar.",
        "label": "O avião que faltava",
        "image": new URL("../../assets/wald-0.webp", import.meta.url).href
      },
      {
        "title": "Por onde começar? Pelos furos, claro.",
        "subtitle": "Imagine dois mecânicos diante da mesma chapa. Um passa o dedo por um rasgo; o outro faz uma marca no papel. Ao fim da tarde, eles têm algo melhor que um palpite: um registro do que aconteceu a vários aviões.",
        "alt": "Uma mão percorre os furos na chapa de um avião.",
        "label": "O avião que faltava",
        "image": new URL("../../assets/wald-1.webp", import.meta.url).href
      },
      {
        "title": "Aqui o lápis quase furou o papel.",
        "subtitle": "Há regiões cheias de marcas e outras quase em branco. Parece razoável reforçar onde há mais marcas. Mas leia com cuidado o título que caberia nessa folha: “Danos nos aviões que voltaram”. Quanto pesam essas três últimas palavras?",
        "alt": "Um lápis sobre uma folha com grupos de marcas.",
        "label": "O avião que faltava",
        "image": new URL("../../assets/registro-0.webp", import.meta.url).href
      },
      {
        "title": "Um furo só ganhava um risquinho se o avião pousasse.",
        "subtitle": "A chapa rasgada dizia duas coisas ao mesmo tempo. Um tiro tinha acertado ali. E, pelo menos daquela vez, o avião tinha conseguido voar com aquele dano. O que os mecânicos desenhariam se um impacto impedisse a volta?",
        "alt": "Um piloto desce a escada após o pouso.",
        "label": "O avião que faltava",
        "image": new URL("../../assets/registro-1.webp", import.meta.url).href
      },
      {
        "title": "O papel ficaria em branco. O hangar também.",
        "subtitle": "Foi essa ausência que entrou no raciocínio de Abraham Wald. Se duas regiões fossem atingidas com frequência parecida, mas uma aparecesse muito menos danificada nos sobreviventes, havia uma possibilidade inquietante: talvez os aviões atingidos ali raramente voltassem.",
        "alt": "Uma vaga vazia na pista ao anoitecer.",
        "label": "O avião que faltava",
        "image": new URL("../../assets/wald-2.webp", import.meta.url).href
      },
      {
        "title": "O que merece atenção pode estar justamente onde faltam marcas.",
        "subtitle": "Wald precisava estimar o risco levando em conta quem conseguia voltar. Vale guardar a pergunta dele de outro jeito: se a pior coisa que pode acontecer impede alguém de vir me contar, como eu ficaria sabendo?",
        "alt": "Mãos erguem a folha de contagem contra a luz do hangar.",
        "label": "O avião que faltava",
        "image": new URL("../../assets/registro-2.webp", import.meta.url).href
      }
    ]
  },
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
    "reverseCopy": "Plutarco conta que os atenienses conservaram o navio atribuído a Teseu por gerações. Os reparos já dividiam os filósofos. Séculos depois, Thomas Hobbes acrescentou a reconstrução com as peças antigas. Esse segundo barco pertence ao experimento mental. A foto de infância traz a pergunta para a nossa vida. Muitas células do corpo se renovam; alguns neurônios nos acompanham desde o nascimento. A biologia descreve essas mudanças. O que faz de você a mesma pessoa continua sendo uma pergunta filosófica.",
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
      },
      {
        "title": "A idade das nossas células",
        "url": "https://pubmed.ncbi.nlm.nih.gov/16009139/",
        "note": "Spalding e colegas estimaram a idade de células humanas. Os neurônios estudados no córtex occipital tinham a idade da própria pessoa."
      },
      {
        "title": "Dan Gilbert · A psicologia do seu eu futuro",
        "url": "https://www.ted.com/talks/dan_gilbert_the_psychology_of_your_future_self",
        "note": "Na palestra, o psicólogo explora por que é mais fácil enxergar as mudanças do passado do que imaginar as que ainda virão."
      }
    ],
    "turnLabel": "bastidores",
    "slides": [
      {
        "title": "Uma tábua apodreceu. Você trocaria?",
        "subtitle": "Era o barco em que Teseu, segundo a tradição ateniense, voltara de Creta. Para conservar o navio, o carpinteiro precisava arrancar um pedaço dele. Até aí, parece uma decisão fácil.",
        "alt": "Um carpinteiro retira uma tábua podre do casco.",
        "label": "O navio de Teseu",
        "image": new URL("../../assets/teseu-0.webp", import.meta.url).href
      },
      {
        "title": "Agora é a última tábua.",
        "subtitle": "Gerações de carpinteiros fizeram o mesmo conserto. Imagine que hoje, às quatro da tarde, saiu a última peça original. Às três e cinquenta e nove ainda era o navio de Teseu?",
        "alt": "O navio restaurado flutua diante das tábuas antigas.",
        "label": "O navio de Teseu",
        "image": new URL("../../assets/teseu-1.webp", import.meta.url).href
      },
      {
        "title": "Espere. Quem ficou com a madeira?",
        "subtitle": "Thomas Hobbes acrescentou um carpinteiro à história. Imagine que ele guardou cada peça retirada. Anos depois, abre a porta do galpão: remontou o barco inteiro, tábua por tábua.",
        "alt": "Um carpinteiro reconstrói o segundo casco com as peças antigas.",
        "label": "O navio de Teseu",
        "image": new URL("../../assets/teseu-2.webp", import.meta.url).href
      },
      {
        "title": "Você é o guia do museu. Para qual barco aponta?",
        "subtitle": "No da esquerda, cada conserto faz parte de uma história que nunca se interrompeu. No da direita está o convés em que Teseu pôs os pés. Escolha um antes de virar.",
        "alt": "Dois navios lado a lado, um de madeira nova, outro de madeira antiga.",
        "label": "O navio de Teseu",
        "image": new URL("../../assets/teseu-3.webp", import.meta.url).href
      },
      {
        "title": "“Olha eu aí.”",
        "subtitle": "Você aponta para uma criança numa bicicleta. Seus dentes de leite caíram. Talvez você nem se lembre dessa tarde. Mesmo assim, diz “eu”. O que atravessou os anos para que essa palavra ainda caiba nos dois?",
        "label": "O navio de Teseu",
        "alt": "Uma mulher olha uma fotografia de si mesma quando criança.",
        "image": new URL("../../assets/teseu-photo.webp", import.meta.url).href
      },
      {
        "label": "O navio de Teseu",
        "alt": "Uma caixa guarda fones, uma camiseta de banda e uma foto de adolescência.",
        "image": new URL("../../assets/tfuture-0.webp", import.meta.url).href,
        "title": "Aos quinze, você jurava que ia ouvir essa banda até morrer.",
        "subtitle": "Talvez hoje nem saiba onde foi parar a camiseta. O psicólogo e divulgador Dan Gilbert observou algo curioso: percebemos o quanto já mudamos e tendemos a subestimar o quanto ainda vamos mudar."
      },
      {
        "label": "O navio de Teseu",
        "alt": "Uma mulher para à porta de um ateliê de cerâmica.",
        "image": new URL("../../assets/tfuture-1.webp", import.meta.url).href,
        "title": "“Isso não é coisa minha.”",
        "subtitle": "Você para na porta de uma aula que sempre teve vontade de fazer. Lá dentro, alguém aprende a centrar o barro. Antes de ir embora, vale perguntar: quando foi a última vez que você deu a si mesmo a chance de estar errado sobre quem é?"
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
      {
        "title": "A origem do termo e os incentivos",
        "url": "https://www.independent.org/pdf/tir/tir_22_4_02_lucas.pdf",
        "note": "Na primeira página, Lucas e Fuller explicam a dúvida histórica. Depois investigam como uma recompensa pode criar um mercado para o próprio problema."
      },
      {
        "title": "Uma investigação nos arquivos de Hanói",
        "url": "https://journals.gmu.edu/index.php/whc/article/download/3804/2200?inline=1",
        "note": "Em entrevista, o historiador Michael Vann conta como reconstruiu uma campanha de recompensas a partir de registros coloniais."
      }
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
