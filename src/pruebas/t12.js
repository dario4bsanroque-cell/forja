const {chromium,devices}=require('playwright');const fs=require('fs');
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 11'],serviceWorkers:'block'});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text().slice(0,120))});
const cdp=await ctx.newCDPSession(p);
await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6e6/8*1.5,uploadThroughput:750e3/8});
await p.goto('http://127.0.0.1:8099/index.html');
// seed realistic data: 60 workouts
await p.evaluate(()=>{
 const S={perfil:{nombre:'Darío',sexo:'h',edad:19,altura:181,peso:88,experiencia:'>2a',objetivo:'musculo',dias:[1,2,3,4,5],prioridades:[],lesiones:[],fotos:[],onboarded:true,recompensas:[],faltas:{}},entrenos:{},pesos:{}};
 const P={espalda:[['jalon',80,10],['remo-polea',70,10],['curl-barra',35,10],['curl-martillo',15,10],['face-pull',40,12],['pullover',40,12]],pecho:[['banca',80,8],['inclinado-maq',85,8],['triceps-polea',45,10],['laterales',10,12],['militar',50,8],['contractor',60,12]],pierna:[['prensa',150,10],['curl-femoral',40,10],['extension-cuad',50,12],['gemelos-pie',100,15],['crunch-maq',35,11]]};
 const hoy=new Date();hoy.setHours(0,0,0,0);let n=0;
 for(let w=12;w>=1;w--)for(const [o,k] of [[0,'espalda'],[1,'pecho'],[2,'pierna'],[3,'espalda'],[4,'pecho']]){const t=new Date(hoy);t.setDate(t.getDate()-w*7+o);t.setHours(17,30,0,0);const ini=t.getTime();const id='e'+(n++);
  S.entrenos[id]={id,inicio:ini,fin:ini+70*60000,plantilla:k,nombre:k,ejercicios:P[k].map(([ej,kg,r],xi)=>({ej,series_obj:3,rmin:8,rmax:12,series:[0,1,2].map(si=>({peso:kg+(12-w),reps:r,rir:2,t:ini+xi*600000+si*120000}))}))}}
 for(let d=0;d<80;d+=3){const t=new Date(hoy);t.setDate(t.getDate()-d);const f=t.toISOString().slice(0,10);S.pesos[f]={kg:88-d*0.02,fecha:f}}
 localStorage.setItem('forja.gym.v1',JSON.stringify(S));});
await p.reload({waitUntil:'load'});await p.waitForTimeout(800);
for(const v of ['hoy','fuerza']){await p.evaluate(v=>{document.querySelectorAll('#falta,#fx,#niv').forEach(e=>e.hidden=true);go(v)},v);await p.waitForTimeout(400);await p.addScriptTag({content:axe});
 const r=await p.evaluate(async()=>{const r=await axe.run(document,{resultTypes:['violations']});return r.violations.filter(x=>x.id!=='region').map(x=>x.id+': '+x.nodes.slice(0,3).map(n=>n.html.slice(0,160)+' >> '+(n.failureSummary||'').slice(0,200)).join(' ## '))});console.log(v,JSON.stringify(r,null,1))}
await b.close()})();