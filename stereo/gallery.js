'use strict';
const characters=[
 ['史詩重裝戰士','The Vanguard','#8c3729','從獅首肩甲轉到背面，看看深紅披風邊緣的金線刺繡。'],
 ['高級訂製服女模','Haute Couture','#354a76','深藍緞面繞過腰際，與象牙白布料交疊。肩上的立體花飾一路延伸到背後。'],
 ['未來人形機器人','The Android','#226470','順著胸甲的藍色光帶，轉到側面看關節如何藏進銀色外殼。'],
 ['冰晶奇幻女王','The Ice Queen','#486586','冰晶從肩頭向外生長。換個角度，裙襬的透明切面會浮出一層淡藍。'],
 ['黑金賽博武士','The Samurai','#80582b','黑色織紋裡藏著金色迴路。轉向另一側，能看見腰間的佩刀與流蘇。'],
 ['星際太空探險家','The Astronaut','#a04c1a','橘色關節襯著白色太空衣。轉過頭盔的弧面，可以看到背後的維生裝置。'],
 ['巴洛克宮廷人偶','The Automaton','#8c554a','從胸前的金色機芯看到層層蕾絲，背面的裙褶像一朵倒掛的玫瑰。'],
 ['翡翠森林花靈','The Botanist','#516932','白色花朵沿著長辮垂下，半透明的葉片交疊成裙襬。'],
 ['深海生物戰甲','The Abyss','#1d6377','頭盔頂端亮著一點橙光。從側面看，深藍鱗甲與背後的呼吸管層層相扣。'],
 ['蒸汽龐克冒險家','The Inventor','#865126','皮革長外套與銅製護腕留著磨痕，背後藏著一整組黃銅渦輪。']
];
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const two=n=>String(n).padStart(2,'0');
const dirs=['front','1','left','3','back','5','right','7'];
const names=['正面','左前方','朝左側面','左後方','背面','右後方','朝右側面','右前方'];
const paths={
 expand:'M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5',
 close:'M5 5l14 14M5 19 19 5',
 play:'M7 4v16l13-8Z',
 pause:'M8 5v14m8-14v14',
 reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
 copy:'M10 13.5a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7-7L11 5.1M14 10.5a5 5 0 0 0-7.1 0l-3 3a5 5 0 1 0 7 7l2-1.6',
 orbit:'M16 7c3.5.7 6 2.4 6 4.5 0 2.8-4.5 5-10 5s-10-2.2-10-5c0-2 2.3-3.7 6-4.5M8 4l3 3-3 3',
 more:'M10 7v6m-3-3h6M15 15l6 6M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
 less:'M7 10h6M15 15l6 6M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
 check:'M4 12l5 5L20 6'
};
const icon=k=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?3:1.65)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const gallery=$('#gallery'), catalog=$('#catalog'), help=$('#help'), placeholder=document.createElement('div');
let enlarged=null,current=0,scrollTick=0;
const entries=[];
const format=k=>k%2===0?names[k]:names[k]+'斜角';
const key=(id,i)=>id+'-'+dirs[i];
const sources=new Set(["05-right","06-left","06-right","07-left","07-right","08-back","08-front","08-left","08-right","09-back","09-front","09-left","09-right","10-back","10-front","10-left","10-right"]);
const asset=(id,k)=>{const file=key(id,k);return 'art/'+file+(sources.has(file)?'.png':'.webp')};
const savedVideos=window.verifiedVideos||{};
function display(e){
 if(!e.inView&&!e.open)return;
 const img=e.frames[e.index];
 if(!img||!img.naturalWidth)return;
 const c=e.canvas, ratio=Math.min(window.devicePixelRatio||1,2.5);
 const w=Math.round(c.clientWidth*ratio),h=Math.round(c.clientHeight*ratio);
 if(!w||!h)return;
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 const g=c.getContext('2d',{alpha:false});
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.fillStyle='#fff';g.fillRect(0,0,w,h);
 const video=e.movie&&e.movie.readyState>=2&&e.movieActive;
 if(video){
  const v=e.movie,s=Math.min(w/v.videoWidth,h/v.videoHeight);
  g.drawImage(v,(w-v.videoWidth*s)/2,(h-v.videoHeight*s)/2,v.videoWidth*s,v.videoHeight*s);
  return
 }
 const [bx,by,bw,bh]=bounds[key(e.id,e.index)];
 const scale=Math.min(h*(e.open ? .96 : .917)/bh,w*.88/bw)*(e.detail?2.06:1);
 const x=(w-scale*bw)/2-scale*bx, y=(e.detail? h*.047:(h-scale*bh)*.48)-scale*by;
 g.drawImage(img,x+e.dx*ratio,y+e.dy*ratio,img.naturalWidth*scale,img.naturalHeight*scale);
}
function load(e,i){
 if(e.frames[i])return;
 const image=new Image();e.frames[i]=image;
 image.decoding='async';image.alt=e.title+'，'+format(i);
 image.onload=()=>{if(i===e.index){display(e);e.box.removeAttribute('aria-busy')}};
 image.onerror=()=>{e.frames[i]=null;if(i===e.index){play(e,false);e.note.textContent='這個角度載入失敗，請點角度重新載入。'}};
 image.src=asset(e.id,i);
}
function prime(e){load(e,e.index);for(let i=0;i<8;i++)if(i!==e.index)load(e,i)}
function turn(e,index,manual=true){
 if(manual)play(e,false);
 e.movieActive=false;
 e.index=(index%8+8)%8;
 e.ticks.forEach((t,k)=>t.setAttribute('aria-pressed',String(k===e.index)));
 e.thumbs.forEach((t,k)=>t.setAttribute('aria-pressed',String(k*2===e.index)));
 e.degree.textContent=(45*e.index)+'°';
 e.canvas.setAttribute('aria-label',e.title+'，'+format(e.index)+'。左右拖曳或使用方向鍵轉向。');
 if(e.inView||e.open)load(e,e.index);display(e);
}
function play(e,flag){
 clearInterval(e.timer); e.timer=null; e.playing=flag;
 e.spin.setAttribute('aria-pressed',String(flag));e.spin.innerHTML=icon(flag?'pause':'play')+'<span>'+(flag?'暫停':e.movie?'播放影片':'自動旋轉')+'</span>';
 if(!flag){if(e.movie)e.movie.pause();return}
 prime(e);
 if(e.movie&&!e.detail){
  e.movieActive=true;
  e.movie.play().then(()=>{function redraw(){if(!e.playing||!e.movieActive)return;display(e);requestAnimationFrame(redraw)}redraw()}).catch(()=>{play(e,false);e.note.textContent='影片暫時無法播放，可左右拖曳觀看各角度。'});
 }else{
  e.timer=setInterval(()=>{if(!document.hidden&&(e.inView||e.open)&&(!enlarged||e.open))turn(e,e.index+1,false)},680);
 }
}
function detail(e,on){
 e.detail=on;e.dx=e.dy=0;
 e.magnify.innerHTML=icon(on?'less':'more')+'<span>'+(on?'全身':'細節')+'</span>';
 e.magnify.setAttribute('aria-label',on?'回到全身':'放大細節，上下拖曳平移');
 e.magnify.setAttribute('aria-pressed',String(on));
 display(e)
}
function openView(e,flag){
 if(flag){
  e.scroll=window.scrollY;placeholder.style.height=e.article.offsetHeight+'px';placeholder.style.marginBottom=getComputedStyle(e.article).marginBottom;
  e.article.before(placeholder);enlarged=e;e.article.setAttribute('role','dialog');e.article.setAttribute('aria-modal','true');
 }else{enlarged=null;placeholder.remove();e.article.removeAttribute('role');e.article.removeAttribute('aria-modal')}
 e.open=flag;e.article.classList.toggle('large',flag);document.body.classList.toggle('zoom',flag);
 $$('header,.welcome,footer,#gallery article').forEach(el=>el.inert=flag&&el!==e.article);
 e.expand.setAttribute('aria-expanded',String(flag));e.expand.setAttribute('aria-label',flag?'關閉放大':'放大觀看');
 e.expand.innerHTML=icon(flag?'close':'expand');
 detail(e,false);e.expand.focus({preventScroll:true});if(!flag)window.scrollTo(0,e.scroll);requestAnimationFrame(()=>display(e))
}
function bind(e){
 const {canvas:c,article:a}=e;
 e.spin.onclick=()=>play(e,!e.playing);
 e.expand.onclick=()=>openView(e,!e.open);
 e.magnify.onclick=()=>{if(e.movieActive)turn(e,e.index);detail(e,!e.detail)};
 $('.reset',a).onclick=()=>{detail(e,false);turn(e,0)};
 const copy=$('.copy',a);
 copy.onclick=async()=>{
  const url=new URL(location.href);url.hash=e.id;
  try{await navigator.clipboard.writeText(url.href);copy.innerHTML=icon('check');e.note.textContent='已複製第'+e.id+'款連結';
   setTimeout(()=>{copy.innerHTML=icon('copy');e.note.textContent=e.defaultNote},2200)}
  catch{window.prompt('複製這款角色的連結',url.href)}
 };
 e.thumbs.forEach((b,k)=>b.onclick=()=>turn(e,k*2));
 e.ticks.forEach((b,k)=>b.onclick=()=>turn(e,k));
 let p=null;
 c.onpointerdown=ev=>{
  if(p||ev.button!==0||!ev.isPrimary)return;
  p={id:ev.pointerId,x:ev.clientX,y:ev.clientY,base:e.index,moved:false,dy:e.dy,dx:e.dx};
  c.setPointerCapture(ev.pointerId);
 };
 c.onpointermove=ev=>{
  if(p?.id!==ev.pointerId)return;
  const x=ev.clientX-p.x,y=ev.clientY-p.y;
  if(!p.moved){
   if(Math.hypot(x,y)<6)return;
   if(!e.open&&ev.pointerType==='touch'&&Math.abs(y)>Math.abs(x)){p=null;return}
   p.moved=true;play(e,false);c.classList.add('dragging')
  }
  if(e.detail){
   e.dy=Math.max(-c.clientHeight*1.02,Math.min(c.clientHeight*.04,p.dy+y));
   e.dx=Math.max(-c.clientWidth*.45,Math.min(c.clientWidth*.45,p.dx+x));display(e);return
  }
  const step=Math.max(33,Math.min(78,c.clientWidth/7));
  const index=p.base-Math.round(x/step);
  if(e.index!==((index%8)+8)%8)turn(e,index,false)
 };
 c.onpointercancel=c.onpointerup=c.onlostpointercapture=ev=>{if(ev.pointerId===p?.id){p=null;c.classList.remove('dragging')}};
 c.onkeydown=ev=>{
  if(!['ArrowLeft','ArrowRight','Home',' '].includes(ev.key))return;
  ev.preventDefault();if(ev.key===' ')e.spin.click();else if(ev.key==='Home')$('.reset',a).click();else turn(e,e.index+(ev.key==='ArrowLeft'?1:-1))
 };
}
const resize=new ResizeObserver(items=>items.forEach(x=>display(x.target.entry)));
const observer=new IntersectionObserver(list=>list.forEach(({target,isIntersecting})=>{
 const e=target.entry;e.inView=isIntersecting;
 if(isIntersecting){prime(e);display(e)}
 else if(!e.open&&e.playing)play(e,false)
}),{rootMargin:'180px 0px'});
characters.forEach(([title,english,color,copy],i)=>{
 const id=two(i+1), a=document.createElement('article');
 a.id=String(i+1);a.setAttribute('aria-label',id+' '+title);a.style.setProperty('--color',color);
 const thumbs=[0,2,4,6].map((k,t)=>'<button class="thumb" aria-label="'+names[k]+'"><img loading="lazy" alt="" src="'+asset(id,k)+'"><span>'+['正面','左側','背面','右側'][t]+'</span></button>').join('');
 const btns=names.map((n,k)=>'<button class="tick" title="'+n+'" aria-label="'+n+'，約'+k*45+'度"></button>').join('');
 const data=savedVideos[id], defaultNote=data?'已驗收旋轉影片 · 拖曳可切回8視角':'8視角輪播 · 每格約45°';
 a.innerHTML='<div class="stage" aria-busy="true"><canvas role="img" tabindex="0"></canvas><span class="index">Nº '+id+'</span><button class="expand" aria-expanded="false" aria-label="放大觀看">'+icon('expand')+'</button></div>'+
 '<div class="detail"><div class="edition" lang="en">'+english.toUpperCase()+'</div><h2>'+title+'</h2><p>'+copy+'</p>'+
 '<div class="angles" role="group" aria-label="主要視角">'+thumbs+'</div><div class="scrub"><div class="angle">'+icon('orbit')+'<span>0°</span></div><div class="ticks" role="group" aria-label="切換觀看角度">'+btns+'</div></div>'+
 '<div class="actions"><button class="spin" aria-pressed="false"></button><button class="reset" aria-label="回正面">'+icon('reset')+'<span>回正面</span></button><button class="zoomDetail" aria-label="放大細節">'+icon('more')+'</button><button class="copy" aria-label="複製第'+id+'款連結" title="複製連結">'+icon('copy')+'</button></div><p class="note" role="status">'+defaultNote+'</p></div>';
 const e={id,title,article:a,box:$('.stage',a),canvas:$('canvas',a),note:$('.note',a),spin:$('.spin',a),expand:$('.expand',a),magnify:$('.zoomDetail',a),degree:$('.angle span',a),thumbs:$$('.thumb',a),ticks:$$('.tick',a),frames:[],index:0,dx:0,dy:0,defaultNote};
 if(data){e.movie=document.createElement('video');e.movie.loop=true;e.movie.muted=true;e.movie.playsInline=true;e.movie.preload='none';e.movie.src=data.src}
 e.canvas.entry=e;entries.push(e);gallery.appendChild(a);
 bind(e);turn(e,0);resize.observe(e.canvas);observer.observe(e.canvas);
 const link=document.createElement('a');link.href='#'+id;link.className='jumpLink';link.innerHTML='<span>'+id+'</span><img loading="lazy" src="'+asset(id,0)+'" alt="">'+title;
 link.onclick=ev=>{ev.preventDefault();catalog.close();if(location.hash!=='#'+id)history.pushState(null,'','#'+id);goToHash()};
 $('nav',catalog).appendChild(link)
});
function goToHash(){
 const n=Number(location.hash.slice(1));
 if(Number.isInteger(n)&&entries[n-1]){entries[n-1].article.scrollIntoView({block:'start'});entries[n-1].canvas.focus({preventScroll:true})}
 else if(location.hash==='#top')window.scrollTo(0,0);
}
function progress(){
 scrollTick=0;if(enlarged)return;
 const line=innerHeight*.42;
 current=entries.reduce((a,b,k)=>b.article.getBoundingClientRect().top<line?k:a,0);
 $('#position').textContent=two(current+1);
 $('#progress').style.transform='scaleX('+Math.min(1,(scrollY+innerHeight)/(document.documentElement.scrollHeight||1))+')';
}
$('#jump').onclick=()=>{
 const links=$$('.jumpLink');links.forEach((el,k)=>el.setAttribute('aria-current',String(k===current)));
 catalog.showModal();links[current].focus({preventScroll:true});catalog.scrollTop=Math.max(0,links[current].offsetTop-140)
};
$('#guide').onclick=()=>help.showModal();
for(const d of [catalog,help]){
 $('.dismiss',d).onclick=()=>d.close();
 d.onclick=ev=>{if(ev.target!==d)return;const r=d.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)d.close()}
}
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&enlarged)openView(enlarged,false)});
window.addEventListener('scroll',()=>{if(!scrollTick)scrollTick=requestAnimationFrame(progress)},{passive:true});
window.addEventListener('hashchange',goToHash);window.addEventListener('popstate',goToHash);
window.addEventListener('resize',progress);
goToHash();progress();
