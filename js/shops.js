import {delShop, load, putShop} from './db.js';
import {render} from './products.js';
import {$, S, backScreen, dropOv, go, openOv, opt, parseLoc, say, setGuard, shopByUid, toHome, today, uid} from './utils.js';
let curShop=null,sloc=null,sdelArmed=false;
export function setShop(v){const sp=$('shop');sp.value=v||'';if(sp.value!==(v||''))sp.value=''}
export function fillShops(){const sf=$('shopf'),sp=$('shop'),keep=sp.value;sf.innerHTML='';sp.innerHTML='';sf.append(opt('all','كل المحلات'));sf.append(opt('__new','➕ إضافة محل جديد'));S.shops.slice().sort((a,b)=>(b.created||0)-(a.created||0)).forEach(s=>{const lb=s.name+' - '+(s.date||'');sf.append(opt(s.uid,lb));sp.append(opt(s.uid,lb))});if(!shopByUid(S.shopF))S.shopF='all';sf.value=S.shopF;setShop(keep);$('actbar').classList.toggle('hide',S.shopF==='all')}
export function showLoc(acc){$('sloc').textContent=sloc?'✅ الموقع جاهز، يُحفظ عند حفظ المحل'+(acc?' (دقة نحو '+acc+' م)':''):'لا يوجد موقع بعد'}
export function openMap(x){if(x&&x.lat!=null)window.open('https://www.google.com/maps?q='+x.lat+','+x.lng,'_blank');else say('لا يوجد موقع محفوظ. افتح تعديل المحل ثم حدّث الموقع.')}
let locTok=0,sSnap='';
const hfBoxes=[['price','hf-price'],['qty','hf-qty'],['category','hf-category'],['note','hf-note']];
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
export function openShop(x){locTok++;curShop=x;sdelArmed=false;$('sdel').textContent='🗑️ حذف المحل';$('sdel').classList.toggle('hide',!x);$('stitle').textContent=x?'تعديل المحل':'محل جديد';$('sname').value=x?x.name:'';$('sdate').value=x?x.date:today();$('mloc').value='';$('manual').classList.remove('hide');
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
$('sdel').onclick=async()=>{if(!sdelArmed){sdelArmed=true;$('sdel').textContent='⚠️ اضغط مرة أخرى لتأكيد حذف المحل';return}try{await delShop(curShop.id);S.shopF='all';await load();toHome();say('تم حذف المحل. منتجاته باقية.')}catch(e){say('تعذر الحذف: '+e.name)}};
$('shopf').onchange=e=>{const v=e.target.value;if(v==='__new'){e.target.value=S.shopF;openShop(null);return}S.shopF=v;$('actbar').classList.toggle('hide',v==='all');render()};
$('shopEdit').onclick=()=>openShop(shopByUid(S.shopF));
$('shopMap').onclick=()=>openMap(shopByUid(S.shopF));
