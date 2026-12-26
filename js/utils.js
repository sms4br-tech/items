export const $=id=>document.getElementById(id);
let msgT;
export function say(t){const m=$('msg');m.textContent=t;m.classList.remove('hide');clearTimeout(msgT);msgT=setTimeout(()=>m.classList.add('hide'),9000)}
const buckets={};
export function revoke(b){(buckets[b]||[]).forEach(u=>URL.revokeObjectURL(u));buckets[b]=[]}
export function url(b,blob){const u=URL.createObjectURL(blob);(buckets[b]=buckets[b]||[]).push(u);return u}
// central navigation: screens stack + overlays, driven by the phone back button (see app.js)
const scr=['home'],ov=[],guards={};let leaveT=0;
export function show(id){if(id!=='detail')try{speechSynthesis.cancel()}catch(e){};ov.slice().forEach(o=>o.close());if(id==='home'){revoke('detail');revoke('fstrip')}if(id==='detail')revoke('fstrip');['home','form','detail','sform'].forEach(x=>$(x).classList.toggle('hide',x!==id));document.body.dataset.s=id;window.scrollTo(0,0)}
export function go(id){if(scr[scr.length-1]!==id)scr.push(id);show(id)}
export function toHome(){scr.length=1;show('home')}
export function setGuard(id,fn){guards[id]=fn}
export function backScreen(force){const id=scr[scr.length-1];if(id==='home')return false;
if(!force&&guards[id]&&guards[id]()&&Date.now()-leaveT>4000){leaveT=Date.now();say('توجد تغييرات غير محفوظة. اضغط رجوع مرة أخرى للتخلي عنها');return true}
leaveT=0;scr.pop();show(scr[scr.length-1]);return true}
export function openOv(name,close){dropOv(name);ov.push({name,close})}
export function dropOv(name){const i=ov.findIndex(o=>o.name===name);if(i>=0)ov.splice(i,1)}
export function handleBack(){if(ov.length){ov[ov.length-1].close();return true}return backScreen()}
export const uid=()=>Math.random().toString(36).slice(2,9);
export const safe=x=>(x||'منتج').replace(/[^\w\u0600-\u06FF-]+/g,'_').slice(0,40);
export const shopByUid=u=>S.shops.find(x=>x.uid===u);
export const ph=i=>i.photos||(i.photos=[{blob:i.blob,thumb:i.thumb,file:i.file,sent:i.sent}]);
export const shopName=i=>{const s=shopByUid(i.shopUid);return s?s.name:''};
export function pad(n){return String(n).padStart(2,'0')}
export function today(){const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
export function nowTime(){const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())}
export function opt(v,t){const o=document.createElement('option');o.value=v;o.textContent=t;return o}
export function parseLoc(t){t=(t||'').trim();const m=t.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/)||t.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/)||t.match(/!3d(-?\d+\.?\d*)!4d(-?\d+\.?\d*)/)||t.match(/^(-?\d+\.?\d*)[,\s]+(-?\d+\.?\d*)$/);if(!m)return null;const a=+m[1],b=+m[2];return(Math.abs(a)<=90&&Math.abs(b)<=180)?{lat:a,lng:b}:null}
export const choose=id=>()=>{$(id).value='';$(id).click()};
export function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}
const DIG=t=>t.replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-1632).replace(/[\u06F0-\u06F9]/g,d=>d.charCodeAt(0)-1776);
// search normalisation: alef forms, ta marbuta/ha, alef maqsura/ya, no diacritics, Latin digits
export const norm=s=>DIG(String(s==null?'':s).toLowerCase()).replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
// price: first number; ٫ decimal, ٬ thousands, "," thousands only when followed by exactly 3 digits
export function priceNum(s){const t=DIG(String(s==null?'':s)).replace(/\u066B/g,'.').replace(/\u066C/g,'');const m=t.match(/\d+(?:,\d+)*(?:\.\d+)?/);if(!m)return null;const v=parseFloat(m[0].replace(/,(?=\d{3}(?!\d))/g,'').replace(/,/g,'.'));return isNaN(v)?null:v}
export const S={items:[],shops:[],shopF:'all',cur:null,fp:[]};
