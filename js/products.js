import {delItem, load, putItem} from './db.js';
import {makeThumb, resizeImg} from './images.js';
import {prepare} from './share.js';
import {openMap, setShop} from './shops.js';
import {$, S, download, nowTime, num, opt, ph, safe, say, shopByUid, shopName, show, uid} from './utils.js';
let urls=[],delArmed=false;
export function render(){
  urls.forEach(u=>URL.revokeObjectURL(u));urls=[];
  const q=$('q').value.trim().toLowerCase();
  const list=S.items.slice().sort(sortFn).filter(i=>(S.shopF==='all'||i.shopUid===S.shopF)&&(!q||((i.name||'')+' '+(i.note||'')+' '+shopName(i)).toLowerCase().includes(q)));
  $('count').textContent=(list.length?'عدد المنتجات: '+list.length:'لا توجد منتجات لهذا المحل بعد');
  const g=$('grid');g.innerHTML='';
  list.forEach(i=>{
    const u=URL.createObjectURL(i.thumb||i.blob);urls.push(u);
    const b=document.createElement('button');b.className='card';
    const im=document.createElement('img');im.src=u;im.loading='lazy';im.decoding='async';im.alt=i.name||'منتج';
    const t=document.createElement('div');t.className='t';
    t.append((i.name||'بدون اسم')+(i.price?' - '+i.price:''));const sn=shopName(i);if(sn){const d=document.createElement('div');d.className='sub';d.textContent='🏪 '+sn;t.append(d)}
    
    
    b.append(im,t);b.onclick=()=>openDetail(i);g.append(b);
  });
}
export function renderFstrip(){const box=$('fstrip');box.innerHTML='';S.fp.forEach((p,k)=>{const w=document.createElement('div');w.className='fph';const im=document.createElement('img');im.src=URL.createObjectURL(p.thumb||p.blob);im.alt='صورة '+(k+1);const b=document.createElement('button');b.className='fx';b.textContent='✖';b.setAttribute('aria-label','حذف الصورة '+(k+1));b.onclick=()=>{if(S.fp.length<2){say('يجب أن تبقى صورة واحدة على الأقل');return}S.fp.splice(k,1);renderFstrip()};w.append(im,b);box.append(w)});$('addrow').classList.toggle('hide',S.fp.length>=4)}
export function openForm(i){S.cur=i;if(i)S.fp=ph(i).map(p=>({...p}));$('ftitle').textContent=i?'تعديل المنتج':'منتج جديد';for(const k of ['name','price','qty','note'])$(k).value=i?i[k]||'':'';setShop(i?i.shopUid:S.shopF);$('ptime').value=i&&i.time||nowTime();const sh=shopByUid($('shop').value);$('shoplbl').textContent=sh?'🏪 '+sh.name+' - '+sh.date:'';$('shop').classList.toggle('hide',!!sh);renderFstrip();show('form');setTimeout(()=>$('name').focus(),50)}
export async function addPhotos(files){if(!files.length)return;const inForm=!$('form').classList.contains('hide');say('جارٍ تجهيز الصورة…');const room=4-(inForm?S.fp.length:0);const out=[];for(const f of files.slice(0,room))out.push({blob:await resizeImg(f)});$('msg').classList.add('hide');if(inForm){S.fp=S.fp.concat(out);renderFstrip()}else{S.fp=out;openForm(null)}if(files.length>room)say('الحد الأقصى 4 صور للمنتج')}
$('cancel').onclick=()=>show(S.cur?'detail':'home');
$('save').onclick=async()=>{if(!$('shop').value){say('اختر المحل أولاً');return}if($('save').disabled)return;$('save').disabled=true;
try{const photos=[];for(const p of S.fp)photos.push({blob:p.blob,thumb:p.thumb||await makeThumb(p.blob),file:p.file||null,sent:!!p.sent});
const rec={...(S.cur||{}),photos,blob:photos[0].blob,thumb:photos[0].thumb,shopUid:$('shop').value,time:$('ptime').value||nowTime(),date:S.cur?S.cur.date:Date.now(),uid:S.cur&&S.cur.uid||uid(),category:(S.cur&&S.cur.category)||'',favorite:!!(S.cur&&S.cur.favorite),updated:Date.now()};for(const k of ['name','price','qty','note'])rec[k]=$(k).value.trim();if(S.cur)rec.id=S.cur.id;
await putItem(rec);S.shopF=rec.shopUid;await load();show('home');say('تم الحفظ ✅')}catch(e){say('تعذر الحفظ: '+e.name)}$('save').disabled=false};
export function openDetail(i){S.cur=i;prepare(i);delArmed=false;$('del').textContent='🗑️';const sh=shopByUid(i.shopUid),L=ph(i);
const box=$('dstrip');box.innerHTML='';L.forEach((p,k)=>{const im=document.createElement('img');im.src=URL.createObjectURL(p.blob);im.alt=(i.name||'منتج')+' '+(k+1);box.append(im)});$('dcount').textContent='الصور: '+L.length;$('shq').classList.add('hide');
$('dname').textContent=i.name||'بدون اسم';$('dinfo').innerHTML='';[['السعر',i.price],['الكمية',i.qty],['المحل',sh&&sh.name],['التاريخ',sh&&sh.date],['الوقت',i.time],['ملاحظات',i.note]].forEach(([a,v])=>{if(!v)return;const d=document.createElement('div');d.textContent=a+': '+v;$('dinfo').append(d)});
$('dmap').classList.toggle('hide',!(sh&&sh.lat!=null));show('detail')}
$('back').onclick=()=>show('home');
$('edit').onclick=()=>openForm(S.cur);
$('dmap').onclick=()=>openMap(shopByUid(S.cur.shopUid));
$('del').onclick=async()=>{if(!delArmed){delArmed=true;$('del').textContent='⚠️';say('اضغط مرة أخرى لتأكيد الحذف');return}try{await delItem(S.cur.id);await load();show('home');say('تم الحذف')}catch(e){say('تعذر الحذف: '+e.name)}};
$('dl').onclick=async()=>{const L=ph(S.cur);for(let k=0;k<L.length;k++){download(L[k].blob,safe(S.cur.name)+'-'+(k+1)+'.jpg');await new Promise(r=>setTimeout(r,500))}say('بدأ تنزيل الصور إلى مجلد التنزيلات')};
let sortM='new';
try{sortM=localStorage.getItem('sortM')||'new'}catch(e){}
export function sortFn(a,b){if(sortM==='old')return a.date-b.date;if(sortM==='name')return (a.name||'').localeCompare(b.name||'','ar');if(sortM==='lo'||sortM==='hi'){const x=num(a.price),y=num(b.price);if(x===null&&y===null)return 0;if(x===null)return 1;if(y===null)return -1;return sortM==='lo'?x-y:y-x}return b.date-a.date}
[['new','الأحدث أولاً'],['old','الأقدم أولاً'],['name','الاسم'],['lo','السعر: الأقل'],['hi','السعر: الأعلى']].forEach(([v,t])=>$('sortf').append(opt(v,t)));
$('sortf').value=sortM;
$('sortf').onchange=e=>{sortM=e.target.value;try{localStorage.setItem('sortM',sortM)}catch(x){}render()};
export function productText(i){const sh=shopByUid(i.shopUid);const p=[];if(i.name)p.push('الاسم: '+i.name);if(i.price)p.push('السعر: '+i.price);if(i.qty)p.push('الكمية: '+i.qty);if(sh){p.push('المحل: '+sh.name);let d=sh.date;try{d=new Date(sh.date+'T00:00:00').toLocaleDateString('ar',{day:'numeric',month:'long',year:'numeric'})}catch(e){}p.push('التاريخ: '+d)}if(i.time)p.push('الوقت: '+i.time);if(i.note)p.push('الملاحظات: '+i.note);return p.length?p.join('. ')+'.':'لا توجد بيانات لهذا المنتج.'}
$('speak').onclick=()=>{const ss=window.speechSynthesis;if(!ss){say('القراءة الصوتية غير متاحة في هذا المتصفح');return}if(ss.speaking){ss.cancel();return}const u=new SpeechSynthesisUtterance(productText(S.cur));u.lang='ar-SA';u.rate=0.9;const vs=ss.getVoices();const v=vs.find(x=>/^ar/i.test(x.lang));if(v)u.voice=v;else if(vs.length)say('لا يوجد صوت عربي في هاتفك. ثبّت «خدمات الكلام من Google» وحمّل اللغة العربية من إعدادات الهاتف.');u.onerror=()=>say('تعذرت القراءة الصوتية. تأكد من تثبيت صوت عربي ورفع صوت الهاتف.');ss.cancel();ss.speak(u)};
$('back').addEventListener('click',()=>{try{speechSynthesis.cancel()}catch(e){}});
export const order=['name','price','qty','note'];
order.forEach((id,k)=>{const el=$(id);
el.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();k<3?$(order[k+1]).focus():$('save').click()}});
if(id==='note')el.addEventListener('beforeinput',e=>{if(e.inputType==='insertLineBreak'){e.preventDefault();$('save').click()}})});
let qt;
$('q').oninput=()=>{clearTimeout(qt);qt=setTimeout(render,250)};
