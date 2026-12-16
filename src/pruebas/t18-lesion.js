// Modo lesión de muñeca: planes sin agarre, brazo sano, nivel en pausa y vuelta progresiva.
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 11'],serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERROR',e.message,(e.stack||'').split('\n').slice(1,3).join(' | '))});
await p.goto('http://127.0.0.1:8099/index.html');
await p.evaluate(()=>{const S={perfil:{nombre:'Darío',sexo:'h',edad:19,altura:181,peso:88,experiencia:'>2a',objetivo:'musculo',dias:[1,2,3,4,5],prioridades:[],lesiones:[],fotos:[],onboarded:true,recompensas:[],faltas:{}},entrenos:{},pesos:{a:{fecha:'2026-12-10',kg:88}}};
 const P={espalda:[['jalon',80,10],['remo-polea',70,10],['curl-barra',35,10],['curl-martillo',15,10]],pecho:[['banca',80,8],['inclinado-maq',85,8],['laterales',10,12],['triceps-polea',40,10]],pierna:[['prensa',150,10],['curl-femoral',40,10],['extension-cuad',50,12],['crunch-polea',35,10]]};
 const hoy=new Date();hoy.setHours(0,0,0,0);let n=0;
 for(let w=16;w>=1;w--)for(const [o,k] of [[0,'espalda'],[1,'pecho'],[2,'pierna'],[3,'espalda'],[4,'pecho']]){if(w<9&&k!=='pierna')continue;const t=new Date(hoy);t.setDate(t.getDate()-w*7+o);t.setHours(17,30,0,0);const ini=t.getTime();const id='e'+(n++);
  S.entrenos[id]={id,inicio:ini,fin:ini+70*60000,plantilla:k,nombre:k,ejercicios:P[k].map(([ej,kg,r],xi)=>({ej,series_obj:3,rmin:8,rmax:12,series:[0,1,2].map(si=>({peso:kg,reps:r,rir:2,t:ini+xi*600000+si*120000}))}))}}
 localStorage.setItem('forja.gym.v1',JSON.stringify(S))});
await p.reload();await p.waitForTimeout(1500);
const cerrar=async()=>{await p.waitForTimeout(150);await p.evaluate(()=>document.querySelectorAll('#falta,#fx,#niv').forEach(e=>e.hidden=true))};
const antes=await p.evaluate(()=>{const F=fuerzaTodo(computeAll());return {media:Math.round(F.media*10)/10,banca:F.out.banca.n.pct,curl:F.out['curl-barra'].n.pct,pecho:Math.round(F.grupos.pecho)}});
// activar desde la tarjeta de Yo
await cerrar();await p.evaluate(()=>go('yo'));await p.waitForTimeout(300);await cerrar();
await p.click('[data-act=lesZona][data-v=muneca]');await p.click('[data-act=lesLado][data-v=der]');await p.click('[data-act=lesionIni]');await p.waitForTimeout(300);
console.log('activada:',await p.evaluate(()=>JSON.stringify(S.perfil.lesionActiva)));
// la lesión empezó hace 9 semanas (justo cuando dejó el tren superior)
await p.evaluate(()=>{const d=new Date();d.setDate(d.getDate()-63);S.perfil.lesionActiva.desde=dkey(d);savePerfil()});
for(const t of ['espalda','pecho','pierna'])console.log('plan',t+':',await p.evaluate(t=>planNivel(t,'medio',null).map(x=>x.ej+(x.unaMano?'(1 mano)':'')+(x.porLesion?'←'+x.porLesion:'')).join(', ')||'(nada)',t));
const ahora=await p.evaluate(()=>{const F=fuerzaTodo(computeAll());return {media:Math.round(F.media*10)/10,banca:F.out.banca.n.pct+(F.out.banca.congelado?'❄':''),curl:F.out['curl-barra'].n.pct+(F.out['curl-barra'].congelado?'❄':''),pecho:Math.round(F.grupos.pecho)}});
const sinPausa=await p.evaluate(()=>{const L=S.perfil.lesionActiva;delete S.perfil.lesionActiva;lsSave();const F=fuerzaTodo(computeAll());const r={media:Math.round(F.media*10)/10,banca:F.out.banca.n.pct,curl:F.out['curl-barra'].n.pct,pecho:Math.round(F.grupos.pecho)};S.perfil.lesionActiva=L;lsSave();return r});
console.log('nivel antes de la lesión:',JSON.stringify(antes),'| hoy con pausa:',JSON.stringify(ahora),'| hoy sin pausa:',JSON.stringify(sinPausa));
await p.evaluate(()=>go('hoy'));await p.waitForTimeout(300);await cerrar();console.log('tarjeta hoy:',(await p.textContent('.lesion')).replace(/\s+/g,' ').slice(0,160));await p.screenshot({path:'l1.png'});
console.log('sugerencia 1 mano:',await p.evaluate(()=>sugerencia('laterales',{rmin:12,rmax:15},computeAll()).txt.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,120)));
await p.click('.lesion [data-act=lesionFin]');await p.waitForTimeout(300);
console.log('tras curarse:',await p.evaluate(()=>JSON.stringify({activa:!!lesionActiva(),hist:S.perfil.lesionesHist.length})),'| vuelta banca:',await p.evaluate(()=>{const r=sugerencia('banca',{rmin:6,rmax:10},computeAll());return r.peso+' kg · '+r.txt.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').match(/Vuelta[^.]*\./)}));
console.log('nivel aún en pausa tras curarse:',await p.evaluate(()=>{const F=fuerzaTodo(computeAll());return F.out.banca.n.pct+(F.out.banca.congelado?'❄':'')}));
console.log('sin lado, espalda:',await p.evaluate(()=>{S.perfil.lesionActiva={zona:'muneca',lado:null,desde:hoyK()};lsSave();const pl=planNivel('espalda','medio',null);let r=pl.map(x=>x.ej).join(',')||'(vacío)';try{ui.animo={d:hoyK(),m:'bien',dol:[]};nuevoEntreno('espalda','medio');const A=activo();r+=' · entreno creado con '+(A?A.ejercicios.length:'?')+' ejercicios';if(A)delEntreno(A.id)}catch(e){r+=' · ERROR '+e.message}return r}));
await p.evaluate(()=>{go('entreno');render()});await p.waitForTimeout(300);
console.log('errores',errs.length);await b.close()})();
