import {enhanceOn} from './settings.js';
import {getItem, putItem} from './db.js';
import {render} from './products.js';
import {S} from './utils.js';
export async function makeThumb(b){try{const bm=await createImageBitmap(b);const k=Math.min(1,320/Math.max(bm.width,bm.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(bm.width*k));c.height=Math.max(1,Math.round(bm.height*k));c.getContext('2d').drawImage(bm,0,0,c.width,c.height);return (await new Promise(r=>c.toBlob(r,'image/jpeg',0.7)))||b}catch(e){return b}}
let filling=false;
export async function backfill(){if(filling)return;filling=true;try{let n=0;for(const i of S.items.slice()){if(i.thumb)continue;const th=await makeThumb(i.blob);const r=await getItem(i.id);if(r&&!r.thumb){r.thumb=th;await putItem(r);i.thumb=th;n++;if(n%12===0)render()}}if(n)render()}catch(e){}filling=false}
export async function resizeImg(file){try{const bm=await createImageBitmap(file);const k=Math.min(1,2048/Math.max(bm.width,bm.height));const c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);if(enhanceOn())try{enhance(c);sharpen(c)}catch(e){}return (await new Promise(r=>c.toBlob(r,'image/jpeg',0.9)))||file}catch(e){return file}}
// mild auto levels: same curve on R,G,B so hues are kept; skipped when the photo is already balanced
export function enhance(c){const w=c.width,h=c.height,s=document.createElement('canvas'),k=Math.min(1,160/Math.max(w,h));s.width=Math.max(1,Math.round(w*k));s.height=Math.max(1,Math.round(h*k));
const sx=s.getContext('2d');sx.drawImage(c,0,0,s.width,s.height);const d=sx.getImageData(0,0,s.width,s.height).data,hist=new Uint32Array(256),n=d.length/4;let sum=0;
for(let i=0;i<d.length;i+=4){const y=(d[i]*54+d[i+1]*183+d[i+2]*19)>>8;hist[y]++;sum+=y}
const pct=p=>{let a=0;for(let v=0;v<256;v++){a+=hist[v];if(a>=n*p)return v}return 255};
const lo=Math.round(Math.min(pct(.01),25)*.7),hi=Math.round(255-(255-Math.max(pct(.99),210))*.7),mean=sum/n;
const g=mean<95?1+Math.min(.25,(95-mean)/200):mean>170?1-Math.min(.15,(mean-170)/300):1;
if(lo===0&&hi===255&&g===1)return;
const lut=new Uint8ClampedArray(256);for(let v=0;v<256;v++)lut[v]=255*Math.pow(Math.min(1,Math.max(0,(v-lo)/(hi-lo))),1/g);
const x=c.getContext('2d'),im=x.getImageData(0,0,w,h),p=im.data;for(let i=0;i<p.length;i+=4){p[i]=lut[p[i]];p[i+1]=lut[p[i+1]];p[i+2]=lut[p[i+2]]}x.putImageData(im,0,0)}

// mild sharpening: each pixel is pushed away from the average of its four neighbours
export function sharpen(c,a=0.25){const w=c.width,h=c.height,x=c.getContext('2d'),im=x.getImageData(0,0,w,h),p=im.data,o=p.slice(),r=w*4;
for(let y=1;y<h-1;y++)for(let i=y*r+4,end=y*r+r-4;i<end;i+=4)for(let k=i;k<i+3;k++)p[k]=o[k]+a*(4*o[k]-o[k-4]-o[k+4]-o[k-r]-o[k+r]);
x.putImageData(im,0,0)}
