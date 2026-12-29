/* ===================== Kit de agarre FitBeast: pinza ajustable 5–60 kg, estirador de dedos y anillo ===================== */
[
 ['pinza-agarre','Pinza de agarre (5–60 kg)',['antebrazo'],[],10,20,60,2.5,'Pon la resistencia con la rueda y apunta esos kg. Cierra del todo, aprieta 1 s y abre despacio. Haz las series con cada mano. Recuperando la muñeca: empieza en 5–10 kg.',[],0,{flexores:1}],
 ['estirador-dedos','Estirador de dedos',['antebrazo'],[],15,30,45,0,'Mete los dedos en los huecos y ábrelos contra la goma; vuelve despacio. Equilibra el agarre y cuida la muñeca y el codo. Peso: pon 0.',[],0,{extensores:1}],
 ['anillo-agarre','Anillo de agarre',['antebrazo'],[],20,40,45,0,'Aprieta el anillo (o la bola) con toda la mano y suelta. Va bien para calentar y para recuperar la muñeca. Peso: pon 0.',[],0,{flexores:1}]
].forEach(a=>{if(EXM[a[0]])return;const e={id:a[0],n:a[1],p:a[2],s:a[3],rmin:a[4],rmax:a[5],d:a[6],inc:a[7],tip:a[8],eq:a[9],c:!!a[10],sb:a[11]};EX.push(e);EXM[e.id]=e});
// Niveles de la pinza (kg de resistencia con la que cierras): estimados, la pinza no está calibrada como un peso real
FZ['pinza-agarre']=['k',[15,25,35,45,55],1,1];
