import {getText} from './settings.js';
import {$, S, dropOv, openOv, ph, say} from './utils.js';
const setShq=o=>{$('shq').classList.toggle('hide',!o);if(o)openOv('shq',()=>setShq(false));else dropOv('shq')};
let one={id:null,k:0},ready={id:null,files:null,err:''};
export async function prepare(i){ready={id:i.id,files:null,err:''};const job=ready;try{const out=[];for(const [k,p] of ph(i).entries())out.push(new File([await p.blob.arrayBuffer()],'photo-'+(k+1)+'.jpg',{type:'image/jpeg'}));job.files=out}catch(e){job.err=e.name}}
export async function doShare(text){setShq(false);
if(ready.id!==S.cur.id||!ready.files){say(ready.err?'تعذرت قراءة الصور ('+ready.err+')':'جارٍ تجهيز الصور، اضغط مرة أخرى');return}
const fl=ready.files;
const alt=' استخدم زر حفظ الصور ثم شاركها من المعرض.';
if(!window.isSecureContext){say('المشاركة تحتاج رابط https.'+alt);return}
if(!navigator.share||!navigator.canShare){say('هذا المتصفح لا يدعم مشاركة الملفات.'+alt);return}
const txt=text?new File(['\uFEFF',text],'وصف.txt',{type:'text/plain'}):null,all=txt?[...fl,txt]:fl;
const single=one.id===S.cur.id||!navigator.canShare({files:all});
if(single&&one.id!==S.cur.id){one={id:S.cur.id,k:0};if(txt)say('تعذر إرفاق ملف النص مع الصور، فسأشارك الصور واحدة واحدة.')}
const files=single?[fl[one.k]]:all;
try{if(!navigator.canShare({files})){say('الهاتف يرفض مشاركة هذا الملف.'+alt);return}
await navigator.share({files});
if(single){one.k=(one.k+1)%fl.length;if(one.k)say('اضغط المشاركة مرة أخرى للصورة '+(one.k+1)+' من '+fl.length)}
}catch(e){if(e.name==='AbortError')return;if(!single&&fl.length>1){one={id:S.cur.id,k:0};say('تعذرت مشاركة الكل ('+e.name+'). اضغط مرة أخرى للمشاركة صورة صورة.')}else say('تعذرت المشاركة ('+e.name+').'+alt)}}
$('share').onclick=()=>{if(getText())setShq($('shq').classList.contains('hide'));else doShare('')};
$('shWith').onclick=()=>doShare(getText());
$('shNo').onclick=()=>doShare('');
