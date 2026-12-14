// Adapted from ONE V8 PhotoLibrary: rasterize JPEG/PNG/WebP before upload.
export async function prepareLibraryPhoto(file:File):Promise<File>{
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>16000000)throw Error('JPEG, PNG ou WebP de moins de 16 Mo requis.');
 const photo=await createImageBitmap(file).catch(()=>{throw Error('Image illisible.')});
 try{
  const canvas=document.createElement('canvas'),scale=Math.min(1,2200/Math.max(photo.width,photo.height));
  canvas.width=Math.max(1,Math.round(photo.width*scale));canvas.height=Math.max(1,Math.round(photo.height*scale));
  const ctx=canvas.getContext('2d');if(!ctx)throw Error('Préparation des images indisponible.');
  ctx.drawImage(photo,0,0,canvas.width,canvas.height);
  for(const quality of [.9,.8,.7,.6,.5,.4]){
   const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/webp',quality));
   if(blob?.type==='image/webp'&&blob.size>0&&blob.size<=1500000)return new File([blob],file.name.replace(/\.[^.]+$/,'')+'.webp',{type:'image/webp'});
  }
  throw Error('Impossible de compresser cette image. Choisissez une photo plus petite.');
 }finally{photo.close()}
}
