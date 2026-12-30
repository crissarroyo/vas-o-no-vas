/* El foro en la tele: textos, sonidos y qué debe enseñar el escenario 3D en cada momento. Solo lee el juego, nunca escribe. */
const Foro=(()=>{
 const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),set=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}},cls=(e,c)=>{if(e.className!==c)e.className=c};
 let S=null,J='',now=()=>Date.now(),suena=()=>{},F=null,carga=null,T0=null,lento=false,ul=0,salta=true,mon='',qr=null,wifi=null;
 const hechos=new Set(),nom=p=>Q.nom(S,p),seg=t=>t?(now()-t)/1000:99;
 /* El escenario se arma en cuanto se sabe qué montos lleva; mientras, la pantalla de inicio está encima */
 const prepara=()=>carga??=(async()=>{await Promise.all(['700','900'].map(w=>document.fonts.load(w+' 40px Montserrat','$¿'))).catch(()=>{});const m=await import('./foro3d.js?v=1'),l=Q.vas(S).mon,f=m.creaForo($('f3'),{valores:l.slice()});mon=l.join();await f.calienta();F=f})().catch(e=>{console.warn('foro 3D:',e?.message||e);$('foro').classList.add('plano')});
 const alto=(v,x)=>Q.nivel(v,x)>=6?1:0;
 function estado(){
  const v=Q.vas(S),d=seg(v.t),e=v.e,T=T0===null?-1:(performance.now()-T0)/1000,s={luz:1,pose:'general',poseT:d,vals:{},idos:{},mio:v.m||0,mioT:e==='abre'&&!v.a.length?d:99,tono:'oro',sel:0,v,d,T};
  for(const x of v.a){const z=seg(x.t);if(x===v.u&&z<TMP.abre)s.ab={n:x.n,v:x.v,alto:alto(v,x.v),t:z};else s.idos[x.n]=1;if(z>4.3)s.vals[x.v]=z-4.3}
  if(s.ab&&s.ab.t>TMP.ve&&s.ab.t<5.5)s.tono=s.ab.alto?'mal':'bien';
  if(!s.ab&&v.sel>=1&&v.sel<=12)s.sel=v.sel;
  if(T<9){ /* Se prenden las luces una por una y caen los maletines */
   const p=q=>Math.max(0,1-Math.abs(T-q)*7);s.entra=T;s.vuelo=(T-2.3)/3;s.luz=T<0?.02:T<2.5?.03+.16*(p(1.05)+p(1.31)*.6+p(2)+p(2.26)*.6):Math.min(1,.05+(T-2.5)/2.6)}
  if(!e){s.pose='logo';s.logo=T<9?T>4.15?{t:T-4.15,s:.8}:null:{t:99,s:.8};if(T<4.15)s.pose='general'}
  if(e==='pres'){s.pose='lejos';s.tono='fiesta'}
  if(e==='banco'){s.pose='tel';s.tel=d;s.tono='rojo'}
  if(e==='habla'){s.tono='rojo';if(d<.95){s.pose='tel';s.cuelga=d/.9}else s.pose='ofi';s.poseT=d-.95;s.velo=Math.max(0,1-Math.abs(d-.95)*4)}
  /* Cuelga el banquero, corte a negro y de vuelta a los maletines, a media luz y en silencio */
  if(e==='cuelga'){const c=TMP.cuelga;if(d<c){s.pose='ofi';s.colgando=d;s.poseT=9;s.tono='rojo'}else s.callado=1;s.velo=Math.max(0,1-Math.abs(d-c)*3.2)}
  if(e==='oferta'){const z=d-1.15,fin=pesos(v.of),L=String(v.of).length,gira=()=>pesos(Math.floor(10**(L-1)*(1+9*Math.random())));s.pose='pant';s.velo=Math.max(0,1-d*3.4);s.pant={tipo:'oferta',a:'LA BANCA OFRECE',b:z<0?'$ ? ? ?':z<1?gira():fin,c:[['VOY','Acepto '+(z<1?'la oferta':fin)],['NO VOY',v.r<ABREN.length?'Sigo jugando':'Me la juego']],sel:v.sel===VOY?0:v.sel===NOVOY?1:-1,t:d}}
  if(e==='cambio'){s.pose='par';s.par={otro:v.libres[0],t:d};s.marca=v.sel===QUEDA?v.m:v.sel===CAMBIA?v.libres[0]:0}
  if(e==='trato'){s.pose='pant';s.tono='fiesta';s.gana=d-.9<0?undefined:d-.9;s.pant={tipo:'trato',a:'¡'+nom(v.p).toUpperCase()+' SÍ VA!',b:pesos(v.w),pie:'Vendió su maletín en la ronda '+v.r,t:d}}
  if(e==='final'){const o=v.libres[0],z=v.c?d-TMP.cruza:d;s.z=z;if(!v.tr)s.par=v.c&&z<0?{otro:v.c,t:99,cruza:d}:{otro:o,t:99};s.pose=z<0?'par':z<.5&&!v.tr?'par':'final';if(z>=0)s.ab={n:v.m,v:v.f,alto:alto(v,v.f),final:1,t:z};if(z>TMP.ffin){const bien=v.tr||Q.nivel(v,v.w)>=5;s.tono=bien?'fiesta':'mal';if(bien)s.gana=z-TMP.ffin}}
  return s;
 }
 /* El sorteo pasa los nombres cada vez más despacio y se detiene en quien salió */
 const sorteo=s=>{const v=s.v,L=[...new Set(Q.faltan(S).map(x=>x.n).concat(v.n))],N=26,k=Math.min(N,Math.floor(N*(1-Math.pow(1-Math.min(1,s.d/(TMP.sorteo-.5)),2.1))+.0001)),i=L.indexOf(v.n);return{k,N,n:L[((i-(N-k))%L.length+L.length)%L.length]}};
 /* Cada sonido suena una vez, justo cuando toca; si la pantalla se abrió tarde, ya no suena */
 const da=(k,t,en,f,lim=1.2)=>{if(t>=en&&!hechos.has(k)){hechos.add(k);if(t<en+lim)f()}},fx=(n,v,t=0)=>()=>suena('foro',n,v,Math.max(0,t));
 function sonidos(s){
  if(T0===null)return;
  const v=s.v,e=v.e,k=(v.g||'')+'/'+(v.x||0),CAM={'':['cama',.34],pres:['cama',.22],mio:['cama',.5],abre:['cama',s.ab?.16:.5],habla:s.d>1?['banco',.62]:[],oferta:['cama',s.d>2.4?.4:0],cambio:['cama',.5]}[e]||[];
  if(s.T>=9||s.T>5&&!e)suena('cama',CAM[0],CAM[1]||0);
  if(e==='pres'){if(v.az){const q=sorteo(s);if(s.d<TMP.sorteo+1)da(k+'r'+q.k,s.d,0,()=>suena('tic',q.k===q.N?1500:760+(q.k%2)*160,.5))}da(k+'n',s.d,v.az?TMP.sorteo-.2:.1,fx('nombre',.8))}
  if(v.sel)da(k+'s'+v.sel,0,0,fx('sel',.7));else for(const x of hechos)if(x.startsWith(k+'s'))hechos.delete(x);
  if(e==='abre'&&!v.a.length)da(k+'m',s.d,.3,fx('cruza',.6));
  if(s.ab&&!s.ab.final){const q=v.g+'a'+v.a.length;da(q,s.ab.t,0,fx('abre',.85,s.ab.t),1.5);da(q+'r',s.ab.t,3.15,fx(s.ab.alto?'mal':'bien',.85))}
  if(e==='banco'){const n=Math.floor(s.d/2.4);da(k+'t'+n,s.d,n*2.4,fx('timbre',.75))}
  if(e==='habla')da(k+'h',s.d,.05,()=>suena('sello'));if(e==='cuelga')da(k+'u',s.d,0,fx('cuelga',.9,s.d));if(e==='oferta')da(k+'o',s.d,0,fx('oferta',.9,s.d));if(e==='trato')da(k+'w',s.d,.5,fx('trato',.95));
  if(e==='final'){if(v.c)da(k+'c',s.d,.1,fx('cruza',.8));if(s.z>=0){da(k+'f',s.z,0,fx('final',.9,s.z),3);da(k+'g',s.z,6.25,fx(v.tr?v.f>v.w?'mal':'bien':Q.nivel(v,v.w)>=5?'trato':Q.nivel(v,v.w)<=2?'poco':'bien',.95))}}
 }
 const letra=(t,max,ancho,k)=>Math.min(max,ancho/(Math.max(1,t.length)*k));
 function textos(s){
  const v=s.v,e=v.e,N=v.p?esc(nom(v.p)):'',z=s.ab?.t;let a='',b='',c='';
  if(e==='mio'){a='12 maletines de oro. El mayor trae '+pesos(v.mon.at(-1));b=v.sel?`Eligió el ${v.sel}. ¿Es tu decisión final?`:N+', elige tu maletín'}
  if(e==='abre'){a='Ronda '+v.r;if(!v.a.length&&s.d<TMP.mio)b=`El ${v.m} se queda con ${N}`;else if(s.ab){a='Maletín '+s.ab.n;b=z<TMP.ve?'¿Qué trae?':s.ab.alto?`Se fueron ${pesos(s.ab.v)}`:`¡Fuera ${pesos(s.ab.v)}!`;c=z<TMP.ve?'':s.ab.alto?'mal':'bien'}else if(v.faltan<1){b='Viene la oferta de La Banca'}else b=v.sel?`¿Abrimos el ${v.sel}?`:v.faltan===1?`${N}, abre uno más`:`${N}, abre ${v.faltan} maletines`}
  if(e==='banco'){b='Está llamando La Banca';c='mal'}if(e==='habla'){b='La Banca está haciendo su oferta';c='mal'}
  if(e==='cuelga'){const y=s.d<TMP.cuelga;b=y?'La Banca colgó':'La Banca ya tiene su oferta';if(y)c='mal';else a='Ronda '+v.r}
  if(e==='oferta'){a='Quedan '+v.quedan.length+' maletines cerrados';b=v.sel?'¿Es tu decisión final?':N+', ¿vas o no vas?'}
  if(e==='cambio'){const o=v.libres[0];a='Ya nada más quedan 2';b=v.sel===QUEDA?`Se queda con el ${v.m}. ¿Es tu decisión final?`:v.sel===CAMBIA?`Lo cambia por el ${o}. ¿Es tu decisión final?`:`¿Te quedas con el ${v.m} o lo cambias por el ${o}?`}
  if(e==='final'){a=v.tr?'¿Qué había en su maletín?':'La hora de la verdad';b=s.z<TMP.ffin?`Vamos a abrir el ${v.m}`:`El ${v.m} traía ${pesos(v.f)}`}
  if(s.T<9&&e)b=a='';cls($('fbar'),(b?'ve ':'')+c+(v.sel&&!s.ab?' duda':''));if(b){set($('ft1'),a);set($('ft2'),b);$('ft2').style.fontSize=letra(b.replace(/&#\d+;/g,'x'),62,1060,.6)+'px'}
  const q=e==='pres'&&v.az&&s.d<TMP.sorteo-.2?sorteo(s):null;
  set($('fgran'),q?`<div class="gira"><small>¿A quién le toca?</small><b style="font-size:${letra(q.n,250,1500,.72)}px">${esc(q.n)}</b></div>`:e==='pres'?`<div><small>Es turno de</small><b style="font-size:${letra(nom(v.p),250,1500,.72)}px">${N}</b></div>`:'');
  set($('fmio'),e==='abre'&&!s.ab&&(v.a.length||s.d>TMP.mio)||e==='oferta'&&s.d>1.4||e==='cuelga'&&s.d>TMP.cuelga+.4?`Maletín<br>de ${N}`:'');
  const r=e==='final'&&s.z>TMP.ffin+1;set($('fres'),r?`<b style="font-size:${Math.min(76,1100/((nom(v.p).length+16)*.64))}px">${N} se lleva ${pesos(v.w)}</b><span>${v.tr?v.f<v.w?'¡Hizo buen trato con La Banca!':v.f>v.w?'La Banca se salió con la suya':'Quedaron a mano':Q.nivel(v,v.w)>=9?'¡Le ganó a La Banca!':'Se la jugó hasta el final'}</span>`:'');
  sala(s);
 }
 /* Sala de espera: el código para entrar y quiénes ya están */
 function sala(s){
  const v=s.v,on=!v.e&&J&&(s.T>6.2||!!v.hist.length&&s.T>=9),e=$('sala');cls(e,on?'ve':'');if(!on||!S)return;
  if(qr?.j!==J)qr={j:J,...trazoQR(LIGA(J))};
  const P=Q.pres(S),G=Q.gente(S).filter(x=>x.p!==P&&x.r!=='pres'),H=v.yaj,total=p=>v.hist.filter(h=>h.p===p).reduce((a,h)=>a+h.w,0),max=G.length>12?30:12,L=(G.length>max?G.slice(-max+1):G);
  set($('sa-q'),`<div class="cod"><h2>${wifi?'<i>2</i>':''}Escanea para jugar</h2>${svgQR(qr,'Código para entrar al juego')}<p>Código <b>${J}</b></p></div>${wifi?`<div class="cod red"><h2><i>1</i>¿Sin internet? Wi-Fi</h2>${svgQR(wifi,'Código del Wi-Fi')}</div>`:''}`);cls($('sa-q'),wifi?'dos':'');
  set($('sa-g'),`<h2>${!S.org?'Primero entra el organizador':G.length?G.length===1?'Ya entró 1':`Ya entraron ${G.length}`:'¿Quién juega?'}</h2>${G.length?`<ul class="${G.length>12?'muchos':''}">${G.length>max?`<li class="mas">y ${G.length-L.length} más</li>`:''}${L.map(x=>`<li class="${H[x.p]?'ya':''}"><span${G.length>12&&x.n.length>10?' style="font-size:'+Math.max(16,Math.round(262/x.n.length))+'px"':''}>${esc(x.n)}</span>${H[x.p]?`<b>${pesos(total(x.p))}</b>`:''}</li>`).join('')}</ul>`:`<p>${S.org?'Escanea el código y escribe tu nombre.':'Escanea el código con tu celular y toca «Organizador».'}</p>`}${P?`<p class="pre">Presenta <b>${esc(nom(P))}</b></p>`:''}`);
 }
 /* Sin 3D (aparato muy sencillo): los mismos maletines, en dibujo fijo */
 function plano(s){const v=s.v,x=n=>v.a.find(q=>q.n===n);set($('fplano'),`<div class="fv">${v.mon.map(m=>`<i class="${s.vals[m]!==undefined?'no':''}">${pesos(m)}</i>`).join('')}</div><div class="fm">${Array.from({length:12},(_,i)=>i+1).map(n=>{const o=x(n),ve=o&&seg(o.t)>TMP.ve;return`<div class="${ve?'ab':''} ${s.sel===n||s.marca===n?'sel':''} ${v.m===n?'mio':''}">${ve?pesos(o.v):`<img src="objetos/maletin.webp?v=1" alt=""><b>${n}</b>`}</div>`}).join('')}</div>${s.pant?`<div class="fp"><small>${esc(s.pant.a)}</small><b>${esc(s.pant.b)}</b></div>`:s.ab?.final&&s.z>TMP.ve?`<div class="fp"><small>Maletín ${v.m}</small><b>${s.z>TMP.ffin?pesos(v.f):'?'}</b></div>`:''}`)}
 return{
  inicia(o){now=o.now;suena=o.suena},prepara,
  /* Se prenden las luces. Si ya hay una partida en curso, entra directo */
  prende(){if(T0!==null)return;const e=!!Q.vas(S).e;T0=e?-1e9:performance.now();salta=true;if(!e)suena('foro','entra',.95)},
  prendido:()=>T0!==null,
  pinta(n,j,w){S=n;J=j;wifi=w||null;if(!S)return;prepara();const s=estado();textos(s);if(!F)sonidos(s);if($('foro').classList.contains('plano'))plano(s)},
  cuadro(t){if(!S||!F||T0===null||t-ul<(lento?240:15.2))return;const d=Math.min(.1,(t-ul)/1000);ul=t;const s=estado(),m=s.v.mon.join();if(m!==mon){mon=m;F.valores(s.v.mon)}sonidos(s);F.pinta(s,t/1000,d,salta);salta=false},
  lento(x){lento=x},ocupada(){if(!S)return false;const v=Q.vas(S),d=seg(v.t);return T0!==null&&(performance.now()-T0)/1000<11||!!v.e&&(d<(v.e==='final'?12:7)||!!v.sel)},
  tres:()=>F,listo:()=>!!F||$('foro').classList.contains('plano'),carga:()=>carga,
 };
})();
