const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 11'],serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERROR',e.message)});
await p.goto('http://127.0.0.1:8099/index.html');
await p.evaluate(()=>{const S={perfil:{nombre:'Darío',sexo:'h',edad:19,altura:181,peso:88,experiencia:'>2a',objetivo:'musculo',dias:[1,2,3,4,5],prioridades:[],lesiones:[],fotos:[],onboarded:true,recompensas:[],faltas:{}},entrenos:{},pesos:{a:{fecha:'2026-12-10',kg:88}}};
 const P={espalda:[['jalon',80,10],['remo-polea',70,10],['curl-barra',35,10]],pecho:[['banca',80,8],['inclinado-maq',85,8],['laterales',10,12]],pierna:[['prensa',150,10],['curl-femoral',40,10]]};
 const hoy=new Date();hoy.setHours(0,0,0,0);let n=0;
 for(let w=4;w>=1;w--)for(const [o,k] of [[0,'espalda'],[1,'pecho'],[2,'pierna']]){const t=new Date(hoy);t.setDate(t.getDate()-w*7+o);t.setHours(17,30,0,0);const ini=t.getTime();const id='e'+(n++);
  S.entrenos[id]={id,inicio:ini,fin:ini+70*60000,plantilla:k,nombre:k,ejercicios:P[k].map(([ej,kg,r],xi)=>({ej,series_obj:3,rmin:8,rmax:12,series:[0,1,2].map(si=>({peso:kg,reps:r-si,rir:2,t:ini+xi*600000+si*120000}))}))}}
 localStorage.setItem('forja.gym.v1',JSON.stringify(S))});
await p.reload();await p.waitForTimeout(1500);
const cerrar=async()=>{await p.waitForTimeout(150);await p.evaluate(()=>document.querySelectorAll('#falta,#fx,#niv').forEach(e=>e.hidden=true))};
await cerrar();await p.evaluate(()=>go('hoy'));await p.waitForTimeout(500);
console.log('tabs:',await p.evaluate(()=>[...document.querySelectorAll('#tabs .tab span')].map(s=>s.innerText).join(',')),'main:',await p.evaluate(()=>document.querySelector('main#app')!=null));
console.log('hoy cards top-level:',await p.evaluate(()=>document.querySelectorAll('#app > .stack > .card, #app > div > .card').length),'carrusel:',await p.evaluate(()=>document.querySelectorAll('.carr-i').length));
await p.screenshot({path:'m1.png'});await p.evaluate(()=>window.scrollTo(0,9999));await p.waitForTimeout(200);await p.screenshot({path:'m2.png'});
await p.evaluate(()=>go('fuerza'));await p.waitForTimeout(400);console.log('segm:',await p.evaluate(()=>[...document.querySelectorAll('.segm button')].map(b=>b.innerText+(b.classList.contains('on')?'*':'')).join(',')),'tab on:',await p.evaluate(()=>document.querySelector('#tabs .tab.on span').innerText));
await p.screenshot({path:'m3.png'});
// entreno
await p.evaluate(()=>{ui.animo={d:hoyK(),m:'bien',dol:[]};nuevoEntreno('pecho','medio');go('entreno')});await p.waitForTimeout(500);await cerrar();await p.evaluate(()=>render());
console.log('ult:',await p.evaluate(()=>(document.querySelector('.ex.cur .ult')||{}).innerText),'| warm:',await p.evaluate(()=>[...document.querySelectorAll('.warm')].map(w=>w.innerText).join(' || ')));
await p.click('.ex.cur [data-act=tipoSerie][data-v=cal]');await p.waitForTimeout(200);
await p.fill('.ex.cur input[data-d=peso]','40');await p.click('.ex.cur form[data-form=set] button[type=submit]');await p.waitForTimeout(400);await cerrar();
console.log('serie1:',await p.evaluate(()=>JSON.stringify(activo().ejercicios[0].series[0])));
await p.fill('.ex.cur input[data-d=peso]','82.5');await p.click('.ex.cur form[data-form=set] button[type=submit]');await p.waitForTimeout(400);await cerrar();await p.evaluate(()=>render());
console.log('series:',await p.evaluate(()=>activo().ejercicios[0].series.map(s=>s.peso+(s.tipo?'('+s.tipo+')':'')).join(',')),'| allSets cal excluidas:',await p.evaluate(()=>allSets().filter(s=>s.eid===activo().id).length));
await p.screenshot({path:'m4.png'});
// borrar serie y deshacer
await p.evaluate(()=>{ui.edit={xi:0,si:1};render()});await p.click('.ex.cur [data-act=delSet]');await p.waitForTimeout(300);
console.log('tras borrar:',await p.evaluate(()=>activo().ejercicios[0].series.length),'undo visible:',await p.isVisible('#undo'));
await p.click('#undo [data-act=deshacer]');await p.waitForTimeout(300);console.log('tras deshacer:',await p.evaluate(()=>activo().ejercicios[0].series.length));
// editar pasado
await p.evaluate(()=>{const A=activo();delEntreno(A.id);go('progreso')});await p.waitForTimeout(400);await cerrar();
await p.click('[data-act=editPasado]');await p.waitForTimeout(300);await p.screenshot({path:'m5.png'});
await p.fill('[data-edp="0.0.peso"]','85');await p.dispatchEvent('[data-edp="0.0.peso"]','change');
await p.click('[data-act=edpGuardar]');await p.waitForTimeout(300);
console.log('editado:',await p.evaluate(()=>{const e=terminados().slice(-1)[0];return e.nombre+' '+e.ejercicios[0].series[0].peso}));
// tema sol
await p.evaluate(()=>go('yo'));await p.waitForTimeout(300);await cerrar();await p.click('[data-act=modo][data-v=sol]');await p.waitForTimeout(300);await p.evaluate(()=>go('hoy'));await p.waitForTimeout(400);await cerrar();await p.screenshot({path:'m6.png'});
await p.evaluate(()=>{localStorage.setItem('forja.modo','noche');aplicarTema()});
const small=await p.evaluate(()=>{go('hoy');return [...document.querySelectorAll('button,a,[data-act],input,select')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height<44}).map(e=>(e.className||e.tagName)+':'+Math.round(e.getBoundingClientRect().height)).slice(0,8)});console.log('<44:',JSON.stringify(small));
const ow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);console.log('overflow',ow,'errores',errs.length);await b.close()})();
