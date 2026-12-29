// Gomas: en dominadas salen los chips; al tocar «Morada» el lastre pasa a −25 y la serie se ve como «Goma morada».
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 11'],serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERROR',e.message)});
await p.goto('http://127.0.0.1:8099/index.html');
await p.evaluate(()=>{const t=Date.now();const S={perfil:{nombre:'Darío',sexo:'h',edad:19,altura:181,peso:88,experiencia:'>2a',objetivo:'musculo',dias:[1,2,3,4,5],prioridades:[],lesiones:[],fotos:[],onboarded:true,recompensas:[],faltas:{}},entrenos:{a1:{id:'a1',inicio:t-600e3,plantilla:'espalda',nombre:'Espalda',ejercicios:[{ej:'dominadas',series_obj:3,rmin:6,rmax:10,series:[]},{ej:'jalon',series_obj:3,rmin:8,rmax:12,series:[]}]}},pesos:{a:{fecha:'2026-12-10',kg:88}}};
 localStorage.setItem('forja.gym.v1',JSON.stringify(S))});
await p.reload();await p.waitForTimeout(1500);
await p.evaluate(()=>{document.querySelectorAll('#falta,#fx,#niv').forEach(e=>e.hidden=true);go('entreno')});await p.waitForTimeout(500);
console.log('chips:',(await p.$$eval('.gomas .chip',c=>c.map(x=>x.textContent.replace(/\s+/g,' ').trim()))).join(' | '));
console.log('gomas en jalón:',await p.$$eval('form.setf[data-x="1"] .gomas',c=>c.length));
await p.evaluate(()=>{const c=[...document.querySelectorAll('.gomas .chip')].find(x=>/Morada/.test(x.textContent));act(c)});
console.log('lastre:',await p.inputValue('#p0'));
await p.fill('#r0','7');await p.evaluate(()=>document.querySelector('form.setf[data-x="0"] button[type=submit]').click());await p.waitForTimeout(500);
console.log('serie:',(await p.textContent('.sl')).replace(/\s+/g,' ').trim());
console.log('chip marcado:',await p.$$eval('.gomas .chip.on',c=>c.map(x=>x.textContent.trim()).join()));
console.log('errores',errs.length);await b.close()})();
