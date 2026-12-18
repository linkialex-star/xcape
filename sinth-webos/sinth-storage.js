/* Sinth WebOS 0.10 — IndexedDB compatibility bridge.
   localStorage remains the synchronous compatibility layer; IndexedDB receives a durable
   mirror and restores missing legacy keys on the next visit. No data leaves this origin. */
(()=>{'use strict';
 const DB='sinth-workspace',STORE='kv',PREFIX='sinth-';let db=null,ready=false,queue=Promise.resolve();
 const supported=()=>!!window.indexedDB;
 const request=(r)=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error||new Error('IndexedDB request failed'))});
 const transactionDone=tx=>new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Transaction aborted'))});
 async function open(){if(!supported())throw new Error('IndexedDB indisponível');const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE,{keyPath:'key'})};db=await request(r);return db}
 async function put(key,value){if(!db)return;const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put({key,value,updatedAt:new Date().toISOString()});await transactionDone(tx)}
 async function getAll(){const tx=db.transaction(STORE,'readonly');return request(tx.objectStore(STORE).getAll())}
 function mirror(key,value){if(!key.startsWith(PREFIX)||!db)return;queue=queue.then(()=>put(key,value)).catch(e=>{console.warn('Sinth IndexedDB mirror:',e);window.dispatchEvent(new CustomEvent('sinth-storage-error',{detail:String(e)}))})}
 async function init(){try{await open();const records=await getAll();const known=new Set(records.map(x=>x.key));for(const x of records){if(!localStorage.getItem(x.key))try{localStorage.setItem(x.key,x.value)}catch(e){console.warn('Sinth restore local cache:',e)}}for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key&&key.startsWith(PREFIX)&&!known.has(key))await put(key,localStorage.getItem(key))}ready=true;window.dispatchEvent(new CustomEvent('sinth-storage-ready',{detail:{backend:'IndexedDB',restored:records.length}}));return true}catch(e){console.warn('Sinth IndexedDB unavailable; localStorage fallback active:',e);window.dispatchEvent(new CustomEvent('sinth-storage-ready',{detail:{backend:'localStorage',error:String(e)}}));return false}}
 const proto=Storage.prototype,originalSet=proto.setItem,originalRemove=proto.removeItem;
 proto.setItem=function(key,value){originalSet.call(this,key,value);if(this===window.localStorage)mirror(String(key),String(value))};
 proto.removeItem=function(key){originalRemove.call(this,key);if(this===window.localStorage&&String(key).startsWith(PREFIX)&&db){queue=queue.then(async()=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).delete(String(key));await transactionDone(tx)}).catch(console.warn)}};
 window.SinthStorage={init,ready:null,flush:()=>queue,backend:()=>ready?'IndexedDB':supported()?'Inicializando IndexedDB':'localStorage',exportData:async()=>{await queue;return (await getAll()).filter(x=>x.key.startsWith(PREFIX))},importData:async records=>{if(!Array.isArray(records))throw new Error('Backup inválido');for(const x of records){if(!x||typeof x.key!=='string'||!x.key.startsWith(PREFIX)||typeof x.value!=='string')throw new Error('Registro inválido no backup');localStorage.setItem(x.key,x.value)}await queue;return records.length}};
 window.SinthStorage.ready=init();
})();