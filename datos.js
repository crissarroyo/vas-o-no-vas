/* Montos, pasos del juego y conexión a la base.
   Un juego es un renglón de la base: juegos/CÓDIGO. Las reglas (database.rules.json) revisan otra vez quién puede hacer cada cosa. */
const pesos=v=>'$'+Number(v||0).toLocaleString('en-US');
/* Doce montos de menor a mayor. El organizador escoge una lista o escribe la suya */
const MONTOS={
 normal:{n:'De $5 a $2,000',m:[5,10,20,50,100,200,300,500,750,1000,1500,2000]},
 chico:{n:'De $1 a $500',m:[1,2,5,10,20,50,75,100,150,200,300,500]},
 millon:{n:'De mentiritas, hasta $1,000,000',m:[1,50,100,500,1000,5000,10000,50000,100000,250000,500000,1000000]},
};
/* Maletines que se abren en cada ronda */
const ABREN=[4,3,2,1];
/* Segundos desde que se confirma un paso: cuándo se ve lo de adentro y cuándo se puede seguir. La tele y los celulares usan los mismos */
const TMP={sorteo:3.6,mio:2.6,ve:3.5,abre:6.3,ofrece:1.4,cuelga:2.35,cruza:2.2,ffin:6.7};
const VOY=101,NOVOY=102,QUEDA=103,CAMBIA=104,LARGO=18,VIDA=3*864e5;
const azar=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n,TS={'.sv':'timestamp'};
/* Códigos sin vocales, para que no formen palabras */
const LETRAS='BCDFGHJKLMNPQRSTVWXZ',codigo=()=>Array.from({length:4},()=>LETRAS[azar(LETRAS.length)]).join(''),limpia=c=>String(c||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
/* Revisa una lista de montos escrita a mano: 12 distintos, enteros, de $1 a $1,000,000 */
const revisaMontos=l=>{const m=[...new Set(l.map(x=>Math.round(+String(x).replace(/[^0-9.]/g,''))))].filter(x=>x>=1&&x<=1e6).sort((a,b)=>a-b);return m.length===12?m:null};

const Q={
 gente:S=>Object.entries(S?.gente||{}).filter(x=>x[1]?.n).map(([p,x])=>({p,...x})).sort((a,b)=>(a.t||0)-(b.t||0)||(a.p<b.p?-1:1)),
 nom(S,p){const v=S?.vas;return S?.gente?.[p]?.n||(v&&v.p===p&&v.n)||Object.values(v?.h||{}).find(h=>h.p===p)?.n||'?'},
 /* Quién presenta: la persona que aceptó el organizador, mientras siga en el juego. Si no hay, dirige el organizador */
 pres:S=>S?.pres&&S.gente?.[S.pres]?S.pres:'',
 piden:S=>Q.gente(S).filter(x=>x.r==='pres'&&x.p!==S.pres),
 montos:S=>revisaMontos(String(S?.cfg?.mon||'').split(','))||MONTOS.normal.m,
 /* Cómo va el juego. Lo que elige el jugador llega en su propio renglón (gente/p/e) como paso × 1000 + lo que eligió; lo que marca quien dirige, en vas/s */
 vas(S){
  const v=S?.vas||{},e=v.p?v.e||'':'',mon=e?revisaMontos(String(v.mon||'').split(','))||Q.montos(S):Q.montos(S),
   hist=Object.entries(v.h||{}).map(([g,x])=>({g,...x})).sort((x,y)=>(x.t||0)-(y.t||0)),
   a=Object.entries(v.a||{}).filter(x=>x[1]).map(([k,x])=>({k:+k.slice(1),...x})).sort((x,y)=>x.k-y.k),
   r=v.r||1,antes=ABREN.slice(0,r-1).reduce((s,n)=>s+n,0),ya=new Set(a.map(x=>x.n)),fue=new Set(a.map(x=>x.v)),quedan=mon.filter(m=>!fue.has(m)),libres=Array.from({length:12},(_,i)=>i+1).filter(n=>n!==v.m&&!ya.has(n));
  const cod=t=>{const c=Math.round((t||0)-(v.x||0)*1000);return(e==='mio'||e==='abre'&&libres.length>1)&&libres.includes(c)||e==='oferta'&&(c===VOY||c===NOVOY)||e==='cambio'&&(c===QUEDA||c===CAMBIA)?c:0},s1=cod(v.s),s2=v.p?cod(S.gente?.[v.p]?.e):0;
  return{...v,e,mon,a,u:a.at(-1),r,faltan:ABREN[r-1]-(a.length-antes),quedan,libres,sel:s1||s2,mia:!s1&&!!s2,of:v.o?.['r'+r]?.m,hist,yaj:Object.fromEntries(hist.map(h=>[h.p,h]))}},
 /* Qué tan alto es un monto dentro de su lista, de 0 a 11 */
 nivel:(v,x)=>v.mon.filter(m=>m<=x).length-1,
 /* A quién se puede sortear: los que faltan de jugar, sin quien presenta */
 faltan(S){const y=Q.vas(S).yaj,P=Q.pres(S);return Q.gente(S).filter(x=>x.p!==P&&x.r!=='pres'&&!y[x.p])},
 /* El sorteo pasa los nombres cada vez más despacio y se detiene en quien salió. d: segundos desde que empezó */
 sorteo(S,v,d){const L=[...new Set(Q.faltan(S).map(x=>x.n).concat(v.n))],N=26,k=Math.min(N,Math.floor(N*(1-Math.pow(1-Math.min(1,d/(TMP.sorteo-.5)),2.1))+.0001)),i=L.indexOf(v.n);return{k,N,n:L[((i-(N-k))%L.length+L.length)%L.length]}},
 /* Oferta de La Banca: el promedio de lo que queda, cada ronda más cerca de lo justo, con un regateo que sale del propio juego */
 oferta(v){const q=v.quedan,x=q.reduce((a,b)=>a+b,0)/q.length*[.4,.58,.78,.94][v.r-1]*(.94+.12*regateo(v.g+'|'+v.r)),p=x<10?1:x<150?5:x<1000?10:x<1e4?50:x<1e5?500:5000;return Math.max(q[0],Math.min(q.at(-1),Math.round(x/p)*p))},
};
/* Número entre 0 y 1 que siempre sale igual para el mismo texto */
function regateo(s){let h=2166136261;for(const c of new TextEncoder().encode(s))h=Math.imul(h^c,16777619);h^=h>>>16;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return(h>>>0)/4294967296}

/* Cada paso arma un solo paquete de cambios que la base acepta completo o rechaza completo. El paso (vas/x) siempre avanza de uno en uno,
   así que un toque repetido o dos personas a la vez nunca cumplen dos pasos */
const W={
 vas(S,k,d={}){
  const v=Q.vas(S),b={'vas/x':(v.x||0)+1,'vas/t':TS,'vas/s':null},n=v.sel,sale=(w,e,f={})=>({...b,'vas/e':e,'vas/w':w,['vas/h/'+v.g]:{p:v.p,n:Q.nom(S,v.p),w,t:TS},...f}),cual=()=>v.quedan[azar(v.quedan.length)];
  if(k==='juega')return S.gente?.[d.p]?{...b,'vas/g':Array.from({length:8},()=>LETRAS[azar(LETRAS.length)]).join(''),'vas/p':d.p,'vas/n':S.gente[d.p].n,'vas/mon':Q.montos(S).join(),'vas/az':d.az||null,'vas/e':'pres','vas/r':1,'vas/m':null,'vas/a':null,'vas/o':null,'vas/w':null,'vas/f':null,'vas/c':null,'vas/tr':null}:null;
  if(k==='quita')return{'vas/x':b['vas/x'],'vas/s':null};
  if(k==='elige')return{'vas/s':(v.x||0)*1000+d.c};
  if(k==='otro')return{...b,'vas/e':null,'vas/p':null};
  /* En cero: se borran los resultados, pero el paso sigue avanzando para que no cuente nada de antes */
  if(k==='cero')return{...b,...Object.fromEntries(['e','p','n','g','r','m','a','o','w','f','c','tr','az','mon','h'].map(z=>['vas/'+z,null]))};
  if(k==='empieza')return v.e==='pres'&&{...b,'vas/e':'mio'};
  if(k==='llama')return v.e==='abre'&&v.faltan<1&&{...b,'vas/e':'banco'};
  if(k==='contesta')return v.e==='banco'&&{...b,'vas/e':'habla'};
  if(k==='cuelga')return v.e==='habla'&&{...b,'vas/e':'cuelga'};
  if(k==='ofrece')return v.e==='cuelga'&&{...b,'vas/e':'oferta',['vas/o/r'+v.r]:{m:Q.oferta(v),t:TS}};
  if(k==='ver')return v.e==='trato'&&{...b,'vas/e':'final','vas/tr':true,'vas/f':cual()};
  if(k!=='ok'||!n)return null;
  if(v.e==='mio')return{...b,'vas/e':'abre','vas/m':n};
  if(v.e==='abre'&&v.faltan>0)return{...b,['vas/a/a'+(v.a.length+1)]:{n,v:cual(),t:TS}};
  if(v.e==='oferta')return n===VOY?sale(v.of,'trato'):{...b,...(v.r<ABREN.length?{'vas/e':'abre','vas/r':v.r+1}:{'vas/e':'cambio'})};
  if(v.e==='cambio'){const f=cual();return sale(f,'final',{'vas/f':f,...(n===CAMBIA?{'vas/m':v.libres[0],'vas/c':v.m}:{})})}
  return null},
};
const guarda=(caja,pre)=>({get(k,d=null){try{const v=caja().getItem(pre+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{v===null?caja().removeItem(pre+k):caja().setItem(pre+k,JSON.stringify(v))}catch(e){}}});
const LS=guarda(()=>localStorage,'vas-'),SS=guarda(()=>sessionStorage,'vas-');

/* Base de datos (Firebase Realtime Database). Se entra sin cuenta: cada aparato recibe su propia clave anónima */
async function abreBase(conf){
 const v='https://www.gstatic.com/firebasejs/12.7.0/',[A,U,D]=await Promise.all([import(v+'firebase-app.js'),import(v+'firebase-auth.js'),import(v+'firebase-database.js')]);
 const app=A.initializeApp(conf),au=U.getAuth(app),db=D.getDatabase(app),r=j=>D.ref(db,'juegos/'+j);let off=0,net=false,deja=null,vez=0;
 D.onValue(D.ref(db,'.info/serverTimeOffset'),s=>off=s.val()||0);D.onValue(D.ref(db,'.info/connected'),s=>net=!!s.val());
 await au.authStateReady();if(!au.currentUser)await U.signInAnonymously(au);
 return{uid:()=>au.currentUser?.uid,now:()=>Date.now()+off,online:()=>net,
  /* Sigue un juego en vivo. cb recibe null si no existe, ya se borró o venció. Un rechazo suelto al reconectarse no cuenta: se vuelve a preguntar */
  sigue(j,cb){const yo=++vez;let mal=0;deja?.();deja=null;if(!j)return;const oye=()=>{if(yo!==vez)return;deja=D.onValue(r(j),s=>{if(yo!==vez)return;mal=0;cb(s.val())},e=>{if(yo!==vez)return;const p=/permission/i.test(e?.code||e?.message||'');if(p&&++mal===3)cb(null);setTimeout(oye,!p?2500:mal<3?900:15000)})};oye()},
  async lee(j){try{return(await D.get(r(j))).val()}catch(e){if(/permission/i.test(e?.code||e?.message||''))return null;throw e}},
  update:(j,u)=>D.update(r(j),u),crea:(j,x)=>D.set(r(j),x),borra:j=>D.set(r(j),null)};
}
/* Hace un juego nuevo con un código que nadie esté usando */
async function juegoNuevo(db,quien){
 let mal;for(let i=0;i<6;i++){const j=codigo();try{if(await db.lee(j))continue;await db.crea(j,{t:TS,...quien});return j}catch(e){mal=e}}
 throw mal||Error('sin código');
}
/* Dibujo de un código QR como un solo trazo */
function trazoQR(texto){const q=qrcode(0,'M');q.addData(texto);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let i=0;i<n;i++)if(q.isDark(y,i)){let w=1;while(i+w<n&&q.isDark(y,i+w))w++;d+=`M${i} ${y}h${w}v1h-${w}z`;i+=w}return{n,d}}
const svgQR=(q,t)=>`<svg viewBox="-3 -3 ${q.n+6} ${q.n+6}" role="img" aria-label="${t}" shape-rendering="crispEdges"><rect x="-3" y="-3" width="${q.n+6}" height="${q.n+6}" rx="1.5" fill="#fff"/><path fill="#120c02" d="${q.d}"/></svg>`;
const LIGA=j=>new URL('./',location.href).href+'#'+j;
