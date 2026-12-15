// Sincronización con una nube simulada: subida en lote, perfil por partes y fusión al bajar.
const {chromium,devices}=require('playwright');
const MOCK=`(()=>{
 const db={rows:[{col:'perfil',id:'perfil',data:{nombre:'Darío',onboarded:true,sexo:'h',edad:19,altura:181,peso:88,dias:[1,2,3,4,5],prioridades:[],lesiones:[],fotos:[],recompensas:[],faltas:{},planBloques:{obj:'viejo'}}},
   {col:'perfilk',id:'planBloques',data:{v:{obj:'fuerza',desde:'otro-movil'},t:2}},
   {col:'entrenos',id:'e1',data:{id:'e1',inicio:Date.now()-864e5,fin:Date.now()-864e5+3600000,nombre:'pecho',plantilla:'pecho',ejercicios:[{ej:'banca',series:[{peso:80,reps:8,t:Date.now()-864e5}]}]}}],log:[]};
 window.__db=db;
 const q=(tabla)=>{const st={tabla,f:[],op:'select'};const o={
   select(){st.op='select';return o},order(){return o},range(){return o},eq(k,v){st.f.push([k,v]);return o},
   upsert(r){st.op='upsert';st.data=Array.isArray(r)?r:[r];return o},delete(){st.op='delete';return o},
   insert(r){st.op='insert';return o},maybeSingle(){return o},single(){return o},limit(){return o},in(){return o},
   then(res,rej){let out={data:[],error:null};
     if(tabla==='forja'){ if(st.op==='select') out.data=db.rows.map(r=>({col:r.col,id:r.id,data:JSON.parse(JSON.stringify(r.data))}));
       else if(st.op==='upsert'){db.log.push('upsert:'+st.data.length);st.data.forEach(r=>{const i=db.rows.findIndex(x=>x.col===r.col&&x.id===r.id);if(i>=0)db.rows[i]={col:r.col,id:r.id,data:r.data};else db.rows.push({col:r.col,id:r.id,data:r.data})})}
       else if(st.op==='delete'){db.log.push('delete');const c=(st.f.find(f=>f[0]==='col')||[])[1],id=(st.f.find(f=>f[0]==='id')||[])[1];db.rows=db.rows.filter(r=>!(r.col===c&&r.id===id))} }
     else if(tabla==='forja_gimnasio'&&st.op==='select'){out.data=null}
     return Promise.resolve(out).then(res,rej)}};return o};
 const user={id:'yo',email:'yo@x.com'};
 window.supabase={createClient:()=>({from:q,
   auth:{getSession:async()=>({data:{session:{user}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:async()=>({})},
   storage:{from:()=>({list:async()=>({data:[]}),createSignedUrls:async()=>({data:[]}),upload:async()=>({}),remove:async()=>({})})},
   channel:()=>({on(){return this},subscribe(){return this}}),removeChannel(){}})};
 window.FORJA_CONFIG={url:'https://falso.supabase.co',key:'x'};
})();`;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 11'],serviceWorkers:'block'});
await ctx.route('**/config.js',r=>r.fulfill({body:'',contentType:'text/javascript'}));
await ctx.route('**/supabase.js*',r=>r.fulfill({body:'',contentType:'text/javascript'}));
await ctx.addInitScript(MOCK);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERROR',e.message,(e.stack||'').split('\n').slice(1,4).join(' | '))});
await p.goto('http://127.0.0.1:8099/index.html');await p.waitForTimeout(2500);
const r1=await p.evaluate(()=>({cloud:CLOUD,loaded:ui.loaded,plan:S.perfil.planBloques,entrenos:Object.keys(S.entrenos)}));
console.log('al bajar:',JSON.stringify(r1));
// cambiar 2 cosas del perfil y un peso a la vez -> un solo envío en lote
await p.evaluate(()=>{__db.log=[];S.perfil.diaRevision=5;S.perfil.factorMaq={prensa:0.5};savePerfil();savePeso(hoyK(),87.2)});
await p.waitForTimeout(1500);
console.log('envíos:',await p.evaluate(()=>__db.log.join(',')),'| filas perfilk:',await p.evaluate(()=>__db.rows.filter(r=>r.col==='perfilk').map(r=>r.id).sort().join(',')),'| pendientes:',await p.evaluate(()=>nPend()));
// otro móvil cambia el plan; este móvil tiene un perfil viejo y guarda otra cosa: el plan no se pierde al volver a bajar
await p.evaluate(()=>{__db.rows.find(r=>r.col==='perfilk'&&r.id==='planBloques').data={v:{obj:'definir',desde:'pc'},t:Date.now()};S.perfil.diaRevision=7;savePerfil()});
await p.waitForTimeout(800);await p.evaluate(()=>pull());await p.waitForTimeout(1200);
console.log('tras bajar otra vez: plan=',await p.evaluate(()=>JSON.stringify(S.perfil.planBloques)),'diaRevision=',await p.evaluate(()=>S.perfil.diaRevision));
// borrar entreno -> delete
await p.evaluate(()=>{__db.log=[];delEntreno('e1')});await p.waitForTimeout(800);console.log('borrar:',await p.evaluate(()=>__db.log.join(',')),'existe:',await p.evaluate(()=>__db.rows.some(r=>r.id==='e1')));
console.log('errores',errs.length);await b.close()})();
