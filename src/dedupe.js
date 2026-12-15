// Quita las declaraciones de función repetidas en el script principal: solo cuenta la última (las anteriores nunca se ejecutan).
const fs=require('fs'),acorn=require('acorn');
const f=process.argv[2];let h=fs.readFileSync(f,'utf8');
const re=/<script>([\s\S]*?)<\/script>/g;let m,best=null;while((m=re.exec(h))){if(!best||m[1].length>best[1].length)best={i:m.index+8,1:m[1]}}
const src=best[1];const ast=acorn.parse(src,{ecmaVersion:2022,sourceType:'script'});
const byName={};ast.body.forEach(n=>{if(n.type==='FunctionDeclaration'){(byName[n.id.name]=byName[n.id.name]||[]).push(n)}});
const quitar=[];Object.entries(byName).forEach(([k,L])=>{if(L.length>1)L.slice(0,-1).forEach(n=>quitar.push([n.start,n.end,k]))});
quitar.sort((a,b)=>b[0]-a[0]);let out=src;for(const [a,b] of quitar)out=out.slice(0,a)+out.slice(b);
h=h.slice(0,best.i)+out+h.slice(best.i+src.length);fs.writeFileSync(f,h);
console.log('funciones repetidas quitadas:',quitar.length,[...new Set(quitar.map(q=>q[2]))].join(','),'· bytes',src.length,'→',out.length);
