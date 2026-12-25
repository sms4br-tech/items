import {$, dropOv, openOv, say} from './utils.js';
let fs=20;
try{fs=parseInt(localStorage.getItem('fs'))||20}catch(e){}
export function setFs(n){fs=Math.max(16,Math.min(34,n));document.documentElement.style.setProperty('--fs',fs+'px');try{localStorage.setItem('fs',fs)}catch(e){}}
setFs(fs);
$('fsUp').onclick=()=>setFs(fs+3);
$('fsDown').onclick=()=>setFs(fs-3);
export const getText=()=>{try{return (localStorage.getItem('shareText')||'').trim()}catch(e){return ''}};
export function setText(t){try{localStorage.setItem('shareText',t)}catch(e){say('تعذر حفظ النص: '+e.name)}}
const setTxt=o=>{$('txtBox').classList.toggle('hide',!o);if(o)openOv('txt',()=>setTxt(false));else dropOv('txt')};
$('txtBtn').onclick=()=>{$('stxt').value=getText();setTxt($('txtBox').classList.contains('hide'))};
$('txtOk').onclick=()=>{setText($('stxt').value);setTxt(false);say('تم حفظ النص ✅')};
export const menu=open=>{$('menu').classList.toggle('hide',!open);$('menuBtn').setAttribute('aria-expanded',open);if(open)openOv('menu',()=>menu(false));else dropOv('menu')};
$('menuBtn').onclick=()=>menu($('menu').classList.contains('hide'));
document.addEventListener('click',e=>{if(!e.target.closest('#menuBtn,#fsUp,#fsDown'))menu(false)});
export const enhanceOn=()=>{try{return localStorage.getItem('enh')!=='0'}catch(e){return true}};
const enhLabel=()=>{$('enhBtn').textContent=enhanceOn()?'✨ تحسين الصور: مفعّل':'✨ تحسين الصور: متوقف'};
enhLabel();
$('enhBtn').onclick=()=>{const on=!enhanceOn();try{localStorage.setItem('enh',on?'1':'0')}catch(e){say('تعذر حفظ الإعداد: '+e.name)}enhLabel();say(on?'تحسين الصور مفعّل للصور الجديدة':'تحسين الصور متوقف')};
