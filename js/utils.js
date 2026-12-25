export const $=id=>document.getElementById(id);
export function show(id){if(id!=='detail')try{speechSynthesis.cancel()}catch(e){};['home','form','detail','sform'].forEach(x=>$(x).classList.toggle('hide',x!==id));window.scrollTo(0,0)}
export function say(t){const m=$('msg');m.textContent=t;m.classList.remove('hide');setTimeout(()=>m.classList.add('hide'),9000)}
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
export function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove()}
export const num=s=>{const t=String(s||'').replace(/[\u0660-\u0669]/g,d=>d.charCodeAt(0)-1632).replace(/[^\d.]/g,'');const v=parseFloat(t);return isNaN(v)?null:v};
export const S={items:[],shops:[],shopF:'all',cur:null,fp:[]};
