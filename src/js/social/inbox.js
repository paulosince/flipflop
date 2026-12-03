import {escapeHtml as esc} from '../core/html.js';
export function createInbox({posts,user,getState,rpc}) {
  let inboxRequest=0;
  async function showInbox() {
    const request=++inboxRequest, panel=document.querySelector('#route-state');
    panel.innerHTML='<h2>Mensagens</h2>';
    if(!user()){panel.insertAdjacentHTML('beforeend','<p>Entre para receber posts compartilhados com você.</p><button class="pill-button" data-account>Entrar</button>');return;}
    try {
      const rows=await rpc('inbox');
      if(request!==inboxRequest||getState().view!=='messages')return;
      const links=rows.flatMap(row=>{
        const post=posts.find(p=>p.id===row.item_id);
        return post ? ['<a class="inbox-post" href="?post='+encodeURIComponent(post.id)+'"><small>'+esc(row.sender_name||'Leitor do Flip Flop')+'</small>'+esc(post.title)+'</a>'] : [];
      });
      panel.insertAdjacentHTML('beforeend',links.join('') || '<p>Os posts que enviarem para você aparecem aqui.</p>');
    } catch(err){if(request===inboxRequest && getState().view==='messages')panel.append(err.message);}
  }
  return showInbox;
}
