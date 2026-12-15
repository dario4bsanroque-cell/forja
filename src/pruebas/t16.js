// Fase 5: recomendaciones, sensación, punto débil, tiempo disponible, copiar entreno, privacidad.
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 11'],serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERROR',e.message,(e.stack||'').split('\n').slice(1,3).join(' | '))});
await p.goto('http://127.0.0.1:8099/index.html');
await p.evaluate(()=>{const S={perfil:{nombre:'Darío',sexo:'h',edad:19,altura:181,peso:88,experiencia:'>2a',objetivo:'musculo',dias:[1,2,3,4,5],prioridades:[],lesiones:[],fotos:[],onboarded:true,recompensas:[],faltas:{}},entrenos:{},pesos:{a:{fecha:'2026-12-10',kg:88}}};
 const P={espalda:[['jalon',80,10],['remo-polea',70,10],['curl-barra',35,10]],pecho:[['banca',80,8],['inclinado-maq',85,8],['laterales',10,12]],pierna:[['prensa',150,10],['curl-femoral',40,10]]};
 const hoy=new Date();hoy.setHours(0,0,0,0);let n=0;
 for(let w=4;w>=1;w--)for(const [o,k] of [[0,'espalda'],[1,'pecho'],[2,'pierna']]){const t=new Date(hoy);t.setDate(t.getDate()-w*7+o);t.setHours(17,30,0,0);const ini=t.getTime();const id='e'+(n++);
  S.entrenos[id]={id,inicio:ini,fin:ini+70*60000,plantilla:k,nombre:k,ejercicios:P[k].map(([ej,kg,r],xi)=>({ej,series_obj:3,rmin:8,rmax:12,series:[0,1,2].map(si=>({peso:kg,reps:r,rir:2,t:ini+xi*600000+si*120000}))}))}}
 const t=Date.now()-5*3600e3;S.entrenos.ult={id:'ult',inicio:t,fin:t+3600e3,plantilla:'pecho',nombre:'pecho',ejercicios:[{ej:'banca',series_obj:3,rmin:6,rmax:10,series:[{peso:80,reps:8,rir:2,t}]}]};
 localStorage.setItem('forja.gym.v1',JSON.stringify(S))});
await p.reload();await p.waitForTimeout(1500);
const cerrar=async()=>{await p.waitForTimeout(150);await p.evaluate(()=>document.querySelectorAll('#falta,#fx,#niv').forEach(e=>e.hidden=true))};
await cerrar();await p.evaluate(()=>go('hoy'));await p.waitForTimeout(300);
console.log('sensación card:',!!await p.$('.sens'));await p.click('.sens [data-act=sensacion][data-v=duro]');await p.waitForTimeout(200);
console.log('guardada:',await p.evaluate(()=>S.entrenos.ult.sensacion),'card fuera:',!(await p.$('.sens')));
const sug=await p.evaluate(()=>{const C=computeAll();const r=sugerencia('banca',{rmin:6,rmax:10},C);return r.txt.replace(/<[^>]+>/g,'')});console.log('sugerencia banca:',sug);
console.log('punto débil:',JSON.stringify(await p.evaluate(()=>musculoDebil())),'| plan pierna:',await p.evaluate(()=>planNivel('pierna','medio',null).map(x=>x.ej+'x'+x.series_obj+(x.debil?'*':'')).join(',')));
console.log('rango general (abd. a medias):',await p.evaluate(()=>Math.round(fuerzaTodo(computeAll()).media*10)/10),'| descanso laterales:',await p.evaluate(()=>EXM.laterales.d));
// tiempo
await p.evaluate(()=>{ui.animo={d:hoyK(),m:'bien',dol:[]};nuevoEntreno('pecho','medio');go('entreno')});await p.waitForTimeout(400);await cerrar();
const antes=await p.evaluate(()=>activo().ejercicios.map(x=>x.series_obj).reduce((a,b)=>a+b,0));
await p.click('[data-act=corto]');await p.waitForTimeout(200);console.log('hoja tiempo:',!!await p.$('.dur'));
await p.click('[data-act=durMin][data-v="30"]');await p.waitForTimeout(300);
console.log('series antes/después (30 min):',antes,'→',await p.evaluate(()=>activo().ejercicios.map(x=>x.series_obj).reduce((a,b)=>a+b,0)),'ejercicios',await p.evaluate(()=>activo().ejercicios.length));
await p.evaluate(()=>delEntreno(activo().id));
// privacidad y copiar
console.log('privatizar:',await p.evaluate(()=>{S.perfil.ocultarPesos=true;const d=privatizar({fuerza:{banca:{e1rm:100,rel:1.1}},best:{banca:{e:100,s:'80×8'}},muro:[{ej:[['Press banca con barra','80×8']]}]});S.perfil.ocultarPesos=false;return JSON.stringify(d)}));
await p.evaluate(()=>{ui.ranking=[{user_id:'amigo',nombre:'Eloy',data:{muro:[{id:7,t:Date.now(),nm:'Pecho',ej:[['Press banca con barra','90×6'],['Elevaciones laterales con mancuernas','12×12']]}],meses:{[mesKey(new Date())]:{entrenos:9,series:150,vol:40000,prs:3}}}}];copiarEntreno('amigo','7')});await p.waitForTimeout(300);
console.log('copiado:',await p.evaluate(()=>{const A=activo();return A&&A.nombre+' · '+A.ejercicios.map(x=>x.ej+' '+x.rmin+'-'+x.rmax).join(', ')}));
console.log('reto del mes:',await p.evaluate(()=>retoMesCard().replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()));
console.log('errores',errs.length);await b.close()})();
