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
     else if(st.op!=='select'){db.log.push(tabla+':'+st.op+(st.data?':'+JSON.stringify(st.data[0]).slice(0,120):''))}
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
await ctx.addInitScript(MOCK);await ctx.route('**/functions/v1/avisos',r=>r.fulfill({body:JSON.stringify({vapid:'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U'}),contentType:'application/json'}));
await ctx.addInitScript(()=>{try{localStorage.setItem('forja.push','1')}catch(e){};Object.defineProperty(Notification,'permission',{get:()=>'granted'})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERROR',e.message,(e.stack||'').split('\n').slice(1,3).join(' | '))});
await p.goto('http://127.0.0.1:8099/index.html');await p.waitForTimeout(2500);
await p.evaluate(()=>{document.querySelectorAll('#falta,#fx,#niv').forEach(e=>e.hidden=true);go('yo')});await p.waitForTimeout(400);
console.log('tarjeta avisos:',await p.evaluate(()=>{const c=[...document.querySelectorAll('.card h3')].find(h=>/Avisos en el móvil/.test(h.textContent));return c?c.parentElement.textContent.replace(/\n/g,' | '):null}));
await p.evaluate(()=>{__db.log=[];startTimer(90,'Press banca · serie 2')});await p.waitForTimeout(1600);
await p.evaluate(()=>{timer.end+=15000});await p.waitForTimeout(1600);
await p.evaluate(()=>{timer=null;renderTimer()});await p.waitForTimeout(1600);
console.log('envíos:',await p.evaluate(()=>__db.log.filter(l=>/avisos/.test(l)).map(l=>l.replace(/"enviar_en":"[^"]*",/,'')).join('\n  ')));
await p.waitForTimeout(7000);console.log('revisión programada:',await p.evaluate(()=>__db.log.some(l=>/revision-/.test(l))));
console.log('errores',errs.length);await b.close()})();