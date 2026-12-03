export async function makePoster(post, index) {
  const slide = post.slides[index];
  if(post.imageOnly){
    const response=await fetch(slide.image);
    if(!response.ok)throw new Error('Imagem indisponível');
    const original=await response.blob();
    return new File([original],post.id+'-'+(index+1)+'.jpeg',{type:original.type||'image/jpeg'});
  }
  const img = slide.image ? new Image() : null;
  if(img){img.src = slide.image;await img.decode();}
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
  if(img){
    const r=slide.crop??{x:0,y:0,w:img.naturalWidth,h:img.naturalHeight};
    const scale=Math.min(1080/r.w,720/r.h);
    ctx.drawImage(img,r.x,r.y,r.w,r.h,(1080-r.w*scale)/2,(720-r.h*scale)/2,r.w*scale,r.h*scale);
  }
  let y=800;
  function draw(rows,font,height) {
    ctx.font=font;ctx.fillStyle='white';
    for(const row of rows){ctx.fillText(row,70,y);y+=height;}
  }
  draw(title,'bold 54px sans-serif',63);y+=18;draw(body,'40px sans-serif',54);
  if(slide.reconstructed)draw(['Imagem reconstituída com IA'],'500 20px sans-serif',28);
  draw(['flip flop  ·  '+(index+1)+' / '+post.slides.length],'bold 28px sans-serif',36);
  const blob = await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if (!blob) throw new Error('Imagem indisponível');
  return new File([blob],post.id+'-'+(index+1)+'.png',{type:'image/png'});
}
