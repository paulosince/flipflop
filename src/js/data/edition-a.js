// As traduções dos trechos em inglês são da edição Flip Flop.
const plates = [
  {
    slug: 'machado-a-emenda',
    title: 'A Câmara aprovou a internação. Com uma exceção.',
    lead: 'Em O alienista, o médico de Itaguaí muda de ideia. Agora quer internar quem demonstra perfeito equilíbrio mental. Os vereadores autorizam a experiência por um ano. Antes de votar, porém, um deles pede que se acrescente uma linha.',
    turn: 'Nenhum vereador poderá ser internado.',
    lesson: 'Galvão protesta, mas a emenda passa. A cláusula diz mais sobre o poder em Itaguaí do que a discussão médica inteira. Para entender quem manda numa lei, leia também a lista de quem ela dispensa.',
    themes: ['Política', 'Literatura', 'Direito'],
    work: 'O alienista · Papéis avulsos', author: 'Machado de Assis', gutenberg: 57001,
    excerpt: '“em nenhum caso fossem os vereadores recolhidos ao asylo dos alienados” (grafia da edição).',
    about: 'Na novela, o médico Simão Bacamarte tenta fixar a fronteira entre razão e loucura. À medida que muda de teoria, a cidade inteira fica sujeita às suas decisões.',
    art: 'machado', alt: 'Retrato de Machado de Assis por Marc Ferrez, de 1890.'
  },
  {
    slug: 'smith-oficina-de-alfinetes',
    title: 'Quantas pessoas cabem num alfinete?',
    lead: 'Na oficina que Adam Smith visitou, alguém esticava o arame, outro cortava, outro afiava. Até prender os alfinetes ao papel era um ofício. Dez pessoas dividiam entre si cerca de dezoito operações.',
    turn: 'No fim do dia, mais de 48 mil alfinetes.',
    lesson: 'É o rendimento que Smith relata quando o grupo se empenhava. Se você der todo o crédito a quem pôs a ponta no alfinete, desaparecem o arame já cortado, a cabeça já pronta e as mãos que os prepararam. Para explicar a produtividade, siga a peça pela oficina.',
    themes: ['Economia', 'Trabalho', 'Engenharia'],
    work: 'A riqueza das nações', author: 'Adam Smith', gutenberg: 3300,
    excerpt: '“One man draws out the wire; another straights it; a third cuts it”. Em tradução, “Um puxa o arame, outro o endireita, um terceiro o corta”.',
    about: 'Smith investiga como o trabalho e as trocas produzem riqueza. O exemplo abre o capítulo sobre a divisão do trabalho, no primeiro livro.',
    art: 'smith', alt: 'Prancha sobre a fabricação de alfinetes na Encyclopédie de Diderot, de 1762.'
  },
  {
    slug: 'gilman-caderno-escondido',
    title: 'Quando o marido entra, ela esconde o que escreveu.',
    lead: 'Depois de ouvir a esposa, John conclui que ela precisa de repouso e proíbe o trabalho. É seu marido e também é médico. No diário que escreve às escondidas, ela conta ao leitor o que já não consegue contar a ele.',
    turn: 'John vê uma mulher em repouso. O leitor vê o esforço para parecer bem.',
    lesson: 'O papel de parede começa a ocupar páginas inteiras do diário. A distância entre o que John observa e o que ela vive vai crescendo. Quando alguém só pode falar se concordar com você, o silêncio dessa pessoa vale muito pouco como sinal de que está tudo bem.',
    themes: ['Literatura', 'Psicologia', 'Gênero'],
    work: 'O papel de parede amarelo', author: 'Charlotte Perkins Gilman', gutenberg: 1952,
    excerpt: '“There comes John, and I must put this away”. Em tradução, “Lá vem John, preciso guardar isto”.',
    about: 'O conto é narrado como o diário secreto de uma mulher confinada numa casa de verão. O desenho no papel de parede do quarto acompanha a transformação de seu olhar.',
    art: 'gilman', alt: 'Ilustração de Joseph Henry Hatfield para a publicação do conto, em 1892.'
  },
  {
    slug: 'riis-janelas-para-onde',
    title: 'Nova York mandou abrir 46 mil janelas. Para onde elas davam?',
    lead: 'Em 1869, o conselho de saúde mandou abrir mais de 46 mil janelas em quartos internos de habitações coletivas. As serras trabalharam por todo o verão, conta o repórter Jacob Riis. Parecia que finalmente entraria sol.',
    turn: 'Do outro lado da janela havia um corredor escuro.',
    lesson: 'Segundo Riis, as aberturas serviam sobretudo à ventilação. Quase nenhuma luz vinha daqueles corredores. Uma janela contava como obra concluída. Para saber o que a obra entregou, era preciso entrar no quarto.',
    themes: ['Urbanismo', 'Habitação', 'História'],
    work: 'How the Other Half Lives', author: 'Jacob A. Riis', gutenberg: 45502,
    excerpt: '“little or no light was to be had from the dark hallways”. Em tradução, “dos corredores escuros vinha pouca ou nenhuma luz”.',
    about: 'Reportagem ilustrada sobre as moradias coletivas de Nova York no século XIX. Riis descreve como os imóveis foram divididos e como as reformas alteraram a vida dentro deles.',
    art: 'riis', alt: 'Ilustração de uma habitação coletiva antiga, reproduzida no próprio livro de Jacob Riis.'
  },
  {
    slug: 'douglass-aula-interrompida',
    title: 'Ele proibiu a aula e explicou ao menino por que aprender a ler.',
    lead: 'Em Baltimore, Sophia Auld ensinou o alfabeto a Frederick Douglass, ainda criança e escravizado. Orgulhosa, contou ao marido. Hugh mandou interromper as aulas. Ao justificar a ordem, disse em voz alta o que temia.',
    turn: 'Se soubesse ler, o menino já não aceitaria obedecer do mesmo jeito.',
    lesson: 'Era o aviso que Hugh dava à esposa. Para Douglass, foi uma descoberta sobre o próprio cativeiro. A ignorância que lhe impunham exigia vigilância. Se alguém tinha tanto medo de que ele aprendesse, havia ali uma forma de poder que valia a pena conquistar.',
    themes: ['Educação', 'História', 'Política'],
    work: 'Life and Times of Frederick Douglass', author: 'Frederick Douglass', gutenberg: 71893,
    excerpt: '“Knowledge unfits a child to be a slave.” Em tradução, “O conhecimento torna uma criança inapta para ser escrava”.',
    about: 'Nesta autobiografia, Douglass narra a infância sob a escravidão nos Estados Unidos, a fuga e sua atuação abolicionista. A cena está no capítulo X da primeira parte.',
    art: 'douglass', alt: 'Gravura da autobiografia em que Sophia Auld ensina o menino Douglass a ler.'
  },
  {
    slug: 'austen-segunda-leitura',
    title: 'Elizabeth leu a carta depressa demais para entender.',
    lead: 'Wickham tinha contado a Elizabeth como Darcy o prejudicara. Ela acreditou. Quando chega a versão de Darcy, lê cada frase já impaciente pela próxima. Só na segunda leitura começa a comparar o relato com o que ela própria viu.',
    turn: 'A carta era a mesma. Mudou a testemunha que ela resolveu interrogar.',
    lesson: 'Elizabeth percebe quanto pesou, no seu julgamento, o prazer de ser admirada por Wickham. Há uma pergunta dela que dá para levar à próxima fofoca. Que parte dessa história eu presenciei e que parte aceitei porque gostei de quem contou?',
    themes: ['Psicologia', 'Literatura', 'Relações'],
    work: 'Orgulho e preconceito', author: 'Jane Austen', gutenberg: 1342,
    excerpt: '“Till this moment I never knew myself.” Em tradução, “Até este momento eu não conhecia a mim mesma”.',
    about: 'O romance acompanha os encontros de Elizabeth Bennet e Darcy num mundo em que renda, família e reputação pesam sobre o casamento. A releitura da carta ocorre no capítulo 36.',
    art: 'austen', alt: 'Detalhe da ilustração de Hugh Thomson no capítulo 36: Elizabeth segura uma balança.'
  },
  {
    slug: 'twain-piloto-do-rio',
    title: 'O rio ensinou Mark Twain a desconfiar de um belo reflexo.',
    lead: 'Quando começou a navegar pelo Mississippi, Twain viu ao pôr do sol um risco oblíquo brilhando na água. Anos depois, imaginou rever a mesma cena com olhos de piloto. Aquela linha agora lhe contaria outra história.',
    turn: 'Debaixo daquele brilho podia estar o fim de um barco.',
    lesson: 'Para o piloto, a marca denunciava um recife. O que lhe dava prazer como passageiro exigia uma decisão ao leme. É isso que a experiência pode mudar num olhar. Duas pessoas veem o mesmo risco na água, mas só uma sabe por que mudar de rumo.',
    themes: ['Percepção', 'Navegação', 'Literatura'],
    work: 'Vida no Mississippi', author: 'Mark Twain', gutenberg: 245,
    excerpt: '“I stood like one bewitched.” Em tradução, “Fiquei ali como que enfeitiçado”.',
    about: 'Twain recorda sua formação como piloto de barcos a vapor e revisita o Mississippi. No capítulo IX, descreve o que ganhou e perdeu ao aprender a ler os sinais do rio.',
    art: 'twain', alt: 'Gravura do capítulo IX da edição ilustrada de Vida no Mississippi.'
  },
  {
    slug: 'wilde-ouro-na-praca',
    title: 'A estátua ficou mais feia a cada pessoa que ajudou.',
    lead: 'No alto da cidade, o príncipe de Oscar Wilde vê gente passando fome. Ele é uma estátua coberta de ouro. Como não pode descer, pede a uma andorinha que arranque as folhas douradas e as leve até os moradores.',
    turn: 'As crianças agora têm pão. O prefeito só vê uma estátua cinzenta.',
    lesson: 'Quando o prefeito manda derrubá-la, o leitor conhece uma parte do orçamento da cidade que ele jamais viu. O ouro saiu da praça e virou pão nas casas. Para dizer que algo perdeu valor, vale descobrir primeiro aonde esse valor foi parar.',
    themes: ['Arte', 'Desigualdade', 'Literatura'],
    work: 'O príncipe feliz e outros contos', author: 'Oscar Wilde', gutenberg: 902,
    excerpt: '“you must take it off, leaf by leaf, and give it to my poor”. Em tradução, “retire-o, folha por folha, e dê-o aos meus pobres”.',
    about: 'Wilde reúne contos de fadas sobre afeto, sacrifício e vaidade. No conto que dá nome ao livro, uma andorinha adia a viagem para ajudar uma estátua a socorrer a cidade.',
    art: 'wilde', alt: 'Frontispício da edição ilustrada de O príncipe feliz, de Oscar Wilde.'
  },
  {
    slug: 'dubois-cartao-recusado',
    title: 'Na brincadeira da escola, os cartões custavam dez centavos o pacote.',
    lead: 'As crianças compraram cartões de visita para trocar. W. E. B. Du Bois lembra que tudo ia bem até que uma menina recém-chegada recusou o dele com um olhar. Naquela sala, o menino negro percebeu uma fronteira que os colegas podiam atravessar sem sequer notar.',
    turn: 'O cartão ficou na mão dele. O olhar da menina ficou por anos.',
    lesson: 'Já adulto, Du Bois descreve o esforço de se enxergar pelos próprios olhos e também pelos de um mundo que o desprezava. Para a colega, bastou recusar um cartão. A ele coube descobrir o que significava entrar na próxima brincadeira.',
    themes: ['Sociologia', 'Racismo', 'Educação'],
    work: 'As almas do povo negro', author: 'W. E. B. Du Bois', gutenberg: 408,
    excerpt: '“refused it peremptorily, with a glance”. Em tradução, “recusou-o categoricamente, com um olhar”.',
    about: 'Nos ensaios do livro, Du Bois entrelaça memória, história e sociologia para descrever a experiência negra após a escravidão nos Estados Unidos. O episódio abre a discussão sobre dupla consciência.',
    art: 'dubois', alt: 'Retrato fotográfico de W. E. B. Du Bois em 1918.'
  },
  {
    slug: 'swift-preco-de-uma-crianca',
    title: 'A proposta vinha com estimativa de custos. Era uma atrocidade.',
    lead: 'Em 1729, Jonathan Swift inventou um especialista empenhado em reduzir a pobreza na Irlanda. O sujeito calcula quanto pesa um bebê de um ano e que preço alcançaria se fosse vendido para o jantar de uma família rica.',
    turn: 'A conta fecha porque o autor da conta já escolheu quem pode ser sacrificado.',
    lesson: 'A proposta é uma sátira. O cálculo é apresentado com tamanha seriedade que expõe o absurdo de tratar uma criança como mercadoria. Antes de discutir se um plano é eficiente, pergunte que dano ele aceitou lá na primeira linha.',
    themes: ['Economia', 'Ética', 'Literatura'],
    work: 'Uma modesta proposta', author: 'Jonathan Swift', gutenberg: 1080,
    excerpt: '“they have already devoured most of the parents”. Em tradução, “eles já devoraram a maior parte dos pais”. Swift se refere aos proprietários de terras.',
    about: 'Neste panfleto satírico, um narrador propõe vender crianças pobres como alimento. Swift põe a linguagem de um projeto econômico na boca de quem lucra com a exploração dos irlandeses.',
    art: 'swift', alt: 'Página de rosto de uma edição de Uma modesta proposta publicada em 1729.'
  },
];

export const editionA = plates.map(({ gutenberg, art, ...post }) => ({
  ...post,
  sourceType: 'livro',
  url: `https://www.gutenberg.org/ebooks/${gutenberg}`,
  image: new URL(`../../assets/edition-a/${art}.webp`, import.meta.url).href,
  cover: new URL(`../../assets/edition-a/${art}-cover.webp`, import.meta.url).href
}));
