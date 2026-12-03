// As miniaturas vêm da primeira página dos artigos e da capa do volume I da Loeb.
export const archiveSources = {
  'hangar-vazio': {
    themes: ['Estatística', 'Engenharia', 'História'],
    turnLabel: 'a pesquisa',
    sourceInfo: {
      work: 'Abraham Wald’s Work on Aircraft Survivability',
      author: 'Marc Mangel e Francisco J. Samaniego · Journal of the American Statistical Association, 1984',
      url: 'https://doi.org/10.1080/01621459.1984.10478038',
      cover: new URL('../../assets/archive/wald.webp', import.meta.url).href,
      excerpt: '“estimating the vulnerability of aircraft, using data obtained from survivors” — do resumo. Em português: estimar a vulnerabilidade das aeronaves a partir dos dados das que sobreviveram.',
      about: 'Mangel e Samaniego reconstituem os cálculos de Abraham Wald. Como os militares só podiam examinar os aviões que voltavam, contar perfurações era apenas o começo. Também era preciso considerar a chance de o aparelho voltar depois de um impacto em cada região.',
      focus: 'No hangar, até um levantamento impecável deixaria de fora os aviões perdidos. Se o dano que você quer medir também impede que o caso chegue à sua planilha, procure outra maneira de observar quem ficou de fora.'
    }
  },
  'navio-de-teseu': {
    themes: ['Filosofia', 'História', 'Psicologia'],
    turnLabel: 'o livro',
    sourceInfo: {
      work: 'Vidas paralelas · Vida de Teseu, cap. 23',
      author: 'Plutarco · tradução inglesa de Bernadotte Perrin, Loeb Classical Library, 1914',
      url: 'https://lexundria.com/plut_thes/1.23.1/prr',
      cover: new URL('../../assets/archive/plutarco.webp', import.meta.url).href,
      excerpt: '“They took away the old timbers from time to time, and put new and sound ones in their places” — cap. 23. Em português: de tempos em tempos, retiravam as madeiras velhas e punham outras novas e firmes no lugar.',
      about: 'Nas Vidas paralelas, Plutarco aproxima biografias gregas e romanas. Ao contar a vida de Teseu, registra uma disputa entre filósofos sobre o barco que os atenienses mantiveram por gerações.',
      focus: 'Dois critérios que costumam concordar entram em conflito quando as tábuas são trocadas. Pela continuidade dos reparos, é o mesmo barco. Pelo conjunto original das peças, já é outro. Qual critério você escolheu quando respondeu?'
    }
  },
  'efeito-cobra': {
    themes: ['Economia', 'Política', 'Gestão'],
    turnLabel: 'a pesquisa',
    sourceInfo: {
      work: 'Bounties, Grants, and Market-Making Entrepreneurship',
      author: 'David S. Lucas e Caleb S. Fuller · The Independent Review, 2018',
      url: 'https://www.independent.org/tir/2018-spring/bounties-grants-and-market-making-entrepreneurship/',
      cover: new URL('../../assets/archive/cobra.webp', import.meta.url).href,
      excerpt: '“Although this story’s historical validity is unclear” — p. 507. Em português: embora seja incerta a veracidade histórica dessa história.',
      about: 'Lucas e Fuller investigam o que acontece quando uma recompensa dá preço a algo que antes ninguém comprava. Entre os casos que examinam está a campanha contra ratos em Hanói. A história das cobras de Délhi abre o artigo como anedota.',
      focus: 'Na anedota, a autoridade paga por cada cobra entregue. Isso torna criar cobras uma maneira de ganhar dinheiro. Antes de oferecer um prêmio, imagine como alguém poderia recebê-lo enquanto agrava o problema que você quer resolver.'
    }
  }
};
