import {getItem, putItem} from './db.js';
import {render} from './products.js';
import {S} from './utils.js';
export async function makeThumb(b){try{const bm=await createImageBitmap(b);const k=Math.min(1,320/Math.max(bm.width,bm.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(bm.width*k));c.height=Math.max(1,Math.round(bm.height*k));c.getContext('2d').drawImage(bm,0,0,c.width,c.height);return (await new Promise(r=>c.toBlob(r,'image/jpeg',0.7)))||b}catch(e){return b}}
let filling=false;
export async function backfill(){if(filling)return;filling=true;try{let n=0;for(const i of S.items.slice()){if(i.thumb)continue;const th=await makeThumb(i.blob);const r=await getItem(i.id);if(r&&!r.thumb){r.thumb=th;await putItem(r);i.thumb=th;n++;if(n%12===0)render()}}if(n)render()}catch(e){}filling=false}
export async function resizeImg(file){try{const bm=await createImageBitmap(file);const k=Math.min(1,1200/Math.max(bm.width,bm.height));const c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);return (await new Promise(r=>c.toBlob(r,'image/jpeg',0.8)))||file}catch(e){return file}}
