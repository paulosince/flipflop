export function relatedTrackPosts(posts, trackId, currentId) {
  if (!trackId) return [];
  return posts.filter(post=>post.trackId===trackId && post.id!==currentId);
}

export function initTrackSheet({feed,posts,base}) {
  let adminDemoOpen=false;
  const dialog=document.createElement('dialog');
  dialog.className='track-sheet';
  dialog.setAttribute('aria-labelledby','track-sheet-title');
  const make=(tag, className, text)=>{
    const el=document.createElement(tag);
    if(className)el.className=className;
    if(text)el.textContent=text;
    return el;
  };
  const close=make('button','track-sheet-close','×');
  close.type='button';
  close.setAttribute('aria-label','Fechar informações da faixa');
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  const open=(track,related,isDemo=false)=>{
    const panel=make('div','track-sheet-panel');
    const art=make(track.cover?'img':'span','track-sheet-art',track.cover?'':'♫');
    if(track.cover){art.src=track.cover;art.alt='';}
    else art.setAttribute('aria-hidden','true');
    const title=make('h2',null,track.name);
    title.id='track-sheet-title';
    panel.append(close,art,make('p','track-sheet-kicker',isDemo?'Teste de integração':'Trilha do Flip Flop'),title,make('p','track-sheet-artist',track.artist));
    if (track.links?.length) {
      const nav=make('div','track-sheet-links');
      for(const [name,href] of track.links){
        const link=make('a',null,'Abrir no '+name+' ↗');
        link.href=href;
        link.rel='noopener noreferrer';
        nav.append(link);
      }
      panel.append(nav,make('p','track-sheet-note','A reprodução acontece no serviço escolhido, fora do Flip Flop.'));
    }
    if(track.license?.url){
      const licence=make('a','track-sheet-license',track.license.label);
      licence.href=track.license.url;
      panel.append(licence);
    }
    const titlePosts=make('h3',null,'Outros posts com esta faixa');
    panel.append(titlePosts);
    if(!related.length)panel.append(make('p','track-sheet-note','Nenhum outro post associado a esta faixa.'));
    else {
      const list=make('ul','track-sheet-posts');
      for(const post of related) {
        const item=make('li');
        const link=make('a',null,post.title);
        link.href=base+'?'+new URLSearchParams({post:post.id});
        item.append(link);
        list.append(item);
      }
      panel.append(list);
    }
    adminDemoOpen=isDemo;
    dialog.replaceChildren(panel);
    dialog.scrollTop=0;
    if(!dialog.isConnected)document.body.append(dialog);
    if(!dialog.open)dialog.showModal();
    close.focus({preventScroll:true});
  };
  feed.addEventListener('click',event=>{
    const button=event.target.closest('[data-track-post]');
    const post=button && posts.find(item=>item.id===button.dataset.trackPost);
    if(!post?.audioUrl)return;
    open({name:post.trackName||post.title,artist:post.trackArtist||'Áudio do post',cover:post.trackCover,license:post.trackLicense},
      relatedTrackPosts(posts,post.trackId,post.id));
  });
  return {
    openAdminDemo(track){if(track?.id==='beautiful-things')open(track,[],true);},
    closeAdminDemo(){if(adminDemoOpen && dialog.open){dialog.close();dialog.replaceChildren();}adminDemoOpen=false;},
  };
}
