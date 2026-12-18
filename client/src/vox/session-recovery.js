// IndexedDB keeps captured audio local without filling localStorage or uploading it.
export function validSession(s){return Boolean(s&&s.version===1&&['auto','seq'].includes(s.mode)&&s.preset?.version===1&&Array.isArray(s.rows)&&s.rows.length===7&&s.rows.every(r=>Array.isArray(r.steps)&&r.steps.length===16&&r.steps.every(v=>Number.isFinite(v)&&v>=0&&v<=1))&&Array.isArray(s.kits)&&s.kits.length<=64)}
export function createSessionRecovery(){
 let dbPromise,previous=[];
 const database=()=>dbPromise??=new Promise((resolve,reject)=>{const r=indexedDB.open('hella-vox-session',1);r.onupgradeneeded=()=>{r.result.createObjectStore('state');r.result.createObjectStore('audio')};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
 return {
 async save(s){const db=await database(),tx=db.transaction(['state','audio'],'readwrite'),audio=tx.objectStore('audio');const next=s.rows.map(r=>r.capture);
 const rows=s.rows.map((row,i)=>{if(previous[i]!==row.capture){if(row.capture)audio.put(row.capture,i);else audio.delete(i)}return {...row,capture:!!row.capture}});
 tx.objectStore('state').put({...s,rows},'latest');await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});previous=next;
 },
 async load(){const db=await database(),tx=db.transaction(['state','audio'],'readonly');const get=(store,key)=>new Promise((resolve,reject)=>{const r=tx.objectStore(store).get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
 const [s,...captures]=await Promise.all([get('state','latest'),...Array.from({length:7},(_,i)=>get('audio',i))]);if(!validSession(s))return null;
 s.rows.forEach((r,i)=>{const c=captures[i];r.capture=r.capture&&c?.channels?.length===2&&c.channels.every(a=>a instanceof Float32Array&&a.length>0&&a.length<=c.sampleRate*13)&&Number.isFinite(c.sampleRate)?c:undefined});previous=s.rows.map(r=>r.capture);return s;
 }
 };
}
