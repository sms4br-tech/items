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

// phone back button: guard history entries are pushed only inside real touches (Chrome skips entries a page adds without
// user activation, which made the second back press leave the app). Nothing is pushed while handling a back press.
const GUARDS=10,depth=()=>(history.state&&history.state.g)||0;
document.addEventListener('pointerdown',()=>{const d=depth();if(d<GUARDS){try{history.pushState({g:d+1},'')}catch(e){}}},true);
window.addEventListener('popstate',()=>{if(!handleBack())history.back()});
