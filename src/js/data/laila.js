import reconstructions from './laila-reconstructions.json';

const source='https://zantimes.com/2026/11/25/lailas-story-a-kidney-sold-and-a-life-plundered/';
const heights=[1611,1602,1595,1607,1603,1609,1593,1606,1613,1607,1604,1630,1596,1610,1603,1604,1613,1609];
const pages=heights.map((height,index)=>({
  image:`${import.meta.env.BASE_URL}editorial/laila/${String(index+1).padStart(2,'0')}.jpeg`,
  width:1290,height,alt:`Página ${index+1} de ${heights.length} do carrossel original`,
}));

// Transcription of the supplied artwork, in its original sequence.
const transcription=[
  ['“Meu marido me forçou a vender um rim.”','Ela chorou, implorou e se jogou aos pés dele.','Nada adiantou.'],
  ['Laila tem 31 anos e vive em Herat, no Afeganistão.','Foi casada aos 13 com um homem cerca de 30 anos mais velho, que já tinha outra esposa e quatro filhos.','Sem dote. Sem escolha.'],
  ['Antes de obrigá-la a vender o rim, o marido a jogou de um telhado.','Ela quebrou um braço, as duas pernas e sofreu duas fraturas no crânio.'],
  ['A polícia o prendeu, mas o soltou dois dias depois.','Ele passou a obrigá-la a mendigar nos cruzamentos da cidade.'],
  ['Há dois anos, exigiu que ela vendesse um rim.','Segundo ela, ameaçou matá-la caso se recusasse.','“Eu não tinha como resistir.”'],
  ['O que Laila só descobriu depois é que os médicos haviam alertado o marido de que a retirada de um rim colocaria o outro em risco.','Ele escondeu isso dela.'],
  ['O rim foi vendido por 175 mil afeganes.','Dependente de drogas, o marido consumia cerca de 500 afeganes por dia e gastou todo o dinheiro.','Laila não tinha sequer um analgésico em casa.'],
  ['O único rim que lhe restou está inflamado e infectado.','Há um ano, disseram a ela que não havia mais possibilidade de recuperação.','Sem condições de trabalhar, não tem dinheiro para exames nem medicamentos.'],
  ['Seu filho de 12 anos engraxa sapatos nas ruas.','As filhas têm 10 e 8 anos.'],
  ['Quando o marido desapareceu, a outra esposa expulsou Laila e os filhos de casa.','Desde então, dormem em prédios abandonados e parques da cidade.'],
  ['Não havia a quem recorrer.'],
  ['E Laila não é a única.','Na mesma série de relatos, uma parteira conta que denunciou o marido às autoridades do Talibã.'],
  ['Dias depois, foi retirada de casa e mantida presa por dez dias, sem explicação ou visitas da família.','Perdeu o emprego, a casa e a guarda dos filhos.'],
  ['Essas histórias foram escritas por jornalistas afegãs que arriscam a própria vida e precisam esconder a identidade para continuar denunciando.','Elas escrevem de um país onde denunciar a violência pode custar a própria liberdade.'],
  ['Essa é a realidade de mulheres que vivem privadas dos mais elementares direitos humanos, em pleno 2026 e sem perspectiva de mudança.'],
  ['Eu sei que muitas vezes pensamos que é longe demais, que nada podemos fazer, e que a nossa indignação não muda nada.'],
  ['Mas isso continua acontecendo porque fica encoberto.','E tirar do escuro é a única parte que depende de nós.'],
  ['Compartilhe.','O mundo precisa saber o que acontece atrás das portas de um país que proíbe mulheres de falar.'],
];

// Photo regions in source pixels. Leave out the overlaid copy and carousel badge.
const regions={
  1:[60,12,1100,730,'Uma pessoa de azul atrás de uma janela com grades.'],
  3:[50,10,1070,690,'Pessoas com vestes escuras em primeiro plano.'],
  4:[55,18,1060,770,'Grupo de mulheres com vestes rosas e laranja.'],
  5:[0,12,890,485,'Pessoas reunidas em uma cena da reportagem.'],
  6:[50,14,1060,765,'Detalhe de uma tela de tecido de uma veste azul.'],
  9:[45,18,1070,860,'Duas mulheres vestidas de azul em uma área aberta.'],
  10:[47,15,1065,760,'Mulheres com vestes azuis reunidas em um pátio.'],
  13:[44,18,1070,770,'Uma pessoa de laranja diante de um muro pintado.'],
  15:[46,18,1070,790,'Mercado ao ar livre com pessoas e bancas.'],
};
const articles=transcription.map((paragraphs,i)=>{
  const region=regions[i+1];
  if(!region)return {paragraphs};
  const [x,y,w,h,alt]=region;
  const restored=reconstructions[i+1];
  if(restored){
    const {width,height}=restored;
    const image=`${import.meta.env.BASE_URL}editorial/laila/reconstrucoes/${String(i+1).padStart(2,'0')}.webp`;
    return {paragraphs,photo:{image,alt,width,height,x:0,y:0,w:width,h:height,reconstructed:true}};
  }
  return {paragraphs,photo:{...pages[i],alt,x,y,w,h}};
});

export const laila={
  id:'a-historia-de-laila', kind:'ideas', visual:'laila', title:'A história de Laila',
  themes:['Direitos das mulheres','Afeganistão'],category:'Direitos das mulheres',
  published:'2026-12-03',turnLabel:'a fonte',
  sourceInfo:{
    work:'Laila’s story: A kidney sold and a life plundered',author:'Zan Times',url:source,cover:articles[0].photo.image,
    about:'',focus:'',credit:Object.keys(reconstructions).length
      ? 'Imagens ilustrativas reconstituídas com IA a partir das artes fornecidas. O preenchimento das áreas antes cobertas por texto não é um registro documental.' : '',
  },
  slides:articles.map(({paragraphs,photo},i)=>({
    title:paragraphs[0],subtitle:paragraphs.slice(1).join('\n\n'),
    ...(photo
      ? {image:photo.image,alt:photo.alt,
         ...(photo.reconstructed?{reconstructed:true,alt:'Reconstituição ilustrativa. '+photo.alt}:{crop:i===0?{...photo,x:15,y:105,w:1050,h:637}:photo})}
      : {editorialPaper:true}),
  })),
  magazine:{title:'A história de Laila',transcribedPages:articles,source,outlet:'Zan Times'},
};
