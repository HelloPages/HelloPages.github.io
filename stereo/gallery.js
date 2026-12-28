'use strict';
const characters=[
 [
  "30",
  "凌空乾杯",
  "Kick & Splash",
  "c64410",
  "他壓低身體，蹬板飛起，把冰飲直送到鏡頭前。繞到側面，才看清伸直的腿和翻起的橘色板底。",
  "壓低 起跳 送罐 落地"
 ],
 [
  "31",
  "金色爆點",
  "Golden Burst",
  "146241",
  "拉環彈開，金色泡沫捲過罐頂。鏡頭穿過懸停的啤酒花和水珠，繞回正面的麥穗。",
  "冰鎮 拉環 噴發 落下"
 ],
 [
  "14",
  "烈焰回彈",
  "Afterburn",
  "c33610",
  "鞋尖先著地，鏡頭貼著中底往上翻。橘紅鋸齒大底掠過眼前，最後甩出黑色後跟。",
  "觸地 彈起 翻底 收尾"
 ],
 [
  "15",
  "玫瑰引力",
  "Rose Gravity",
  "b03b5f",
  "香水瓶翻過半圈，花瓣沿著玻璃的弧度落下。從瓶底看，金色瓶蓋像泡進了水裡。",
  "正面 側光 倒轉 瓶底"
 ],
 [
  "16",
  "紫電聲場",
  "Ultraviolet",
  "7036ac",
  "紫色聲波從耳罩向外推開。跟著頭帶翻轉，從金屬外殼一路繞到柔軟的耳墊。",
  "起振 音浪 反轉 回旋"
 ],
 [
  "17",
  "翠綠機芯",
  "Escapement",
  "12664d",
  "沿著玫瑰金錶冠繞到透明底蓋，看自動盤掃過機芯，再從側面看錶帶扣合的弧度。",
  "面盤 錶冠 機芯 錶扣"
 ],
 [
  "18",
  "街頭翻踢",
  "Kickflip",
  "6533ae",
  "螢光綠鞋帶先飛起來，紫色高筒鞋在半空翻面。鞋底的同心圓紋路貼近鏡頭，再由鞋尖帶回起跳的瞬間。",
  "起跳 踢翻 迴轉 落下"
 ],
 [
  "19",
  "橘鏡自拍",
  "Solar Glare",
  "aa4708",
  "先把橘色鏡片送到眼前，再推上髮際。模特回眸時，銀色髮辮往後甩，鏡片重新滑回鼻樑。",
  "近拍 推高 回眸 戴上"
 ],
 [
  "20",
  "焦糖漩渦",
  "Caramel Rush",
  "994511",
  "從杯口俯衝下來，跟著冰塊捲進奶茶。焦糖色的浪頭翻過杯緣，珍珠在杯底滾動。",
  "俯視 傾杯 飛濺 回落"
 ],
 [
  "21",
  "青色快門",
  "Film Runner",
  "006565",
  "鏡筒一節節伸向觀眾，再沿著機身繞到背面。膠卷從取景窗旁邊飛過。",
  "機身 伸鏡 機背 膠卷"
 ],
 [
  "22",
  "一抹緋紅",
  "Rouge",
  "b11225",
  "金色管身旋開，鏡頭推近唇膏的斜切面。緋紅顏料隨著管身轉出一道弧線。",
  "開蓋 微距 旋出 顯色"
 ],
 [
  "23",
  "打包山脈",
  "Off Grid",
  "ae4809",
  "背包在空中展開，等高線從袋口湧出。繞到另一側，能看到防撕裂布和每一道束帶。",
  "正面 側袋 展開 背帶"
 ],
 [
  "24",
  "透明玩家",
  "Pixel Pulse",
  "284cc2",
  "鏡頭從透明外殼推到搖桿，粉色像素隨按壓跳起。手把向後翻，露出左右扳機。",
  "正面 搖桿 扳機 回轉"
 ],
 [
  "25",
  "踏水越野",
  "Mud Rush",
  "00634f",
  "先看鞋面上的水珠，再從泥地往上看鞋底。這雙綠色越野鞋著地時，水花和碎石一起彈起。",
  "掠地 防潑水 鞋齒 入水"
 ],
 [
  "26",
  "薄荷浮力",
  "Mint Orbit",
  "167062",
  "兩只耳機躍出充電盒，循著不同軌跡交錯飛行，再各自落回充電槽。",
  "出盒 分離 交會 歸位"
 ],
 [
  "27",
  "桃紅弧線",
  "Pink Swing",
  "b01764",
  "琥珀提把往外甩，金扣隨之彈開。從上方看進包裡，粉色緞帶掠過編織皮革。",
  "提把 鎖扣 內裡 編織"
 ],
 [
  "28",
  "掠風鏡面",
  "Slipstream",
  "992e14",
  "頭盔壓低轉向，橘紅反光沿著鏡面移動。鏡頭越過頂部，貼著碳纖維紋路滑回側面。",
  "迎風 側傾 俯衝 過彎"
 ],
 [
  "29",
  "重力回場",
  "Rebound",
  "b9350c",
  "籃球砸地彈起，橘色碎粒和球一起停在半空。鏡頭穿過碎粒，繞著球走完一圈，時間才繼續。",
  "落地 彈起 近拍 下墜"
 ],
 [
  "01",
  "獅焰重擊",
  "Lionfall",
  "a12e19",
  "重裝戰士雙手舉劍躍起。劍尖砸下，披風還在往上飛，下一刻他已轉身蓄力。",
  "躍起 重擊 轉身 蓄力"
 ],
 [
  "02",
  "緞面迴旋",
  "Blue Current",
  "27498a",
  "舞者迎面跨出一步，拉起象牙白裙襬。深藍緞面在空中捲成浪，金線跟著她的手腕轉向。",
  "探手 飛躍 旋身 後仰"
 ],
 [
  "03",
  "單手風車",
  "Airflare",
  "006e76",
  "一手撐地，雙腿在頭頂交錯。青綠光軌把腳尖繞過的路徑畫在空中。",
  "定格 掃腿 收膝 踢高"
 ],
 [
  "04",
  "冰弧女王",
  "Glacial Arc",
  "345bbe",
  "女王伸手把冰晶推向觀眾，接著仰身。碎冰越過王冠，從背後綻開。",
  "施法 揚手 綻放 仰身"
 ],
 [
  "05",
  "墨斬",
  "Ink Slash",
  "856018",
  "武士壓低重心，刀光貼著地面橫掃。轉身時，墨跡和金光在背後交錯。",
  "拔刀 低掃 旋身 收刀"
 ],
 [
  "06",
  "失重來客",
  "Zero G",
  "bb491a",
  "太空人屈膝側翻，背包噴出短促的橘光。手套伸向鏡頭，繫繩在身後繞出一圈。",
  "伸手 側翻 漂移 轉向"
 ],
 [
  "07",
  "發條舞步",
  "Clockwork",
  "9f4768",
  "瓷偶踮起腳尖，抬腿轉身。玫瑰緞帶穿過金色齒輪，繞回裙襬。",
  "踮腳 抬腿 旋轉 落拍"
 ],
 [
  "08",
  "花弦",
  "Petal Draw",
  "5b6822",
  "花靈在半空拉開弓，髮絲和花瓣向後飛。鏡頭繞過肩膀，迎向箭尖。",
  "躍起 滿弓 繞肩 瞄準"
 ],
 [
  "09",
  "深海破浪",
  "Undertow",
  "11559e",
  "潛水員從藍色漩渦裡探出手，屈膝蹬水。發光水母跟著水流往外散開。",
  "破浪 划水 蹬腿 滑行"
 ],
 [
  "10",
  "蒸汽輪舞",
  "Brass Boost",
  "934612",
  "黃銅輪靴點火，滑手屈膝壓彎，靠雙臂平衡。兩道橘色尾焰在身後交錯。",
  "起跑 壓彎 加速 換腳"
 ],
 [
  "11",
  "雷鼓手・轟",
  "Thunder Roll",
  "1637b6",
  "鼓棒迎面劈下，鼓皮迸出一道閃電。鼓手踩著節拍騰空轉身，落地再擊。",
  "出棒 擊鼓 騰空 追拍"
 ],
 [
  "12",
  "紅線偶師・綾",
  "Fox Trick",
  "b41023",
  "綾對鏡頭眨了眨眼，指尖一挑，紙狐狸翻過肩頭。她笑著攤開手，接住落下的小狐狸。",
  "眨眼 挑線 回眸 接住"
 ],
 [
  "13",
  "馭鯉浪人・潮",
  "Tide Rider",
  "176481",
  "機械鯉魚抬頭衝出浪尖，浪人撐開紅傘。鏡頭繞到尾鰭後方，再跟著他俯衝入水。",
  "衝浪 撐傘 擺尾 俯衝"
 ]
];
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const two=n=>String(n).padStart(2,'0');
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
const asset=(id,freeze=true)=>(freeze?'frozen/':'acts/')+id+'.webp';
const freezeLabels=['視角一','視角二','視角三','視角四'];
function setSheet(e,freeze){
 e.freeze=freeze;
 e.names=freeze?freezeLabels:e.moments;
 e.sheet=null;
 e.box.setAttribute('aria-busy','true');
 e.thumbs.forEach((t,k)=>{$('span',t).textContent=e.names[k];t.setAttribute('aria-label',e.names[k]);e.ticks[k].title=e.names[k];e.ticks[k].setAttribute('aria-label',e.names[k])});
 e.defaultNote=(freeze?'定格視角':'動作分鏡')+' · 左右拖曳切換畫面';
 $$('.mode',e.article).forEach((t,k)=>t.setAttribute('aria-pressed',String(freeze===(k===0))));
 detail(e,false);turn(e,0);
}
const format=(e,k)=>e.names[k];
const savedVideos=window.verifiedVideos||{};
const clipTests={'29':{src:'videos/rebound-test.mp4',master:'videos/rebound-4k60.mp4',test:true},'31':{src:'videos/golden-test.mp4',master:'videos/golden-4k60.mp4',test:true}};
function quad(img,k){
 const w=img.naturalWidth,h=img.naturalHeight,a=w>>1,b=h>>1;
 const x=k%2?a:0,y=k>=2?b:0;
 return [x+2,y+2,(x?w-a:a)-4,(y?h-b:b)-4]
}
function miniature(c,img,k){
 const [x,y,w,h]=quad(img,k);
 c.width=Math.round(180*w/h);c.height=180;
 c.getContext('2d').drawImage(img,x,y,w,h,0,0,c.width,c.height)
}
function display(e){
 if(!e.inView&&!e.open)return;
 const img=e.sheet;
 if((!img||!img.naturalWidth)&&!(e.movie&&e.movie.readyState>=2&&e.movieActive))return;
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
 const [bx,by,bw,bh]=quad(img,e.index);
 const scale=Math.min(h*(e.open ? .975 : .94)/bh,w*.94/bw)*(e.detail?1.86:1);
 const sw=bw*scale,sh=bh*scale;
 const x=(w-sw)/2+e.dx*ratio, y=(e.detail?h*.02:(h-sh)/2)+e.dy*ratio;
 g.drawImage(img,bx,by,bw,bh,x,y,sw,sh)
}
function prime(e){
 if(e.sheet)return;
 const img=e.sheet=new Image();img.decoding='async';
 img.onload=()=>{if(img!==e.sheet)return;display(e);e.box.removeAttribute('aria-busy');e.thumbs.forEach((t,k)=>miniature($('canvas',t),img,k))};
 img.onerror=()=>{if(img!==e.sheet)return;e.sheet=null;if(e.movie&&e.movieActive)return;play(e,false);e.note.textContent='網路暫時沒回應，請點選分鏡重試。'};
 img.src=asset(e.id,e.freeze);
}
function turn(e,index,manual=true){
 if(manual){e.manual=true;play(e,false)}
 e.movieActive=false;e.note.textContent=e.defaultNote;
 e.index=(index%4+4)%4;
 e.ticks.forEach((t,k)=>t.setAttribute('aria-pressed',String(k===e.index)));
 e.thumbs.forEach((t,k)=>t.setAttribute('aria-pressed',String(k===e.index)));
 e.degree.textContent=format(e,e.index);
 e.canvas.setAttribute('aria-label',e.title+'，'+format(e,e.index)+'。左右拖曳或使用方向鍵轉向。');
 if(e.inView||e.open)prime(e);display(e);
}
function play(e,flag){
 clearInterval(e.timer); e.timer=null; e.playing=flag;
 e.spin.setAttribute('aria-pressed',String(flag));e.spin.innerHTML=icon(flag?'pause':'play')+'<span>'+(flag?'暫停':e.movie?'播放影片':e.freeze?'輪播視角':'輪播分鏡')+'</span>';
 if(!flag){if(e.movie)e.movie.pause();if(e.movieActive)e.note.textContent='已暫停 · 拖曳可看分鏡';return}
 prime(e);
 if(e.movie&&!e.detail){
  e.movieActive=true;e.degree.textContent='分鏡';[...e.ticks,...e.thumbs].forEach(b=>b.setAttribute('aria-pressed','false'));e.note.textContent=e.test?'播放中 · 子彈時間測試片':'播放中 · 動作影片';
  const seq=e.seq=(e.seq||0)+1;e.movie.play().then(()=>{function redraw(){if(seq!==e.seq||!e.playing||!e.movieActive)return;display(e);requestAnimationFrame(redraw)}redraw()}).catch(()=>{if(!e.playing||seq!==e.seq)return;play(e,false);e.movieActive=false;e.note.textContent='影片暫時無法播放，可左右拖曳觀看分鏡。'});
 }else{
  e.timer=setInterval(()=>{if(!document.hidden&&(e.inView||e.open)&&(!enlarged||e.open))turn(e,e.index+1,false)},1050);
 }
}
function detail(e,on){
 e.detail=on;e.dx=e.dy=0;
 e.magnify.innerHTML=icon(on?'less':'more')+'<span>'+(on?'全圖':'細節')+'</span>';
 e.magnify.setAttribute('aria-label',on?'回到全圖':'放大細節，上下拖曳平移');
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
 e.spin.onclick=()=>{e.manual=true;if(e.movie&&e.detail)detail(e,false);play(e,!e.playing)};
 e.expand.onclick=()=>openView(e,!e.open);
 e.magnify.onclick=()=>{if(e.movieActive)turn(e,e.index);detail(e,!e.detail)};
 $('.reset',a).onclick=()=>{detail(e,false);turn(e,0)};
 const copy=$('.copy',a);
 copy.onclick=async()=>{
  const url=new URL(location.href);url.hash=e.id;
  try{await navigator.clipboard.writeText(url.href);copy.innerHTML=icon('check');e.note.textContent='已複製第'+e.id+'款連結';
   setTimeout(()=>{copy.innerHTML=icon('copy');e.note.textContent=e.defaultNote},2200)}
  catch{window.prompt('複製這款作品的連結',url.href)}
 };
 e.thumbs.forEach((b,k)=>b.onclick=()=>turn(e,k));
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
   p.moved=true;e.manual=true;play(e,false);c.classList.add('dragging')
  }
  if(e.detail){
   e.dy=Math.max(-c.clientHeight*1.02,Math.min(c.clientHeight*.04,p.dy+y));
   e.dx=Math.max(-c.clientWidth*.45,Math.min(c.clientWidth*.45,p.dx+x));display(e);return
  }
  const step=Math.max(33,Math.min(78,c.clientWidth/7));
  const index=p.base-Math.round(x/step);
  if(e.index!==((index%4)+4)%4)turn(e,index,false)
 };
 c.onpointercancel=c.onpointerup=c.onlostpointercapture=ev=>{if(ev.pointerId===p?.id){p=null;c.classList.remove('dragging')}};
 c.onkeydown=ev=>{
  if(!['ArrowLeft','ArrowRight','Home',' '].includes(ev.key))return;
  ev.preventDefault();if(ev.key===' ')e.spin.click();else if(ev.key==='Home')$('.reset',a).click();else turn(e,e.index+(ev.key==='ArrowLeft'?1:-1))
 };
}
const resize=new ResizeObserver(items=>items.forEach(x=>display(x.target.entry)));
const autoplay=new IntersectionObserver(list=>list.forEach(({target,intersectionRatio})=>{
 const e=target.entry;if(!e.movie||e.manual||e.open||enlarged)return;
 if(intersectionRatio>=.52&&!matchMedia('(prefers-reduced-motion: reduce)').matches){if(!e.playing)play(e,true)}
 else if(e.playing)play(e,false)
}),{threshold:[0,.52]});
const observer=new IntersectionObserver(list=>list.forEach(({target,isIntersecting})=>{
 const e=target.entry;e.inView=isIntersecting;
 if(isIntersecting){prime(e);display(e)}
 else if(!e.open){
  if(e.playing)play(e,false);
  e.canvas.width=1;e.canvas.height=1;
 }
}),{rootMargin:'180px 0px'});
characters.forEach(([id,title,english,color,copy,labels],i)=>{
 const a=document.createElement('article'), names=freezeLabels;
 a.id=id;a.setAttribute('aria-label',id+' '+title);a.style.setProperty('--color','#'+color);
 const thumbs=names.map(n=>'<button class="thumb" aria-label="'+n+'"><canvas aria-hidden="true"></canvas><span>'+n+'</span></button>').join('');
 const btns=names.map((n,k)=>'<button class="tick" title="'+n+'" aria-label="分鏡'+(k+1)+'，'+n+'"></button>').join('');
 const data=savedVideos[id]||clipTests[id], defaultNote=data?(data.test?'子彈時間測試片 · 拖曳可看分鏡':'動作影片 · 拖曳可看分鏡') :'定格視角 · 左右拖曳切換畫面';
 a.innerHTML='<div class="stage" aria-busy="true"><canvas role="img" tabindex="0"></canvas><span class="index">Nº '+id+'</span><button class="expand" aria-expanded="false" aria-label="放大觀看">'+icon('expand')+'</button></div>'+
 '<div class="detail"><div class="edition" lang="en">'+english.toUpperCase()+'</div><h2>'+title+'</h2><p>'+copy+'</p>'+
 '<div class="modes" role="group" aria-label="選擇分鏡"><button class="mode" aria-pressed="true">定格視角</button><button class="mode" aria-pressed="false">動作分鏡</button><a class="alpha" href="'+asset(id)+'" download="freeze-'+id+'.webp" title="下載四格透明WebP">透明圖 ↓</a></div>'+
 '<div class="angles" role="group" aria-label="四格動作分鏡">'+thumbs+'</div><div class="scrub"><div class="angle">'+icon('orbit')+'<span>0°</span></div><div class="ticks" role="group" aria-label="切換分鏡">'+btns+'</div></div>'+
 '<div class="actions"><button class="spin" aria-pressed="false"></button><button class="reset" aria-label="第一格">'+icon('reset')+'<span>第一格</span></button><button class="zoomDetail" aria-label="放大細節">'+icon('more')+'</button><button class="copy" aria-label="複製第'+id+'款連結" title="複製連結">'+icon('copy')+'</button></div><p class="note" role="status">'+defaultNote+'</p></div>';
 const e={id,title,names,freeze:true,moments:labels.split(' '),test:data?.test,article:a,box:$('.stage',a),canvas:$('canvas',a),note:$('.note',a),spin:$('.spin',a),expand:$('.expand',a),magnify:$('.zoomDetail',a),degree:$('.angle span',a),thumbs:$$('.thumb',a),ticks:$$('.tick',a),frames:[],index:0,dx:0,dy:0,defaultNote};
 if(data){e.movie=document.createElement('video');e.movie.loop=true;e.movie.muted=true;e.movie.playsInline=true;e.movie.setAttribute("muted","");e.movie.preload='none';e.movie.src=data.src}
 if(data){
  const bar=document.createElement('div');
  bar.className='timeline';
  bar.innerHTML='<span>影片</span><input aria-label="第'+id+'款影片時間軸" type="range" min="0" max="1000" step="1" value="0"><output>0.00s</output>';
  $('.scrub',a).after(bar);
  const input=$('input',bar), video=e.movie, readout=$('output',bar);
  video.onloadedmetadata=()=>{if(e.startSeek!=null){video.currentTime=e.startSeek*video.duration;e.startSeek=null}};
  video.onseeked=()=>{if(e.movieActive)display(e)};
  video.ontimeupdate=()=>{if(video.seeking||!video.duration)return;input.value=String(Math.round(1000*video.currentTime/video.duration));readout.textContent=video.currentTime.toFixed(2)+'s'};
  input.oninput=()=>{
   e.manual=true;play(e,false);detail(e,false);e.movieActive=true;
   [...e.ticks,...e.thumbs].forEach(b=>b.setAttribute('aria-pressed','false'));
   e.degree.textContent='分鏡';
   const frac=Math.min(.998,Number(input.value)/1000);
   if(video.readyState<1){e.startSeek=frac;video.preload='auto';if(video.networkState===0||video.networkState===1)video.load()}
   else{video.currentTime=frac*video.duration;readout.textContent=video.currentTime.toFixed(2)+'s'}
   e.note.textContent='已暫停 · 拖動時間軸看每個角度';
  };
 }
 if(data?.test){
  const button=document.createElement('button');
  button.className='download';button.textContent='下載4K60測試片 ↓';
  const file=data.master.split('/')[1].split('-')[0];
  const [n,bytes,digest]=({"golden": [21, 16413192, "d7d816a92fd8f84f21076d7cb382e396d9c29b84660e5ad3ec08ffc5fe7fa235"], "rebound": [26, 20205811, "f86a2e724bd4a8321b25567ca781abb6fe80804d04341211a838c710f54cd693"]})[file];
  button.onclick=async()=>{
   if(button.disabled)return;
   button.disabled=true;
   button.textContent='準備下載…';
   const parts=new Array(n);
   let k=0,done=0,failed=false;
   async function receive(){
    while(k<n&&!failed){
     const i=k++;
     for(let trial=0;trial<3;trial++){
      try{
       const r=await fetch('videos/uhd/'+file+'-'+two(i)+'.bin',{cache:trial?'reload':'default'});
       if(!r.ok)throw Error('download');
       const part=await r.arrayBuffer();
       if(part.byteLength!==Math.min(790000,bytes-i*790000))throw Error('length');
       parts[i]=part;done+=part.byteLength;
       if(!failed)button.textContent='下載中 '+Math.floor(100*done/bytes)+'%';
       break
      }catch(err){if(trial===2)throw err}
     }
    }
   }
   try{
    await Promise.all([receive(),receive(),receive()]);
    const video=new Blob(parts,{type:'video/mp4'});
    if(video.size!==bytes)throw Error('length');
    if(crypto.subtle){
     const check=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await video.arrayBuffer()))).map(v=>v.toString(16).padStart(2,'0')).join('');
     if(check!==digest)throw Error('integrity')
    }
    const fileURL=URL.createObjectURL(video);
    const save=document.createElement('a');
    save.download=file+'-2160x3840-60fps.mp4';save.href=fileURL;
    document.body.appendChild(save);save.click();save.remove();
    setTimeout(()=>URL.revokeObjectURL(fileURL),90000);
    button.textContent='再次下載4K60 ↓'
   }catch(err){failed=true;button.textContent='重試下載4K60 ↓'}
   finally{button.disabled=false}
  };
  $('.detail',a).appendChild(button);
 }
 e.canvas.entry=e;entries.push(e);gallery.appendChild(a);
 $$('.mode',a).forEach((t,k)=>t.onclick=()=>setSheet(e,k===0));bind(e);turn(e,0);e.manual=false;resize.observe(e.canvas);observer.observe(e.canvas);if(data)autoplay.observe(e.canvas);
 const link=document.createElement('a');link.href='#'+id;link.className='jumpLink';link.innerHTML='<span>'+id+'</span><span class="catArt" data-file="'+asset(id)+'"></span>'+title+(data?'<small>影片</small>':'');
 link.onclick=ev=>{ev.preventDefault();catalog.close();if(location.hash!=='#'+id)history.pushState(null,'','#'+id);goToHash()};
 $('nav',catalog).appendChild(link)
});
function goToHash(){
 const n=entries.findIndex(e=>e.id===two(Number(location.hash.slice(1))))+1;
 if(Number.isInteger(n)&&entries[n-1]){entries[n-1].article.scrollIntoView({block:'start'});entries[n-1].canvas.focus({preventScroll:true})}
 else if(location.hash==='#top')window.scrollTo(0,0);
}
function progress(){
 scrollTick=0;if(enlarged)return;
 const line=innerHeight*.42;
 current=entries.reduce((a,b,k)=>b.article.getBoundingClientRect().top<line?k:a,0);
 $('#position').textContent=entries[current].id;
 $('#progress').style.transform='scaleX('+Math.min(1,(scrollY+innerHeight)/(document.documentElement.scrollHeight||1))+')';
}
$('#jump').onclick=()=>{
 const links=$$('.jumpLink');links.forEach((el,k)=>el.setAttribute('aria-current',String(k===current)));
 $$('.catArt',catalog).forEach(x=>x.style.backgroundImage='url('+x.dataset.file+')');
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
const published=entries.filter(e=>e.movie);
const films=$('#films');
films.href='#'+published[0]?.id;
films.hidden=!published.length;
films.textContent='看影片 '+published.length;
if(published.length>1)published.forEach((e,i)=>{
 const next=published[(i+1)%published.length];
 const link=document.createElement('a');
 link.className='nextFilm';link.href='#'+next.id;
 link.textContent='下一支 #'+next.id+' →';
 $('.detail',e.article).appendChild(link);
});
goToHash();progress();
