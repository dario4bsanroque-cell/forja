const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 11'],serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERROR',e.message)});
await p.goto('http://127.0.0.1:8099/index.html');
await p.evaluate(()=>{const t=Date.now();const S={perfil:{nombre:'D',sexo:'h',edad:19,altura:181,peso:88,experiencia:'>2a',objetivo:'musculo',dias:[1,2,3,4,5],prioridades:[],lesiones:[],fotos:[],onboarded:true,recompensas:[],faltas:{}},entrenos:{p1:{id:'p1',inicio:t-864e5,fin:t-860e5,plantilla:'espalda',nombre:'Espalda',ejercicios:[{ej:'pinza-agarre',series_obj:3,rmin:10,rmax:20,series:[{peso:30,reps:12,t:t-864e5}]},{ej:'estirador-dedos',series_obj:2,series:[{peso:0,reps:20,t:t-864e5}]}]}},pesos:{a:{fecha:'2026-12-10',kg:88}}};localStorage.setItem('forja.gym.v1',JSON.stringify(S))});
await p.reload();await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{const F=fuerzaTodo(computeAll());const x=F.out['pinza-agarre'];return {pinza:x&&x.n?x.n.pct+' '+TIERS[x.n.t][0]+' marca '+Math.round(x.mk.v):'-',estirador:!!(F.out['estirador-dedos']&&F.out['estirador-dedos'].n),obj:x&&x.n?objetivoSubir('pinza-agarre',x.st,x.n).replace(/<[^>]+>/g,''):''}}));
await p.evaluate(()=>{document.querySelectorAll('#falta,#fx,#niv').forEach(e=>e.hidden=true);go('fuerza')});await p.waitForTimeout(400);
console.log('en fuerza:',(await p.textContent('main')).includes('Pinza de agarre'));
console.log('errores',errs.length);await b.close()})();
