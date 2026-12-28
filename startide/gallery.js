const el=(tag,cls,txt)=>{
 const node=document.createElement(tag);if(cls)node.className=cls;if(txt)node.textContent=txt;return node;
};
const button=(label,cls,action)=>{const b=el('button',cls,label);b.type='button';b.onclick=action;return b};
const download=(href,name,label,cls)=>{
 const a=el('a',cls,label);a.href=href;a.download=name;return a;
};
export function mountGallery(root,{items,openEditor,downloadMotion,openHelp,openCreator,openLibrary,openImport,likes,save}){
 const shell=el('div','ug-shell'),bar=el('div','ug-head'),brand=el('div','ug-brand');
 const logo=el('img');logo.src='./mark.svg';logo.alt='';brand.append(logo,el('strong','','星澤'));
 const tools=el('div','ug-tools'),menu=el('div','ug-menu');menu.hidden=true;
 const more=button('⋯','ug-more',()=>{menu.hidden=!menu.hidden;more.setAttribute('aria-expanded',String(!menu.hidden))});
 more.setAttribute('aria-label','圖庫選單');more.setAttribute('aria-expanded','false');
 const closeMenu=()=>{menu.hidden=true;more.setAttribute('aria-expanded','false')};
 for(const [text,fn] of [['作品與收藏',openLibrary],['匯入圖片或影片',openImport],['下載與套用',openHelp]]){
   menu.append(button(text,'',()=>{closeMenu();fn()}));
 }
 document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!more.contains(e.target))closeMenu()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
 tools.append(button('AI創作','ug-action',openCreator),more);bar.append(brand,tools,menu);
 const controls=el('div','ug-controls'),search=el('input','ug-search'),select=el('select','ug-select');
 search.type='search';search.placeholder='搜尋桌布、場景或動態';search.setAttribute('aria-label','搜尋桌布');search.autocomplete='off';
 select.setAttribute('aria-label','類別');
 const typeOptions=['全部類別','雙時鐘','人物','風景與創意','旅行','東方','夜景','清新','幻想','飄雪','細雨','水面波光','星空','錦鯉池','薄霧','花瓣','極光','海底光影','螢火蟲','玻璃水滴','火光'];
 for(const t of typeOptions)if(t==='全部類別'||items.some(o=>o.category===t||o.tags?.includes(t)))select.add(new Option(t,t==='全部類別'?'':t));
 controls.append(search,select);
 const count=el('p','ug-count'),grid=el('section','ug-grid');count.setAttribute('aria-live','polite');
 const modal=el('dialog','ug-dialog'),head=el('div','ug-dialog-head'),title=el('h2'),clip=el('video');
 clip.muted=true;clip.playsInline=true;clip.loop=true;clip.controls=true;clip.preload='none';
 const exit=button('×','ug-dialog-close',()=>modal.close());exit.setAttribute('aria-label','關閉預覽');head.append(title,exit);
 const foot=el('div','ug-card-actions'),hint=el('p','ug-err');modal.append(head,clip,foot,hint);
 modal.onclose=()=>{clip.pause();clip.removeAttribute('src');clip.removeAttribute('poster');clip.load()};
 modal.onclick=e=>{if(e.target===modal&&e.clientY<modal.getBoundingClientRect().top)modal.close()};
 const nameOf=o=>o.title.replace(/[^\w\u3400-\u9fff]/g,'_');
 function actions(o,target){
   const still=download(o.still,nameOf(o)+'.webp','下載靜態','ug-download');
   const motion=o.video?download(o.video,nameOf(o)+'.mp4','下載動態','ug-motion'):button('下載動態','ug-motion',()=>downloadMotion(o,motion));
   still.setAttribute('aria-label','下載靜態桌布 '+o.title);motion.setAttribute('aria-label','下載動態桌布 '+o.title);
   target.replaceChildren(still,motion)
 }
 function preview(o){
   if(!o.video)return openEditor(o);
   title.textContent=o.title;hint.textContent='';clip.poster=o.poster;clip.src=o.preview||o.video;
   actions(o,foot);modal.showModal();clip.play().catch(()=>{if(modal.open)hint.textContent='點影片播放，或直接下載原檔。'});
 }
 function card(o){
   const c=el('article','ug-card'),art=button('','ug-art',()=>preview(o)),img=el('img');
   const w=o.original?.width || 2160,h=o.original?.height || (Number(o.id.slice(2))>=31?4380:3840);
   c.classList.toggle('ug-landscape',w>h);
   art.style.aspectRatio=w+' / '+h;
   img.width=w;img.height=h;
   img.addEventListener('load',()=>{
     if(!img.naturalWidth)return;
     art.style.aspectRatio=img.naturalWidth+' / '+img.naturalHeight;
     c.classList.toggle('ug-landscape',img.naturalWidth>img.naturalHeight);
   },{once:true});
   art.setAttribute('aria-label','預覽'+o.title);img.alt=o.title;img.loading='lazy';img.decoding='async';img.src=o.poster;
   art.append(img,el('span','ug-play'));
   const star=button('','ug-fav',()=>{likes.has(o.id)?likes.delete(o.id):likes.add(o.id);save();paint()});
   function paint(){
    const on=likes.has(o.id);star.setAttribute('aria-label',(on?'取消收藏':'收藏')+o.title);star.setAttribute('aria-pressed',String(on));star.textContent=on?'♥':'♡';
   }
   paint();
   const body=el('div','ug-card-body'),label=el('h3','ug-card-title',o.title),acts=el('div','ug-card-actions');
   actions(o,acts);body.append(label,acts);c.append(art,star,body);return c;
 }
 function apply(){
   const words=search.value.toLowerCase().trim().split(/\s+/),t=select.value;
   const found=items.filter(o=>(!t||o.category===t||o.tags?.includes(t))&&words.every(q=>[o.title,o.category,o.fx,o.keywords,...(o.tags||[])].join(' ').toLowerCase().includes(q)));
   grid.replaceChildren(...found.map(card));count.textContent=found.length+'款桌布';
   if(!found.length)grid.append(button('找不到作品，清除搜尋條件','ug-empty',()=>{search.value='';select.value='';apply()}));
 }
 search.oninput=apply;select.onchange=apply;
 shell.append(bar,controls,count,grid,modal);root.replaceChildren(shell);apply();
 return {preview,refresh(next){items=next;apply()}};
}
