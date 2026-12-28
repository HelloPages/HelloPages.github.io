import {icon} from './lib/icons.js';
import {createScene,loadPicture,clamp,rect,geometry,toImage,intersect} from './lib/compositor.js';
import {styles,effects,compose,dimensions} from './lib/plan.js';
import {prepareKoi} from './lib/koi.js';
import {works,favorites,saveFavorites} from './lib/storage.js';
const standalone=document.documentElement.dataset.host==='pages';
const asset=path=>new URL(path.replace(/^\//,''),import.meta.url).href;
const $=id=>document.getElementById(id), all=q=>[...document.querySelectorAll(q)], round=Math.round, min=Math.min,max=Math.max;
const escape=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const cta=(s,act,active=false)=>{const b=document.createElement('button');b.textContent=s;b.onclick=act;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));return b};
const gallery=$('gallery'),studio=$('studio'),sheet=$('sheet'),heart=icon('heart'),likes=favorites();
let data=[],local=[],section='home',filter='全部',take=15,hi=0,active=true,hero=null,heroImage=null,heroTimer=0,visible=true,heroSeq=0;
let cur,s,pic,tab,playing=true,drawMode='',press,geo,exporting=false,rev=0,nowSec=0,toastTimer=0,storedId=null,generated=null;
let currentWork=null,edited=false,autoFit=false,confirmedPond=false,controller,assetURL,videoImport=null;
const scene=createScene($('art')),banner=createScene($('heroArt'));
const titles={home:'探索圖庫',favorites:'我的收藏',works:'我的作品',ai:'AI創作'};
const navs=[['home','home'],['favorites','heart'],['works','folder'],['ai','spark']];
all('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
all('nav').forEach(n=>n.innerHTML=navs.map(([k,v])=>'<button data-go="'+k+'">'+icon(v)+titles[k]+'</button>').join(''));
function say(msg,time=3300){clearTimeout(toastTimer);const el=$('toast');(sheet.open?sheet:studio.open?studio:document.body).append(el);el.textContent=msg;el.hidden=false;toastTimer=setTimeout(()=>el.hidden=true,time)}
function modal(title,html){$('sheetTitle').textContent=title;$('sheetBody').innerHTML=html;if(!sheet.open)sheet.showModal()}
$('close').onclick=()=>sheet.close();sheet.onclose=()=>{controller?.abort();$('sheetBody').replaceChildren();if(assetURL){URL.revokeObjectURL(assetURL);assetURL=null}};
const defaults=()=>({zoom:100,dx:0,dy:0,detail:40,softness:67,strength:84,zones:[],face:null,water:null});
const feature=[37,110,60,1,41];
const featuredOrder=[1,24,110,29,38,59,78,105,99,284,60,20,5,37,14,40,113,41,13,75,34,25,55,17,36,58];
const selection=()=>data.find(x=>x.id===feature[hi]);
function liked(b,id){const on=likes.has(id);b.classList.toggle('liked',on);b.innerHTML=on?icon('heart',true):heart;b.setAttribute('aria-label',on?'取消收藏':'收藏');b.ariaPressed=String(on);b.onclick=()=>{on?likes.delete(id):likes.add(id);saveFavorites(likes);liked(b,id);if(id===hero?.id&&b!==$('heroSave'))liked($('heroSave'),id);if(section==='favorites'||b===$('heroSave'))cards();say(on?'已取消收藏':'已加入我的收藏',1600)}}
function paintHero(){
 if(!heroImage||!hero||$('hero').hidden)return;
 const box=$('hero').getBoundingClientRect(),w=round(min(1560,box.width*min(2,devicePixelRatio))),h=round(w*box.height/box.width);
 if(!w||!h)return;
 const state={...defaults(),effect:hero.effect,strength:91};
 if(hero.id===1){state.dy=.06;state.zoom=102}
 const b=geometry(hero,state,w,h).crop;
 if(b.w>1.02&&hero.id!==1)state.dx=(w/h>1.2?.72:.62)-.5;
 if(hero.id===110&&b.w>1.02)state.dx=-.14;
 if(b.h>1.02&&hero.id!==1)state.dy=(.39-clamp(hero.focus[1],.33,.56));
 banner.compose(hero,state,heroImage,w,h);banner.draw(heroTimer);
}
async function featureAt(i){
 hi=(i+feature.length)%feature.length;
 const entry=selection(),serial=++heroSeq;
 try{
   const image=await loadPicture(entry.thumb);if(entry.effect==='koi')await prepareKoi();if(serial!==heroSeq)return;
   hero=entry;heroImage=image;heroTimer=0;$('heroTitle').textContent=hero.title;
   $('heroFx').textContent=effects[hero.effect];$('count').innerHTML='<b>0'+(hi+1)+'</b> / 05';liked($('heroSave'),hero.id);paintHero();
   if(innerWidth>600||devicePixelRatio>1){const hq=await loadPicture(entry.src);if(serial===heroSeq){heroImage=hq;paintHero()}}
 }catch{say('封面載入失敗，請檢查網路')}
}
$('next').onclick=()=>featureAt(hi+1);$('prev').onclick=()=>featureAt(hi-1);$('heroPlay').onclick=()=>{active=!active;playIcon($('heroPlay'),active)};
$('heroEdit').onclick=()=>openItem(hero);
let swipe; $('hero').onpointerdown=e=>swipe=e.clientX;$('hero').onpointerup=e=>{if(Math.abs(e.clientX-swipe)>68)featureAt(hi+(swipe>e.clientX?1:-1))};
new IntersectionObserver(([a])=>visible=a.isIntersecting).observe($('hero'));
new ResizeObserver(paintHero).observe($('hero'));
function cards(){
 const list=section==='works'?local:section==='favorites'?[...local,...data].filter(o=>likes.has(o.id)):data;
 const q=$('search').value.toLowerCase().trim();
 const items=list.filter(a=>(filter==='全部'||a.category===filter||effects[a.effect]===filter)&&[a.title,a.category,effects[a.effect]].join(' ').toLowerCase().includes(q));
 $('total').textContent=items.length+'款';gallery.replaceChildren();$('more').replaceChildren();
 if(!items.length){gallery.innerHTML='<div class="empty">'+icon(section==='favorites'?'heart':'home')+'<p>'+(q||filter!=='全部'?'找不到符合條件的作品':section==='works'?'從圖庫製作、匯入圖片，或用AI創作第一款桌布。':'點選桌布上的愛心，就能在這裡找到它。')+'</p></div>';gallery.firstElementChild.append(cta('回到圖庫',()=>go('home')));return}
 for(const item of items.slice(0,take)){
   const a=document.createElement('article');a.className='card';
   const b=cta('',()=>openItem(item));b.className='thumb';b.setAttribute('aria-label','製作'+item.title);
   const image=new Image();image.loading='lazy';image.alt=item.title;image.src=item.thumb;
   image.style.objectPosition=(item.focus[0]*100)+'% '+(item.focus[1]*100)+'%';b.append(image);
   const tag=document.createElement('span');tag.className='tag';tag.innerHTML=icon(item.effect==='none'?'home':'wave')+escape(item.clip?'影片':effects[item.effect]);b.append(tag);
   const star=cta('',null);star.className='glass';liked(star,item.id);
   const caption=document.createElement('div');caption.className='caption';caption.append(cta(item.title,()=>openItem(item)));
   if(section==='works'){
    const remove=cta('',()=>removeWork(item));remove.innerHTML=icon('trash');remove.ariaLabel='移除'+item.title;caption.append(remove);
   }else{const g=document.createElement('small');g.textContent=item.category;caption.append(g)}
   a.append(b,star,caption);gallery.append(a);
 }
 if(items.length>take){const more=cta('顯示更多',()=>{take+=15;cards()});more.className='outline';$('more').append(more)}
}
function filters(){
 $('filters').replaceChildren(...['全部','旅行','東方','夜景','清新','幻想','飄雪','細雨','水面波光','玻璃水滴','錦鯉池'].map(t=>cta(t,()=>{filter=t;take=15;filters();cards()},filter===t)));
}
function go(k){
 if(k==='ai'){openItem(selection(),'creation',true);return}
 section=k;filter='全部';take=15;$('hero').hidden=k!=='home';$('sectionTitle').textContent=titles[k];$('search').value='';$('searchBox').hidden=true;
 $('filters').hidden=k==='works';$('localNote').hidden=k!=='works';all('nav button').forEach(b=>b.classList.toggle('active',b.dataset.go===k));filters();cards();window.scrollTo(0,0);if(k==='home')paintHero();
}
all('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
$('find').onclick=()=>{$('searchBox').hidden=!$('searchBox').hidden;if(!$('searchBox').hidden)$('search').focus();else{$('search').value='';cards()}};
$('search').oninput=()=>{take=15;cards()};
const device=()=>{const normalize=n=>round(n*devicePixelRatio);let a=normalize(screen.width||innerWidth),b=normalize(screen.height||innerHeight);const f=min(1,Math.sqrt(16000000/(a*b)),7680/max(a,b));return [max(240,round(a*f)),max(240,round(b*f))]};
const presets=()=>[['此裝置',...device()],['手機',1080,2400],['高解析手機',1440,3120],['摺疊外屏',968,2376],['摺疊內屏',2152,2076],['平板',2048,2732],['寬螢幕',2560,1600],['直式4K',2160,3840],['方形',2048,2048]];
function valid(w,h){return [w,h].every(n=>Number.isInteger(n)&&n>=240&&n<=7680)&&w*h<=16800000&&max(w/h,h/w)<=3.5}
function syncSize(){
 $('width').value=s.width;$('height').value=s.height;
 document.querySelector('.devices').replaceChildren(...presets().map(([label,w,h],i)=>{const b=cta(label,()=>resizeTo(w,h,i===0),i===0?autoFit:!autoFit&&s.width===w&&s.height===h);b.innerHTML+='<small>'+w+' × '+h+'</small>';return b}));
 $('deviceInfo').textContent=autoFit?'依螢幕與像素密度估算。展開或旋轉時會重新計算，可手動修正。':'可輸入自訂尺寸。內外螢幕請分別匯出，各自保留一份。';
 $('sizeLabel').textContent=s.width+' × '+s.height;
 $('cost').textContent='生成1張會使用OpenAI付費額度。原圖'+dimensions(s.width,s.height).replace('x',' × ')+'，後製至'+s.width+' × '+s.height+'。';
}
function resizeTo(w,h,auto=false){
 if(!valid(w,h)){say('每邊240至7680像素，總計最多1680萬像素，長寬比不超過3.5倍');syncSize();return}
 s.width=w;s.height=h;autoFit=auto;s.dx=s.dy=0;syncSize();refresh();
}
for(const name of ['width','height'])$(name).onchange=()=>resizeTo(+$('width').value,+$('height').value);
$('swap').onclick=()=>resizeTo(s.height,s.width);
function playIcon(b,on){b.innerHTML=icon(on?'pause':'play');b.setAttribute('aria-label',on?'暫停動畫':'播放動畫')}
$('run').onclick=()=>{playing=!playing;playIcon($('run'),playing);if(videoImport)playing?videoImport.play().catch(()=>{}):videoImport.pause()};
$('mockBtn').onclick=()=>$('mock').hidden=!!$('mockBtn').classList.toggle('active')===false;
function time(){document.querySelector('#mock strong').textContent=new Date().toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit',hour12:false})}
time();setInterval(time,30000);document.querySelector('#mock div').innerHTML='<i></i>'.repeat(4);
// The web player runs while this tab is visible. Fallback to the viewport on browsers
// where the Fullscreen API is not allowed, including embedded app browsers.
let priorPlaying=true;
function immersive(){return $('stage').classList.contains('expanded')}
function leavePlayer(){
 if(!immersive())return;
 $('stage').classList.remove('expanded');$('leavePlayer').hidden=true;
 if(document.fullscreenElement===$('stage'))document.exitFullscreen().catch(()=>{});
 if(!priorPlaying&&playing)$('run').click();
 $('full').focus({preventScroll:true});refresh();
}
$('full').onclick=()=>{
 priorPlaying=playing;
 if(!playing)$('run').click();
 $('stage').classList.add('expanded');$('leavePlayer').hidden=false;
 $('leavePlayer').focus({preventScroll:true});
 $('stage').requestFullscreen?.({navigationUI:'hide'}).catch(()=>{});
 refresh();
};
$('leavePlayer').onclick=leavePlayer;
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)leavePlayer()});
studio.addEventListener('cancel',event=>{if(immersive()){event.preventDefault();leavePlayer()}});
studio.addEventListener('close',leavePlayer);
const panes={composition:'尺寸',spacing:'留白',animation:'動態',creation:'AI創作'};
function selectTab(key){
 tab=key;drawMode='';Object.keys(panes).forEach(k=>$(k).hidden=k!==key);$('tabs').replaceChildren(...Object.entries(panes).map(([k,title])=>cta(title,()=>selectTab(k),k===key)));
 $('fields').scrollTop=0;overlays();
}
function loadSceneSettings(item){
 const [width,height]=device();autoFit=!item.settings;
 s=item.settings?structuredClone(item.settings):{...defaults(),width,height,effect:item.effect};
 for(const id of ['zoom','strength','softness','detail']){const el=$(id);el.value=s[id];el.nextElementSibling.value=s[id]+'%'}
 $('aiEffect').value=['sea','koi'].includes(s.effect)?s.effect:item.effect||'mist';
 syncSize();zoneButtons();effectButtons();
}
async function openItem(item,pane='composition',ai=false){
 if(!item)return;
 const seq=++rev;playing=true;nowSec=0;playIcon($('run'),true);
 $('mock').hidden=true;$('mockBtn').classList.remove('active');$('stage').classList.remove('expanded');$('full').classList.remove('active');
 try{
  const im=item.clip?await videoReady(item.src):await loadPicture(item.src);if(seq!==rev)return;
  if(item.effect==='koi')await prepareKoi();
  videoImport?.pause();videoImport=item.clip?im:null;videoImport?.play().catch(()=>{});
  if(cur?.blob&&!cur.saved&&cur!==item)URL.revokeObjectURL(cur.src);
  pic=im;cur=item;storedId=item.saved?item.id:null;currentWork=item.source||null;generated=item.blob||null;
  confirmedPond=!!(item.settings?.pond||item.water&&(item.originalEffect||item.effect)==='koi');edited=false;
  $('studioTitle').textContent=ai?'AI創作':cur.title;
  loadSceneSettings(cur);if(ai){$('aiEffect').value='snow';$('prompt').value='';$('style').value='anime'}
  selectTab(pane);if(!studio.open)studio.showModal();refresh();
 }catch(e){say(e.message)}
}
function refresh(){
 if(!studio.open||!pic||!s||exporting)return;
 const stage=$('stage'),full=immersive();
 const W=max(80,stage.clientWidth-(full?0:28)),H=max(60,stage.clientHeight-(full?0:stage.clientWidth<700?55:80)),k=min(W/s.width,H/s.height);
 const w=round(s.width*k),h=round(s.height*k);
 $('frame').style.width=w+'px';$('frame').style.height=h+'px';
 const f=min(full?2:1.7,devicePixelRatio,(full?1920:1152)/max(w,h));
 geo=scene.compose(cur,s,pic,round(w*f),round(h*f));scene.draw(nowSec);overlays();
}
new ResizeObserver(()=>{if(studio.open)refresh()}).observe($('stage'));
window.addEventListener('resize',()=>{if(autoFit&&studio.open){const [w,h]=device();if(s.width!==w||s.height!==h)resizeTo(w,h,true)}});
function overlays(){
 const out=$('zoneOverlay');out.replaceChildren();
 const box=(z,c,label)=>{if(!z)return;const n=document.createElement('div');n.className='box '+c;Object.assign(n.style,{left:z.x*100+'%',top:z.y*100+'%',width:z.w*100+'%',height:z.h*100+'%'});n.textContent=label;out.append(n)};
 if(tab==='spacing'){s.zones.forEach(z=>box(z,'','留白'));box(geo?.face,'face','護臉')}
 if(tab==='animation'&&['sea','koi'].includes(s.effect))box(geo?.water,'water','水面');
 if(press?.r)box(press.r,drawMode,'');
 $('frame').style.cursor=drawMode?'crosshair':'move';
 for(const name of ['Zone','Face','Water'])$('draw'+name).classList.toggle('active',drawMode===name.toLowerCase());
 $('faceNote').textContent=(s?.face||cur?.face)?'已保護臉部，拖動構圖時保護區會跟著移動。':'有人物時，可以手動圈選臉部來避開特效。';
}
for(const id of ['zoom','strength','softness','detail'])$(id).oninput=()=>{s[id]=+$(id).value;$(id).nextElementSibling.value=s[id]+'%';refresh()};
function zoom(v){s.dx=s.dy=0;$('zoom').value=v;$('zoom').oninput()}
$('fit').onclick=()=>zoom(round(100*min((s.width/s.height)/(cur.width/cur.height),(cur.width/cur.height)/(s.width/s.height))));
$('center').onclick=()=>zoom(100);
const regions={'下方圖示':[0,.75,1,.25],'上方時鐘':[0,0,1,.24],'左上小工具':[.03,.04,.68,.22],'右側':[.76,0,.24,1],'左側':[0,0,.24,1]};
function zoneButtons(){$('zones').replaceChildren(...Object.entries(regions).map(([label,z])=>{const r=rect(z),idx=s.zones.findIndex(a=>JSON.stringify(a)===JSON.stringify(r));return cta(label,()=>{if(idx>=0)s.zones.splice(idx,1);else if(s.zones.length<4)s.zones.push(r);else return say('最多可設定4個留白區');zoneButtons();refresh()},idx>=0)}))}
$('clearZones').onclick=()=>{s.zones=[];zoneButtons();refresh()};
$('clearFace').onclick=()=>{s.face=null;refresh()};
function draw(key){drawMode=drawMode===key?'':key;overlays();if(drawMode)say('在預覽上拖曳，框選'+({zone:'留白位置',face:'臉部',water:'實際水面'})[key])}
$('drawZone').onclick=()=>draw('zone');$('drawFace').onclick=()=>draw('face');$('drawWater').onclick=()=>draw('water');
const frame=$('frame');
function point(e){const r=frame.getBoundingClientRect();return {x:clamp((e.clientX-r.left)/r.width),y:clamp((e.clientY-r.top)/r.height)}}
frame.onpointerdown=e=>{if(press||!geo)return;frame.setPointerCapture(e.pointerId);press={...point(e),dx:s.dx,dy:s.dy,id:e.pointerId}};
frame.onpointermove=e=>{
 if(press?.id!==e.pointerId)return;
 const {x,y}=point(e),dx=x-press.x,dy=y-press.y;
 if(drawMode){press.r={x:min(x,press.x),y:min(y,press.y),w:Math.abs(dx),h:Math.abs(dy)};overlays()}
 else{s.dx=press.dx+dx;s.dy=press.dy+dy;refresh()}
};
frame.onpointercancel=()=>{press=null;overlays()};
frame.onpointerup=e=>{
 if(press?.id!==e.pointerId)return;const r=press.r;press=null;
 if(!drawMode)return;
 if(!r||r.w<.035||r.h<.035){overlays();return say('請拖曳框選較大的範圍')}
 if(drawMode==='zone'){if(s.zones.length>=4)return say('最多可設定4個留白區');s.zones.push(r);zoneButtons()}
 else{const z=toImage(r,geo.crop);if(!z)return say('請框選圖片內的區域');s[drawMode]=z;if(drawMode==='water'){
   if(cur.blob){
     confirmedPond=s.pond=false;
     if(s.effect==='koi')s.effect='none';
     modal('確認水面環境','<p>只有連續清澈的淡水池，才適合加入錦鯉。請確認範圍內沒有岸邊、人物或其他物件。</p><button class="primary wide" id="pondOK">這是淡水池，加入錦鯉</button><button class="outline wide" id="surfaceOK">其他水面，只加波光</button>');
     $('pondOK').onclick=async()=>{await prepareKoi();confirmedPond=s.pond=true;s.effect='koi';sheet.close();effectButtons();refresh()};
     $('surfaceOK').onclick=()=>{s.effect='sea';sheet.close();effectButtons();refresh()};
   }
   effectButtons();
 }}
 drawMode='';refresh()
};
function effectButtons(){
 const unlocked=!!cur?.blob,original=cur.originalEffect||cur.effect;
 const allow=new Set(unlocked?Object.keys(effects):[original,'none',...({rain:['drops','mist'],snow:['mist'],drops:['rain','mist'],stars:['mist'],sea:['mist'],koi:['sea','mist']}[original]||[])]);
 if(!cur.water&&!s.water){allow.delete('koi');allow.delete('sea')}
 if(!confirmedPond||(!unlocked&&original!=='koi'))allow.delete('koi');
 $('effects').replaceChildren(...Object.entries(effects).filter(([k])=>allow.has(k)).map(([k,title])=>cta(title,async()=>{if(k==='koi')await prepareKoi();s.effect=k;effectButtons();refresh()},s.effect===k)));
 $('drawWater').hidden=!unlocked&&!cur.water;
 $('fxNote').textContent=unlocked?'有池塘時，先框選實際水面再使用錦鯉。特效會避開臉部和留白區。':'依原畫場景提供適合的動態。'+(cur.water?'水面範圍可在預覽中重新框選。':'');
}
$('back').onclick=()=>studio.close();studio.onclose=()=>{rev++;press=null;videoImport?.pause();videoImport=null;$('leavePlayer').hidden=true;if(cur?.blob&&!cur.saved)URL.revokeObjectURL(cur.src);pic=null;$('key').value='';$('stage').classList.remove('expanded')};
let last=0;function loop(t){
 requestAnimationFrame(loop);if(document.hidden||sheet.open||exporting||t-last<39)return;
 const dt=min(.15,(t-last)/1000);last=t;
 if(studio.open&&pic&&playing){nowSec=(nowSec+dt)%12;if(videoImport&&videoImport.readyState>=2){geo=scene.compose(cur,s,pic,$('art').width,$('art').height)}scene.draw(nowSec)}
 else if(!studio.open&&active&&heroImage&&visible){heroTimer=(heroTimer+dt)%12;banner.draw(heroTimer)}
}
requestAnimationFrame(loop);
const asBlob=(el,type='image/png')=>new Promise((ok,no)=>el.toBlob(v=>v?ok(v):no(Error('影像太大，請降低輸出尺寸')),type,.94));
async function readWorks(){
 let entries=await works('getAll');
 for(const a of local){if(a.src.startsWith('blob:'))URL.revokeObjectURL(a.src);URL.revokeObjectURL(a.thumb)}
 local=entries.sort((a,b)=>b.updated-a.updated).map(o=>({...o,src:o.blob?URL.createObjectURL(o.blob):o.source,thumb:URL.createObjectURL(o.poster),saved:true}));
}
async function removeWork(item){
 modal('移除作品','<p>確定移除本機的"'+escape(item.title)+'"？已下載的檔案會保留。</p><button class="primary wide" id="remove">移除</button>');
 $('remove').onclick=async()=>{await works('delete',item.id);likes.delete(item.id);saveFavorites(likes);await readWorks();cards();sheet.close()};
}
function videoReady(url){
 return new Promise((resolve,reject)=>{const v=document.createElement('video');v.playsInline=true;v.preload='auto';v.muted=true;v.loop=true;
 v.onloadeddata=()=>resolve(v);v.onerror=()=>reject(Error('此裝置不支援這支影片的編碼'));v.src=url})
}
async function entryFrom(file,title,eff='none',kind='匯入'){
 const src=URL.createObjectURL(file),clip=file.type.startsWith('video/');
 try{
  const im=clip?await videoReady(src):await loadPicture(src);
  const width=im.videoWidth||im.naturalWidth,height=im.videoHeight||im.naturalHeight;
  if(!width||!height||width*height>40000000)throw Error('請使用4000萬像素以內的檔案');
  const t=document.createElement('canvas');t.width=round(width*440/max(width,height));t.height=round(height*440/max(width,height));t.getContext('2d').drawImage(im,0,0,t.width,t.height);
  const poster=await asBlob(t,'image/jpeg');
  const entry={id:crypto.randomUUID(),title:title.slice(0,36)||'本機作品',effect:eff,category:kind,width,height,focus:[.5,.5],face:null,water:null,poster,blob:file,clip,updated:Date.now()};
  if(!clip&&'FaceDetector' in window)try{const [first]=await new FaceDetector({maxDetectedFaces:1}).detect(im);if(first){
   const r=first.boundingBox;entry.focus=[(r.x+r.width*.5)/width,(r.y+r.height*.5)/height];entry.face=[max(0,(r.x-r.width*.16)/width),max(0,(r.y-r.height*.2)/height),r.width*1.32/width,r.height*1.4/height]
  }}catch{}
  return entry;
 }finally{URL.revokeObjectURL(src)}
}
$('upload').onclick=()=>$('pick').click();
$('pick').onchange=async e=>{
 const files=[...e.target.files];e.target.value='';if(!files.length)return;let n=0,lastId;
 for(const f of files){try{
  if(!/^(image\/(jpeg|png|webp)|video\/(mp4|webm))$/.test(f.type)||f.size>180*1024*1024)throw Error('請使用180MB以下的圖片或影片');
  const entry=await entryFrom(f,f.name.replace(/\.[^.]+$/,''));await works('put',entry);n++;lastId=entry.id;
 }catch(err){say(err.message)}}
 await readWorks();go('works');if(n===1)await openItem(local.find(a=>a.id===lastId));if(n)say('已在此裝置儲存'+n+'款，未上傳原檔')
};
$('save').onclick=async()=>{
 if(!cur||!pic)return;
 try{
  const a={id:storedId||crypto.randomUUID(),title:cur.title,updated:Date.now(),category:'自製',originalEffect:cur.originalEffect||cur.effect,effect:s.effect,width:cur.width,height:cur.height,clip:!!cur.clip,blob:generated,source:generated?null:currentWork||cur.src,poster:await asBlob($('art'),'image/jpeg'),settings:structuredClone(s),face:cur.face,focus:cur.focus,water:cur.water,allowCustom:!!cur.blob,originalEffect:cur.originalEffect||cur.effect};
  await works('put',a);storedId=a.id;await readWorks();cards();say('已儲存至此裝置的"我的作品"')
 }catch{say('本機儲存空間不足，請直接匯出')}
};
const options=(el,vals)=>{el.replaceChildren();for(const [k,v] of Object.entries(vals))el.add(new Option(v,k))};
options($('style'),styles);options($('aiEffect'),effects);
let config={owner:false,byok:true};
function auth(){
 const user=$('auth').value==='personal';$('key').value='';$('key').placeholder=user?'sk-…':'輸入製作室通行碼';
 $('authLabel').hidden=standalone;
 $('authHelp').textContent=standalone?'選填個人OpenAI金鑰。確認後由瀏覽器直接送至OpenAI，本站不儲存金鑰。請使用受限金鑰，避免在共用裝置輸入。也可只複製提示詞。':user?'金鑰只隨這次請求透過本站伺服器送至OpenAI，不儲存在瀏覽器或圖庫。':'使用站主的生成額度。通行碼由站主提供。';
 $('keySection').hidden=!config.owner&&!config.byok;$('generate').disabled=$('keySection').hidden;
}
$('auth').onchange=auth;
const payload=()=>({prompt:$('prompt').value.trim(),style:$('style').value,effect:$('aiEffect').value,width:s.width,height:s.height,protect:s.zones});
$('copyPrompt').onclick=async()=>{
 const text=compose(payload());try{await navigator.clipboard.writeText(text);say('已複製，可貼到其他AI工具')}catch{modal('完整提示詞','<textarea readonly>'+escape(text)+'</textarea>');document.querySelector('#sheetBody textarea').select()}
};
$('generate').onclick=async()=>{
 const input=payload(),personal=standalone||$('auth').value==='personal';
 if(!input.prompt)return say('請先描述想要的畫面');if(!$('key').value.trim())return say(personal?'請輸入你的OpenAI金鑰':'請輸入製作室通行碼');
 modal('確認生成','<p>使用'+(personal?'你的OpenAI帳戶':'站主帳戶')+'生成1張HIGH原圖，會產生API費用。目標桌布為'+s.width+' × '+s.height+'，動態將在裝置上完成。</p><button class="primary wide" id="confirm">確認付費生成</button>');
 $('confirm').onclick=async()=>{
  const key=$('key').value.trim();$('key').value='';controller=new AbortController();
  modal('正在製作原畫','<p>高畫質影像需要一些時間，請保留這個頁面。中途關閉仍可能計費。</p><progress></progress>');
  try{
    let blob;
    const signal=controller.signal;
    if(standalone){
      const {personalImage}=await import('./lib/personal.js');
      blob=await personalImage(input,key,signal);
    }else{
      const res=await fetch('/api/create',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json',[personal?'X-Personal-Key':'X-Studio-Access']:key},body:JSON.stringify(input)});
      if(!res.ok)throw Error((await res.json().catch(()=>({}))).error||'生成失敗，請稍後重試');
      blob=await res.blob();
    }
    if(signal.aborted)return;
    const entry=await entryFrom(blob,input.prompt.slice(0,16),input.effect,'AI創作');
    if(signal.aborted)return;
    const needsWater=['koi','sea'].includes(input.effect);
    entry.settings={...defaults(),width:s.width,height:s.height,zones:structuredClone(s.zones),effect:needsWater?'none':input.effect};
    controller=null;sheet.close();
    const fresh={...entry,src:URL.createObjectURL(blob)};
    await openItem(fresh,'animation');
    if(needsWater){confirmedPond=false;s.effect='none';s.water=null;cur.water=null;effectButtons();refresh();draw('water');say('請框選原畫中的水面，再啟用'+effects[input.effect]+'，避免特效落在岸上',6500)}
    else say('已完成生成。可在留白頁圈選臉部，然後儲存或匯出。',4800);
  }catch(e){controller=null;if(e.name!=='AbortError')modal('這次未完成','<p>'+escape(e.message)+'</p>')}
 };
};
const phoneGuide='<ol><li>下載影片，從手機相簿開啟。</li><li>點選更多選項，找"設為桌布"。</li><li>依系統提供的選項選擇主畫面或鎖定畫面，再確認套用。</li></ol>'+
 '<p>部分手機只支援鎖定畫面，或只接受圖片。若沒有影片桌布選項，可改用PNG。網頁播放只在頁面開啟時運作，無法接管系統桌面。</p>';
function help(){
 modal('免安裝使用桌布',
   '<h3>在網頁上播放</h3><p>點選作品，按預覽下方的"全螢幕"即可循環播放。輕觸畫面回到製作室。</p>'+
   '<h3>在手機上套用</h3>'+phoneGuide+
   '<a href="'+asset('lotus-pond.mp4')+'" download="lotus-pond.mp4" class="primary wide">下載範例影片　楓影蓮池 · 12秒</a>');
}
$('help').onclick=help;$('info').onclick=()=>modal('作品與隱私','<p>星澤圖庫採用Sam Motion原創作品及新製荷池底圖。所有動態均在你的裝置上運算。部分原畫曾以Real-ESRGAN和<a href="https://huggingface.co/HerRei/localsr-models" target="_blank" rel="noopener">LocalSR（Hermes Reisner，CC BY 4.0）</a>升頻，網站另以WebP編碼及取景。</p><p>匯入與收藏保存在本機。使用AI生成時，描述、尺寸和留白區域會送至OpenAI。網站不會自動上傳你的照片。本站不記錄金鑰或生成原圖，請自行儲存成品。</p><button class="primary wide" id="openHelp">如何套用到手機</button>')||($('openHelp').onclick=help);
function filmDims(){
 const cap=min(1,3840/max(s.width,s.height),Math.sqrt(8294400/(s.width*s.height)));
 return [s.width,s.height].map(v=>max(2,Math.floor(v*cap/2)*2));
}
function downloadLink(blob,ext,sz){
 assetURL=URL.createObjectURL(blob);
 const video=ext!=='png',name=cur.title.replace(/[^a-zA-Z0-9\u3400-\u9FFF]/g,'_')+'.'+ext;
 const file=new File([blob],name,{type:blob.type});
 const share=navigator.share&&navigator.canShare?.({files:[file]});
 modal('桌布已完成',
   (video?'<video playsinline muted loop autoplay controls src="'+assetURL+'"></video>':'')+
   '<p>'+escape(cur.title)+' · '+sz.join(' × ')+' · '+(blob.size/1e6).toFixed(1)+'MB</p>'+
   '<a id="file" class="primary wide" href="'+assetURL+'" download="'+escape(name)+'">下載'+ext.toUpperCase()+'</a>'+
   (share?'<button class="outline wide" id="shareFile">分享檔案</button>':'')+
   (video?'<details class="apply"><summary id="applyInfo">如何從相簿套用桌布</summary>'+phoneGuide+'</details>':'<p>下載後在相簿開啟圖片，選擇"設為桌布"。</p>'));
 if(share)$('shareFile').onclick=async()=>{
   try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')say('此裝置無法分享檔案，請直接下載。')}
 };
}
function seek(v,t){return new Promise((ok,no)=>{const goal=t%v.duration;if(Math.abs(v.currentTime-goal)<.001)return ok();const fail=setTimeout(()=>no(Error('影片讀取逾時')),8000);v.onseeked=()=>{clearTimeout(fail);ok()};v.currentTime=goal})}
async function renderOut(video,sz){
 const [w,h]=sz;
 exporting=true;const canvas=document.createElement('canvas'),out=createScene(canvas);let lock;
 const control=controller=new AbortController();const signal=control.signal;
 modal(video?'正在匯出循環影片':'正在製作圖片','<p>保留此畫面，完成後即可下載。動態會在本機逐幀處理。</p><progress id="progress" max="1" value="0"></progress><p id="pct">準備中</p><button class="outline" id="stop">取消匯出</button>');
 $('stop').onclick=()=>sheet.close();
 try{
  if(video)lock=await navigator.wakeLock?.request('screen').catch(()=>null);
  if(s.effect==='koi')await prepareKoi();
  if(videoImport)videoImport.pause();
  await new Promise(resolve=>setTimeout(resolve,45));
  if(signal.aborted)return;
  out.compose(cur,s,pic,w,h,true);
  const render=async t=>{if(videoImport){await seek(videoImport,t);out.compose(cur,s,pic,w,h)}out.draw(t)};
  let file;
  if(video){
   const {recordLoop}=await import('./lib/movie.js');
   file=await recordLoop({canvas,render,signal,onProgress:n=>{if(!signal.aborted){$('progress').value=n;$('pct').textContent=round(n*100)+'%'}}});
  }else{out.draw(nowSec);file={blob:await asBlob(canvas),ext:'png'}}
  if(!signal.aborted)downloadLink(file.blob,file.ext,sz);
 }catch(e){if(!signal.aborted)modal('無法匯出','<p>'+escape(e.message)+'</p><p>可改用較小尺寸，或在最新版Chrome重試。</p>')}
 finally{out.destroy();canvas.width=1;exporting=false;controller=null;lock?.release().catch(()=>{});if(videoImport&&playing)videoImport.play().catch(()=>{});refresh()}
}
$('export').onclick=()=>{
 if(!s||!pic||exporting)return;
 const dims=filmDims(),small=dims.map(v=>max(2,round(v*min(1,1280/max(...dims))/2)*2));
 const isClip=!!cur.clip||s.effect!=='none'&&s.strength>0;
 const missing=s.strength>0&&['sea','koi'].includes(s.effect)&&(!geo.water||s.zones.some(z=>{const i=intersect(z,geo.water);return i&&i.w*i.h>.85*geo.water.w*geo.water.h}));
 if(missing)return say('水面在畫面外或被留白遮住，請調整取景。');
 modal('匯出桌布',(isClip?'<p>12秒循環 · 24fps · 無聲。依瀏覽器支援輸出MP4或WebM。'+(cur.clip?'原影片重複或截取至12秒，建議使用原本可循環的素材。':'')+'</p><button id="movie" class="primary wide">動態影片　'+dims.join(' × ')+'</button>'+(dims[1]!==small[1]?'<button id="quick" class="outline wide">輕量影片　'+small.join(' × ')+'</button>':''):'<p>目前沒有開啟動態。可回到動態頁選擇特效。</p>')+'<button class="outline wide" id="png">靜態原比例PNG　'+s.width+' × '+s.height+'</button>');
 $('png').onclick=()=>renderOut(false,[s.width,s.height]);if(isClip)$('movie').onclick=()=>renderOut(true,dims);if($('quick'))$('quick').onclick=()=>renderOut(true,small);
};
async function start(){
 const items=await fetch(asset('catalog.json')).then(r=>r.json());
 for(const e of items){e.src=asset(e.src);e.thumb=asset(e.thumb)}
 const rank=id=>featuredOrder.includes(id)?featuredOrder.indexOf(id):200+id;
 data=items.sort((a,b)=>rank(a.id)-rank(b.id));
 // A slow catalog must not reset a tab or search the visitor has already selected.
 if(section==='home'&&filter==='全部'&&$('searchBox').hidden)go('home');
 else cards();
 featureAt(0);
 readWorks().then(cards).catch(()=>{});
 config=standalone?{owner:false,byok:true}:await fetch('/api/config').then(r=>r.json()).catch(()=>({owner:false,byok:false}));
 options($('auth'),{...(config.owner?{owner:'站主額度'}:{}),...(config.byok?{personal:'自己的OpenAI金鑰'}:{})});auth()
}
start().catch(()=>say('圖庫載入失敗，請重新整理',6000));
