import test from 'node:test';
import assert from 'node:assert/strict';
import {renderPost} from '../src/js/components/post.js';

const slide={title:'Título',subtitle:'Texto',image:'/photo.webp'};
const markup=post=>renderPost({id:'test',kind:'ideas',visual:'edition',themes:[],tags:[],slides:[slide,slide],...post},{saved:[],liked:[],notes:{}});

test('the sources button is absent without an actual reference',()=>{
  for(const fields of [
    {},{turnLabel:'a fonte',reverseCopy:'Bastidores'},
    {sourceInfo:{credit:'Crédito da imagem'},readings:[{}, {url:'https://openlibrary.org/search?q=Exemplo'}, {url:'javascript:void(0)'}]},
    {audioUrl:'/trilha.mp3',trackName:'Trilha original',trackLicense:{label:'CC0',url:'/licenca'}},
  ]){
    const html=markup(fields);
    assert.doesNotMatch(html,/class="post-source"|class="flip-face flip-back"/);
    if(fields.audioUrl)assert.match(html,/class="post-track"/);
    else assert.doesNotMatch(html,/class="post-tools"/);
  }
});

test('primary and additional references expose the same Fontes label on every face',()=>{
  for(const turnLabel of ['a fonte','o livro','a pesquisa','bastidores']){
    const html=markup({turnLabel,sourceInfo:{work:'Livro',author:'Autora'}});
    assert.equal((html.match(/aria-label="Fontes"><svg[^>]*>.*?<\/svg><span>Fontes<\/span>/g)||[]).length,2);
    assert.match(html,/<h3>Livro<\/h3>/);
  }
  assert.match(markup({readings:[{url:'https://example.org/artigo',title:'Artigo'}]}),/href="https:\/\/example\.org\/artigo"[^>]*>Artigo<\/a>/);
});
