/* El celular: entrada, organizador, presentador y participante */
{
const VER=(document.currentScript.src.match(/v=(\d+)/)||[])[1];
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const set=(e,h)=>{if(e&&e._h!==h){e._h=h;e.innerHTML=h}},cl=(e,c)=>{if(e&&e.className!==c)e.className=c};
/* No repinta un bloque mientras alguien escribe en él */
const setF=(e,h)=>{const a=document.activeElement;if(e&&!(a&&/INPUT|SELECT/.test(a.tagName)&&e.contains(a)))set(e,h)};
const junta=s=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,LARGO).trim(),igual=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const lista=a=>a.length>1?a.slice(0,-1).join(', ')+' y '+a.at(-1):a.join('');
/* S: el juego en vivo (undefined mientras llega, null si no existe o ya terminó) */
let db=null,S,J='',rol='',tab='juego',paso='',hojaK='',conf='',confT=0,ocup=false,eli='',msg='',bNom=null,bCod='',rolAntes='',tick=0,pend=false,antes={};
const app=$('app'),now=()=>db.now(),yo=()=>db?.uid(),soyOrg=()=>!!S?.org&&S.org===yo(),yoG=()=>S?.gente?.[yo()],ROL={org:'Organizador',pres:'Presentador',part:'Participante'};
let avT=0;const aviso=(t,mal)=>{const a=$('aviso');a.textContent=t;a.className='on'+(mal?' mal':'');clearTimeout(avT);avT=setTimeout(()=>a.className=mal?'mal':'',3200)};
const vibra=p=>{try{navigator.vibrate?.(p)}catch(e){}};
const doit=async(u,ok)=>{try{await db.update(J,u);if(ok)aviso(ok);return true}catch(e){console.warn(e);aviso('No se pudo guardar. Intenta otra vez.',1);return false}};
const pide2=k=>{if(conf===k){conf='';return true}conf=k;clearTimeout(confT);confT=setTimeout(()=>{if(conf===k){conf='';pinta()}},4500);pinta();return false};

/* ---- Entrar a un juego ---- */
const pon=j=>{J=j;S=undefined;antes={};rolAntes='';history.replaceState(null,'',location.pathname+location.search+(j?'#'+j:''));LS.set('j',j||null);if(!j){db.sigue('');return Promise.resolve(null)}return new Promise(r=>db.sigue(j,x=>{S=x;r(x);llega();pinta()}))};
const va=r=>{rol=r;SS.set('rol',r||null);LS.set('rol',r||null);conf='';msg='';eli='';paso='';if(r==='org'&&!Q.gente(S).length)tab='gente';else tab='juego';scrollTo(0,0);pinta()};
const sale=(m='')=>{rol='';SS.set('rol',null);LS.set('rol',null);paso='';conf='';hoja('');msg=m;pinta()};
async function entra(nombre,cod,quiere){
 const n=junta(nombre);if(!n)return falla('Escribe tu nombre.');
 if(!J||S===null){const c=limpia(cod);if(c.length!==4)return falla('Escribe las 4 letras del código. Sale en la tele.');if(!await pon(c)){await pon('');return falla('No hay un juego con ese código.')}}
 const ya=yoG();if(!ya&&S.cfg?.cer)return falla('La entrada está cerrada. Pídele al organizador que la abra.');
 if(Q.gente(S).some(x=>x.p!==yo()&&igual(x.n)===igual(n)))return falla(`Ya hay alguien que se llama ${n}. Agrega tu apellido o tu apodo.`);
 const u=ya?{['gente/'+yo()+'/n']:n}:{['gente/'+yo()]:{n,u:yo(),t:TS}};if(quiere==='pres'&&S.pres!==yo())if(soyOrg())u.pres=yo();else if(ya)u['gente/'+yo()+'/r']='pres';else u['gente/'+yo()].r='pres';
 if(quiere!=='pres'&&ya?.r)u['gente/'+yo()+'/r']=null;
 LS.set('nom',n);bNom=null;bCod='';if(await doit(u))va(quiere==='pres'?'pres':'part')}
const falla=t=>{msg=t;pinta();return false};
async function organiza(cod){
 if(cod!==undefined){const c=limpia(cod);if(c.length!==4)return falla('El código son 4 letras.');if(!await pon(c)){await pon('');return falla('No hay un juego con ese código.')}}
 if(J&&S){if(soyOrg())return va('org');if(!S.org){try{await db.update(J,{org:yo()});return va('org')}catch(e){return falla('No se pudo. Quizá alguien más ya entró como organizador.')}}
  paso='otro';msg='';return pinta()}
 paso='org';msg='';pinta()}
async function hazJuego(){if(await pon(await juegoNuevo(db,{org:yo()})))va('org')}
/* Avisos cuando algo cambia para mí */
function llega(){
 const a=antes,b={org:soyOrg(),pres:S?S.pres===yo():false,dentro:!!yoG(),piden:Q.piden(S).map(x=>x.p).join(),r:yoG()?.r};antes=b;if(!S){if(rol){rolAntes=rol;rol='';SS.set('rol',null);LS.set('rol',null);paso='';msg='';if(hojaK)hoja('')}return}if(!rol&&rolAntes&&(rolAntes==='org'?soyOrg():yoG())){const r=rolAntes;rolAntes='';va(r)}if(a.org===undefined)return;
 if(rol==='pres'&&b.pres&&!a.pres){aviso('¡Ya presentas tú!');vibra([120,60,200]);tab='juego'}
 if(a.pres&&!b.pres&&rol==='pres')aviso('El organizador tomó el control');
 if(rol==='org'&&a.org&&!b.org)sale('Ahora organiza alguien más.');
 if(rol&&rol!=='org'&&a.dentro&&!b.dentro&&!soyOrg())sale('Te quitaron de la lista. Si quieres jugar, vuelve a entrar.');
 if(rol==='org'&&b.piden.length>a.piden.length)vibra([80,50,80]);
}

/* ---- Pantallas ---- */
const cual=()=>!db||J&&S===undefined?'carga':!rol||!S||rol==='org'&&!soyOrg()||rol!=='org'&&!yoG()?'entrada':rol==='org'?tab:S.pres===yo()&&tab==='gente'?'gente':'juego';
const mando=()=>{const P=Q.pres(S);return P?P===yo():soyOrg()};
let vista='',pasoV='';
function pinta(){
 if(tick&&Date.now()-tick<1500){pend=true;return}pend=false;
 const w=cual(),otra=w!==vista,y=otra?app.querySelector('.logo')?.getBoundingClientRect().top??null:null;if(otra){vista=w;app._h=null;app.innerHTML='';conf='';scrollTo(0,0)}
 V[w]();if(w==='entrada'&&(otra||pasoV!==paso))Mueve.entrada(app,y);pasoV=paso;const nav=w!=='carga'&&w!=='entrada'&&(rol==='org'||S.pres===yo()&&rol==='pres'),n=$('nav');n.hidden=!nav;document.body.classList.toggle('nav',nav);
 if(nav){const g=Q.gente(S).length;set(n,[['juego','Juego'],['gente','Gente'+(g?' ('+g+')':'')]].concat(rol==='org'?[['ajustes','Ajustes']]:[]).map(([k,t])=>`<button data-tab="${k}" aria-current="${w===k}">${t}</button>`).join(''))}
 if(hojaK)hoja(hojaK);
}
const cab=()=>`<header class="cab"><button class="rol" data-hoja="rol" aria-label="Cambiar cómo entraste">${ROL[rol]}</button><h1>¿Vas o no vas?</h1><button class="ay" data-hoja="ay" aria-label="Ayuda">?</button></header>`;
const pideHTML=()=>rol!=='org'?'':Q.piden(S).slice(0,1).map(x=>`<div class="pide"><p><b>${esc(x.n)}</b> quiere presentar</p><div class="dos2"><button data-ac="acepta" data-p="${x.p}">Aceptar</button><button class="sec" data-ac="niega" data-p="${x.p}">Ahora no</button></div></div>`).join('');
const V={
 carga(){set(app,'<div class="ini"><h1 class="logo">¿Vas o<br>no vas?</h1><p class="cen tip">Conectando…</p></div>')},
 entrada(){
  const logo='<h1 class="logo">¿Vas o<br>no vas?</h1>',error=`<p class="mal" role="alert">${esc(msg)}</p>`,nom=esc(bNom??(yoG()?.n||LS.get('nom',''))),vivo=!!(J&&S),caja=`<input id="cod" class="cod4" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" value="${esc(bCod)}">`,campo=vivo?'':`<label for="cod">Código del juego</label>${caja}`,cualJ=vivo?`<p class="cen tip">Juego <b>${J}</b> <button class="lig" data-ac="otroj">Usar otro código</button></p>`:'',fin=J&&S===null&&!msg?'<p class="mal">Ese juego ya terminó. Escribe el código del nuevo.</p>':'';
  if(paso==='org')return setF(app,`<div class="ini">${logo}<form data-f="org"><label for="cod">¿Ya prendiste la tele? Escanea su código o escríbelo aquí</label>${caja}<button class="xl">Organizar ese juego</button></form>${error}<p class="o">o</p><button class="sec" data-ac="nuevo">Hacer un juego nuevo</button><button class="lig" data-ac="atras">Regresar</button></div>`);
  if(paso==='otro')return set(app,`<div class="ini">${logo}<p class="cen dice">Este juego ya tiene organizador.</p>${error}<button data-ac="atras">Entrar de otra forma</button><button class="sec" data-ac="nuevo">Hacer otro juego</button></div>`);
  if(paso==='pres')return setF(app,`<div class="ini">${logo}<form data-f="pres"><label for="nom">¿Quién va a presentar?</label><input id="nom" maxlength="${LARGO}" autocomplete="off" placeholder="Tu nombre" value="${nom}">${campo}<button class="xl">Entrar como presentador</button></form>${error}<button class="lig" data-ac="atras">Regresar</button></div>`);
  const sigo=vivo?[soyOrg()&&'org',S.pres===yo()&&'pres'].filter(Boolean).map(r=>`<button class="sec" data-ac="sigue" data-r="${r}">Seguir como ${ROL[r].toLowerCase()}</button>`).join(''):'';
  setF(app,`<div class="ini">${logo}${sigo}<form data-f="part"><label for="nom">¿Cómo te llamas?</label><input id="nom" maxlength="${LARGO}" autocomplete="off" placeholder="Tu nombre" value="${nom}">${campo}<button class="xl">Entrar a jugar</button></form>${msg?error:fin}<p class="o">o entra como</p><div class="dos2"><button class="sec" data-ac="pres">Presentador</button><button class="sec" data-ac="org">Organizador</button></div>${cualJ}</div>`);
 },
 juego(){foro()},
 gente(){
  if(!$('ge')){app.innerHTML=`${cab()}<div id="ge-p"></div><div id="ge"><section class="caja" id="ge-i"></section><section class="caja"><form data-f="agrega"><label for="agr">Agregar a alguien sin celular</label><div class="fila" style="margin-top:8px"><input id="agr" maxlength="${LARGO}" autocomplete="off" placeholder="Nombre"><button>Agregar</button></div></form></section><section class="caja" id="ge-q" hidden></section><section class="caja" id="ge-l"></section></div>`}
  set($('ge-p'),pideHTML());set($('ge-i'),`<h2>Que entren a jugar</h2><div class="inv">${svgQR(trazoQR(LIGA(J)),'Código para entrar al juego')}<div><p>Código</p><b class="cd">${J}</b><button class="sec" data-ac="comparte">Compartir la liga</button></div></div>`);
  const G=Q.gente(S),v=Q.vas(S),P=Q.pres(S),con=G.filter(x=>x.u);$('ge-q').hidden=rol!=='org';
  if(rol==='org')setF($('ge-q'),`<h2>¿Quién presenta?</h2><select data-s="pres" aria-label="Quién presenta"><option value=""${P?'':' selected'}>Yo, el organizador</option>${con.map(x=>`<option value="${x.p}"${P===x.p?' selected':''}>${esc(x.n)}</option>`).join('')}</select><p class="tip">Solo puede presentar alguien que ya entró con su celular.</p>`);
  const tot=p=>v.hist.filter(h=>h.p===p).reduce((a,h)=>a+h.w,0);
  set($('ge-l'),`<h2>En el juego <small>${G.length||''}</small></h2>${G.length?`<ul class="lis">${G.map(x=>{const d=[x.p===P&&'presenta',!x.u&&'sin celular',v.yaj[x.p]&&'se llevó '+pesos(tot(x.p))].filter(Boolean).join(' · '),pu=(rol==='org'||!x.u)&&!(v.e&&v.p===x.p&&!['trato','final'].includes(v.e));return`<li data-n="${x.p}"><span>${esc(x.n)}${d?`<small>${d}</small>`:''}</span>${pu?`<button class="sec" data-ac="quita" data-p="${x.p}">${conf==='quita-'+x.p?'¿Seguro?':'Quitar'}</button>`:''}</li>`}).join('')}</ul>`:'<p class="tip">Todavía no entra nadie.</p>'}${rol==='org'?`<button class="sec" data-ac="cierra">${S.cfg?.cer?'Abrir la entrada':'Cerrar la entrada'}</button>`:''}`);Mueve.lista($('ge-l'),J);
 },
 ajustes(){
  const m=Q.montos(S),k=m.join(),cu=Object.keys(MONTOS).find(x=>MONTOS[x].m.join()===k),v=Q.vas(S),prom=Math.round(m.reduce((a,b)=>a+b,0)/12),liga=new URL('tele.html',location.href.split('#')[0]).href;
  if(!$('aj'))app.innerHTML=`${cab()}<div id="aj-p"></div><div id="aj"><section class="caja" id="aj-m"></section><section class="caja" id="aj-t"></section><section class="caja" id="aj-f"></section></div>`;
  set($('aj-p'),pideHTML());
  setF($('aj-m'),`<h2>Montos de los maletines</h2><div class="esc">${Object.entries(MONTOS).map(([x,o])=>`<button class="${cu===x?'on':''}" data-ac="montos" data-m="${x}">${o.n}</button>`).join('')}</div><details${cu?'':' open'}><summary>${cu?'Escribir mis propios montos':'Tus propios montos'}</summary><form data-f="montos"><div class="doce">${m.map((x,i)=>`<input inputmode="numeric" maxlength="9" aria-label="Monto ${i+1}" value="${x.toLocaleString('en-US')}">`).join('')}</div><button class="sec">Guardar mis montos</button></form></details><p class="tip">${v.e&&!['trato','final'].includes(v.e)?'El cambio entra con el siguiente jugador. ':''}Quien rechace todas las ofertas se lleva ${pesos(prom)} en promedio.</p>`);
  set($('aj-t'),`<h2>Pantalla de la tele</h2><p class="tip">En una computadora conectada a la tele abre <b style="color:#fff;overflow-wrap:anywhere">${liga.replace(/^https?:\/\//,'')}</b> y escribe el código <b style="color:#fff">${J}</b>.</p><button class="sec" data-ac="ctele">Copiar la liga de la tele</button>`);
  set($('aj-f'),`<h2>Terminar</h2><button class="sec" data-ac="cero">${conf==='cero'?'¿Seguro? Se borran los resultados':'Borrar resultados y empezar de cero'}</button><button class="sec" data-ac="todos">${conf==='todos'?'¿Seguro? Salen todos':'Sacar a todos del juego'}</button><button class="roj" data-ac="borra">${conf==='borra'?'¿Seguro? No se puede deshacer':'Terminar y borrar este juego'}</button>`);
 },
};

/* ---- La partida ---- */
let vfue='',prT=0;
function foro(){
 const v=Q.vas(S),J0=rol==='org',A=mando()&&rol!=='part',e=v.e,x=v.x||0,P=Q.pres(S),N=v.p?esc(Q.nom(S,v.p)):'',mio=!!v.p&&v.p===yo(),d=v.t?(now()-v.t)/1000:99,q=v.u?(now()-v.u.t)/1000:99,fin=e==='final'?d-(v.c?TMP.cruza:0)-TMP.ffin:0,L=Q.gente(S),sin=v.p&&!S.gente?.[v.p]?.u;
 /* Lo que falta para que se termine de enseñar lo último */
 const es=Math.max(0,e==='pres'&&v.az?TMP.sorteo+.6-d:e==='abre'?v.u&&q<TMP.abre?TMP.abre-q:!v.a.length?TMP.mio-d:0:e==='oferta'?TMP.ofrece+1-d:e==='final'?1.5-fin:e==='habla'?1.2-d:e==='cuelga'?TMP.cuelga+.5-d:e==='trato'?2.5-d:0),ve=w=>w!==v.u||q>TMP.ve,op=v.a.filter(ve),fuera=new Set(op.map(w=>w.v)),mueve=(e==='mio'||e==='abre'&&v.faltan>0)&&es<=0;
 if(!$('fo'))app.innerHTML=`${cab()}<div id="fo-p"></div><div id="fo"><p id="fo-i"></p><div id="fo-v" class="vals"></div><div id="fo-w" class="mesa"><div id="fo-m" class="mals"></div><div id="fo-z" class="zoom"></div></div><div id="fo-f"></div><div id="fo-x"></div><div id="fo-a" class="acc"></div><div id="fo-o"></div></div>`;
 set($('fo-p'),pideHTML());cl($('fo'),A?'dir e-'+(e||'nada'):'');
 const B=(k,tx,c='',no)=>{const id='v-'+k;return`<button class="${c}" data-v="${id}" ${no||ocup||es>0&&!/^(quita|otro)/.test(k)?'disabled':''}>${conf===id?'¿Seguro? Toca otra vez':tx}</button>`},PB=(k,tx,c='',no)=>B(k+'-'+x,tx,c,no);
 const gira=e==='pres'&&v.az&&d<TMP.sorteo;
 set($('fo-i'),!e||gira||e==='pres'&&!A&&!mio?'':`${mio&&!A?'Te toca a ti,':'Juega'} <b>${N}</b>${['abre','banco','habla','cuelga','oferta'].includes(e)?` · Ronda ${v.r} de 4`:''}`);
 const an=v.mon.some(m=>m>99999);cl($('fo-v'),'vals'+(an?' anchos':''));set($('fo-v'),e&&e!=='pres'?v.mon.map((m,i)=>`<i class="${i>5?'g':''} ${fuera.has(m)?'no':''}">${pesos(m)}</i>`).join(''):'');
 const reja=['mio','abre','cambio','oferta','banco','habla','cuelga'].includes(e)&&!(mio&&!A&&e==='oferta');
 $('fo-w').hidden=!reja;
 set($('fo-m'),reja?Array.from({length:12},(_,i)=>i+1).map(n=>{const o=op.find(w=>w.n===n),lib=v.libres.includes(n),su=v.m===n,va=e==='abre'&&(v.u?v.u.n===n&&q<Mueve.FUERA:su&&d<Mueve.MIO),pu=mueve&&lib&&!ocup&&(A||mio&&!v.sel);return o?`<span class="ab ${va?'va':''}">${pesos(o.v)}</span>`:`<button data-mal="${n}" class="${su?'mio':''} ${v.sel===n&&e!=='oferta'?'sel':''} ${va?'va':''} ${e==='cambio'&&lib?'viva':''}" style="--i:${n}" ${pu?'':'disabled'} aria-label="Maletín ${n}${su?', el suyo':''}"><b>${n}</b></button>`}).join(''):'');
 cl($('fo-m'),'mals'+(mueve&&(A||mio)?v.sel?'':' ya':' quieta'));
 let c='',a='',o='';const cand='<p class="cerrado">Elección cerrada con candado</p>',ofe=v.of?`<p class="ofe cae"><small>La Banca ${mio&&!A?'te ':''}ofrece</small><b>${pesos(v.of)}</b></p>`:'',ot=v.libres[0],sube=e==='trato'?v.t+450:e==='final'&&!v.tr?v.t+((v.c?TMP.cruza:0)+TMP.ffin+1)*1000:0,lleva=`<p class="ofe gana"><small>${mio?'Te llevas':N+' se lleva'}</small><b ${sube?`data-sube="${v.w}" data-de="${sube}"`:''}>${pesos(v.w)}</b></p>`;
 const RUL='<p class="turno rul"><small>¿A quién le toca?</small><span><b data-rul="1"></b></span></p>',CRUZA=v.c&&d<TMP.cruza?`<p class="dice">${mio?'Cambias':N+' cambia'} el <b>${v.c}</b> por el <b>${v.m}</b></p>`:'',PTS='<span class="pts"><i></i><i></i><i></i></span>',GIRA=x=>`<p class="ofe"><small>${x}</small><b data-gira="${String(v.of||'').length}" data-de="${(v.t||0)+1100}">$ ? ? ?</b></p>`,DUDA=es<=.5&&e==='cuelga'?'<p class="ofe duda"><small>La Banca ofrece</small><b>$ ? ? ?</b></p>':'';
 /* El maletín del final va en su propio lugar para que no se vuelva a dibujar cuando cambia el texto */
 set($('fo-f'),e!=='final'?'':v.c&&d<TMP.cruza?`<div class="cru" data-de="${v.t}"><div><b>${v.c}</b></div><div><b>${v.m}</b></div></div>`:Mueve.caja(v.m,'fi',`data-de="${v.t+(v.c?TMP.cruza*1000:0)}" data-vale="${v.f}" data-tono="${v.tr?v.f>v.w?'mal':'bien':Q.nivel(v,v.w)>=5?'':'mal'}"`));
 /* Lo que todos ven mientras se abre un maletín */
 const abre=v.u&&q<TMP.abre?q<TMP.ve?`<p class="dice">Abriendo el <b>${v.u.n}</b>…</p>`:`<p class="dice">El ${v.u.n} traía <b>${pesos(v.u.v)}</b></p>`:'',cuentas=v.hist.length?`<section class="caja"><h2>Lo que se han llevado</h2><ul class="res">${v.hist.slice().reverse().map(h=>`<li><span>${esc(S.gente?.[h.p]?.n||h.n)}</span><b>${pesos(h.w)}</b></li>`).join('')}${A||J0?`<li><span>Total</span><b>${pesos(v.hist.reduce((s,h)=>s+h.w,0))}</b></li>`:''}</ul></section>`:'';
 if(A){
  const quien=v.mia?'Eligió':'Marcaste';
  if(!e){
   const F=Q.faltan(S),g=L.filter(w=>w.p!==P);if(eli&&!S.gente?.[eli])eli='';
   const ord=[...L].sort((p,r)=>(v.yaj[p.p]?1:0)-(v.yaj[r.p]?1:0)),tot=p=>v.hist.filter(h=>h.p===p).reduce((s,h)=>s+h.w,0);
   if(!g.length){c='<p class="dice">Todavía no entra nadie</p><p class="tip">Que escaneen el código, o agrégalos tú con su nombre.</p>';a='<button class="xl" data-tab="gente">Invitar o agregar gente</button>'}
   else{c=`<p class="dice">${!F.length?'Ya jugaron todos':v.hist.length?'¿Quién sigue?':'¿Quién juega primero?'}</p><div class="quienes">${ord.map(w=>`<button class="${v.yaj[w.p]?'ya':''} ${eli===w.p?'on':''}" data-eli="${w.p}" aria-pressed="${eli===w.p}">${esc(w.n)}${v.yaj[w.p]?`<small>se llevó ${pesos(tot(w.p))}</small>`:w.p===P?'<small>presenta</small>':''}</button>`).join('')}</div>`;
    a=eli?B('juega.'+eli,'Que juegue '+esc(Q.nom(S,eli)),'xl')+(F.length>1?'<button class="lig" data-eli="">Mejor sortear</button>':''):F.length>1?B('sortea',`Sortear entre los ${F.length} que faltan`,'xl')+'<p class="tip">O toca el nombre de quien va a jugar.</p>':F.length?B('juega.'+F[0].p,'Que juegue '+esc(F[0].n),'xl'):'<p class="tip">Toca un nombre si alguien quiere jugar otra vez.</p>'}
   o=cuentas}
  if(e==='pres'){c=gira?RUL:`<p class="dice">${mio?'Te toca a ti. Eliges desde aquí.':sin?`${N} no tiene celular: toca tú lo que te diga.`:`${N} elige en su celular y tú confirmas.`}</p>`;a=PB('empieza','Empezar: que elija su maletín','xl')}
  if(e==='mio'||e==='abre'&&v.faltan>0){
   if(v.sel){c=`<p class="dice">${quien} el <b>${v.sel}</b></p>`;a=PB('ok',e==='mio'?`Confirmar: el ${v.sel} es suyo`:`Abrir el ${v.sel}`,'xl')+PB('quita','Quitar el candado para que cambie','sec')}
   else c=es>0?abre||`<p class="dice">El ${v.m} se queda con ${N}</p>`:`<p class="dice">${e==='mio'?mio||sin?'Toca el maletín que se queda':`Esperando a que ${N} elija su maletín`:v.faltan===1?'Falta abrir 1 en esta ronda':`Faltan ${v.faltan} por abrir en esta ronda`}</p>${mio||sin?'':'<p class="tip">También puedes tocar tú el número que te diga.</p>'}`}
  if(e==='abre'&&v.faltan<1){c=es>0?abre:'<p class="dice">Terminó la ronda</p>';a=PB('llama','Que llame La Banca','xl')}
  if(e==='banco'){c='<p class="dice">Está sonando el teléfono</p>';a=PB('contesta','Contestar','xl')}
  if(e==='habla'){c=`<p class="dice">Haz como que hablas con La Banca</p><p class="ofe"><small>Solo tú lo ves: va a ofrecer</small><b>${pesos(Q.oferta(v))}</b></p>`;a=PB('cuelga','Colgar','xl')}
  if(e==='cuelga'){c=`<p class="dice">${es>0?'La Banca está colgando…':'Haz tu silencio. Cuando quieras, enséñala.'}</p><p class="ofe"><small>Solo tú lo ves: va a ofrecer</small><b>${pesos(Q.oferta(v))}</b></p>`;a=PB('ofrece','Enseñar la oferta','xl')}
  if(e==='oferta'){c=ofe+(v.sel?`<p class="dice">${v.mia?'Dijo':'Marcaste'}: <b>${v.sel===VOY?'VOY, acepta '+pesos(v.of):'NO VOY, sigue jugando'}</b></p>`:mio||sin?'<p class="dice">¿Vas o no vas?</p>':`<p class="dice">Esperando a que ${N} decida</p><p class="tip">También puedes marcarlo tú.</p>`);a=v.sel?PB('ok',v.sel===VOY?`Confirmar: se lleva ${pesos(v.of)}`:'Confirmar: sigue el juego','xl')+PB('quita','Quitar el candado para que cambie','sec'):`<div class="dos2">${B('elige.'+VOY,'Voy','voy')}${B('elige.'+NOVOY,'No voy','novoy')}</div>`}
  if(e==='cambio'){c=v.sel?`<p class="dice">${v.mia?'Dijo':'Marcaste'}: <b>${v.sel===QUEDA?`se queda con el ${v.m}`:`lo cambia por el ${ot}`}</b></p>`:`<p class="dice">Quedan 2. ¿Se queda con el ${v.m} o lo cambia por el ${ot}?</p>`;a=v.sel?PB('ok','Confirmar y abrirlo','xl')+PB('quita','Quitar el candado para que cambie','sec'):`<div class="dos2">${B('elige.'+QUEDA,`Se queda con el ${v.m}`)}${B('elige.'+CAMBIA,`Lo cambia por el ${ot}`,'sec')}</div>`}
  if(e==='trato'){c=lleva;a=PB('ver','Ver qué había en su maletín','xl')+B('otro','Siguiente jugador','sec')}
  if(e==='final'){c=CRUZA||(fin<.6?'<p class="dice">Abriendo su maletín…</p>':lleva+(v.tr?`<p class="dice">Su maletín traía ${pesos(v.f)}</p>`:''));a=B('otro','Siguiente jugador','xl',es>0)}
  if(e&&!['final','trato'].includes(e))o=`<div class="abajo">${B('otro','Cancelar esta partida','lig')}</div>`;
 }else if(mio){
  const lis=v.sel?cand:'';
  if(e==='pres')c=gira?RUL:'<p class="dice">¡Te toca jugar! Aquí vas a elegir.</p><p class="tip">Todo avanza cuando confirme quien presenta.</p><img class="brilla" src="objetos/maletin.webp?v=1" alt="">';
  if(e==='mio')c=v.sel?`<p class="dice">Elegiste el <b>${v.sel}</b></p>${cand}`:'<p class="dice">Toca el maletín que quieres para ti</p>';
  if(e==='abre')c=v.sel?`<p class="dice">Quieres abrir el <b>${v.sel}</b></p>${cand}`:es>0?abre||`<p class="dice">El <b>${v.m}</b> es tuyo</p>`:v.faltan>0?`<p class="dice">${v.faltan===1?'Abre 1 más':`Abre ${v.faltan}`}. Ojalá salgan los chiquitos.</p>`:'<p class="dice">Ya casi llama La Banca</p>';
  if(e==='banco')c='<p class="dice">Te está llamando La Banca</p>';if(e==='habla')c=`<p class="dice">La Banca está pensando su oferta${PTS}</p>`;if(e==='cuelga')c='<p class="dice">La Banca ya tiene su oferta</p>'+DUDA;
  if(e==='oferta')c=es>0?GIRA('La Banca te ofrece'):ofe+`<div class="deci"><button class="voy ${v.sel===VOY?'on':''}" data-voy="${VOY}" ${v.sel||ocup?'disabled':''}>VOY<small>Acepto ${pesos(v.of)}</small></button><button class="novoy ${v.sel===NOVOY?'on':''}" data-voy="${NOVOY}" ${v.sel||ocup?'disabled':''}>NO VOY<small>${v.r<4?'Sigo jugando':'Me la juego'}</small></button></div>`+lis;
  if(e==='cambio')c=`<p class="dice">¿Te quedas con tu maletín o lo cambias?</p><div class="deci"><button class="${v.sel===QUEDA?'on':''}" data-voy="${QUEDA}" ${v.sel||ocup?'disabled':''}>Me quedo<small>con el ${v.m}</small></button><button class="${v.sel===CAMBIA?'on':''}" data-voy="${CAMBIA}" ${v.sel||ocup?'disabled':''}>Lo cambio<small>por el ${ot}</small></button></div>`+lis;
  if(e==='trato')c=lleva;if(e==='final')c=CRUZA||(fin<.6&&!v.tr?'<p class="dice">Abriendo tu maletín…</p>':lleva+(v.tr&&fin>.6?`<p class="dice">Tu maletín traía ${pesos(v.f)}</p>`:''));
  const u=v.g+x;if((mueve||e==='oferta'&&es<=0||e==='cambio'||e==='pres'&&!gira)&&!v.sel&&vfue!==u){vfue=u;vibra([120,60,120])}
 }else{
  const n=esc(yoG()?.n||''),ya=v.yaj[yo()];
  if(!e){
   if(rol==='pres')c=P===yo()?'':`<p class="dice">${yoG()?.r==='pres'?S.org?'Pídele al organizador que te acepte en su celular':'Falta que entre el organizador':P?`Ahorita presenta ${esc(Q.nom(S,P))}`:'El organizador tiene el control'}</p>`;
   else if(rol==='org')c=`<p class="dice"><b>${esc(Q.nom(S,P))}</b> está presentando</p><p class="tip">Aquí vas a ver cómo va la partida.</p>`;
   else c=ya?`<p class="dice">Te llevaste <b>${pesos(v.hist.filter(h=>h.p===yo()).reduce((s,h)=>s+h.w,0))}</b></p><p class="tip">Quédate a ver a los demás.</p>`:`<p class="dice">¡Listo, <b>${n}</b>! Ya estás adentro.</p><p class="tip">Si te toca jugar, aquí vas a escoger tus maletines. No cierres esta página.</p>`;
   if(rol!=='org'&&!v.hist.length)c+='<img class="brilla" src="objetos/maletin.webp?v=1" alt="">';
   if(rol==='part'){const F=L.filter(w=>w.p!==yo()).map(w=>esc(w.n));if(F.length)o=`<p class="tip cen">También ${F.length>1?'están':'está'} ${lista(F.length>8?F.slice(0,8).concat(F.length-8+' más'):F)}.</p>`}
   o+=cuentas}
  else c={pres:gira?RUL:`<p class="turno"><small>Le toca a</small><span><b style="font-size:${Mueve.letra(Q.nom(S,v.p))}">${N}</b></span></p>`,mio:v.sel?`<p class="dice">${N} eligió el <b>${v.sel}</b></p>`:`<p class="dice">${N} está eligiendo su maletín</p>`,abre:es>0?abre||`<p class="dice">El <b>${v.m}</b> se queda con ${N}</p>`:v.sel?`<p class="dice">¿Abrimos el <b>${v.sel}</b>?</p>`:v.faltan>0?`<p class="dice">${v.faltan===1?'Falta abrir 1':`Faltan ${v.faltan} por abrir`} en esta ronda</p>`:'<p class="dice">Ya casi llama La Banca</p>',banco:'<p class="dice">Está llamando La Banca</p>',habla:`<p class="dice">La Banca está haciendo su oferta${PTS}</p>`,cuelga:'<p class="dice">La Banca ya tiene su oferta</p>'+DUDA,oferta:es>0?GIRA('La Banca ofrece'):ofe+`<p class="dice">${v.sel?`${N} dice: <b>${v.sel===VOY?'¡VOY!':'¡NO VOY!'}</b>`:`${N} está decidiendo`}</p>`,cambio:`<p class="dice">${v.sel===QUEDA?`${N} se queda con el <b>${v.m}</b>`:v.sel===CAMBIA?`${N} lo cambia por el <b>${ot}</b>`:`¿Se queda con el ${v.m} o lo cambia por el ${ot}?`}</p>`,trato:lleva,final:CRUZA||(fin<.6&&!v.tr?'<p class="dice">Abriendo su maletín…</p>':lleva+(v.tr&&fin>.6?`<p class="dice">Su maletín traía ${pesos(v.f)}</p>`:''))}[e]||'';
  if(rol==='pres'&&P!==yo()&&yoG()?.r!=='pres')a='<button data-ac="pido">Pedir el control</button>';
 }
 if(!J0&&soyOrg()&&rol!=='org')o+='<button class="sec" data-ac="sigue" data-r="org">Regresar a organizador</button>';
 if(J0&&P&&P!==yo())a+=`<button class="sec" data-ac="retoma">${conf==='retoma'?'¿Seguro? Toca otra vez':'Tomar yo el control'}</button>`;
 set($('fo-x'),c);set($('fo-a'),a);set($('fo-o'),o);
 Mueve.partida({S,v,d,q,fin,es,mio,reja,now});
 /* Lo que cambia antes del siguiente repaso se pinta justo a tiempo */
 const pr=[es,es-.5,TMP.ve-q,Mueve.FUERA-.24-q,Mueve.FUERA-q,TMP.abre-q,Mueve.MIO-.24-d,Mueve.MIO-d,TMP.mio-d,.95-d,TMP.cuelga-d,TMP.cruza-d,.6-fin].filter(s=>s>0&&s<.27);clearTimeout(prT);if(pr.length)prT=setTimeout(()=>{if(vista==='juego'&&!(tick&&Date.now()-tick<1500))foro()},Math.min(...pr)*1000+6);
}

/* ---- Hojas: ayuda y cambiar de papel ---- */
const pasos=l=>`<ol class="pas">${l.map(x=>`<li><span>${x}</span></li>`).join('')}</ol>`;
const juegoAyuda=()=>{const m=Q.montos(S);return`<h2>Cómo se juega</h2>${pasos([`Hay 12 maletines de oro. Traen desde ${pesos(m[0])} hasta ${pesos(m[11])}. El jugador escoge uno y se queda cerrado hasta el final.`,'Va abriendo los demás: 4, luego 3, luego 2 y luego 1. Lo que sale ya no está en el suyo.','Después de cada ronda llama La Banca y ofrece dinero. <b>Voy</b> es aceptarlo y terminar. <b>No voy</b> es seguir jugando.','Si rechaza todo, quedan 2: se queda con el suyo o lo cambia, y se lleva lo que traiga.'])}<p><b>¿Quién sabe qué hay adentro?</b> Nadie. Cada monto se sortea en el momento de abrir, entre los que quedan.</p>`};
const AY={
 org:()=>`<h2>Tú organizas</h2>${pasos(['<b>Gente.</b> Que escaneen el código y escriban su nombre. A quien no traiga celular lo agregas tú.','<b>¿Quién presenta?</b> Si no escoges a nadie, diriges tú. También puedes aceptar a quien entre como presentador.','<b>Ajustes.</b> Cambia los montos de los maletines antes de empezar.','<b>Juego.</b> Sortea quién juega o toca su nombre. Desde ahí se dirige toda la partida.'])}${AY.dir()}${juegoAyuda()}`,
 pres:()=>S?.pres===yo()?AY.dir()+juegoAyuda():`<h2>Quieres presentar</h2><p>Al organizador le salió un aviso con tu nombre. En cuanto te acepte, aquí te salen los controles.</p>${juegoAyuda()}`,
 dir:()=>`<h2>Cómo se dirige</h2>${pasos(['<b>Confirma.</b> El jugador escoge en su celular. Pregúntale si está seguro y toca «Abrir». ¿Se arrepintió? Quita el candado.','<b>La Banca.</b> Al terminar la ronda toca «Que llame La Banca» y luego «Contestar». Haz como que hablas. Solo tú ves cuánto va a ofrecer.','<b>Cuelga,</b> guarda silencio y, cuando quieras, enseña la oferta.','<b>¿Vas o no vas?</b> Confirma lo que decida. Si acepta, enséñale qué traía su maletín.'])}<p>Si su celular falla, tú puedes tocar el número por esa persona.</p>`,
 part:()=>`<h2>Si te toca jugar</h2><p>Escoges aquí, en tu celular. Queda con candado hasta que confirme quien presenta. ¿Te arrepentiste? Pide que te quiten el candado.</p>${juegoAyuda()}`,
};
function hoja(k){
 const h=$('hoja');hojaK=k;if(!k){h.hidden=true;h._h=null;h.innerHTML='';return}h.hidden=false;
 const otros=['part','pres','org'].filter(r=>r!==rol&&!(r==='org'&&S?.org&&!soyOrg()));
 set(h,`<div role="dialog" aria-label="${k==='ay'?'Ayuda':'Cómo entraste'}">${k==='ay'?AY[rol]?.()||juegoAyuda():`<h2>Estás como ${ROL[rol].toLowerCase()}</h2><p>Juego <b>${J}</b>${yoG()?.n?` · ${esc(yoG().n)}`:''}</p>${otros.map(r=>`<button class="sec" data-ac="cambia" data-r="${r}">Cambiar a ${ROL[r].toLowerCase()}</button>`).join('')}${yoG()&&rol!=='org'?`<button class="roj" data-ac="mevoy">${conf==='mevoy'?'¿Seguro? Toca otra vez':'Salirme del juego'}</button>`:''}`}<button data-ac="cierrah">Cerrar</button></div>`);
}

/* ---- Lo que hace cada botón ---- */
async function paso1(k){ /* pasos de la partida */
 const m=k.slice(2).split(/[.-]/),a=m[0],z=k.slice(2+a.length+1),v=Q.vas(S);if(ocup||!mando())return;
 if(['ok','quita','empieza','llama','contesta','cuelga','ofrece','ver'].includes(a)&&+z!==(v.x||0))return;
 if(a==='otro'&&!['','final','trato'].includes(v.e)&&!pide2(k))return;
 let u;if(a==='sortea'){const F=Q.faltan(S);if(!F.length)return;u=W.vas(S,'juega',{p:F[azar(F.length)].p,az:true})}else u=W.vas(S,a,a==='juega'?{p:z}:a==='elige'?{c:+z}:{});
 if(!u)return;conf='';ocup=true;pinta();await doit(u);ocup=false;eli='';vibra(30);pinta()}
const AC={
 async acepta(d){const p=d.p;if(await doit({pres:p,['gente/'+p+'/r']:null}))aviso('Ahora presenta '+Q.nom(S,p))},
 niega:d=>doit({['gente/'+d.p+'/r']:null}),
 async retoma(){if(pide2('retoma'))await doit({pres:null},'Ahora diriges tú')},
 pido:()=>doit({['gente/'+yo()+'/r']:'pres'},'Listo. Falta que te acepte el organizador'),
 pres(){paso='pres';msg='';pinta()},org:()=>organiza(),atras(){paso='';msg='';pinta()},
 async nuevo(){try{await hazJuego()}catch(e){console.warn(e);falla('No se pudo hacer el juego. Revisa tu internet.')}},
 sigue:d=>va(d.r),
 async otroj(){await pon('');paso='';msg='';pinta()},
 async quita(d){const p=d.p;if(!pide2('quita-'+p))return;await doit({['gente/'+p]:null,...(S.pres===p?{pres:null}:{})})},
 cierra:()=>doit({'cfg/cer':S.cfg?.cer?null:true},S.cfg?.cer?'Ya pueden entrar':'Ya nadie más puede entrar'),
 async comparte(){const url=LIGA(J);try{if(navigator.share)return await navigator.share({title:'¿Vas o no vas?',text:'Entra a jugar «¿Vas o no vas?». Escribe tu nombre y listo.',url})}catch(e){if(e.name==='AbortError')return}copia(url,'Liga copiada')},
 ctele(){copia(new URL('tele.html',location.href.split('#')[0]).href+'#'+J,'Liga copiada. Ábrela en la computadora')},
 montos:d=>doit({'cfg/mon':MONTOS[d.m].m.join()},'Montos guardados'),
 async cero(){if(pide2('cero')){eli='';await doit(W.vas(S,'cero'),'Listo, todo en cero')}},
 async todos(){if(pide2('todos')){eli='';await doit({...W.vas(S,'cero'),gente:null,pres:null},'Listo, ya no hay nadie')}},
 async borra(){if(!pide2('borra'))return;try{const j=J;await db.borra(j);await pon('');sale('Juego borrado.')}catch(e){aviso('No se pudo borrar. Intenta otra vez.',1)}},
 async cambia(d){const r=d.r;hoja('');if(r==='org')return organiza();if(r==='pres'){if(S.pres===yo())return va('pres');if(yoG()){if(await doit(soyOrg()?{pres:yo()}:{['gente/'+yo()+'/r']:'pres'}))va('pres');return}rol='';paso='pres';return pinta()}
  if(yoG()){const u={};if(yoG().r)u['gente/'+yo()+'/r']=null;if(S.pres===yo())u.pres=null;if(Object.keys(u).length)await doit(u);return va('part')}rol='';paso='';pinta()},
 async mevoy(){if(!pide2('mevoy'))return;antes={};if(await doit({['gente/'+yo()]:null,...(S.pres===yo()?{pres:null}:{})}))sale()},
 cierrah:()=>hoja(''),
};
async function copia(t,ok){try{await navigator.clipboard.writeText(t);aviso(ok)}catch(e){aviso(t)}}
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('button');if(!b){if(ev.target===$('hoja'))hoja('');return}if(b.disabled)return;const d=b.dataset;
 if(d.tab){tab=d.tab;conf='';return pinta()}if(d.hoja)return hoja(d.hoja);
 if(d.eli!==undefined){eli=eli===d.eli?'':d.eli;return pinta()}
 if(d.v)return paso1(d.v);
 if(d.mal||d.voy){const v=Q.vas(S),c=+(d.mal||d.voy);if(ocup)return;if(mando()&&rol!=='part')return paso1('v-elige.'+c);if(v.sel||v.p!==yo())return;ocup=true;pinta();await doit({['gente/'+yo()+'/e']:(v.x||0)*1000+c});ocup=false;vibra(40);return pinta()}
 if(d.ac){if(vista==='entrada')document.activeElement?.blur();if(b._oc)return;b._oc=1;try{await AC[d.ac](d)}finally{b._oc=0}}
});
document.addEventListener('submit',async ev=>{
 ev.preventDefault();const f=ev.target,k=f.dataset.f,b=f.querySelector('button');if(b.disabled)return;const val=i=>f.querySelector('#'+i)?.value;b.disabled=true;
 try{
  if(k==='part'||k==='pres'){document.activeElement?.blur();await entra(val('nom'),val('cod'),k)}
  if(k==='org'){document.activeElement?.blur();await organiza(val('cod'))}
  if(k==='agrega'){const i=$('agr'),n=junta(i.value);if(!n)return i.focus();if(Q.gente(S).some(x=>igual(x.n)===igual(n)))return aviso('Ya hay alguien con ese nombre',1);if(await doit({['gente/_'+Array.from({length:8},()=>LETRAS[azar(LETRAS.length)]).join('')]:{n,t:TS}},n+' ya está en el juego'))i.value='';i.focus()}
  if(k==='montos'){const m=revisaMontos([...f.querySelectorAll('input')].map(x=>x.value));if(!m)return aviso('Tienen que ser 12 montos distintos, de $1 a $1,000,000',1);document.activeElement?.blur();await doit({'cfg/mon':m.join()},'Montos guardados')}
 }catch(e){console.warn(e);falla('No se pudo. Revisa tu internet e intenta otra vez.')}finally{b.disabled=false}
});
document.addEventListener('input',e=>{if(e.target.id==='nom')bNom=e.target.value;if(e.target.id==='cod')bCod=e.target.value});
document.addEventListener('change',async ev=>{const s=ev.target;if(s.dataset?.s!=='pres')return;const p=s.value;s.blur();await doit({pres:p||null,...(p?{['gente/'+p+'/r']:null}:{})},p?'Ahora presenta '+Q.nom(S,p):'Ahora diriges tú');$('ge-q')._h=null;pinta()});
/* Mientras hay un dedo en la pantalla no se repinta, para no perder el toque */
addEventListener('pointerdown',()=>tick=Date.now(),true);for(const e of['pointerup','pointercancel'])addEventListener(e,()=>setTimeout(()=>{tick=0;if(pend)pinta()},60),true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&hojaK)hoja('')});
/* Si se abre la liga de otro juego en la misma pestaña */
addEventListener('hashchange',async()=>{const j=limpia(location.hash.slice(1));if(!db||j.length!==4||j===J)return;rol='';await pon(j);pinta()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&db)pinta()});
try{let wl;document.addEventListener('click',async()=>{if(!wl||wl.released)try{wl=await navigator.wakeLock?.request('screen')}catch(e){}})}catch(e){}
/* Versión nueva: el celular se cambia solo cuando está quieto, nunca a media partida ni mientras se escribe */
let quieto=Date.now();for(const e of['pointerdown','keydown'])addEventListener(e,()=>quieto=Date.now(),true);
const libre=()=>!document.hidden&&!hojaK&&!ocup&&!/INPUT|SELECT/.test(document.activeElement?.tagName)&&Date.now()-quieto>15000&&!(S&&Q.vas(S).e);
setInterval(async()=>{if(!libre())return;try{const v=(await(await fetch('version.txt?n='+Date.now(),{cache:'no-store'})).text()).trim(),[p,h]=(SS.get('int')||'').split('|');if(!/^\d+$/.test(v)||!VER||v===VER||p===v&&Date.now()-h<18e4||!libre())return;SS.set('int',v+'|'+Date.now());location.reload()}catch(e){}},30000);

(async()=>{
 for(;;){try{db=await abreBase(window.VAS);break}catch(e){console.warn(e);set(app,'<div class="ini"><h1 class="logo">¿Vas o<br>no vas?</h1><p class="mal">No hay conexión. Intentando otra vez…</p></div>');vista='';await new Promise(r=>setTimeout(r,3000))}}
 /* La liga del código manda; si no trae, se regresa al último juego de este celular mientras siga vivo */
 const h=limpia(location.hash.slice(1)),j=h.length===4?h:LS.get('j','');
 if(j){const x=await pon(j),r=SS.get('rol')||(h===LS.get('ult')||!h?LS.get('rol'):'');if(!x&&!h)await pon('');else if(x&&r&&(r==='org'?soyOrg():yoG())){rol=r;tab=r==='org'&&!Q.gente(S).length?'gente':'juego'}}
 pinta();setTimeout(Mueve.trae,500);
 let sin=0,refresca=0;setInterval(()=>{if(vista==='juego'&&!(tick&&Date.now()-tick<1500))foro()},250);
 setInterval(()=>{sin=db.online()?0:sin+1;$('red').hidden=sin<5;if(J&&S)LS.set('ult',J);if(J&&soyOrg()&&now()-(S.t||0)>36e5&&now()-refresca>6e4){refresca=now();db.update(J,{t:TS}).catch(()=>{})}},1000);
 if(location.hostname==='127.0.0.1')window.VAS_T={get S(){return S},get J(){return J},get rol(){return rol},db,Q,W};
})();
}
