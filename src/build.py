import re,sys
s=open('base.html').read()
def R(a,b,n=1):
    global s
    c=s.count(a); assert c>=1,(a[:80],c); s=s.replace(a,b) if n==0 else s.replace(a,b,n)
# 1) colores del estilo anterior -> paleta Vice (solo CSS)
MAP={'#120d0a':'#0b0820','#1b130e':'#140e2c','#17110d':'#120c28','#1d1511':'#181135','#22160f':'#1c1440','#22180f':'#1c1440','#271c16':'#221846','#2a1a10':'#241a4a','#2e2019':'#271d50','#3a2016':'#2c1c52','#3a2a20':'#3a2a6a','#3a2c24':'#30245a','#3b2417':'#2f2258','#3d1e10':'#3a1748','#3b1607':'#3a1240','#4a2c1c':'#46307a','#4a3427':'#4a3680','#4c3a2f':'#433370','#5a3520':'#5a2f7a','#6a4a3a':'#5e4a90',
 '#ff5a1f':'#ff3d9a','#ff6a1f':'#ff4fa3','#d83a06':'#ff7a3d','#ff7a3d':'#ff6fb3','#ff3d00':'#ff2e93','#ffb300':'#ffd166','#ffb28c':'#ffb3d9','#ffe3d3':'#ffe6f3','#e0a07c':'#5ff3e6','#c3a796':'#c4b5e6','#a88b7a':'#9d8cc9','#f6efe9':'#fff4fb','#ff6a2b':'#ff3d9a'}
RG={'rgba(255,90,31':'rgba(255,61,154','rgba(255,106,31':'rgba(255,79,163','rgba(18,13,10':'rgba(11,8,32','rgba(255,90,20':'rgba(255,61,154','rgba(255,140,0':'rgba(255,209,102','rgba(255,80,10':'rgba(255,61,154','rgba(255,170,120':'rgba(180,140,255','rgba(255,179,0':'rgba(255,209,102'}
def remap(css):
    for a,b in MAP.items(): css=re.sub(re.escape(a)+r'\b',b,css,flags=re.I)
    for a,b in RG.items(): css=css.replace(a,b)
    return css
s=re.sub(r'<style>(.*?)</style>',lambda m:'<style>'+remap(m.group(1))+'</style>',s,flags=re.S)
for a in ['#ff6a1f','#ff5a1f']: s=s.replace("'"+a+"'","'#ff3d9a'").replace(a+';',('#ff3d9a;'))
# 2) fuentes en cursiva
R('family=Barlow+Condensed:wght@600;700;800','family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,600;1,700;1,800;1,900')
# 3) CSS nuevo al final del último <style>
i=s.rfind('</style>'); s=s[:i]+open('gta.css').read()+s[i:]
# 4) JS nuevo antes del arranque
js='\n'.join(open(f).read() for f in sys.argv[1:] if f.endswith('.js'))
R('/* ===================== ARRANQUE ===================== */',js+'\n/* ===================== ARRANQUE ===================== */')
# 5) Hoy: la misión del día arriba del todo
R("wrappedBanner(C)+avisosCard(C)+recoCard(C)+rachaCard()+semanaCard(C)+dueloCard(C)+res+rec+rivalCard()+coachCard(C)+misionesCard()",
  "res+rec+wrappedBanner(C)+avisosCard(C)+recoCard(C)+rachaCard()+dueloCard(C)+semanaCard(C)+rivalCard()+coachCard(C)+misionesCard()")
# 6) botón de variaciones en cada ejercicio abierto
R("ssTag(ejs,xi)+'</h3>","ssTag(ejs,xi)+'</h3>'+variBtn(xi,x)+'")
i=s.rfind('</style>'); s=s[:i]+open('mejoras20.css').read()+open('rev.css').read()+open('fase1.css').read()+open('fase2.css').read()+open('fase3.css').read()+s[i:]
R("res+rec+wrappedBanner(C)+avisosCard(C)+recoCard(C)+rachaCard()+dueloCard(C)+semanaCard(C)+rivalCard()+coachCard(C)+misionesCard()","res+rec+hoyResto(C,[arreglosCard(),revisionAvisoCard(),bloqueHoyCard(),piernaCard(),descargaAutoCard(),wrappedBanner(C),avisosCard(C)],[recoCard(C),rachaCard(),dueloCard(C),semanaCard(C),rivalCard(),coachCard(C),misionesCard()])")
R("+'</span><span class=\"bar\"><i style=\"width:'+p+'%;background:'+TIERS[dd.t][1]","+fzMTag(m,F)+'</span><span class=\"bar\"><i style=\"width:'+p+'%;background:'+TIERS[dd.t][1]")
R("asistenciaCard()+animoCard()+fuerzaCard(C)","planCard()+revisionCard()+asistenciaCard()+animoCard()+aprendeCard()+fuerzaCard(C)")
R("nC=(x.fam?compF[x.fam]:comp[id])||0, cons=nivelDeMarca(nC,CONS_STD)","nC=(x.fam?compF[x.fam]:comp[id])||0, CS=consStd(id), cons=nivelDeMarca(nC,CS)")
R("nivelDeMarca(nC+k,CONS_STD)","nivelDeMarca(nC+k,CS)")
R("n.mix={fz,cons:cons.pct,nC,fzT:x.n.t,w,fam:x.fam}","n.mix={fz,cons:cons.pct,nC,fzT:x.n.t,w,fam:x.fam,cs:CS.v[4],fr:CS.fr}")
R("' en las últimas '+CONS_SEM+' semanas (Diamante: '+CONS_STD.v[4]+').","' en las últimas '+CONS_SEM+' semanas (Diamante: '+(n.mix.cs||CONS_STD.v[4])+(n.mix.fr?', porque tu rutina lo entrena '+n.mix.fr+' día'+(n.mix.fr>1?'s':'')+' a la semana':'')+').")
R("mixHTML(n)+","ritmoHTML(id,x)+mixHTML(n)+")
R("<span class=\"grow\"><b>'+esc(e.n)+'</b>'+","<span class=\"grow\"><b>'+esc(e.n)+'</b>'+fzTags(x)+",0)
R("'<button class=\"btn sm primary\" data-act=\"ask\" data-c=\"terminar\">Terminar</button>'","'<div class=\"row\" style=\"flex-wrap:nowrap;gap:6px\">'+(a.corto?'':'<button class=\"btn sm\" data-act=\"corto\" title=\"Quedarse con lo más importante\">⏱ Corto</button>')+'<button class=\"btn sm primary\" data-act=\"ask\" data-c=\"terminar\">Terminar</button></div>'")
R('<div class="wrap" id="app"></div>','<main class="wrap" id="app"></main>')
R("(s.rir!=null?'<span class=\"muted small num\">RIR '+s.rir+'</span>':'')+(C.prs.has(","tipoPill(s)+(s.rir!=null?'<span class=\"muted small num\">RIR '+s.rir+'</span>':'')+(C.prs.has(")
R("rapidoRow(xi,x,ed)+rirRow(","rapidoRow(xi,x,ed)+tipoRow(xi,ed)+rirRow(")
R("'<form class=\"setf\" data-form=\"set\" data-x=\"'+xi+'\">'+","'<form class=\"setf\" data-form=\"set\" data-x=\"'+xi+'\">'+ultimaSerie(x.ej,ed?ed.si:n)+")
R("    if(n) h+='<div class=\"sl\">'","    if(!n&&e.c&&!barra&&sug&&+sug.peso>=20) h+=calentarHTML(+sug.peso,e);\n    if(n) h+='<div class=\"sl\">'")
R("aria-label=\"Compartir imagen del entreno\">📤</button>'+","aria-label=\"Compartir imagen del entreno\">📤</button><button class=\"btn sm ghost\" data-act=\"editPasado\" data-id=\"'+e.id+'\" aria-label=\"Editar entreno\">Editar</button>'+")
R("$('#app').innerHTML='<div class=\"empty\" style=\"margin-top:18vh\">Cargando tu cuenta…</div>'","$('#app').innerHTML=esqueleto(4)")
R("'<div class=\"empty\">'+(ui.rkCargando?'Cargando…':","(ui.rkCargando?esqueleto(3):'')+'<div class=\"empty\">'+(ui.rkCargando?'':")
R('<div class=\"lpbar\" aria-label=','<div class=\"lpbar\" role=\"img\" aria-label=',0)
R("<div style=\"margin-top:12px\">'+vEjercicios(C)+'</div></details>'","<div style=\"margin-top:12px\">'+(ui.libAbierta||ui.nejOpen?vEjercicios(C):'')+'</div></details>'")
# v24: perfil por partes al bajar
R("const o={perfil:null,entrenos:{},pesos:{}};","const o={perfil:null,entrenos:{},pesos:{},perfilk:{}};")
R("const nuevo={owner:yo,perfil:migrarPerfil(o.perfil),","const nuevo={owner:yo,perfil:migrarPerfil(unirPartes(o.perfil,o.perfilk)),")
R("if(JSON.stringify(nuevo)!==JSON.stringify(S)){ S=nuevo; ui.lastL=null; lsSave(); render(); }","if(JSON.stringify(nuevo)!==JSON.stringify(S)){ S=nuevo; snapPerfil(); ui.lastL=null; lsSave(); render(); }")
R("[arreglosCard(),revisionAvisoCard()","[instalarCard(),arreglosCard(),revisionAvisoCard()")
# v25
R("[instalarCard(),arreglosCard(),revisionAvisoCard()","[instalarCard(),lesionHoyCard(),arreglosCard(),sensacionCard(),revisionAvisoCard(),variarCard()")
R(",nombre:(S.perfil.nombre||'Sin nombre').slice(0,30),data,",",nombre:(S.perfil.nombre||'Sin nombre').slice(0,30),data:privatizar(data),")
R("'<div class=\"reac\" role=\"group\" aria-label=\"Reacciones\">'","copiarBtn(p,me)+'<div class=\"reac\" role=\"group\" aria-label=\"Reacciones\">'")
R("⏱ Corto</button>","⏱ Tiempo</button>")
# v23: fuentes propias, fotos webp, registro de errores, sin funciones repetidas
import re as _re
FF='''@font-face{font-family:"Barlow";font-style:normal;font-weight:400;font-display:swap;src:url(fonts/barlow-latin-400-normal.woff2) format("woff2")}
@font-face{font-family:"Barlow";font-style:normal;font-weight:500;font-display:swap;src:url(fonts/barlow-latin-500-normal.woff2) format("woff2")}
@font-face{font-family:"Barlow";font-style:normal;font-weight:600;font-display:swap;src:url(fonts/barlow-latin-600-normal.woff2) format("woff2")}
@font-face{font-family:"Barlow";font-style:normal;font-weight:700;font-display:swap;src:url(fonts/barlow-latin-700-normal.woff2) format("woff2")}
'''+''.join('@font-face{font-family:"Barlow Condensed";font-style:%s;font-weight:%d;font-display:swap;src:url(fonts/barlow-condensed-latin-%d-%s.woff2) format("woff2")}\n'%(st,w,w,st) for st,ws in (('normal',(600,700,800)),('italic',(600,700,800,900))) for w in ws)
s=_re.sub(r'<link rel="preconnect" href="https://fonts\.(googleapis|gstatic)\.com"[^>]*>\s*','',s)
s=_re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com/css2[^"]*">','<link rel="preload" href="fonts/barlow-condensed-latin-800-italic.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="fonts/barlow-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>',s)
s=s.replace('<style>','<style>'+FF,1)
R("'-0.jpg","'-0.webp",0); R("'-1.jpg","'-1.webp",0)
i=s.index('<script>',s.index('<script>')+10); s=s[:i+8]+open('logerr.js').read()+s[i+8:]
j=i+8; n0=s[j:].count('catch(e){}'); s=s[:j]+s[j:].replace('catch(e){}','catch(e){logErr(e)}'); print('catch',n0)
open('index.html','w').write(s); print(len(s))
import subprocess as _sp
_sp.run(['node','dedupe.js','index.html'],check=True)
