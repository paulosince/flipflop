import {escapeHtml} from '../core/html.js';

const iconHeart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>';
const iconFlop='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 21a4 4 0 0 1-.9-7.9 3.5 3.5 0 0 1 3-5.2h.9C8.5 5.5 11 4 11 2.5c3.4.7 5.5 3 4.8 5.4h.6a3.5 3.5 0 0 1 3 5.2 4 4 0 0 1-.9 7.9Z"/></svg>';
const initials=name=>(name||'?').trim().slice(0,1).toUpperCase()||'?';
function avatar(name,url){
  let src='';
  try{const u=new URL(url);if(u.protocol==='https:')src=u.href;}catch{}
  return '<span class="comment-avatar">'+(src?'<img alt="" loading="lazy" src="'+escapeHtml(src)+'">':escapeHtml(initials(name)))+'</span>';
}
function relative(date){
  const m=Math.max(0,Math.floor((Date.now()-Date.parse(date))/60000));
  if(!Number.isFinite(m))return '';
  if(m<1)return 'agora';if(m<60)return m+' min';
  if(m<1440)return Math.floor(m/60)+' h';return Math.floor(m/1440)+' d';
}
export function commentRows(rows){
  const roots=rows.filter(row=>!row.parent_id);
  const ids=new Set(roots.map(row=>row.id));
  const orphans=rows.filter(row=>row.parent_id&&!ids.has(row.parent_id));
  return [...roots,...orphans].map(row=>({row,replies:row.parent_id?[]:rows.filter(r=>r.parent_id===row.id).slice().reverse()}));
}
export function initComments({feed,rpc,user,showToast,login,inline=false}){
  const dialog=document.createElement(inline?'div':'dialog');
  dialog.className=inline?'comments-inline':'comments-dialog';
  if(!inline)dialog.setAttribute('aria-label','Comentários');
  dialog.innerHTML=`${inline?'':'<div class="comments-preview"><button type="button" class="comments-close" aria-label="Fechar comentários">‹</button><img class="comments-photo" alt=""></div>'}
    <section class="comments-sheet"><div class="comments-handle" aria-hidden="true"></div>
    ${inline?'':'<header class="comments-heading">Comentários <button type="button" data-comments-refresh aria-label="Atualizar comentários">↻</button></header>'}
    <div class="comments-list" aria-live="polite"></div>
    <div class="comments-composer"><div class="comments-quick" aria-label="Reações rápidas">${['❤️','🙌','🔥','👏','😢','😍','😮','😂'].map(e=>'<button type="button" data-emoji="'+e+'">'+e+'</button>').join('')}</div>
    <div class="comments-reply" hidden><span></span><button type="button" data-cancel-reply aria-label="Cancelar resposta">×</button></div>
    <form class="comments-form"><span class="composer-avatar"></span><textarea rows="1" maxlength="2000" aria-label="Seu comentário" placeholder="Participe da conversa..."></textarea><button type="submit" aria-label="Publicar comentário">↑</button></form></div></section>`;
  if(!inline)document.body.append(dialog);
  const list=dialog.querySelector('.comments-list'),form=dialog.querySelector('form'),input=form.querySelector('textarea'),composer=dialog.querySelector('.comments-composer'),reply=dialog.querySelector('.comments-reply'),photo=dialog.querySelector('.comments-photo');
  let postId,rows=[],cursor=null,replyTo=null,generation=0,busy=false,sending=false;const expanded=new Set(),voting=new Set();
  function resetReply(){replyTo=null;reply.hidden=true;}
  function renderRow(row,child=false){
    const deleted=!row.author_name;
    return `<article class="comment-row ${child?'comment-child':''}">${avatar(row.author_name,row.avatar_url)}
      <div class="comment-main"><div class="comment-meta"><strong>${escapeHtml(row.author_name||'')}</strong> <time>${escapeHtml(relative(row.created_at))}</time></div><p>${escapeHtml(row.body)}</p>
      ${deleted?'':`<button class="comment-reply-button" data-reply="${escapeHtml(row.parent_id||row.id)}" data-author="${escapeHtml(row.author_name)}">Responder</button>`}</div>
      ${deleted?'':`<div class="comment-votes">${[1,-1].map(d=>`<button type="button" data-comment-vote="${d}" data-comment-id="${escapeHtml(row.id)}" aria-label="${d===1?'Flip':'Flop'}" aria-pressed="${Number(row.mine)===d}">${d===1?iconHeart:iconFlop}<span>${Number(d===1?row.flips:row.flops)||0}</span></button>`).join('')}</div>`}</article>`;
  }
  function render(){
    if(!rows.length){list.innerHTML='<p class="comments-empty">Ainda não há comentários. Seja a primeira pessoa a participar.</p>';return;}
    list.innerHTML=commentRows(rows).map(({row,replies})=>renderRow(row,!!row.parent_id)+(replies.length?`<button class="comment-thread" data-thread="${escapeHtml(row.id)}">${expanded.has(row.id)?'Ocultar respostas':'Ver '+replies.length+' resposta'+(replies.length>1?'s':'')}</button>`+(expanded.has(row.id)?replies.map(r=>renderRow(r,true)).join(''):''):'')).join('')+(cursor?'<button class="comments-load" data-comments-load>Carregar mais</button>':'');
  }
  async function load(append=false){
    if(busy||!user())return;
    busy=true;const token=generation;
    try{
      const result=await rpc('list_comments',{post:postId,before_date:append?cursor?.created_at:null,before_id:append?cursor?.id:null});
      if(token!==generation)return;
      const page=(result||[]).slice(0,50);cursor=result?.length>50?page.at(-1):null;
      rows=append?[...rows,...page.filter(r=>!rows.some(x=>x.id===r.id))]:page;
      render();
    }catch(error){if(token===generation){if(!rows.length)list.textContent=error.message;else showToast(error.message);}}
    finally{if(token===generation)busy=false;}
  }
  function open(id,article){
    if(!inline&&dialog.open)return;
    const active=photo&&article?.querySelector('.post-visual:not([inert]) .scene-image');
    postId=id;generation++;busy=false;sending=false;rows=[];cursor=null;expanded.clear();voting.clear();input.value='';resetReply();
    if(active){photo.src=active.currentSrc||active.src;photo.alt=active.alt;photo.hidden=false;}else if(photo){photo.removeAttribute('src');photo.hidden=true;}
    form.querySelector('[type=submit]').disabled=false;
    const account=user();
    composer.hidden=!account;
    dialog.querySelector('.composer-avatar').innerHTML=avatar(account?.name,account?.image);
    list.innerHTML=account?'<p class="comments-empty">Carregando comentários…</p>':'<div class="comments-empty">Entre para participar da conversa.<button type="button" data-comments-login>Entrar</button></div>';
    if(!inline){dialog.showModal();list.scrollTop=0;}
    if(account)load();
  }
  if(!inline){
    feed.addEventListener('click',event=>{const button=event.target.closest('[data-comments]');if(button)open(button.dataset.comments,button.closest('.post-card'));});
    dialog.querySelector('.comments-close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{generation++;busy=false;photo.removeAttribute('src');});
  }
  dialog.addEventListener('click',async event=>{
    const button=event.target.closest('button');if(!button)return;
    if(button.hasAttribute('data-comments-login')){if(!inline)dialog.close();login();return;}
    if(button.hasAttribute('data-comments-refresh')){load();return;}
    if(button.hasAttribute('data-comments-load')){load(true);return;}
    if(button.dataset.emoji){input.value=(input.value+button.dataset.emoji).slice(0,2000);input.focus();return;}
    if(button.hasAttribute('data-cancel-reply')){resetReply();return;}
    if(button.dataset.thread){const id=button.dataset.thread;expanded.has(id)?expanded.delete(id):expanded.add(id);render();return;}
    if(button.dataset.reply){replyTo=button.dataset.reply;reply.querySelector('span').textContent='Respondendo a '+button.dataset.author;reply.hidden=false;input.focus();return;}
    if(!button.dataset.commentVote)return;
    const id=button.dataset.commentId,row=rows.find(r=>r.id===id);
    if(!row||voting.has(id))return;
    const token=generation,choice=Number(button.dataset.commentVote),next=Number(row.mine)===choice?0:choice;
    voting.add(id);
    try{await rpc('vote_comment',{target:id,choice:next});if(token!==generation)return;
      const old=Number(row.mine);row.flips=Number(row.flips)-(old===1?1:0)+(next===1?1:0);row.flops=Number(row.flops)-(old===-1?1:0)+(next===-1?1:0);row.mine=next;render();
    }catch(error){showToast(error.message);}finally{if(token===generation)voting.delete(id);}
  });
  form.addEventListener('submit',async event=>{
    event.preventDefault();const body=input.value.trim();if(!body||sending||!user())return;
    sending=true;const token=generation,parent=replyTo;const submit=form.querySelector('[type=submit]');submit.disabled=true;
    try{await rpc('add_comment',{post:postId,message:body,reply_to:parent});if(token!==generation)return;input.value='';resetReply();if(parent)expanded.add(parent);await load();}
    catch(error){showToast(error.message);}finally{if(token===generation){sending=false;submit.disabled=false;}}
  });
  return {
    mount(id,host){if(inline&&host){host.append(dialog);open(id);}},
    unmount(){if(inline){generation++;postId=null;dialog.remove();}},
    refresh(){if(inline&&postId)open(postId);},
  };
}
