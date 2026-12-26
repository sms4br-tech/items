import {addPhotos} from './products.js';
import {$, S, choose, dropOv, openOv, say} from './utils.js';
$('cam').onclick=$('addcam').onclick=()=>openCam();
$('gal').onclick=$('addgal').onclick=choose('fgal');
$('fcam').onchange=$('fgal').onchange=e=>addPhotos([...e.target.files]);
let stream=null,shots=[],camBad=false,camRoom=4,opening=false;
export const sysCam=()=>{$('fcam').value='';$('fcam').click()};
export function closeCam(){gen++;if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;$('camv').classList.add('hide');dropOv('cam')}
export function camCount(){$('camn').textContent='التقطت '+shots.length+' من '+camRoom}
let okT;
export function flash(){$('ok').classList.remove('hide');clearTimeout(okT);okT=setTimeout(()=>$('ok').classList.add('hide'),500)}
export function finishCam(){const f=shots;shots=[];closeCam();if(f.length)addPhotos(f)}
const ZOOMS=[1,1.5,2],get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let zoom=ZOOMS.includes(+get('camZoom'))?+get('camZoom'):1.5,crop=1,lenses=[],gen=0;
// 2048x1536 matches the saved size; a larger live stream made the preview lag
const media=id=>navigator.mediaDevices.getUserMedia({video:{...(id?{deviceId:{exact:id}}:{facingMode:'environment'}),width:{ideal:2048},height:{ideal:1536},frameRate:{ideal:30}}});
const stop=s=>s&&s.getTracks().forEach(t=>t.stop());
const curId=s=>s.getVideoTracks()[0].getSettings().deviceId;
// Android Chrome names lenses "camera2 N, facing back"; the lowest N is normally the main lens
async function backLenses(){try{const n=d=>+((d.label.match(/camera2? (\d+)/i)||[])[1]??99);return (await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput'&&/back|rear|environment/i.test(d.label)).sort((a,b)=>n(a)-n(b))}catch(e){return []}}
async function startStream(want){let s;
try{s=await media(want||get('camId'))}catch(e){if(!['OverconstrainedError','NotFoundError','NotReadableError'].includes(e.name))throw e;s=await media()}
lenses=await backLenses();
if(!want&&!get('camId')&&lenses[0]&&lenses[0].deviceId!==curId(s)){stop(s);try{s=await media(lenses[0].deviceId)}catch(e){s=await media()}}
return s}
async function applyZoom(){const t=stream&&stream.getVideoTracks()[0];if(!t)return;const caps=t.getCapabilities?t.getCapabilities():{};
if(caps.focusMode&&caps.focusMode.includes('continuous'))try{await t.applyConstraints({advanced:[{focusMode:'continuous'}]})}catch(e){}
let hard=false;if(caps.zoom&&caps.zoom.min<=1&&caps.zoom.max>=2)try{await t.applyConstraints({advanced:[{zoom}]});hard=true}catch(e){}
crop=hard?1:zoom;const v=$('vid');v.style.transform='scale('+crop+')';v.style.clipPath='inset('+(1-1/crop)*50+'%)';
$('camZoom').textContent='🔍 تقريب '+zoom+'×'}
async function show(s){stream=s;$('vid').srcObject=s;$('camLens').classList.toggle('hide',lenses.length<2);await applyZoom()}
export async function openCam(){if(camBad||!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia))return sysCam();if(opening||stream)return;opening=true;
camRoom=$('form').classList.contains('hide')?4:4-S.fp.length;shots=[];
try{const s=await startStream();camCount();$('camv').classList.remove('hide');openOv('cam',()=>{shots=[];closeCam()});await show(s)}
catch(e){if(['NotAllowedError','PermissionDeniedError','SecurityError','NotFoundError'].includes(e.name)){camBad=true;say('الكاميرا المتعددة غير متاحة ('+e.name+'). اضغط التقاط مرة أخرى لكاميرا الهاتف.')}else say('تعذر فتح الكاميرا مؤقتًا ('+e.name+'). اضغط التقاط للمحاولة مرة أخرى.')}opening=false}
$('camZoom').onclick=()=>{zoom=ZOOMS[(ZOOMS.indexOf(zoom)+1)%ZOOMS.length];put('camZoom',zoom);applyZoom()};
$('camLens').onclick=async()=>{if(opening||!stream||lenses.length<2)return;opening=true;const g=gen,old=curId(stream),k=(lenses.findIndex(d=>d.deviceId===old)+1)%lenses.length;
stop(stream);stream=null;
try{let s;try{s=await startStream(lenses[k].deviceId)}catch(e){say('تعذر فتح هذه العدسة ('+e.name+')');s=await media(old)}
if(g!==gen)stop(s);else{put('camId',curId(s));await show(s);say('العدسة '+(lenses.findIndex(d=>d.deviceId===curId(s))+1)+' من '+lenses.length)}}
catch(e){closeCam();say('تعذر فتح الكاميرا ('+e.name+')')}opening=false};
$('snap').onclick=()=>{const v=$('vid');if(!stream||!v.videoWidth||shots.length>=camRoom)return;const w=Math.round(v.videoWidth/crop),h=Math.round(v.videoHeight/crop),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(v,(v.videoWidth-w)/2,(v.videoHeight-h)/2,w,h,0,0,w,h);
c.toBlob(b=>{if(!b||!stream)return;shots.push(b);camCount();flash();if(shots.length>=camRoom)setTimeout(finishCam,500)},'image/jpeg',0.95)};
$('camDone').onclick=finishCam;
$('camX').onclick=()=>{shots=[];closeCam()};
$('camSys').onclick=()=>{finishCam();sysCam()};
