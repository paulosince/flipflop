const source = 'https://zantimes.com/2026/11/25/lailas-story-a-kidney-sold-and-a-life-plundered/';
const second = 'https://zantimes.com/2026/11/26/reporting-domestic-violence-the-mother-who-ended-up-in-a-taliban-prison-and-lost-her-children/';
const context = 'https://chile.unwomen.org/en/news-stories/press-release/2026/08/five-years-after-the-taliban-takeover-the-normalization-of-the-exclusion-of-women-and-girls-in-afghanistan';
const photo = n => `${import.meta.env.BASE_URL}editorial/laila/${String(n).padStart(2,'0')}.jpeg`;
const passages = [
  {text:'Laila conta que implorou para que o marido não a obrigasse a vender um rim. Ele não mudou de ideia.'},
  {heading:'Aos 13 anos',text:'Hoje, ela tem 31 anos e vive em Herat. O pai a casou aos 13 com um homem cerca de 30 anos mais velho, que já tinha esposa e quatro filhos. Não houve dote nem escolha.'},
  {text:'Antes da venda do rim, ela diz que o marido a jogou de um telhado. A queda lhe quebrou um braço e as duas pernas e feriu sua cabeça.'},
  {text:'A polícia o prendeu e o soltou dois dias depois. Sem poder andar, Laila conta que ele a obrigava a pedir dinheiro nos cruzamentos.'},
  {heading:'O que ele escondeu',text:'Dois anos antes de contar sua história, o marido exigiu que vendesse um rim. Segundo ela, ameaçou matá-la caso recusasse.'},
  {text:'Laila diz ter descoberto depois que médicos o haviam alertado sobre o risco para o rim que ficaria. Ele não lhe contou.'},
  {text:'Segundo Laila, ele recebeu 175 mil afeganes e gastou o dinheiro. Ela relata que ele consumia drogas diariamente. Em casa, ela ficou sem analgésico.'},
  {text:'O outro rim adoeceu. Sem poder trabalhar, ela diz que não tem como pagar por exames ou remédios.'},
  {heading:'Onde dormir esta noite',text:'O filho de 12 anos engraxa sapatos na rua. As irmãs têm dez e oito anos.'},
  {text:'Quando o marido desapareceu, a outra esposa mandou a família embora. Laila e os filhos passaram a dormir onde conseguiam: em construções abandonadas ou em parques.',image:photo(10),alt:'Mulheres com vestes azuis reunidas em um pátio. Imagem ilustrativa.'},
  {text:'Sem moradia fixa, a família depende de quem lhes oferece um lugar por algumas noites.'},
  {heading:'Quando denunciar custa a liberdade',text:'Em outro depoimento da mesma série do Zan Times, uma parteira conta que recorreu às autoridades do Talibã para denunciar a violência do marido.'},
  {text:'O marido já havia tirado dela o emprego e a casa. Depois da denúncia, ela conta que passou dez dias presa, sem explicação ou visitas, e acabou perdendo a guarda dos filhos.',url:second,label:'Ler o testemunho da parteira'},
  {text:'As jornalistas afegãs que recolheram os relatos escreveram sob pseudônimo. O jornal também mudou os nomes das entrevistadas para protegê-las.'},
  {text:'Essas histórias se passam em meio a restrições que, segundo a ONU Mulheres, limitam o acesso de mulheres à educação, ao trabalho, à justiça e à saúde no Afeganistão.',url:context,label:'Ler o contexto da ONU Mulheres'},
  {heading:'E o que dá para fazer daqui?',text:'Diante de uma história tão distante, é fácil achar que a indignação não serve para nada.'},
  {text:'As jornalistas já fizeram a parte mais arriscada: ouviram as mulheres e publicaram o que elas contaram. A nossa começa por prestar atenção e dar crédito a quem apurou.'},
  {text:'Se for compartilhar, leve junto o relato original. É assim que mais gente pode ouvir o que essas mulheres decidiram contar.'},
];

const title = 'O que Laila mais teme é o futuro das filhas';
const lead = 'Casada aos 13, ela conta que o marido a forçou a vender um rim. Em Herat, hoje teme que a mesma história se repita.';

export const laila = {
  id:'a-historia-de-laila', kind:'ideas', visual:'laila', title:'A história de Laila',
  themes:['Direitos das mulheres','Afeganistão'], category:'Direitos das mulheres',
  published:'2026-12-03', caption:'Um relato de Herat, no Afeganistão.',
  turnLabel:'a fonte',
  sourceInfo:{
    work:'Laila’s story: A kidney sold and a life plundered',author:'Zan Times',url:source,cover:photo(1),
    about:'Relato em primeira pessoa publicado em 25 de novembro de 2026.',
    focus:'Violência doméstica, casamento infantil e a luta de Laila para proteger as filhas.',
    credit:'Artes do carrossel fornecidas para este post. As imagens são ilustrativas.',
  },
  slides: passages.map((passage,i)=>({
    title:i===0?'A história de Laila':'',subtitle:i===0?'Um relato de Herat, no Afeganistão.':'',
    moreText:i===0?'Toque na imagem para ler a versão em revista. Os 18 trechos seguem na mesma ordem, com o texto integrado à matéria.':'',
    image:photo(i+1),alt:`Página ${i+1} de ${passages.length}. ${passage.text}`,
  })),
  magazine:{
    title,lead,topics:['Direitos das mulheres','Afeganistão'],
    outlet:'Zan Times',date:'25 nov 2026',
    cover:photo(1),coverAlt:'Uma mulher de azul atrás de uma janela com grades. Imagem ilustrativa.',
    passages,source,sourceLabel:'O testemunho de Laila no Zan Times',
  },
};
