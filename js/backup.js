import {addItem, addShop, load, meta, putItem, putShop} from './db.js';
import {getText, setText} from './settings.js';
import {$, S, choose, download, ph, safe, say, shopByUid, shopName, today, uid} from './utils.js';
export const KB='lastBackup';
export function updateBk(){let n=0;S.items.forEach(i=>ph(i).forEach(p=>{if(!p.sent)n++}));let last=0;try{last=+localStorage.getItem(KB)||0}catch(e){}$('bkinfo').textContent=S.items.length?(n||Date.now()-last>6048e5?'⚠️ '+n:'✅'):''}
let dir=null,busy=false;
meta('readonly',o=>o.get('dir')).then(h=>dir=h||null).catch(()=>{});
export function dataJSON(){return JSON.stringify({v:4,text:getText(),date:Date.now(),shops:S.shops.map(s=>({uid:s.uid,name:s.name,date:s.date,lat:s.lat,lng:s.lng,created:s.created,updated:s.updated||0,hiddenFields:s.hiddenFields||[]})),items:S.items.map(i=>({uid:i.uid,name:i.name,price:i.price,qty:i.qty,note:i.note,date:i.date,time:i.time,shop:i.shopUid,category:i.category||'',favorite:!!i.favorite,updated:i.updated||0,files:ph(i).map(p=>p.file)}))})}
export const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
export async function zip(list){const out=[],cdir=[];let off=0,dl=0;const enc=new TextEncoder();
for(const f of list){const d=new Uint8Array(await f.blob.arrayBuffer());let c=-1;for(const x of d)c=CRC[(c^x)&255]^(c>>>8);c=(c^-1)>>>0;const n=enc.encode(f.name);
const h=(len,sig)=>{const v=new DataView(new ArrayBuffer(len));v.setUint32(0,sig,true);return v};
const l=h(30,0x04034b50);l.setUint16(4,20,true);l.setUint16(6,0x800,true);l.setUint16(12,33,true);l.setUint32(14,c,true);l.setUint32(18,d.length,true);l.setUint32(22,d.length,true);l.setUint16(26,n.length,true);
const e=h(46,0x02014b50);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x800,true);e.setUint16(14,33,true);e.setUint32(16,c,true);e.setUint32(20,d.length,true);e.setUint32(24,d.length,true);e.setUint16(28,n.length,true);e.setUint32(42,off,true);
out.push(l,n,d);cdir.push(e,n);off+=30+n.length+d.length;dl+=46+n.length}
const z=new DataView(new ArrayBuffer(22));z.setUint32(0,0x06054b50,true);z.setUint16(8,list.length,true);z.setUint16(10,list.length,true);z.setUint32(12,dl,true);z.setUint32(16,off,true);
return new Blob([...out,...cdir,z],{type:'application/zip'})}
let parts=null,partN=0;
export async function zipBackup(){if(!parts){parts=[[{name:'data.json',blob:new Blob([dataJSON()])}]];partN=0;let size=0;for(const i of S.items)for(const p of ph(i)){p.file=p.file||safe(i.name)+'-'+uid()+'.jpg';if(size+p.blob.size>5e7){parts.push([]);size=0}parts.at(-1).push({name:p.file,blob:p.blob});size+=p.blob.size}parts[0][0].blob=new Blob([dataJSON()])}
download(await zip(parts[partN]),'أرشيف-'+today()+'-'+(++partN)+'.zip');
if(partN<parts.length)say('نزل الجزء '+partN+' من '+parts.length+'. اضغط السحابة للتالي.');else{parts=null;await markAllSent();say('اكتملت ملفات ZIP في مجلد التنزيلات ✅')}}
export async function readZip(f){const out={};let o=0;while(o+30<f.size){const v=new DataView(await f.slice(o,o+30).arrayBuffer());if(v.getUint32(0,true)!==0x04034b50)break;if(v.getUint16(8,true))throw new Error('ملف ZIP مضغوط. فكه أولاً');const len=v.getUint32(18,true),n=v.getUint16(26,true),at=o+30+n+v.getUint16(28,true);const name=await f.slice(o+30,o+30+n).text();out[name]=f.slice(at,at+len,name.endsWith('.jpg')?'image/jpeg':'');o=at+len}return out}
export async function restore(map,inFolder){const key=Object.keys(map).filter(n=>/\.json(\.txt)?$/i.test(n)).sort((a,b)=>(a==='data.json')?-1:(b==='data.json')?1:b.localeCompare(a))[0];if(!key)throw new Error('لا يوجد ملف بيانات (data.json)');
const data=JSON.parse(await map[key].text());
const newer=(a,b)=>(+a.updated||0)>0&&(+a.updated||0)>(+b.updated||0);
for(const x of data.shops||[]){const n={...x,updated:+x.updated||0,hiddenFields:Array.isArray(x.hiddenFields)?x.hiddenFields:[]};const l=shopByUid(x.uid);if(!l)await addShop(n);else if(newer(n,l))await putShop({...l,...n,id:l.id})}
if(data.text&&!getText())setText(data.text);
const have=new Map(S.items.map(i=>[i.uid,i]));let ok=0,up=0,miss=0;
for(const r of data.items||[]){const base={name:r.name,price:r.price,qty:r.qty,note:r.note,date:r.date,time:r.time,shopUid:r.shop,category:r.category||'',favorite:!!r.favorite,updated:+r.updated||0};const l=have.get(r.uid);
if(l){if(newer(base,l)){await putItem({...l,...base,id:l.id});up++}continue}
const names=r.files||[r.file];const photos=names.filter(n=>map[n]).map(n=>({blob:map[n],file:n,sent:inFolder}));if(photos.length<names.length)miss++;if(!photos.length)continue;
await addItem({photos,blob:photos[0].blob,uid:r.uid,...base});ok++}
await load();return 'تمت استعادة '+ok+' منتج'+(up?'، وتحديث '+up:'')+(miss?'، وتنقص صور من '+miss:'')}
async function markAllSent(){for(const i of S.items){if(ph(i).some(p=>!p.sent)){ph(i).forEach(p=>{p.sent=true});await putItem(i)}}try{localStorage.setItem(KB,Date.now())}catch(e){}updateBk()}
export async function folderFiles(h){const map={};for await(const e of h.values())if(e.kind==='file')map[e.name]=await e.getFile();return map}
export async function write(h,name,blob){const w=await (await h.getFileHandle(name,{create:true})).createWritable();await w.write(blob);await w.close()}
export async function getDir(pick){if(pick||!dir){const h=await showDirectoryPicker({id:'archive',mode:'readwrite'});const map=await folderFiles(h);let msg='';if(map['data.json'])msg=await restore(map,true);dir=h;await meta('readwrite',o=>o.put(h,'dir'));return msg}
if(await dir.queryPermission({mode:'readwrite'})!=='granted'&&await dir.requestPermission({mode:'readwrite'})!=='granted')throw new Error('لم تسمح بالكتابة في المجلد');return ''}
export async function backup(){const have=await folderFiles(dir);let n=0;
for(const i of S.items){let ch=false;if(!i.uid){i.uid=uid();ch=true}for(const p of ph(i)){if(!p.file){p.file=safe(shopName(i))+'-'+safe(i.name)+'-'+uid()+'.jpg';p.sent=false;ch=true}
if(!p.sent||!have[p.file]||have[p.file].size!==p.blob.size){await write(dir,p.file,p.blob);p.sent=true;ch=true;say('جارٍ النسخ… '+(++n))}}if(ch)await putItem(i)}
await write(dir,'data.json',new Blob([dataJSON()]));try{localStorage.setItem(KB,Date.now())}catch(e){}updateBk();return 'اكتمل النسخ إلى المجلد «'+dir.name+'» ✅'}
export async function run(job){if(busy)return;busy=true;try{const t=await job();if(t)say(t)}catch(e){if(e.name!=='AbortError')say('تعذرت العملية: '+(e.message||e.name))}busy=false}
$('bk').onclick=()=>run(async()=>{if(!S.items.length&&!S.shops.length&&!dir)return 'لا توجد بيانات للنسخ. للاستعادة اضغط زر الاستعادة.';if(!window.showDirectoryPicker){await zipBackup();return}await getDir(false);return backup()});
$('rs').onclick=()=>{if(window.showDirectoryPicker)run(async()=>(await getDir(true))||'تم ربط المجلد. لا توجد فيه نسخة سابقة.');else choose('frs')()};
$('frs').onchange=e=>run(async()=>{const map={};for(const f of e.target.files){if(/\.zip$/i.test(f.name))Object.assign(map,await readZip(f));else map[f.name]=f}return restore(map,false)});
