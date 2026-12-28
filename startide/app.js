import {icon} from './lib/icons.js';
import {createScene,loadPicture,clamp,rect,geometry,toImage,intersect} from './lib/compositor.js?v=37';
import {styles,effects,compose,dimensions} from './lib/plan.js';
import {prepareKoi} from './lib/koi.js';
import {works,favorites,saveFavorites} from './lib/storage.js';
const standalone=document.documentElement.dataset.host==='pages';
const asset=path=>new URL(path.replace(/^\//,''),import.meta.url).href;
const $=id=>document.getElementById(id), all=q=>[...document.querySelectorAll(q)], round=Math.round, min=Math.min,max=Math.max;
const escape=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const cta=(s,act,active=false)=>{const b=document.createElement('button');b.textContent=s;b.onclick=act;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));return b};
const studio=$('studio'),sheet=$('sheet'),likes=favorites();
let data=[],local=[];
let cur,s,pic,tab,playing=true,drawMode='',press,geo,exporting=false,rev=0,nowSec=0,toastTimer=0,storedId=null,generated=null;
let currentWork=null,edited=false,autoFit=false,confirmedPond=false,controller,assetURL,videoImport=null;
const scene=createScene($('art'));
all('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
function say(msg,time=3300){clearTimeout(toastTimer);const el=$('toast');(sheet.open?sheet:studio.open?studio:document.body).append(el);el.textContent=msg;el.hidden=false;toastTimer=setTimeout(()=>el.hidden=true,time)}
function modal(title,html){$('sheetTitle').textContent=title;$('sheetBody').innerHTML=html;if(!sheet.open)sheet.showModal()}
$('close').onclick=()=>sheet.close();sheet.onclose=()=>{controller?.abort();$('sheetBody').replaceChildren();if(assetURL){URL.revokeObjectURL(assetURL);assetURL=null}};
const defaults=()=>({zoom:100,dx:0,dy:0,detail:40,softness:67,strength:84,zones:[],face:null,water:null});
const selection=()=>data.find(x=>x.id===37)||data[0];
const device=()=>{const normalize=n=>round(n*devicePixelRatio);let a=normalize(screen.width||innerWidth),b=normalize(screen.height||innerHeight);const f=min(1,Math.sqrt(16000000/(a*b)),7680/max(a,b));return [max(240,round(a*f)),max(240,round(b*f))]};
const presets=()=>[['此裝置',...device()],...(cur&&valid(cur.width,cur.height)?[['原圖',cur.width,cur.height]]:[]),['手機',1080,2400],['高解析手機',1440,3120],['摺疊外屏',968,2376],['摺疊內屏',2152,2076],['平板',2048,2732],['寬螢幕',2560,1600],['直式4K',2160,3840],['方形',2048,2048]];
function valid(w,h){return [w,h].every(n=>Number.isInteger(n)&&n>=240&&n<=7680)&&w*h<=16800000&&max(w/h,h/w)<=3.5}
function syncSize(){
 $('width').value=s.width;$('height').value=s.height;
 document.querySelector('.devices').replaceChildren(...presets().map(([label,w,h],i)=>{const b=cta(label,()=>resizeTo(w,h,i===0),i===0?autoFit:!autoFit&&s.width===w&&s.height===h);b.innerHTML+='<small>'+w+' × '+h+'</small>';return b}));
 $('deviceInfo').textContent=autoFit?'依螢幕與像素密度估算。展開或旋轉時會重新計算，可手動修正。':s.width===cur?.width&&s.height===cur?.height?'完整顯示原圖。選擇此裝置可預覽手機滿版裁切。':'可輸入自訂尺寸。內外螢幕請分別匯出，各自保留一份。';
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
function loadSceneSettings(item,showOriginal=false){
 const original=showOriginal&&valid(item.width,item.height);
 const [width,height]=original?[item.width,item.height]:device();autoFit=!original&&!item.settings;
 s=item.settings?structuredClone(item.settings):{...defaults(),width,height,effect:item.effect};
 for(const id of ['zoom','strength','softness','detail']){const el=$(id);el.value=s[id];el.nextElementSibling.value=s[id]+'%'}
 $('aiEffect').value=['sea','koi'].includes(s.effect)?s.effect:item.effect||'mist';
 syncSize();zoneButtons();effectButtons();
}
async function openItem(item,pane='composition',ai=false,showOriginal=false){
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
  loadSceneSettings(cur,showOriginal);if(ai){$('aiEffect').value='snow';$('prompt').value='';$('style').value='anime'}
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
 if(tab==='spacing'){
   for(const z of s.zones){
     const shared=geo?.face&&intersect(z,geo.face);
     if(shared&&shared.w*shared.h>=.8*z.w*z.h)continue;
     box(z,'',shared?'':'留白');
   }
   box(geo?.face,'face','護臉');
 }
 if(tab==='animation'&&['sea','koi'].includes(s.effect))box(geo?.water,'water','水面');
 if(press?.r)box(press.r,drawMode,'');
 $('frame').style.cursor=drawMode?'crosshair':'move';
 for(const name of ['Zone','Face','Water'])$('draw'+name).classList.toggle('active',drawMode===name.toLowerCase());
 $('faceNote').textContent=(s?.face||cur?.face)?'護臉區保留原圖，不套用留白柔化或動態特效。':'有人物時，可以手動圈選臉部來避開特效。';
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
 if(drawMode==='zone'){const shared=geo.face&&intersect(r,geo.face);if(shared&&shared.w*shared.h>=.8*r.w*r.h){drawMode='';overlays();return say('這裡已經護臉，不需要再加留白。')}if(s.zones.length>=4)return say('最多可設定4個留白區');s.zones.push(r);zoneButtons()}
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
 modal('下載與套用','<p>點封面預覽。靜態會下載原尺寸圖片，動態會下載影片。部分舊作品會先在手機製作影片，請保留網頁直到完成。</p>'+phoneGuide+'<p>匯入與自製作品只存在這個瀏覽器。換機前請先下載保存。</p><p>原畫經Real-ESRGAN與<a href="https://huggingface.co/HerRei/localsr-models">LocalSR</a>雙模型融合、裁切及縮放。LocalSR作者為Hermes Reisner，採用<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>。</p>');
}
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
  if(!signal.aborted){downloadLink(file.blob,file.ext,sz);$('file').click()}
 }catch(e){if(!signal.aborted)modal('無法匯出','<p>'+escape(e.message)+'</p><p>可改用較小尺寸，或在最新版Chrome重試。</p>')}
 finally{out.destroy();canvas.width=1;exporting=false;controller=null;lock?.release().catch(()=>{});if(videoImport&&playing)videoImport.play().catch(()=>{});refresh()}
}
$('export').onclick=()=>{
 if(!s||!pic||exporting)return;
 const dims=filmDims();
 const isClip=!!cur.clip||s.effect!=='none'&&s.strength>0;
 const missing=s.strength>0&&['sea','koi'].includes(s.effect)&&(!geo.water||s.zones.some(z=>{const i=intersect(z,geo.water);return i&&i.w*i.h>.85*geo.water.w*geo.water.h}));
 if(missing)return say('水面在畫面外或被留白遮住，請調整取景。');
 modal('下載桌布','<button id="png" class="outline wide">下載靜態</button>'+(isClip?'<button id="movie" class="primary wide">下載動態</button>':''));
 $('png').onclick=()=>renderOut(false,[s.width,s.height]);if(isClip)$('movie').onclick=()=>renderOut(true,dims);
};
// Integrate this fragment after the existing compositor imports in app.js.
// It deliberately uses the original catalog item and never opens the editor.
const legacyMotionJobs=new WeakMap();

async function downloadLegacyMotion(item,button){
  const original=item?.original||item;
  if(!original||!button)return;
  if(legacyMotionJobs.has(button))return;
  const existing=original.clip||/\.mp4(?:$|[?#])/i.test(String(original.src||''));
  if(existing){
    button.title='此作品已有MP4';
    button.setAttribute('aria-label','此作品已有MP4');
    return;
  }
  const priorText=button.textContent;
  const priorDisabled=button.disabled;
  const job={cancelled:false};
  legacyMotionJobs.set(button,job);
  const setStatus=(text,progress)=>{
    button.textContent=text;
    button.setAttribute('aria-busy',progress<1?'true':'false');
    if(progress>=0)button.style.setProperty('--download-progress',(progress*100).toFixed(1)+'%');
  };
  const safeName=String(original.title||'star-tide-motion').replace(/[^a-zA-Z0-9\u3400-\u9FFF]+/g,'_').replace(/^_+|_+$/g,'')||'star-tide-motion';
  let url,scene;
  try{
    button.disabled=true;
    setStatus('準備中 0%',0);
    if(typeof createScene!=='function'||typeof loadPicture!=='function')throw Error('動態引擎尚未載入，請重新整理後再試');
    if(typeof VideoEncoder==='undefined'&&typeof MediaRecorder==='undefined')throw Error('此裝置不支援影片輸出，請改用最新版Chrome或Safari');
    if(original.effect==="koi")await prepareKoi();
    const picture=await loadPicture(original.src);
    const sourceWidth=original.width||picture.naturalWidth;
    const sourceHeight=original.height||picture.naturalHeight;
    if(!sourceWidth||!sourceHeight)throw Error('原畫尺寸無效，無法輸出動態');
    const scale=Math.min(1,3840/Math.max(sourceWidth,sourceHeight),Math.sqrt(8294400/(sourceWidth*sourceHeight)));
    const width=Math.max(2,Math.floor(sourceWidth*scale/2)*2);
    const height=Math.max(2,Math.floor(sourceHeight*scale/2)*2);
    const settings={
      zoom:100,dx:0,dy:0,detail:original.settings?.detail??40,softness:original.settings?.softness??67,
      strength:original.settings?.strength??84,zones:structuredClone(original.settings?.zones||[]),
      face:original.settings?.face||null,water:original.settings?.water||null,
      effect:original.settings?.effect||original.originalEffect||original.effect||'none',width,height
    };
    const canvas=document.createElement('canvas');
    scene=createScene(canvas);
    scene.compose({...original,width:sourceWidth,height:sourceHeight},settings,picture,width,height,true);
    const render=async time=>scene.draw(time);
    setStatus('製作中 0%',0);
    const {recordLoop}=await import('./lib/movie.js');
    const file=await recordLoop({canvas,render,fps:24,duration:12,onProgress:n=>setStatus('製作中 '+Math.round(n*100)+'%',n)});
    const extension=file.ext||(/mp4/i.test(file.blob?.type||'')?'mp4':'webm');
    url=URL.createObjectURL(file.blob);
    const anchor=document.createElement('a');
    anchor.href=url;anchor.download=safeName+'.'+extension;anchor.rel='noopener';
    document.body.append(anchor);anchor.click();anchor.remove();
    setStatus(extension==='mp4'?'已下載MP4':'已下載WebM（此裝置僅支援WebM）',1);
    button.title=extension==='mp4'?'已下載MP4循環影片':'已下載WebM循環影片，此裝置未提供MP4編碼器';
    setTimeout(()=>{if(button.textContent.startsWith('已下載')){button.textContent=priorText;button.style.removeProperty('--download-progress')}},4200);
  }catch(error){
    const message=error?.name==='AbortError'?'已取消':(error?.message||'影片輸出失敗');
    button.textContent='下載失敗，重試';
    say(message,5200);button.title=message;
    button.setAttribute('aria-label',message);
  }finally{
    scene?.destroy?.();
    if(url)setTimeout(()=>URL.revokeObjectURL(url),60000);
    try{button.disabled=priorDisabled}catch{}
    button.removeAttribute('aria-busy');
    legacyMotionJobs.delete(button);
    job.cancelled=true;
  }
}

import {mountGallery} from './gallery.js?v=38';
const labelFX = {snow:'飄雪',rain:'細雨',water:'水面波光',underwater:'海底光影',aurora:'極光',mist:'薄霧',stars:'星空',fireflies:'螢火蟲',embers:'火光',petals:'花瓣'};
// The replacement keeps its filename. Version all four assets together.
const cdn = (name, bytes) => asset('4k/'+name)+(Number.isSafeInteger(bytes)?'?rev='+bytes:'');
let grid, editions=[];
function rows(){
 const movies=editions.map(e=>{
  const id=Number(e.id),portrait=id<=10 || id>=31;
  return {id:'st'+e.id,title:e.title,fx:labelFX[e.fx],category:portrait?'人物':'風景與創意',
    tags:[...(id>=31?['雙時鐘']:[]),'4K60',labelFX[e.fx]],keywords:[e.title,portrait?'人物 女生':'風景 創意',e.fx,labelFX[e.fx],id>=31?'雙時鐘 手機直式':'','4K60',e.id].join(' '),
    still:cdn(e.still,e.bytes),poster:cdn(e.poster,e.bytes),preview:cdn(e.preview,e.bytes),video:cdn(e.video,e.bytes),bytes:e.bytes};
 });
 const classic=data.map(o=>({id:o.id,title:o.title,category:o.face?'人物':'風景與創意',tags:[o.category,effects[o.effect]],keywords:[o.category,effects[o.effect],o.effect].join(' '),poster:o.thumb,still:o.src,video:o.id===1?asset('lotus-pond.mp4'):null,original:o,fx:effects[o.effect]}));
 const key=o=>Number(o.id)>=31?Number(o.id)-31:5+Number(o.id);

 movies.sort((a,b)=>key({id:a.id.slice(2)})-key({id:b.id.slice(2)}));
 return [...movies,...classic];
}
function cards(){grid?.refresh(rows())}
function go(){cards()}
function library(){
 const drawList=mode=>{
   const list=mode==='saved'?local:rows().filter(o=>likes.has(o.id));
   modal('我的圖庫','<div id="myTabs" class="choices"></div><div id="myGrid" class="my-grid"></div>');
   const bar=$('myTabs'),target=$('myGrid');
   bar.append(cta('我的作品',()=>drawList('saved'),mode==='saved'),cta('我的收藏',()=>drawList('likes'),mode==='likes'),cta('匯入',()=>{sheet.close();$('pick').click()}));
   if(!list.length){target.textContent=mode==='saved'?'這裡會顯示你匯入和儲存的作品。':'點圖庫封面右上角的愛心，就能在這裡找到作品。';return}
   for(const o of list){
     const el=document.createElement('div'),btn=cta(o.title,()=>{sheet.close();if(mode==='saved')openItem(o);else grid.preview(o)});
     const img=new Image();img.src=o.thumb||o.poster;img.alt='';img.loading='lazy';btn.prepend(img);el.append(btn);
     el.append(cta(mode==='saved'?'移除':'取消收藏',()=>{if(mode==='saved')removeWork(o);else{likes.delete(o.id);saveFavorites(likes);cards();drawList('likes')}}));target.append(el);
   }
 };drawList('saved');
}
async function start(){
 const version=new URL(location.href).searchParams.get('stage');
 const manifest=asset('4k/manifest.json')+(/^\d{1,5}$/.test(version)?'?stage='+version:'');
 const fresh=fetch(manifest,{cache:'no-store'}).then(r=>r.ok?r.json():[]).catch(()=>[]);
 const items=await fetch(asset('catalog.json')).then(r=>r.json());
 for(const e of items){e.src=asset(e.src);e.thumb=asset(e.thumb)}
 data=items;
 const live=await fresh;
 const file=/^\d{2}(?:-phone)?\.(?:mp4|jpg|webp)$/;
 editions=Array.isArray(live)?live.filter(x=>x&&/^\d{2}$/.test(x.id)&&[x.poster,x.preview,x.video,x.still].every(n=>file.test(n))):[];
 grid=await mountGallery($('unifiedGallery'),{
  items:rows(),openEditor:item=>openItem(item.original,'composition',false,true),downloadMotion:downloadLegacyMotion,openHelp:help,
  openCreator:()=>openItem(selection(),'creation',true),openLibrary:library,openImport:()=>$('pick').click(),
  likes,save:()=>saveFavorites(likes)
 });
 readWorks().catch(()=>{});
 config=standalone?{owner:false,byok:true}:await fetch('/api/config').then(r=>r.json()).catch(()=>({owner:false,byok:false}));
 options($('auth'),{...(config.owner?{owner:'站主額度'}:{}),...(config.byok?{personal:'自己的OpenAI金鑰'}:{})});auth();
}
start().catch(()=>say('圖庫載入失敗，請重新整理',6000));
