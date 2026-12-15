const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 11'],serviceWorkers:'block',acceptDownloads:true});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERROR',e.message)});
await p.goto('http://127.0.0.1:8099/index.html');
await p.evaluate(()=>{const S={perfil:{nombre:'Darío',sexo:'h',edad:19,altura:181,peso:88,experiencia:'>2a',objetivo:'musculo',dias:[1,2,3,4,5],prioridades:[],lesiones:[],fotos:[],onboarded:true,recompensas:[],faltas:{}},entrenos:{},pesos:{}};
 const t=Date.now()-2*864e5;S.entrenos.e1={id:'e1',inicio:t,fin:t+3600000,plantilla:'pecho',nombre:'pecho',ejercicios:[{ej:'encogimientos',series_obj:3,series:[{peso:110,reps:11,t},{peso:110,reps:11,t}]},{ej:'banca',series_obj:3,series:[{peso:80,reps:8,rir:2,t}]}]};
 localStorage.setItem('forja.gym.v1',JSON.stringify(S))});
await p.reload();await p.waitForTimeout(1200);
const cerrar=async()=>{await p.waitForTimeout(200);for(const s of ['#falta:not([hidden]) [data-act=faltaCerrar]','#fx:not([hidden]) [data-act=fxCerrar]','#niv:not([hidden]) [data-act=nivCerrar]'])if(await p.$(s))await p.click(s)};await cerrar();
// arreglos
await p.evaluate(()=>{session={user:{id:'yo'}};GYM.arreglos=[{id:'a1',uid:'yo',ej:'encogimientos',de:{peso:110},a:{peso:11},motivo:'Eran repeticiones, no kilos'}];go('hoy');render()});
await p.waitForTimeout(300);console.log('card:',(await p.innerText('.arreglos')).replace(/\n/g,' | '));
await cerrar();await p.click('[data-act=arrSi]');await p.waitForTimeout(300);
console.log('tras aplicar:',await p.evaluate(()=>JSON.stringify(S.entrenos.e1.ejercicios[0].series.map(s=>s.peso))+' card:'+!!document.querySelector('.arreglos')));
await p.evaluate(()=>{session=null});
// copia
await p.evaluate(()=>{go('yo')});await p.waitForTimeout(500);
const c=await p.$('.copia');console.log('copia card:',!!c);await c.scrollIntoViewIfNeeded();await p.screenshot({path:'k1.png'});
const [d1]=await Promise.all([p.waitForEvent('download'),p.click('[data-act=copiaCSV]')]);const csv=require('fs').readFileSync(await d1.path(),'utf8');console.log('csv:',csv.split('\n').slice(0,3).join(' // '));
const [d2]=await Promise.all([p.waitForEvent('download'),p.click('[data-act=copiaJSON]')]);const jp=await d2.path();console.log('json bytes',require('fs').statSync(jp).size,d2.suggestedFilename());
// restore into empty
await p.evaluate(()=>{delete S.entrenos.e1;lsSave();render()});
await p.setInputFiles('[data-copia]',jp);await p.waitForTimeout(400);
console.log('resumen:',await p.innerText('.copia .sug'));
await p.click('[data-act=copiaSi]');await p.waitForTimeout(300);console.log('restaurado:',await p.evaluate(()=>Object.keys(S.entrenos).join(',')));
console.log('errores',errs.length);await b.close()})();
