const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});const ctx=await b.newContext({...devices['iPhone 11'],serviceWorkers:'block',permissions:['camera']});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERROR',e.message)});
await p.goto('http://127.0.0.1:8099/index.html');
await p.evaluate(()=>{
 const S={perfil:{nombre:'Darío',sexo:'h',edad:19,altura:181,peso:88,experiencia:'>2a',objetivo:'musculo',pesoObjetivo:80,dias:[1,2,3,4,5],prioridades:[],lesiones:[],fotos:[],onboarded:true,recompensas:[],faltas:{},medidas:[{fecha:'2026-11-12',cintura:86,brazo:38,pecho:104}],
  revisiones:[{fecha:'2026-11-12',peso:86,med:{cintura:86,brazo:38,pecho:104},fotos:{}}]},entrenos:{},pesos:{a:{fecha:'2026-12-10',kg:88}}};
 const P={espalda:[['jalon',80,10],['curl-barra',35,10]],pecho:[['banca',80,8],['laterales',10,12]],pierna:[['prensa',150,10]]};
 const hoy=new Date();hoy.setHours(0,0,0,0);let n=0;
 for(let w=4;w>=1;w--)for(const [o,k] of [[0,'espalda'],[1,'pecho'],[2,'pierna']]){const t=new Date(hoy);t.setDate(t.getDate()-w*7+o);t.setHours(17,30,0,0);const ini=t.getTime();const id='e'+(n++);
  S.entrenos[id]={id,inicio:ini,fin:ini+70*60000,plantilla:k,nombre:k,ejercicios:P[k].map(([ej,kg,r],xi)=>({ej,series_obj:3,rmin:8,rmax:12,series:[0,1,2].map(si=>({peso:kg,reps:r,rir:2,t:ini+xi*600000+si*120000}))}))}}
 localStorage.setItem('forja.gym.v1',JSON.stringify(S));});
await p.reload();await p.waitForTimeout(1800);
const cerrar=async()=>{for(const s of ['#falta:not([hidden]) [data-act=faltaCerrar]','#fx:not([hidden]) [data-act=fxCerrar]','#niv:not([hidden]) [data-act=nivCerrar]'])if(await p.$(s)){await p.click(s);await p.waitForTimeout(300)}};
await cerrar();await p.evaluate(()=>go('hoy'));await p.waitForTimeout(800);
console.log('aviso rev en hoy:',!!await p.$('.rev-aviso'),'pendiente:',await p.evaluate(()=>revPendiente()));
await p.screenshot({path:'r0.png'});
// plan
await p.evaluate(()=>go('progreso'));await p.waitForTimeout(700);
const pc=await p.$('.plan');await pc.scrollIntoViewIfNeeded();await p.screenshot({path:'r1.png'});
await p.click('.plan [data-act=planObj][data-v=fuerza]');await p.waitForTimeout(300);
await p.click('.plan [data-act=planGuardar]');await p.waitForTimeout(500);
console.log('plan:',await p.evaluate(()=>JSON.stringify(S.perfil.planBloques.bloques.map(b=>b.t+':'+b.ini))));
console.log('bloqueHoy:',await p.evaluate(()=>JSON.stringify(bloqueHoy())));
console.log('rangos acum:',await p.evaluate(()=>['banca','curl-barra','laterales'].map(k=>k+'='+JSON.stringify(rangoDe(k))).join(' ')));
await (await p.$('.plan')).scrollIntoViewIfNeeded();await p.screenshot({path:'r2.png'});
// simular intensificacion
console.log('int:',await p.evaluate(()=>{const P=JSON.parse(JSON.stringify(S.perfil.planBloques));const sh=d=>{const x=parseD(d);x.setDate(x.getDate()-22);return dkey(x)};S.perfil.planBloques.bloques.forEach(b=>{b.ini=sh(b.ini);b.fin=sh(b.fin)});S.perfil.planBloques.inicio=sh(P.inicio);const r=JSON.stringify(bloqueHoy())+' '+['banca','curl-barra'].map(k=>k+'='+JSON.stringify(rangoDe(k))).join(' ')+' series:'+planNivel('pecho','medio',computeAll()).map(x=>x.ej+'x'+x.series_obj).join(',');window._P=P;return r}));
await p.evaluate(()=>go('hoy'));await p.waitForTimeout(500);await p.screenshot({path:'r2b.png'});await p.evaluate(()=>{S.perfil.planBloques=window._P});console.log('tras restaurar:',await p.evaluate(()=>JSON.stringify([hoyK(),S.perfil.planBloques.hasta,S.perfil.planBloques.bloques[0],bloqueHoy()])));
await p.evaluate(()=>{go('hoy');render()});await p.waitForTimeout(600);console.log('bqcards',await p.evaluate(()=>[...document.querySelectorAll('.bq-hoy')].map(e=>e.innerText.slice(0,40)).join(' // ')));const bh=await p.$('.bq-hoy');console.log('card hoy:',bh?(await bh.innerText()).replace(/\n/g,' | '):null);
// revisión
await p.click('.rev-aviso [data-act=revIni]');await p.waitForTimeout(400);await p.screenshot({path:'r3.png'});
await p.click('[data-act=revEmpezar]');await p.waitForTimeout(1500);await p.screenshot({path:'r4.png'});
console.log('video:',await p.evaluate(()=>{const v=document.getElementById('revVid');return v?v.videoWidth+'x'+v.videoHeight:'no'}));
await p.click('[data-act=revT]');await p.click('[data-act=revT]');// 10->5->15 ; set to 5
await p.evaluate(()=>{ui.rev.cuenta=2;revPintar()});
for(let i=0;i<7;i++){await p.click('[data-act=revDisparar]');if(i===0){await p.waitForTimeout(500);await p.screenshot({path:'r5.png'})}await p.waitForTimeout(2600);if(i===0)await p.screenshot({path:'r6.png'});await p.click('[data-act=revSig]');await p.waitForTimeout(700)}
await p.screenshot({path:'r7.png'});
await p.fill('[data-revm=peso]','87.4');await p.fill('[data-revm=cintura]','84');await p.fill('[data-revm=brazo]','39');
await p.click('form[data-form=revMed] button[type=submit]');await p.waitForTimeout(1500);await cerrar();
console.log('revisiones:',await p.evaluate(()=>JSON.stringify(S.perfil.revisiones.map(r=>[r.fecha,r.peso,r.med,Object.keys(r.fotos).length]))));
console.log('peso guardado:',await p.evaluate(()=>JSON.stringify(ultimoPeso())),'medidas:',await p.evaluate(()=>JSON.stringify(S.perfil.medidas.slice(-1))));
await p.evaluate(()=>go('progreso'));await p.waitForTimeout(700);const rc=await p.$('.revc');await rc.scrollIntoViewIfNeeded();await p.screenshot({path:'r8.png'});
console.log('aviso tras hacerla:',await p.evaluate(()=>revPendiente()));
const ow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);console.log('overflow',ow,'errores',errs.length);
await b.close()})();
