import {delItem, load, putItem} from './db.js';
import {makeThumb, resizeImg} from './images.js';
import {prepare} from './share.js';
import {openMap, openPicker, setShop} from './shops.js';
import {$, S, download, backScreen, dropOv, go, nowTime, norm, openOv, opt, priceNum, ph, revoke, safe, say, setGuard, shopByUid, shopName, toHome, uid, url} from './utils.js';
import {openCam} from './camera.js';
let delArmed=false;
let favOnly=false,viewM='list';
try{viewM=localStorage.getItem('viewM')==='grid'?'grid':'list'}catch(e){}
const hay=i=>norm([i.name,i.note,shopName(i),i.price].join(' '));
async function toggleFav(i){i.favorite=!i.favorite;i.updated=Date.now();try{await putItem(i)}catch(e){i.favorite=!i.favorite;say('تعذر الحفظ: '+e.name);return}render();if(S.cur&&S.cur.id===i.id)favLabel(i)}
const favLabel=i=>{$('dfav').textContent=i.favorite?'★':'☆';$('dfav').setAttribute('aria-pressed',!!i.favorite)};
export function render(){
  revoke('list');
  const q=norm($('q').value.trim()),base=S.items.filter(i=>S.shopF==='all'||i.shopUid===S.shopF);
  const list=base.filter(i=>(!q||hay(i).includes(q))&&(!favOnly||i.favorite)).sort(sortFn);
  $('count').textContent=list.length?'عدد المنتجات: '+list.length:'';
  const em=$('empty');em.classList.toggle('hide',!!list.length);
  em.textContent=list.length?'':!base.length?(S.shopF==='all'?'لا توجد منتجات بعد. اضغط «جديد» في قائمة المحلات لإضافة محل، ثم صوّر أول منتج.':'لا توجد منتجات لهذا المحل بعد.'):q?'لا نتائج للبحث «'+$('q').value.trim()+'».':favOnly?'لا توجد منتجات مفضلة'+(S.shopF==='all'?'':' في هذا المحل')+'.':'لا توجد نتائج.';
  const g=$('grid');g.innerHTML='';
  list.forEach(i=>{
    const w=document.createElement('div');w.className='cw';
    const u=url('list',i.thumb||i.blob);
    const b=document.createElement('button');b.className='card';
    const im=document.createElement('img');im.src=u;im.loading='lazy';im.decoding='async';im.alt=i.name||'منتج';
    const t=document.createElement('div');t.className='t';
    t.append((i.name||'بدون اسم')+(i.price?' - '+i.price:''));const sn=shopName(i);if(sn){const d=document.createElement('div');d.className='sub';d.textContent='🏪 '+sn;t.append(d)}
    b.append(im,t);b.onclick=()=>openDetail(i);
    const st=document.createElement('button');st.className='star';st.textContent=i.favorite?'★':'☆';st.setAttribute('aria-label',i.favorite?'إزالة من المفضلة':'إضافة إلى المفضلة');st.setAttribute('aria-pressed',!!i.favorite);st.onclick=()=>toggleFav(i);
    w.append(b,st);g.append(w);
  });
}
const viewLabel=()=>{$('viewBtn').textContent=viewM==='grid'?'▦ شبكة':'☰ قائمة';$('grid').classList.toggle('tiles',viewM==='grid')};
$('viewBtn').onclick=()=>{viewM=viewM==='grid'?'list':'grid';try{localStorage.setItem('viewM',viewM)}catch(e){}viewLabel();render()};
$('favBtn').onclick=()=>{favOnly=!favOnly;$('favBtn').setAttribute('aria-pressed',favOnly);$('favBtn').classList.toggle('on',favOnly);render()};
$('dfav').onclick=()=>toggleFav(S.cur);
$('cmpJump').onclick=()=>$('cmp').scrollIntoView({behavior:'smooth',block:'start'});
viewLabel();
export function renderFstrip(){const box=$('fstrip');box.innerHTML='';revoke('fstrip');S.fp.forEach((p,k)=>{const w=document.createElement('div');w.className='fph';const im=document.createElement('img');im.src=url('fstrip',p.thumb||p.blob);im.alt='صورة '+(k+1);const b=document.createElement('button');b.className='fx';b.textContent='✖';b.setAttribute('aria-label','حذف الصورة '+(k+1));b.onclick=()=>{if(S.fp.length<2){say('يجب أن تبقى صورة واحدة على الأقل');return}S.fp.splice(k,1);renderFstrip()};w.append(im,b);box.append(w)});$('addrow').classList.toggle('hide',S.fp.length>=4)}
const FIELDS=[['price','price'],['qty','qty'],['note','note']];
export const visible=()=>['name',...FIELDS.map(f=>f[1]).filter(id=>!$('w-'+id).classList.contains('hide'))];
export function applyFields(){const sh=shopByUid($('shop').value),hf=(sh&&sh.hiddenFields)||[];FIELDS.forEach(([k,id])=>$('w-'+id).classList.toggle('hide',hf.includes(k)));const v=visible();v.forEach((id,n)=>$(id).setAttribute('enterkeyhint',n===v.length-1?'done':'next'))}
function shopChip(sel){const sh=shopByUid($('shop').value);$('shoplbl').textContent=sh?'🏪 '+sh.name+' - '+sh.date:'';$('shopPick').textContent=sh?'🏪 تغيير المحل':'🏪 اختر المحل';$('shopPick').classList.toggle('hide',!!sh&&!sel)}
const setPick=o=>{const l=$('shopList2');l.classList.toggle('hide',!o);if(o){openPicker(l,$('shop').value,u=>{$('shop').value=u;setPick(false);shopChip(true);applyFields()});openOv('pick',()=>setPick(false))}else dropOv('pick')};
$('shopPick').onclick=()=>setPick($('shopList2').classList.contains('hide'));
let snap='';
const formState=()=>JSON.stringify([$('name').value,$('price').value,$('qty').value,$('note').value,$('shop').value,S.fp.map(p=>p.file||'x')]);
setGuard('form',()=>formState()!==snap||(!S.cur&&S.fp.length>0));
export function openForm(i,dup){S.cur=i;const src=i||dup;if(i)S.fp=ph(i).map(p=>({...p}));else if(dup)S.fp=[];$('ftitle').textContent=i?'تعديل المنتج':dup?'نسخ منتج: صوّره من جديد':'منتج جديد';
for(const k of ['name','price','qty','note'])$(k).value=src?src[k]||'':'';
setShop(src?src.shopUid:S.shopF);setPick(false);$('ptime').value=i&&i.time||nowTime();shopChip(!!dup);applyFields();renderFstrip();snap=formState();go('form');setTimeout(()=>$('name').focus(),50)}
export async function addPhotos(files){if(!files.length)return;const inForm=!$('form').classList.contains('hide');say('جارٍ تجهيز الصورة…');const room=4-(inForm?S.fp.length:0);const out=[];for(const f of files.slice(0,room))out.push({blob:await resizeImg(f)});$('msg').classList.add('hide');if(inForm){S.fp=S.fp.concat(out);renderFstrip()}else{S.fp=out;openForm(null)}if(files.length>room)say('الحد الأقصى 4 صور للمنتج')}
$('cancel').onclick=()=>backScreen();
async function doSave(again){if(!$('shop').value){say('اختر المحل أولاً');return}if(!S.fp.length){say('صوّر المنتج أولًا (صورة واحدة على الأقل)');return}if($('save').disabled)return;$('save').disabled=$('saveNew').disabled=true;
try{const photos=[];for(const p of S.fp)photos.push({blob:p.blob,thumb:p.thumb||await makeThumb(p.blob),file:p.file||null,sent:!!p.sent});
const rec={...(S.cur||{}),photos,blob:photos[0].blob,thumb:photos[0].thumb,shopUid:$('shop').value,time:$('ptime').value||nowTime(),date:S.cur?S.cur.date:Date.now(),uid:S.cur&&S.cur.uid||uid(),favorite:!!(S.cur&&S.cur.favorite),updated:Date.now()};for(const k of ['name','price','qty','note'])rec[k]=$(k).value.trim();if(S.cur)rec.id=S.cur.id;
await putItem(rec);S.shopF=rec.shopUid;await load();toHome();say('تم الحفظ ✅');if(again)openCam()}catch(e){say('تعذر الحفظ: '+e.name)}$('save').disabled=$('saveNew').disabled=false}
$('save').onclick=()=>doSave(false);
$('saveNew').onclick=()=>doSave(true);
export function openDetail(i){S.cur=i;prepare(i);delArmed=false;$('del').textContent='🗑️';const sh=shopByUid(i.shopUid),L=ph(i);revoke('detail');
const box=$('dstrip');box.innerHTML='';L.forEach((p,k)=>{const im=document.createElement('img');im.src=url('detail',p.blob);im.alt=(i.name||'منتج')+' '+(k+1);box.append(im)});$('dcount').textContent='الصور: '+L.length;$('shq').classList.add('hide');dropOv('shq');
$('dname').textContent=i.name||'بدون اسم';favLabel(i);$('dinfo').innerHTML='';[['السعر',i.price],['الكمية',i.qty],['المحل',sh&&sh.name],['التاريخ',sh&&sh.date],['الوقت',i.time],['ملاحظات',i.note]].forEach(([a,v])=>{if(!v)return;const d=document.createElement('div');d.textContent=a+': '+v;$('dinfo').append(d)});
$('dmap').disabled=!(sh&&sh.lat!=null);
const key=norm(i.name),oth=key?S.items.filter(x=>x.id!==i.id&&x.shopUid!==i.shopUid&&norm(x.name)===key):[];
oth.sort((a,b)=>{const x=priceNum(a.price),y=priceNum(b.price);if(x===null&&y===null)return 0;if(x===null)return 1;if(y===null)return -1;return x-y});
const cl=$('cmpList');cl.innerHTML='';oth.forEach(x=>{const b=document.createElement('button');b.className='cmpb';const a=document.createElement('span'),c=document.createElement('span');a.textContent='🏪 '+(shopName(x)||'بلا محل');c.textContent=x.price||'بدون سعر';b.append(a,c);b.onclick=()=>openDetail(x);cl.append(b)});
$('cmp').classList.toggle('hide',!oth.length);const ns=new Set(oth.map(x=>x.shopUid)).size,j=$('cmpJump');j.classList.toggle('hide',!ns);j.textContent='💲 مقارنة الأسعار في '+(ns===1?'محل آخر':ns===2?'محلين آخرين':ns<=10?ns+' محلات أخرى':ns+' محلًا آخر')+' ▼';go('detail')}
$('back').onclick=()=>backScreen(true);
$('dup').onclick=()=>openForm(null,S.cur);
$('edit').onclick=()=>openForm(S.cur);
$('dmap').onclick=()=>openMap(shopByUid(S.cur.shopUid));
$('del').onclick=async()=>{if(!delArmed){delArmed=true;$('del').textContent='⚠️';say('اضغط مرة أخرى لتأكيد الحذف');return}try{await delItem(S.cur.id);await load();toHome();say('تم الحذف')}catch(e){say('تعذر الحذف: '+e.name)}};
$('dl').onclick=async()=>{const L=ph(S.cur);for(let k=0;k<L.length;k++){download(L[k].blob,safe(S.cur.name)+'-'+(k+1)+'.jpg');await new Promise(r=>setTimeout(r,500))}say('بدأ تنزيل الصور إلى مجلد التنزيلات')};
let sortM='new';
try{sortM=localStorage.getItem('sortM')||'new'}catch(e){}
export function sortFn(a,b){if(sortM==='old')return a.date-b.date;if(sortM==='name')return (a.name||'').localeCompare(b.name||'','ar');if(sortM==='lo'||sortM==='hi'){const x=priceNum(a.price),y=priceNum(b.price);if(x===null&&y===null)return 0;if(x===null)return 1;if(y===null)return -1;return sortM==='lo'?x-y:y-x}return b.date-a.date}
[['new','الأحدث أولاً'],['old','الأقدم أولاً'],['name','الاسم'],['lo','السعر: الأقل'],['hi','السعر: الأعلى']].forEach(([v,t])=>$('sortf').append(opt(v,t)));
$('sortf').value=sortM;
$('sortf').onchange=e=>{sortM=e.target.value;try{localStorage.setItem('sortM',sortM)}catch(x){}render()};
export function productText(i){const sh=shopByUid(i.shopUid);const p=[];if(i.name)p.push('الاسم: '+i.name);if(i.price)p.push('السعر: '+i.price);if(i.qty)p.push('الكمية: '+i.qty);if(sh){p.push('المحل: '+sh.name);let d=sh.date;try{d=new Date(sh.date+'T00:00:00').toLocaleDateString('ar',{day:'numeric',month:'long',year:'numeric'})}catch(e){}p.push('التاريخ: '+d)}if(i.time)p.push('الوقت: '+i.time);if(i.note)p.push('الملاحظات: '+i.note);return p.length?p.join('. ')+'.':'لا توجد بيانات لهذا المنتج.'}
$('speak').onclick=()=>{const ss=window.speechSynthesis;if(!ss){say('القراءة الصوتية غير متاحة في هذا المتصفح');return}if(ss.speaking){ss.cancel();return}const u=new SpeechSynthesisUtterance(productText(S.cur));u.lang='ar-SA';u.rate=0.9;const vs=ss.getVoices();const v=vs.find(x=>/^ar/i.test(x.lang));if(v)u.voice=v;else if(vs.length)say('لا يوجد صوت عربي في هاتفك. ثبّت «خدمات الكلام من Google» وحمّل اللغة العربية من إعدادات الهاتف.');u.onerror=()=>say('تعذرت القراءة الصوتية. تأكد من تثبيت صوت عربي ورفع صوت الهاتف.');ss.cancel();ss.speak(u)};
$('back').addEventListener('click',()=>{try{speechSynthesis.cancel()}catch(e){}});
// Enter: next visible field; in the last visible field it saves (a new product also opens the camera again)
const enterSave=()=>S.cur?$('save').click():$('saveNew').click();
['name','price','qty'].forEach(id=>$(id).addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();const v=visible(),k=v.indexOf(id);k<v.length-1?$(v[k+1]).focus():enterSave()}}));
$('note').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();enterSave()}});
$('note').addEventListener('beforeinput',e=>{if(e.inputType==='insertLineBreak'){e.preventDefault();enterSave()}});
let qt;
$('q').oninput=()=>{clearTimeout(qt);qt=setTimeout(render,250)};
