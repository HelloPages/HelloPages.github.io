import {createOptics} from './optics.js';
import {drawKoi,prepareKoi} from './koi.js';
const max=Math.max,min=Math.min;
export const clamp=(x,a=0,b=1)=>max(a,min(x,b));
export const rect=a=>a&&({x:a[0],y:a[1],w:a[2],h:a[3]});
export function intersect(a,b={x:0,y:0,w:1,h:1}){
 if(!a)return null;let x=max(a.x,b.x),y=max(a.y,b.y),w=min(a.x+a.w,b.x+b.w)-x,h=min(a.y+a.h,b.y+b.h)-y;
 return w>0&&h>0?{x,y,w,h}:null;
}
const make=()=>document.createElement('canvas');
export function normalizedCrop(item,settings,w,h){
 const s=settings, ratio=item.width/item.height, d=w/h, scale=s.zoom/100;
 const bw=max(ratio/d,1)*scale, bh=max(d/ratio,1)*scale;
 let [fx,fy]=item.focus||[.5,.5];
 let prefX=.5,prefY=clamp(fy,.33,.56);
 // Leave a band of open water beside the subject when a landscape is cropped.
 if(item.water&&item.effect!=='koi'&&bw>1.15){
   const left=item.water[0]+item.water[2]*.5<fx;
   prefX=left?.715:.285;
 }
 for(const z of s.zones){
   if(z.w>.7){if(z.y<.01)prefY=max(prefY,z.h+(1-z.h)*.28);else prefY=min(prefY,z.y*.48)}
   if(z.h>.7){if(z.x<.01)prefX=max(prefX,z.w+(1-z.w)*.5);else prefX=min(prefX,z.x*.5)}
 }
 const x=clamp(prefX-bw*fx+s.dx,min(0,1-bw),max(0,1-bw)),y=clamp(prefY-bh*fy+s.dy,min(0,1-bh),max(0,1-bh));
 return {x,y,w:bw,h:bh};
}
export function project(r,b){
 if(!r)return null;return intersect({x:b.x+r.x*b.w,y:b.y+r.y*b.h,w:r.w*b.w,h:r.h*b.h});
}
export function toImage(r,b){
 return intersect({x:(r.x-b.x)/b.w,y:(r.y-b.y)/b.h,w:r.w/b.w,h:r.h/b.h});
}
export function geometry(item,s,w,h){
 const crop=normalizedCrop(item,s,w,h);
 const face=project(Array.isArray(s.face)?rect(s.face):s.face||rect(item.face),crop);
 const water=project(Array.isArray(s.water)?rect(s.water):s.water||rect(item.water),crop);
 const protect=[face,...s.zones].filter(Boolean);
 return {crop,face,water,protect};
}
export async function loadPicture(url){
 const im=new Image();im.decoding='async';im.src=url;
 try{await im.decode()}catch{throw Error('無法載入原圖，請確認連線或檔案格式')}
 return im;
}
function size(el,w,h){if(el.width!==w)el.width=w;if(el.height!==h)el.height=h;return el.getContext('2d',{alpha:false})}
function feather(g,z,w,h,k){
 const x=z.x*w,y=z.y*h,r=z.w*w,b=z.h*h,fade=min(w,h)*.07;
 g.save();g.filter='blur('+Math.max(2,Math.round(fade*.6))+'px)';
 g.fillStyle='rgba(0,0,0,'+k+')';g.fillRect(x-(x<2?fade*2:0),y-(y<2?fade*2:0),r+(x<2?fade*2:0)+(x+r>w-2?fade*2:0),b+(y<2?fade*2:0)+(y+b>h-2?fade*2:0));g.restore();
}
// Contrast-limited unsharp mask. Only run after resampling a final image, never per frame.
function enhance(g,w,h,amount){
 if(!amount||min(w,h)<400)return;
 const pixels=g.getImageData(0,0,w,h), d=pixels.data, buf=new Uint8ClampedArray(w*12);
 const row=w*4;buf.set(d.subarray(0,row*2));
 for(let y=1;y<h-1;y++){
  const prev=((y-1)%3)*row,cur=(y%3)*row,next=((y+1)%3)*row;
  buf.set(d.subarray((y+1)*row,(y+2)*row),next);
  for(let x=4;x<row-4;x+=4)for(let c=x;c<x+3;c++){
   const v=buf[cur+c],edge=v-(buf[cur+c-4]+buf[cur+c+4]+buf[prev+c]+buf[next+c])*.25;
   d[y*row+c]=v+amount*clamp(edge,-13,13);
  }
 }
 g.putImageData(pixels,0,0);
}
// Knock the face out of the artwork-softening mask before applying it.
// The inner cutout is fully opaque and includes every pixel in the face box.
// The feather only extends outwards. Keep the original effect exclusions.
function protectFace(m,face,w,h){
 const x=Math.floor(face.x*w),y=Math.floor(face.y*h);
 const right=Math.ceil((face.x+face.w)*w),bottom=Math.ceil((face.y+face.h)*h);
 const pad=Math.max(2,Math.round(min(w,h)*.022));
 m.save();
 m.globalCompositeOperation='destination-out';
 m.fillStyle='#000';
 m.filter='blur('+Math.max(1,Math.round(pad*.56))+'px)';
 m.fillRect(x-pad,y-pad,right-x+pad*2,bottom-y+pad*2);
 m.filter='none';
 m.fillRect(x-1,y-1,right-x+2,bottom-y+2);
 m.restore();
}
function reserve(g,w,h,zones,s,face){
 if(!zones.length||s.softness===0)return;
 const temp=make(),mask=make(),k=s.softness/100;
 temp.width=mask.width=w;temp.height=mask.height=h;
 const m=mask.getContext('2d'),t=temp.getContext('2d');
 for(const r of zones){
   const overlap=face&&intersect(r,face);
   if(overlap&&overlap.w*overlap.h>=.8*r.w*r.h)continue;
   feather(m,r,w,h,min(1,k*1.5));
 }
 if(face)protectFace(m,face,w,h);
 const margin=Math.ceil(min(w,h)*.05);
 t.filter='blur('+Math.max(2,Math.round(margin*.42*k))+'px)';
 t.drawImage(g.canvas,-margin,-margin,w+margin*2,h+margin*2);
 t.filter='none';t.fillStyle='rgba(4,10,19,'+(.59*k)+')';t.fillRect(0,0,w,h);
 t.globalCompositeOperation='destination-in';t.drawImage(mask,0,0);g.drawImage(temp,0,0);
 mask.width=temp.width=1;
}
export function createScene(canvas){
 const optics=createOptics(),base=make(),output=canvas.getContext('2d',{alpha:false});let revision=0,geo;
 let item,settings,img;
 function compose(it,s,picture,w,h,quality=false){
   item=it;settings=s;img=picture;
   size(canvas,w,h);const g=size(base,w,h);geo=geometry(it,s,w,h);revision++;
   const b=geo.crop;const x=b.x*w,y=b.y*h,bw=b.w*w,bh=b.h*h;
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.fillStyle='#101622';g.fillRect(0,0,w,h);
   if(b.w<1||b.h<1){
    const f=max(w/item.width,h/item.height)*1.24;
    g.save();g.filter='blur('+Math.round(min(w,h)*.045)+'px) brightness(58%)';
    g.drawImage(img,(w-item.width*f)/2,(h-item.height*f)/2,item.width*f,item.height*f);g.restore();
   }
   g.drawImage(img,x,y,bw,bh);
   if(quality)enhance(g,w,h,s.detail/85);
   reserve(g,w,h,s.zones,s,geo.face);
   if(s.effect==='koi')prepareKoi().catch(()=>{});
   return geo;
 }
 function draw(time){
   if(!item)return;const s=settings;
   const water=geo.water,effect=s.effect;
   const useFX=effect!=='none'&&s.strength>0&&(!['koi','sea','pond'].includes(effect)||water);
   const opts={effect,time,strength:s.strength/100,revision,water,protect:geo.protect};
   const image=useFX?optics.render(base,opts):base;
   output.drawImage(image,0,0);
   if(effect==='koi'&&water&&useFX)drawKoi(output,opts);
 }
 return {compose,draw,destroy(){optics.destroy();base.width=1;item=img=null}};
}
