import {delShop, load, putShop} from './db.js';
import {render} from './products.js';
import {$, S, backScreen, dropOv, go, openOv, parseLoc, say, setGuard, shopByUid, toHome, today, uid} from './utils.js';
let curShop=null,sloc=null,sdelArmed=false;
export function setShop(v){$('shop').value=shopByUid(v)?v:''}
const PAL=[['#0b3d91','#ffffff'],['#000000','#ffd400'],['#5b1a8a','#ffffff'],['#00574b','#ffffff'],['#33691e','#ffffff'],['#3e2723','#ffe082'],['#1a237e','#ffd400'],['#263238','#ffffff']];
const sortedShops=()=>S.shops.slice().sort((a,b)=>(b.created||0)-(a.created||0));
const shopLabel=s=>s.name+' - '+(s.date||'');
function build(box,head,sel,onPick){box.innerHTML='';
if(head){const r=document.createElement('div');r.className='two';[['all','كل المحلات'],['__new','➕ جديد']].forEach(([v,t])=>{const b=document.createElement('button');b.className='pbtn'+(v===sel?' selb':'');b.textContent=(v===sel?'✔ ':'')+t;b.onclick=()=>onPick(v);r.append(b)});box.append(r)}
sortedShops().forEach((s,i)=>{const b=document.createElement('button');b.className='shopb'+(s.uid===sel?' sel':'');const on=s.uid===sel;b.style.background=on?'#5a0f2e':PAL[i%PAL.length][0];b.style.color=on?'#ffffff':PAL[i%PAL.length][1];b.textContent=(on?'✔ ':'')+shopLabel(s);b.onclick=()=>onPick(s.uid);box.append(b)})}
export function openPicker(box,sel,onPick){build(box,false,sel,onPick)}
const setList=o=>{const l=$('shopList');l.classList.toggle('hide',!o);$('shopBtn').setAttribute('aria-expanded',o);if(o){build(l,true,S.shopF,pickHome);openOv('shops',()=>setList(false))}else dropOv('shops')};
function pickHome(v){setList(false);if(v==='__new'){openShop(null);return}S.shopF=v;fillShops();render()}
$('shopBtn').onclick=()=>setList($('shopList').classList.contains('hide'));
export function fillShops(){if(!shopByUid(S.shopF))S.shopF='all';const s=shopByUid(S.shopF),b=$('shopBtn'),i=s?sortedShops().findIndex(x=>x.uid===s.uid):-1,p=i>=0?PAL[i%PAL.length]:null;
b.textContent=(s?shopLabel(s):'كل المحلات')+' ▾';b.style.background=p?p[0]:'';b.style.color=p?p[1]:'';$('actbar').classList.toggle('hide',!s);
if(!$('shopList').classList.contains('hide'))build($('shopList'),true,S.shopF,pickHome)}
export function showLoc(acc){$('sloc').textContent=sloc?'✅ الموقع جاهز، يُحفظ عند حفظ المحل'+(acc?' (دقة نحو '+acc+' م)':''):'لا يوجد موقع بعد'}
export function openMap(x){if(x&&x.lat!=null)window.open('https://www.google.com/maps?q='+x.lat+','+x.lng,'_blank');else say('لا يوجد موقع محفوظ. افتح تعديل المحل ثم حدّث الموقع.')}
let locTok=0,sSnap='';
const hfBoxes=[['price','hf-price'],['qty','hf-qty'],['note','hf-note']];
const hiddenNow=()=>hfBoxes.filter(([k,id])=>!$(id).checked).map(([k])=>k);
const setPanel=o=>{$('fieldsPanel').classList.toggle('hide',!o);if(o)openOv('fields',()=>setPanel(false));else dropOv('fields')};
$('fieldsBtn').onclick=()=>setPanel($('fieldsPanel').classList.contains('hide'));
setGuard('sform',()=>curShop?JSON.stringify([$('sname').value,$('sdate').value,sloc&&[sloc.lat,sloc.lng],hiddenNow()])!==sSnap:($('sname').value.trim()!==''||$('mloc').value.trim()!==''||hiddenNow().length>0));
export function getLoc(){const pp=document.permissionsPolicy||document.featurePolicy,tok=++locTok,live=()=>tok===locTok&&!$('sform').classList.contains('hide');
const stop=t=>{if(!live())return;showLoc();say(t)};
if(!window.isSecureContext)return stop('الموقع يحتاج رابط https. الصق الإحداثيات.');
if(pp&&pp.allowsFeature&&!pp.allowsFeature('geolocation'))return stop('الصفحة داخل إطار يمنع الموقع. افتح الرابط مباشرة.');
if(!navigator.geolocation)return stop('الموقع غير متاح في هذا المتصفح.');
$('sloc').textContent='جارٍ تحديد الموقع…';
const ok=p=>{if(!live())return;sloc={lat:p.coords.latitude,lng:p.coords.longitude};showLoc(Math.round(p.coords.accuracy))};
const fail=e=>stop(e.code===1?'إذن الموقع مرفوض. اسمح به من إعدادات الموقع في Chrome.':e.code===2?'فعّل خدمة الموقع (GPS) في الهاتف.':'انتهت المهلة. أعد المحاولة في مكان مفتوح.');
navigator.geolocation.getCurrentPosition(ok,e=>{if(e.code===1)fail(e);else navigator.geolocation.getCurrentPosition(ok,fail,{enableHighAccuracy:false,timeout:10000,maximumAge:60000})},{enableHighAccuracy:true,timeout:15000,maximumAge:0})}
export function openShop(x){locTok++;curShop=x;sdelArmed=false;$('sdel').textContent='🗑️ حذف';$('sdel').disabled=!x;$('stitle').textContent=x?'تعديل المحل':'محل جديد';$('sname').value=x?x.name:'';$('sdate').value=x?x.date:today();$('mloc').value='';$('manual').classList.remove('hide');
hfBoxes.forEach(([k,id])=>{$(id).checked=!((x&&x.hiddenFields)||[]).includes(k)});setPanel(false);
sloc=x&&x.lat!=null?{lat:x.lat,lng:x.lng}:null;showLoc();sSnap=JSON.stringify([$('sname').value,$('sdate').value,sloc&&[sloc.lat,sloc.lng],hiddenNow()]);go('sform');if(!x)getLoc();setTimeout(()=>$('sname').focus(),50)}
export function setManual(t){const p=parseLoc(t);if(!p)return false;sloc=p;showLoc();return true}
$('sgps').onclick=getLoc;
$('mloc').oninput=()=>setManual($('mloc').value);
$('mset').onclick=()=>say(setManual($('mloc').value)?'تم أخذ الموقع. اضغط «حفظ المحل» ليُحفظ ✅':'الصق إحداثيات مثل 24.7136, 46.6753 أو رابط خرائط طويلاً.');
$('mmaps').onclick=()=>window.open('https://www.google.com/maps','_blank');
$('mpaste').onclick=async()=>{try{const t=await navigator.clipboard.readText();$('mloc').value=t;say(setManual(t)?'تم أخذ الموقع. اضغط «حفظ المحل» ليُحفظ ✅':'الحافظة لا تحتوي إحداثيات.')}catch(e){say('تعذر اللصق ('+e.name+'). اضغط مطولاً داخل الحقل.')}};
$('scancel').onclick=()=>backScreen();
$('sname').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('ssave').click()}};
$('ssave').onclick=async()=>{const n=$('sname').value.trim();if(!n){say('اكتب اسم المحل');return}const rec={...(curShop||{}),uid:curShop?curShop.uid:uid(),name:n,date:$('sdate').value||today(),lat:sloc?sloc.lat:null,lng:sloc?sloc.lng:null,created:curShop?curShop.created:Date.now(),updated:Date.now(),hiddenFields:hiddenNow()};if(curShop)rec.id=curShop.id;try{await putShop(rec);S.shopF=rec.uid;await load();toHome();say('تم حفظ المحل ✅')}catch(e){say('تعذر حفظ المحل: '+e.name)}};
$('sdel').onclick=async()=>{if(!sdelArmed){sdelArmed=true;$('sdel').textContent='⚠️ تأكيد';say('اضغط حذف مرة أخرى لتأكيد حذف المحل');return}try{await delShop(curShop.id);S.shopF='all';await load();toHome();say('تم حذف المحل. منتجاته باقية.')}catch(e){say('تعذر الحذف: '+e.name)}};
$('shopEdit').onclick=()=>openShop(shopByUid(S.shopF));
$('shopMap').onclick=()=>openMap(shopByUid(S.shopF));
