export const categories = [
  { id: 'sound', label: 'Sons que ficam', symbol: '♫' },
  { id: 'ideas', label: 'Ideias', symbol: '✳' },
  { id: 'literature', label: 'Literatura', symbol: 'Aa' },
  { id: 'art', label: 'Arte', symbol: '◌' },
  { id: 'history', label: 'Histórias', symbol: '⌁' },
];

// Conteúdo de demonstração. O arquivo OGG da Sonata ao Luar veio de MIDI e está hospedado no Wikimedia Commons.
// O arquivo e a fonte MIDI são marcados como domínio público na página do Commons.
export const posts = [
  {
    id: 'moonlight', kind: 'audio', category: 'Sons que ficam', creator: 'Acervo sonoro', avatar: '♫', avatarColor: '#f4dfbe', time: 'há 2 h',
    title: 'Sonata ao Luar — I. Adagio sostenuto', creatorLine: 'Ludwig van Beethoven · versão MIDI sintetizada', duration: 307,
    audioUrl: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Moonlight_Sonata.ogg',
    rights: 'Partitura de 1908 e arquivo marcados como domínio público', source: 'https://commons.wikimedia.org/wiki/File:Moonlight_Sonata.ogg',
    caption: 'Uma versão MIDI da Sonata ao Luar, para deixar o pensamento andar sem pressa.', tags: ['#Beethoven', '#dominiopublico', '#piano'], visual: 'sound',
    slides: [
      { label: 'OUÇA COM CALMA', title: 'Há músicas que parecem abrir uma janela.', subtitle: 'Sonata nº 14 · 1801' },
      { label: 'UM POUCO DE CONTEXTO', title: 'Beethoven publicou a sonata em 1802.', subtitle: 'O apelido “ao luar” veio depois.' },
      { label: 'GUARDE ESTE MOMENTO', title: 'Três movimentos. Um mundo inteiro.', subtitle: 'Op. 27, nº 2 · dó sustenido menor' },
    ],
  },
  {
    id: 'small-ritual', kind: 'ideas', category: 'Ideias', creator: 'Caderno de ideias', avatar: '✳', avatarColor: '#e3ebbf', time: 'ontem',
    caption: 'Às vezes, a melhor forma de cuidar de uma ideia é deixá-la quieta por um tempo. Depois a gente volta diferente — e ela também.', tags: ['#pausa', '#ideias'], visual: 'quote',
    slides: [
      { label: 'IDEIAS QUE FICAM · 01', title: 'Nem toda ideia pede uma resposta agora.', subtitle: 'Algumas pedem espaço.' },
      { label: 'IDEIAS QUE FICAM · 02', title: 'Deixar em repouso também é cuidar.', subtitle: 'O intervalo faz parte do pensamento.' },
      { label: 'IDEIAS QUE FICAM · 03', title: 'Volte quando puder olhar de outro jeito.', subtitle: 'Sem prazo, sem cobrança.' },
    ],
  },
  {
    id: 'look-again', kind: 'ideas', category: 'Arte', creator: 'Olhar com calma', avatar: '◌', avatarColor: '#f2d7ca', time: 'há 1 dia',
    caption: 'Um detalhe, uma cor, uma luz. O feed também pode ser um lugar para olhar — não só para passar.', tags: ['#olhar', '#arte'], visual: 'art',
    slides: [
      { label: 'UM EXERCÍCIO DE OLHAR', title: 'Escolha uma coisa pequena. Fique com ela.', subtitle: 'O que aparece depois do primeiro olhar?' },
      { label: 'REPARAR', title: 'A luz muda até aquilo que parecia conhecido.', subtitle: 'Olhe de novo, sem pressa.' },
    ],
  },
];
