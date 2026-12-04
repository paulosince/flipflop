import {captureCard,morphCard,viewportBox} from './reader-motion.js';

const esc = (value = '') => String(value).replace(/[&<>"']/g, x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const figure = (src,alt,lazy=false) => `<figure class="magazine-cover${lazy?' magazine-interlude':''}"><img src="${esc(src)}" alt="${esc(alt)}"${lazy?' loading="lazy"':''}><figcaption>Imagem ilustrativa do carrossel.</figcaption></figure>`;

function transcribedPhoto({image,alt,width,height,x,y,w,h,reconstructed},lazy){
  if(reconstructed)return `<figure class="magazine-reconstructed-photo">
    <img src="${esc(image)}" alt="${esc(alt)}" width="${width}" height="${height}" decoding="async"${lazy?' loading="lazy"':''}>
    <figcaption>Imagem ilustrativa reconstituída com IA; não é registro documental.</figcaption>
  </figure>`;

  const imageWidth=100*width/w;
  const left=-100*x/w;
  const top=-100*y/h;
  return `<figure class="magazine-extracted-photo" style="aspect-ratio:${w}/${h}">
    <img src="${esc(image)}" alt="${esc(alt)}" width="${width}" height="${height}" style="width:${imageWidth}%;left:${left}%;top:${top}%;" decoding="async"${lazy?' loading="lazy"':''}>
  </figure>`;
}

export function createMagazineReader({comments,voteCount,react,share}){
  const dialog=document.createElement('dialog');
  dialog.className='magazine-reader';
  dialog.setAttribute('aria-labelledby','magazine-title');
  dialog.innerHTML=`
    <div class="magazine-transition-pane">
    <div class="magazine-toolbar">
      <button type="button" class="magazine-back" aria-label="Voltar ao carrossel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
      <span class="magazine-toolbar-title"></span><span class="magazine-wordmark">flip flop</span>
      <div class="magazine-progress" aria-hidden="true"><i></i></div>
    </div>
    <div class="magazine-scroll"></div>
    <nav class="magazine-actions" aria-label="Ações do post"></nav>
    </div>`;
  document.body.append(dialog);
  const pane=dialog.querySelector('.magazine-transition-pane');
  const scroll=dialog.querySelector('.magazine-scroll');
  const actions=dialog.querySelector('.magazine-actions');
  const back=dialog.querySelector('.magazine-back');
  const toolbarTitle=dialog.querySelector('.magazine-toolbar-title');
  const progress=dialog.querySelector('.magazine-progress i');
  const update=()=>{
    const length=scroll.scrollHeight-scroll.clientHeight;
    progress.style.width=(length?Math.min(1,scroll.scrollTop/length)*100:100)+'%';
  };
  scroll.addEventListener('scroll',update,{passive:true});
  scroll.addEventListener('load',update,true);
  let origin,returnFocus,afterClose,closeRequested=false,exiting=false,transition;
  const commentSection=`<section class="magazine-comments" aria-labelledby="magazine-comments-title">
    <h2 id="magazine-comments-title" tabindex="-1">Comentários</h2><div data-magazine-comments></div>
  </section>`;
  function updateVotes(){
    if(!dialog.open)return;
    for(const button of actions.querySelectorAll('[data-vote]')){
      const count=voteCount(origin.dataset.id,Number(button.dataset.vote));
      button.querySelector('[data-total]').textContent=count||'';
      button.setAttribute('aria-description',count+' votos');
    }
  }
  function buildActions(article){
    actions.replaceChildren();
    const bar=article.querySelector('.post-visual:not([inert]) .reaction-strip')||article.querySelector('.reaction-strip');
    for(const item of bar?.querySelectorAll('button')??[]){
      const button=item.cloneNode(true);
      const kind=button.matches('[data-vote]')?(button.dataset.vote==='1'?'Flip':'Flop'):button.hasAttribute('data-comments')?'Comentários':'Compartilhar';
      button.dataset.magazineAction=kind;
      button.removeAttribute('data-share');button.removeAttribute('data-comments');
      button.removeAttribute('title');button.removeAttribute('aria-pressed');
      const label=document.createElement('span');
      label.className='magazine-action-label';label.textContent=kind;button.append(label);
      actions.append(button);
    }
  }
  actions.addEventListener('click',async event=>{
    const button=event.target.closest('[data-magazine-action]');
    if(!button||exiting||closeRequested)return;
    if(button.hasAttribute('data-vote')){
      if(await react(origin.dataset.id,Number(button.dataset.vote)))updateVotes();
    }else if(button.dataset.magazineAction==='Comentários'){
      const heading=scroll.querySelector('#magazine-comments-title');
      heading.focus({preventScroll:true});
      heading.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }else{
      const top=scroll.getBoundingClientRect().top+18;
      const pages=[...scroll.querySelectorAll('[data-story-page]')];
      const visible=pages.findLast(page=>page.getBoundingClientRect().top<=top);
      share(origin.dataset.id,Number(visible?.dataset.storyPage||1)-1);
    }
  });
  function animate(snapshot,mode){
    transition?.cancel();
    const animation=morphCard(snapshot,viewportBox(),{mount:dialog,pane,mode});
    transition=animation;
    dialog.classList.toggle('magazine-morphing',Boolean(animation));
    animation?.finished.then(()=>{
      if(transition===animation){transition=null;dialog.classList.remove('magazine-morphing');}
    });
    return animation?.finished;
  }
  function finishExit(){
    if(!dialog.open)return;
    dialog.close();
    comments.unmount();
    closeRequested=exiting=false;
    if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
    const done=afterClose;afterClose=null;done?.();
  }
  async function exit(){
    if(!dialog.open||exiting)return;
    exiting=true;
    // If Back arrives during the opening animation, complete that move first.
    if(transition)await transition.finished;
    const snapshot=captureCard(origin);
    const animation=animate(snapshot,'fold');
    if(animation)await animation;
    finishExit();
  }
  function close(done){
    if(!dialog.open||closeRequested||exiting)return;
    closeRequested=true;
    afterClose=done;
    if(history.state?.flipFlopMagazine)history.back();
    else exit();
  }
  back.addEventListener('click',()=>close());
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  window.addEventListener('popstate',()=>{if(dialog.open&&!history.state?.flipFlopMagazine)exit();});
  return {
    isOpen:()=>dialog.open,close,updateVotes,
    open(article,mag,fromPage){
      if(dialog.open)return false;
      const snapshot=captureCard(article);
      origin=article;
      toolbarTitle.textContent=mag.title;
      toolbarTitle.title=mag.title;
      returnFocus=document.activeElement;
      if(Array.isArray(mag.transcribedPages)){
        scroll.innerHTML=`<article class="magazine-story magazine-transcribed">
          ${mag.transcribedPages.map(({paragraphs,photo},i)=>`<section class="magazine-passage" data-story-page="${i+1}">
            ${i===0?`<header class="magazine-title"><h1 id="magazine-title">${esc(paragraphs[0])}</h1></header>`:''}
            ${photo?transcribedPhoto(photo,i!==(fromPage??0)):''}
            <div class="magazine-copy">${paragraphs.slice(i===0?1:0).map((line,j)=>`<p${i===0&&j===0?' class="magazine-lead"':''}>${esc(line)}</p>`).join('')}</div>
          </section>`).join('')}
          ${mag.source?`<aside class="magazine-copy magazine-transcribed-source"><a class="magazine-inline-source" href="${esc(mag.source)}" target="_blank" rel="noopener noreferrer">Relato original de Laila · ${esc(mag.outlet)} ↗</a></aside>`:''}
          ${commentSection}
        </article>`;
      }else{
        const byline=mag.source?`<a href="${esc(mag.source)}" target="_blank" rel="noreferrer">${esc(mag.outlet)}</a>`:esc(mag.outlet);
        scroll.innerHTML=`<article class="magazine-story">
          <header class="magazine-title">
            <p class="magazine-kicker">${mag.topics.map(esc).join(' <b>·</b> ')}</p>
            <h1 id="magazine-title">${esc(mag.title)}</h1><p class="magazine-deck">${esc(mag.lead)}</p>
            <p class="magazine-credit">RELATO PUBLICADO NO ${byline} <b>·</b> ${esc(mag.date)}</p>
          </header>
          ${mag.cover?figure(mag.cover,mag.coverAlt):''}
          <div class="magazine-copy">
            ${mag.passages.map((part,i)=>`<section class="magazine-passage" data-story-page="${i+1}">
              ${part.heading?`<h2>${esc(part.heading)}</h2>`:''}
              <p${i===0?' class="magazine-lead"':''}>${esc(part.text)}</p>
              ${part.image?figure(part.image,part.alt,true):''}
              ${part.url?`<a class="magazine-inline-source" href="${esc(part.url)}" target="_blank" rel="noreferrer">${esc(part.label)} ↗</a>`:''}
            </section>`).join('')}
            ${mag.source?`<a class="magazine-source" href="${esc(mag.source)}" target="_blank" rel="noreferrer"><span>FONTE ORIGINAL</span><strong>${esc(mag.sourceLabel)} ↗</strong></a>`:''}
          </div>
          ${commentSection}
        </article>`;
      }
      buildActions(article);
      comments.mount(article.dataset.id,scroll.querySelector('[data-magazine-comments]'));
      history.pushState({...history.state,flipFlopMagazine:true},'',location.href);
      dialog.showModal();
      updateVotes();
      const start=fromPage==null?null:scroll.querySelector('[data-story-page="'+(fromPage+1)+'"]');
      scroll.scrollTop=start?scroll.scrollTop+start.getBoundingClientRect().top-scroll.getBoundingClientRect().top-14:0;
      update();
      animate(snapshot,'expand');
      back.focus({preventScroll:true});
      return true;
    }
  };
}
