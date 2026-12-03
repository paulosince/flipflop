import {accessToken} from './auth.js';

const endpoint = 'https://ep-wandering-cell-bdy7o5ks.apirest.c-8.us-east-2.aws.neon.tech/neondb/rest/v1/rpc/';
export async function rpc(name, data = {}) {
  const token = await accessToken();
  if (!token) throw new Error('Entre na sua conta para continuar.');
  const res = await fetch(endpoint + name, {method:'POST',headers:{
    Authorization:'Bearer '+token,'Content-Type':'application/json','Content-Profile':'social','Accept-Profile':'social'
  },body:JSON.stringify(data)});
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.message === 'Conta não encontrada' ? 'Não encontrei uma conta com esse e-mail.' : 'Não foi possível acessar o Flip Flop. Tente novamente.');
  }
  const body = await res.text();
  return body ? JSON.parse(body) : null;
}

async function makePoster(post, index) {
  const slide = post.slides[index];
  const img = new Image(); img.src = slide.image;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  const ctx = canvas.getContext('2d');
  function lines(text,font) {
    ctx.font = font;
    const rows = [''];
    for (const word of text.split(/\s+/)) {
      const last = rows.length - 1;
      const next = (rows[last]+' '+word).trim();
      if (rows[last] && ctx.measureText(next).width > 940) rows.push(word);
      else rows[last] = next;
    }
    return rows;
  }
  const title = lines(slide.title,'bold 54px sans-serif');
  const body = lines(slide.subtitle,'40px sans-serif');
  canvas.height = Math.max(1440,790 + title.length*63 + body.length*54 + 190);
  ctx.fillStyle='#24232a';ctx.fillRect(0,0,canvas.width,canvas.height);
  const scale = Math.min(1080/img.width,720/img.height);
  ctx.drawImage(img,(1080-img.width*scale)/2,(720-img.height*scale)/2,img.width*scale,img.height*scale);
  let y=800;
  function draw(rows,font,height) {
    ctx.font=font;ctx.fillStyle='white';
    for(const row of rows){ctx.fillText(row,70,y);y+=height;}
  }
  draw(title,'bold 54px sans-serif',63);y+=18;draw(body,'40px sans-serif',54);
  draw(['flip flop  ·  '+(index+1)+' / '+post.slides.length],'bold 28px sans-serif',36);
  const blob = await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if (!blob) throw new Error('Imagem indisponível');
  return new File([blob],post.id+'-'+(index+1)+'.png',{type:'image/png'});
}

export function setupSharing({user,login}) {
  const sheet=document.querySelector('#share-sheet'), status=sheet.querySelector('#share-status');
  const form=sheet.querySelector('form'), download=sheet.querySelector('[download]');
  let post, link, file, serial=0;
  function open(item,index) {
    const generation=++serial;
    post=item;file=null;status.textContent='';form.hidden=true;form.reset();download.hidden=true;
    link=new URL(location.pathname,location.origin);link.searchParams.set('post',item.id);link.searchParams.set('pagina',index+1);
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
