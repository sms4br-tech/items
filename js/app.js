import {handleBack} from './utils.js';
import './settings.js';
import './shops.js';
import './products.js';
import './camera.js';
import './share.js';
import './backup.js';
import {initDB, load} from './db.js';
import {$, say} from './utils.js';
if('serviceWorker' in navigator&&window.isSecureContext)navigator.serviceWorker.register('sw.js').catch(e=>say('العمل بدون إنترنت لم يتفعل: '+e.name));
else say('العمل بدون إنترنت يحتاج رابط https في Chrome.');
try{navigator.storage.persist().then(ok=>{if(!ok)say('قد يمسح المتصفح البيانات عند امتلاء الهاتف. خذ نسخة احتياطية بانتظام.')})}catch(e){}
(async()=>{try{await initDB();await load()}catch(e){$('count').textContent='المتصفح لا يسمح بالحفظ هنا. جرّب فتح الصفحة في Chrome أو Safari مباشرة.'}})();

// phone back button: a guard history entry is armed on the first touch and re-armed after each handled back
let armed=false;
document.addEventListener('pointerdown',()=>{if(!armed){armed=true;try{history.pushState({g:1},'')}catch(e){}}},true);
window.addEventListener('popstate',()=>{if(!armed)return;if(handleBack())history.pushState({g:1},'');else{armed=false;history.back()}});
