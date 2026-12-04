export const VIDEO_LIMIT=50*1024*1024, SECONDS_LIMIT=90;
const demoId='flipflop-beta-videos';
export function videoIssue(file,duration){
  if(!file?.size)return 'Escolha um vídeo.';
  if(file.type?!['video/mp4','video/quicktime','video/x-m4v'].includes(file.type):!/\.(mp4|mov|m4v)$/i.test(file.name||''))return 'Escolha um vídeo MP4 ou MOV.';
  if(file.size>VIDEO_LIMIT)return 'Use um vídeo de até 50 MB.';
  if(duration!==undefined&&(!Number.isFinite(duration)||duration<=0||duration>SECONDS_LIMIT))return 'Use um vídeo de até 90 segundos.';
  return '';
}
function dbOpen(){
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open(demoId,1);
    open.onupgradeneeded=()=>open.result.createObjectStore('posts',{keyPath:'id'}).createIndex('owner','owner');
    open.onsuccess=()=>resolve(open.result);
    open.onerror=()=>reject(open.error);
    open.onblocked=()=>reject(new Error('Armazenamento indisponível.'));
  });
}
async function transact(mode,work){
  const db=await dbOpen();
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('posts',mode);
      const req=work(tx.objectStore('posts'));
      tx.oncomplete=()=>resolve(req.result);
      tx.onabort=tx.onerror=()=>reject(tx.error||req.error||new Error('Falha ao salvar.'));
    });
  }finally{db.close();}
}
export function createVideoDemo({feed,scroller,player,onPosts,goHome,showToast}){
  const open=document.querySelector('#create-video-demo'),dialog=document.querySelector('#video-demo-editor');
  const form=dialog.querySelector('form'),file=form.elements.video,title=form.elements.title,caption=form.elements.caption;
  const preview=form.querySelector('video'),status=form.querySelector('[role=status]'),publish=form.querySelector('button[type=submit]');
  let owner=null,rows=[],previewUrl='',validFile=null,pending=false,probe=0;
  function notify(message){status.textContent=message;}
  function clearPreview(){
    probe++;validFile=null;publish.disabled=true;preview.pause();preview.removeAttribute('src');preview.load();preview.hidden=true;
    if(previewUrl)URL.revokeObjectURL(previewUrl);
    previewUrl='';
  }
  function clearRows(){
    for(const entry of rows)URL.revokeObjectURL(entry.url);
    rows=[];
  }
  function emit(){onPosts(rows);}
  async function accountChanged(user){
    const next=user?.id??null;
    if(next===owner)return;
    owner=next;
    open.hidden=!owner;
    clearRows();emit();
    if(dialog.open)dialog.close();
    if(!next)return;
    try{
      const items=await transact('readonly',store=>store.index('owner').getAll(next));
      if(owner!==next)return;
      clearRows();
      rows=items.sort((a,b)=>b.created-a.created).map(item=>({...item,url:URL.createObjectURL(item.video)}));
      emit();
    }catch{if(owner===next)showToast('Não deu para abrir os vídeos salvos neste aparelho.');}
  }
  open.addEventListener('click',()=>{
    if(!owner||dialog.open)return;
    player.pause(); for(const item of feed.querySelectorAll('video'))item.pause();
    form.reset();clearPreview();notify('MP4 ou MOV · até 90 s e 50 MB.');
    dialog.showModal();
  });
  dialog.querySelector('[data-close-editor]').addEventListener('click',()=>{if(!pending)dialog.close();});
  dialog.addEventListener('cancel',event=>{if(pending)event.preventDefault();});
  dialog.addEventListener('close',clearPreview);
  file.addEventListener('change',()=>{
    clearPreview();
    const choice=file.files[0],issue=videoIssue(choice);
    if(issue){notify(issue);return;}
    notify('Preparando a prévia…');previewUrl=URL.createObjectURL(choice);
    const selection=previewUrl,key=probe;
    preview.hidden=false;
    const media=document.createElement('video');
    media.preload='metadata';media.playsInline=true;
    const done=(error)=>{
      if(key!==probe)return;
      if(error){clearPreview();notify(error);return;}
      validFile=choice;publish.disabled=false;preview.src=selection;
      notify('Confira a prévia e publique no seu feed de teste.');
    };
    media.addEventListener('loadedmetadata',()=>done(videoIssue(choice,media.duration)),{once:true});
    media.addEventListener('error',()=>done('Não consegui abrir este vídeo. Tente um MP4 exportado em H.264.'),{once:true});
    media.src=selection;
  });
  preview.addEventListener('error',()=>{
    if(previewUrl){clearPreview();notify('Não consegui reproduzir a prévia. Tente um MP4 em H.264.');}
  });
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(!owner||!validFile||pending||!form.reportValidity())return;
    if(!title.value.trim()){notify('Dê um título ao post.');title.focus();return;}
    const item={id:'video-'+crypto.randomUUID(),owner,created:Date.now(),title:title.value.trim(),caption:caption.value.trim(),video:validFile};
    pending=true;publish.disabled=true;file.disabled=true;
    notify('Salvando neste aparelho…');
    try{
      await transact('readwrite',store=>store.add(item));
      if(owner!==item.owner)return;
      rows=[{...item,url:URL.createObjectURL(item.video)},...rows];
      dialog.close();goHome();emit();
      requestAnimationFrame(()=>scroller.scrollTo({top:0,behavior:'instant'}));
      showToast('Vídeo publicado no seu feed de teste.');
    }catch{
      if(owner===item.owner)notify('Não consegui salvar. Libere espaço ou escolha um vídeo menor.');
    }finally{pending=false;file.disabled=false;publish.disabled=!validFile;}
  });
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.intersectionRatio<.55)entry.target.pause();
  },{root:scroller,threshold:.55});
  function attachVideos(){
    observer.disconnect();
    for(const video of feed.querySelectorAll('[data-local-video]')){
      observer.observe(video);
      video.addEventListener('play',()=>{
        player.pause();
        for(const other of feed.querySelectorAll('[data-local-video]'))if(other!==video)other.pause();
      });
    }
  }
  return {accountChanged,attachVideos};
}
