import {updateBk} from './backup.js';
import {backfill} from './images.js';
import {render} from './products.js';
import {fillShops} from './shops.js';
import {S} from './utils.js';
let db=null;
export async function initDB(){db=await openDB()}
export const getItem=id=>tx('readonly',s=>s.get(id));
export const putItem=r=>tx('readwrite',o=>o.put(r));
export const addItem=r=>tx('readwrite',o=>o.add(r));
export const delItem=id=>tx('readwrite',o=>o.delete(id));
export const putShop=r=>tx('readwrite',o=>o.put(r),'shops');
export const addShop=r=>tx('readwrite',o=>o.add(r),'shops');
export const delShop=id=>tx('readwrite',o=>o.delete(id),'shops');
export function openDB(){return new Promise((res,rej)=>{const r=indexedDB.open('product-archive',2);
r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('items'))d.createObjectStore('items',{keyPath:'id',autoIncrement:true});if(!d.objectStoreNames.contains('shops'))d.createObjectStore('shops',{keyPath:'id',autoIncrement:true})};
r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
export function tx(mode,fn,st='items'){return new Promise((res,rej)=>{const t=db.transaction(st,mode);const rq=fn(t.objectStore(st));t.oncomplete=()=>res(rq&&rq.result);t.onerror=()=>rej(t.error)})}
export async function load(){S.shops=(await tx('readonly',s=>s.getAll(),'shops'))||[];S.items=(await tx('readonly',s=>s.getAll()))||[];S.items.sort((a,b)=>b.date-a.date);fillShops();render();updateBk();backfill()}
export function meta(mode,fn){return new Promise((res,rej)=>{const o=indexedDB.open('archive-meta',1);o.onupgradeneeded=()=>o.result.createObjectStore('k');o.onerror=()=>rej(o.error);o.onsuccess=()=>{const t=o.result.transaction('k',mode),q=fn(t.objectStore('k'));t.oncomplete=()=>{o.result.close();res(q.result)};t.onerror=()=>rej(t.error)}})}
