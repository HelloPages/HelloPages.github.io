let db;
function open(){
 if(!db)db=new Promise((ok,no)=>{const req=indexedDB.open('star-tide-web',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('works',{keyPath:'id'});
 req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)});
 return db;
}
export async function works(action,key){
 const store=await open();return new Promise((ok,no)=>{
 const tx=store.transaction('works',action==='getAll'?'readonly':'readwrite');
 const req=tx.objectStore('works')[action](...(key===undefined?[]:[key]));
 tx.oncomplete=()=>ok(req.result);tx.onabort=tx.onerror=()=>no(tx.error||Error('本機儲存空間不足'));
 });
}
export const saveFavorites=ids=>{try{localStorage.setItem('tide-likes',JSON.stringify([...ids]))}catch{}};
export function favorites(){try{return new Set(JSON.parse(localStorage.getItem('tide-likes'))||[])}catch{return new Set()}}
