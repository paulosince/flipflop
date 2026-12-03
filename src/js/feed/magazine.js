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

export function createMagazineReader(onNext){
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
    </div>`;
  document.body.append(dialog);
  const pane=dialog.querySelector('.magazine-transition-pane');
  const scroll=dialog.querySelector('.magazine-scroll');
  const back=dialog.querySelector('.magazine-back');
  const toolbarTitle=dialog.querySelector('.magazine-toolbar-title');
  const progress=dialog.querySelector('.magazine-progress i');
  const update=()=>{
    const length=scroll.scrollHeight-scroll.clientHeight;
    progress.style.width=(length?Math.min(1,scroll.scrollTop/length)*100:100)+'%';
  };
  scroll.addEventListener('scroll',update,{passive:true});
  scroll.addEventListener('load',update,true);
  let origin,returnFocus,advance=false,closeRequested=false,exiting=false,transition;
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
    closeRequested=exiting=false;
    if(advance){advance=false;onNext(origin);}
    else if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
  }
  async function exit(){
    if(!dialog.open||exiting)return;
    exiting=true;
    // If Back arrives during the opening animation, complete that move first.
    if(transition)await transition.finished;
    const snapshot=advance?null:captureCard(origin);
    const animation=animate(snapshot,'fold');
    if(animation)await animation;
    finishExit();
  }
  function close(next=false){
    if(!dialog.open||closeRequested||exiting)return;
    closeRequested=true;
    advance=next;
    if(history.state?.flipFlopMagazine)history.back();
    else exit();
  }
  back.addEventListener('click',()=>close());
  dialog.addEventListener('click',event=>{if(event.target.closest('[data-magazine-next]'))close(true);});
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  window.addEventListener('popstate',()=>{if(dialog.open&&!history.state?.flipFlopMagazine)exit();});
  return {
    isOpen:()=>dialog.open,close,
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
          ${article.nextElementSibling?.matches('.post-card')?`<footer class="magazine-footer"><button type="button" data-magazine-next>Próximo post <span>↓</span></button></footer>`:''}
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
          ${article.nextElementSibling?.matches('.post-card')?`<footer class="magazine-footer"><button type="button" data-magazine-next>Próximo post <span>↓</span></button></footer>`:''}
        </article>`;
      }
      history.pushState({...history.state,flipFlopMagazine:true},'',location.href);
      dialog.showModal();
      const start=fromPage==null?null:scroll.querySelector('[data-story-page="'+(fromPage+1)+'"]');
      scroll.scrollTop=start?scroll.scrollTop+start.getBoundingClientRect().top-scroll.getBoundingClientRect().top-14:0;
      update();
      animate(snapshot,'expand');
      back.focus({preventScroll:true});
      return true;
    }
  };
}
