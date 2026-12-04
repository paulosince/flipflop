import {rpc} from '../storage/rpc.js';
import {makePoster} from '../media/poster.js';
export function setupSharing({user,login}) {
  const sheet=document.querySelector('#share-sheet'), status=sheet.querySelector('#share-status');
  const form=sheet.querySelector('form'), download=sheet.querySelector('[download]');
  let post, link, file, serial=0;
  function open(item,index,{reading=false}={}) {
    const generation=++serial;
    post=item;file=null;status.textContent='';form.hidden=true;form.reset();download.hidden=true;
    link=new URL(location.pathname,location.origin);link.searchParams.set('post',item.id);link.searchParams.set('pagina',index+1);
    if(reading)link.searchParams.set('leitura','1');
    sheet.querySelector('#share-post-title').textContent=item.slides[index].title;
    sheet.querySelector('[data-destination="whatsapp"]').href='https://wa.me/?text='+encodeURIComponent(item.slides[index].title+' '+link.href);
    sheet.querySelector('[data-destination="facebook"]').href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(link.href);
    const targets=sheet.querySelectorAll('[data-destination="instagram"],[data-destination="tiktok"]');
    targets.forEach(b=>b.disabled=true);
    sheet.showModal();
    makePoster(item,index).then(result=>{
      if(generation!==serial)return;
      file=result;download.href=URL.createObjectURL(file);download.download=file.name;
    }).catch(()=>{}).finally(()=>{if(generation===serial)targets.forEach(b=>b.disabled=false);});
  }
  sheet.addEventListener('close',()=>{serial++;if(download.hasAttribute('href'))URL.revokeObjectURL(download.href);download.removeAttribute('href');});
  sheet.querySelector('[data-close]').onclick=()=>sheet.close();
  sheet.addEventListener('click',async e=>{
    const dest=e.target.closest('[data-destination]')?.dataset.destination;
    if(!dest)return;
    form.hidden=true;download.hidden=true;status.textContent='';
    if(dest==='internal'){
      if(!user()){sheet.close();login();return;}
      form.hidden=false;form.elements.email.focus();
    } else if(dest==='copy'){
      try{await navigator.clipboard.writeText(link.href);status.textContent='Link copiado.';}catch{status.textContent=link.href;}
    } else if(dest==='instagram'||dest==='tiktok'){
      const name=dest==='instagram'?'Instagram':'TikTok';
      if(!file){status.textContent='A imagem está indisponível. Você pode copiar o link.';return;}
      download.hidden=false;
      status.textContent='Escolha '+name+' na folha de compartilhamento ou salve a imagem para publicar pelo aplicativo.';
      try{if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});}catch(err){if(err.name!=='AbortError')status.textContent='Salve a imagem e abra o '+name+' para publicar.';}
    }
  });
  form.onsubmit=async e=>{
    e.preventDefault();const generation=serial, button=form.querySelector('button');button.disabled=true;
    try{await rpc('send_post',{post:post.id,address:form.elements.email.value});if(generation===serial){form.hidden=true;status.textContent='Post compartilhado em Mensagens.';}}
    catch(err){if(generation===serial)status.textContent=err.message;}
    finally{button.disabled=false;}
  };
  return open;
}
