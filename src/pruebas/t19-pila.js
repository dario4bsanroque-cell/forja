// Tope de la pila: una máquina de 70 kg recalcula la fuerza de la extensión de cuádriceps.
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 11'],serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERROR',e.message)});
await p.goto('http://127.0.0.1:8099/index.html');
await p.evaluate(()=>{const S={perfil:{nombre:'Darío',sexo:'h',edad:19,altura:181,peso:88,experiencia:'>2a',objetivo:'musculo',dias:[1,2,3,4,5],prioridades:[],lesiones:[],fotos:[],onboarded:true,recompensas:[],faltas:{}},entrenos:{},pesos:{a:{fecha:'2026-12-10',kg:88}}};
 const hoy=Date.now();[21,14,7].forEach((d,i)=>{const t=hoy-d*864e5;S.entrenos['p'+i]={id:'p'+i,inicio:t,fin:t+3600e3,plantilla:'pierna',nombre:'pierna',ejercicios:[{ej:'extension-cuad',series_obj:3,rmin:10,rmax:15,series:[0,1,2].map(s=>({peso:50,reps:12,rir:0,t:t+s*1e5}))},{ej:'prensa',series_obj:3,series:[{peso:140,reps:12,t}]}]}});
 localStorage.setItem('forja.gym.v1',JSON.stringify(S))});
await p.reload();await p.waitForTimeout(1500);
const nivel=()=>p.evaluate(()=>{const F=fuerzaTodo(computeAll());const x=F.out['extension-cuad'];return 'marca '+Math.round(x.mk.v)+' kg · nivel '+x.n.pct+' · '+TIERS[x.n.t][0]+' · cuádriceps '+Math.round(F.grupos.cuadriceps)});
console.log('antes:',await nivel());
await p.evaluate(()=>{document.querySelectorAll('#falta,#fx,#niv').forEach(e=>e.hidden=true);go('fuerza');ui.fzOpen='extension-cuad';render()});await p.waitForTimeout(400);
await p.evaluate(()=>{const d=document.querySelector('details.maq');if(d)d.open=true});
await p.fill('[data-tope="extension-cuad"]','70');await p.click('[data-act=topeOk][data-id="extension-cuad"]');await p.waitForTimeout(400);
console.log('con pila de 70 kg:',await nivel(),'| factor',await p.evaluate(()=>factorMaq('extension-cuad')));
console.log('texto:',(await p.textContent('details.maq')).replace(/\s+/g,' ').slice(0,260));
console.log('errores',errs.length);await b.close()})();
