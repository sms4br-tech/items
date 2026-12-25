import {addPhotos} from './products.js';
import {$, S, choose, dropOv, openOv, say} from './utils.js';
$('cam').onclick=$('addcam').onclick=()=>openCam();
$('gal').onclick=$('addgal').onclick=choose('fgal');
$('fcam').onchange=$('fgal').onchange=e=>addPhotos([...e.target.files]);
let stream=null,shots=[],camBad=false,camRoom=4,opening=false;
export const sysCam=()=>{$('fcam').value='';$('fcam').click()};
export function closeCam(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;$('camv').classList.add('hide');dropOv('cam')}
export function camCount(){$('camn').textContent='التقطت '+shots.length+' من '+camRoom}
let okT;
export function flash(){$('ok').classList.remove('hide');clearTimeout(okT);okT=setTimeout(()=>$('ok').classList.add('hide'),500)}
export function finishCam(){const f=shots;shots=[];closeCam();if(f.length)addPhotos(f)}
export async function openCam(){if(camBad||!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia))return sysCam();if(opening||stream)return;opening=true;
camRoom=$('form').classList.contains('hide')?4:4-S.fp.length;shots=[];
try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:4096},height:{ideal:3072}}});$('vid').srcObject=stream;camCount();$('camv').classList.remove('hide');openOv('cam',()=>{shots=[];closeCam()})}
catch(e){if(['NotAllowedError','PermissionDeniedError','SecurityError','NotFoundError'].includes(e.name)){camBad=true;say('الكاميرا المتعددة غير متاحة ('+e.name+'). اضغط التقاط مرة أخرى لكاميرا الهاتف.')}else say('تعذر فتح الكاميرا مؤقتًا ('+e.name+'). اضغط التقاط للمحاولة مرة أخرى.')}opening=false}
$('snap').onclick=()=>{const v=$('vid');if(!v.videoWidth||shots.length>=camRoom)return;const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);
c.toBlob(b=>{if(!b||!stream)return;shots.push(b);camCount();flash();if(shots.length>=camRoom)setTimeout(finishCam,500)},'image/jpeg',0.95)};
$('camDone').onclick=finishCam;
$('camX').onclick=()=>{shots=[];closeCam()};
$('camSys').onclick=()=>{finishCam();sysCam()};
