/* Movimiento en el celular: el maletín que vuela, tiembla y se abre, el teléfono, la oficina de La Banca, los números que giran y la lluvia de oro.
   Todo sale del reloj del juego y no de cuándo se dibujó: si un bloque se vuelve a dibujar a la mitad, sigue donde iba y no parpadea.
   Con «Reducir movimiento» prendido en el celular quedan los cambios suaves y se quitan vuelos, temblores y lluvia */
const Mueve=(()=>{
 const $=i=>document.getElementById(i),calma=matchMedia('(prefers-reduced-motion:reduce)'),visto=new Map(),CUADROS=14;
 const lim=x=>Math.max(0,Math.min(1,x)),parte=(a,b,t)=>lim((t-a)/(b-a)),entre=(a,b,x)=>a+(b-a)*x,suave=x=>x*x*(3-2*x),sale=x=>1-(1-x)**3,rebota=x=>1+2.2*(x-1)**3+1.2*(x-1)**2;
 /* Segundos desde la primera vez que se vio algo en este celular */
 const hace=k=>{const n=performance.now();if(!visto.has(k)){if(visto.size>600)visto.clear();visto.set(k,n)}return(n-visto.get(k))/1000};
 /* Una animación suelta: t son los segundos que ya lleva (negativo: empieza al rato). Cada pieza la hace una sola vez */
 const mov=(e,k,t,dur,cu,o)=>{if(!e?.animate||!(t<dur)||t<-2)return;const h=e._mv||=new Set();if(h.has(k))return;h.add(k);const a=e.animate(cu,{duration:dur*1000,delay:Math.max(0,-t)*1000,fill:'backwards',...o});if(t>0)a.currentTime=t*1000};
 const pon=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}};
 const FUERA=5.9,MIO=2.3,APA=[{opacity:0},{opacity:1}];
 let c=null,Z=null,raf=0;

 /* ---- El escenario, encima de los maletines ---- */
 const caja=(n,k='',at='')=>`<div class="gr ${k}" ${at}><i class="luz"></i><i class="c c1"></i><i class="c c0"></i><i class="c c2"></i><b class="nu">${n}</b><b class="mo"><i></i></b></div>`;
 const TEL='<div class="te"><i class="onda"></i><i class="onda"></i><img src="objetos/tel.webp?v=1" alt=""><img class="au" src="objetos/auri.webp?v=1" alt=""></div>',BANCA='<div class="ba"><img src="objetos/banca.webp?v=1" alt=""></div>';
 const escena=({v,d,q,reja})=>{const e=v.e;if(!reja)return null;
  if(e==='abre'&&v.u&&q<TMP.abre)return{m:'abre',n:v.u.n,de:v.u.t,vale:v.u.v,tono:Q.nivel(v,v.u.v)>=6?'mal':'bien'};
  if(e==='abre'&&!v.a.length&&d<TMP.mio)return{m:'mio',n:v.m,de:v.t};
  if(e==='banco'||e==='habla'&&d<.95)return{m:'tel',de:v.t,alza:e==='habla'};
  if(e==='habla'||e==='cuelga'&&d<TMP.cuelga)return{m:'banca',de:v.t,fin:e==='cuelga'};
  return null};
 /* Acomoda el maletín grande según los segundos que lleva. G: el lugar del que sale; b: cuándo se abre */
 function posa(g,z,t,G,W,ancho){
  const E=g._e||=Object.fromEntries(['luz','c0','c1','c2','nu','mo'].map(k=>[k,g.querySelector('.'+k)])),q=calma.matches,b=z.m==='abre'?TMP.ve:TMP.ffin+.6;let x=0,y=0,s=1,r=0,ry=0,op=1,luz=0,ab=0,mo=0;
  if(z.m==='mio'){const p=suave(parte(0,.7,t))*(1-suave(parte(1.7,MIO,t)));x=G.x*(1-p);y=G.y*(1-p);s=entre(G.s,1,p)*(1+.03*Math.sin(t*6)*p);ry=360*suave(parte(0,.95,t));luz=p;op=1-parte(MIO,MIO+.12,t)}
  else{
   const vu=z.m==='abre'?suave(parte(5.25,FUERA,t)):0,A=t<b?parte(z.m==='abre'?.6:.8,b,t)**1.5:0,pu=.25+.75*Math.abs(Math.sin(t*(z.m==='abre'?2.9:2.2))),k=t<b?0:Math.exp(-5*(t-b));
   if(z.m==='abre'){const p=suave(parte(0,.5,t))*(1-vu);x=G.x*(1-p);y=G.y*(1-p);s=entre(G.s,1,t<1?rebota(parte(0,.65,t)):1-vu);op=1-parte(FUERA,FUERA+.12,t)}
   else y=.14*W*(1-suave(parte(b,b+.45,t)));
   r=A*pu*4.4*Math.sin(t*46);x+=A*pu*W*.014*Math.sin(t*61);s*=(1+.05*A*pu)*(t<b?1-.09*parte(b-.18,b,t):1+.15*k);
   if(t>=b){ab=parte(b,b+.5,t);if(z.m==='abre')y-=.14*W*suave(parte(b,b+.4,t))*(1-vu);mo=rebota(parte(b+.12,b+.6,t));if(z.tono==='mal')x+=W*.03*Math.exp(-3*(t-b))*Math.sin(t*52)}
   luz=t<b?.45*A:(1-vu)*parte(b,b+.12,t)}
  if(q){if(G){x=0;y=-.14*W*suave(parte(b,b+.4,t));s=1;op=parte(0,.3,t)*(1-parte(...(z.m==='mio'?[MIO-.4,MIO]:[FUERA-.4,FUERA]),t))}r=ry=0;if(!G)x=0;s=1;mo=mo>0?1:0}
  /* El color sale hasta que se abre, para no adelantar nada */
  if(z.tono)g.classList.toggle(z.tono,z.m!=='mio'&&t>=b);
  const i=Math.min(CUADROS-1,Math.round(ab*(CUADROS-1)));
  g.style.opacity=op;g.style.transform=`perspective(${W*4}px) translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) rotateY(${ry.toFixed(1)}deg) scale(${s.toFixed(4)})`;
  E.luz.style.opacity=(luz*.85).toFixed(3);if(g._i!==i){g._i=i;E.c0.style.opacity=i?0:1;E.c2.style.opacity=i===CUADROS-1?1:0;E.c1.style.backgroundPosition=`${(i%7)/6*100}% ${Math.floor(i/7)*100}%`}
  E.nu.style.opacity=i>1||Math.cos(ry*Math.PI/180)<0?0:1;
  if(mo>0&&!E.mo.textContent){const x=pesos(z.vale);E.mo.firstChild.textContent=x;E.mo.style.fontSize=Math.min(W*.42,Math.min(W*1.3,ancho)/(x.length*.66)).toFixed(1)+'px'}
  E.mo.style.opacity=q?parte(b+.1,b+.4,t):mo>0?1:0;E.mo.style.transform=`translate(-50%,-50%) scale(${Math.max(.01,q?1:mo).toFixed(3)})`}
 /* Dónde está cada maletín en la reja (4 por renglón) y qué tan chico se ve ahí el grande */
 const lugar=(n,mw,W)=>{const a=(mw-24)/4,h=a/1.24;return{x:((n-1)%4-1.5)*(a+8),y:(Math.floor((n-1)/4)-1)*(h+8),s:a/(W*.79)}};
 function cuadroZ(){
  const h=$('fo-z'),g=h.firstElementChild;if(!Z||!g||!c.mw)return false;const t=(c.now()-Z.de)/1000,q=calma.matches;
  if(Z.m==='tel'){const[,,ba,au]=g.children,s=t%2.4<1.15&&!Z.alza&&!q,w=s?Math.sin(t*58):0,u=Z.alza?suave(parte(0,.8,t)):0;ba.style.transform=`rotate(${(w*1.3).toFixed(2)}deg)`;au.style.transform=`translate(${(u*16).toFixed(1)}%,${(s?-4-4.5*Math.abs(Math.sin(t*29)):-34*u).toFixed(2)}%) rotate(${(w*4.6-u*24).toFixed(2)}deg)`;g.style.opacity=Z.alza?1-parte(.7,.95,t):parte(0,.25,t);g.classList.toggle('sue',s);return true}
  if(Z.m==='banca'){g.style.opacity=Z.fin?1-parte(TMP.cuelga-.3,TMP.cuelga,t):parte(.95,1.3,t);const k=Z.fin?1.06:1+.06*sale(parte(.95,7,t));g.firstElementChild.style.transform=q?'':`scale(${k.toFixed(4)}) translateX(${(Math.sin(t*.7)*.5).toFixed(2)}%)`;return true}
  posa(g,Z,t,lugar(Z.n,c.mw,c.W),c.W,c.mw*.97);return true}

 /* Letra para que un nombre quepa en un renglón */
 const letra=n=>`min(60px,${Math.min(13,130/Math.max(1,n.length)).toFixed(1)}vw)`;
 /* ---- Lo de abajo: el maletín del final, el cambio y los números ---- */
 function cuadroX(){
  const X=$('fo-x'),n=c.now();let mas=false;
  const R=$('fo-f'),g=R.querySelector('.gr');if(g){const t=(n-g.dataset.de)/1000,z=g._z||={m:'final',vale:+g.dataset.vale,tono:g.dataset.tono||''};posa(g,z,t,null,g.offsetWidth,X.clientWidth*.97);if(t<TMP.ffin+2)mas=true}
  const u=R.querySelector('.cru');if(u){const t=(n-u.dataset.de)/1000,p=calma.matches?+(t>.8):suave(parte(.25,1.9,t)),D=u.clientWidth*.23;[...u.children].forEach((e,i)=>{const k=i?1:-1;e.style.transform=`translate(${(k*D*Math.cos(Math.PI*p)).toFixed(1)}px,${(k*Math.sin(Math.PI*p)*18).toFixed(1)}px) scale(${(1-k*.16*Math.sin(Math.PI*p)).toFixed(3)})`;e.style.zIndex=i?0:1});mas=true}
  for(const b of X.querySelectorAll('[data-sube]')){const w=+b.dataset.sube,t=(n-b.dataset.de)/1000;if(t<1.1&&!calma.matches){mas=true;b._f=0;b.textContent=pesos(t<0?0:Math.round(w*sale(t/1.1)))}else if(!b._f){b._f=1;b.textContent=pesos(w)}}
  for(const b of X.querySelectorAll('[data-gira]')){const t=(n-b.dataset.de)/1000,L=+b.dataset.gira;mas=true;if(t>=0&&n-(b._u||0)>45){b._u=n;b.textContent=pesos(Math.floor(10**(L-1)*(1+9*Math.random())))}}
  const r=X.querySelector('[data-rul]');if(r){mas=true;const x=Q.sorteo(c.S,c.v,(n-c.v.t)/1000).n;if(r.textContent!==x){r.textContent=x;r.style.fontSize=letra(x);if(!calma.matches)r.animate([{transform:'translateY(-70%)'},{transform:'none'}],{duration:100})}}
  return mas}
 const lazo=()=>{cancelAnimationFrame(raf);raf=0;if(!c||!$('fo'))return;const a=cuadroZ(),b=cuadroX();if(a||b)raf=requestAnimationFrame(lazo)};

 /* ---- Lluvia de monedas ---- */
 let moneda=null;const hazMoneda=()=>{const k=document.createElement('canvas');k.width=k.height=96;const x=k.getContext('2d'),g=x.createRadialGradient(34,28,4,48,48,48);g.addColorStop(0,'#fffbe0');g.addColorStop(.35,'#ffd95e');g.addColorStop(.8,'#e09a1c');g.addColorStop(1,'#8f5a0c');x.fillStyle=g;x.beginPath();x.arc(48,48,46,0,7);x.fill();x.lineWidth=4;x.strokeStyle='#a86c12';x.beginPath();x.arc(48,48,35,0,7);x.stroke();x.fillStyle='#9a5f0c';x.font='900 50px Montserrat,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('$',48,51);return k};
 function llueve(k,t){
  if(!(t>=0&&t<2.5)||visto.has('oro'+k)||calma.matches)return;visto.set('oro'+k,performance.now());document.querySelector('.lluvia')?.remove();moneda||=hazMoneda();
  const cv=document.createElement('canvas'),x=cv.getContext('2d'),dp=Math.min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight,DUR=4.6;cv.className='lluvia';cv.width=w*dp;cv.height=h*dp;document.body.append(cv);
  const P=Array.from({length:Math.min(110,46+Math.round(w*h/7000))},(_,i)=>({x:Math.random()*w,y:-30-Math.random()*h*1.15,v:h*(.42+Math.random()*.34),s:i%4?14+Math.random()*16:5+Math.random()*5,g:Math.random()*6,k:3+Math.random()*5,b:i%4===0}));let l=performance.now(),z=0;
  const f=n=>{const d=Math.min(.05,(n-l)/1000);l=n;z+=d;x.setTransform(dp,0,0,dp,0,0);x.clearRect(0,0,w,h);x.globalAlpha=1-parte(DUR-.8,DUR,z);
   for(const p of P){p.v+=d*h*.22;p.y+=p.v*d;p.g+=p.k*d;if(p.y>h+40){if(z>DUR-1.9)continue;p.y=-30;p.x=Math.random()*w;p.v=h*(.42+Math.random()*.34)}const a=Math.cos(p.g),q=p.x+Math.sin(p.g*.6)*10;if(p.b){x.fillStyle=a>0?'#fff0b0':'#e8a92c';x.fillRect(q-p.s/2,p.y,p.s,p.s*Math.abs(a)+1)}else{const m=Math.max(.12,Math.abs(a))*p.s*2;x.drawImage(moneda,q-m/2,p.y-p.s,m,p.s*2)}}
   if(z<DUR&&cv.isConnected)requestAnimationFrame(f);else cv.remove()};requestAnimationFrame(f)}
 /* Aviso enorme: te toca */
 function grita(k,t,lim,tx){if(!(t>=0&&t<lim)||visto.has('gr'+k))return;visto.set('gr'+k,performance.now());const e=document.createElement('div');e.className='grito';e.setAttribute('aria-hidden','true');e.innerHTML=`<i class="luz"></i><b><i>${tx}</i></b>`;document.body.append(e);setTimeout(()=>e.remove(),2300)}

 /* ---- Se llama cada vez que se pinta la partida ---- */
 function partida(x){
  c=x;const{v,d,q,fin,mio,es}=x,e=v.e,k=(v.g||'')+(v.x||0),q0=calma.matches,w=$('fo-w'),h=$('fo-z'),X=$('fo-x');Z=escena(x);
  c.mw=w.clientWidth;c.W=Math.min(270,c.mw*.62);if(c.mw)h.style.setProperty('--w',c.W.toFixed(1)+'px');
  pon(h,!Z?'':Z.m==='tel'?TEL:Z.m==='banca'?BANCA:caja(Z.n));
  const cw='mesa'+(Z&&!(Z.m==='mio'&&d>MIO-.25||Z.m==='abre'&&q>FUERA-.25)?' zo':e==='cuelga'?' cal':'');if(w.className!==cw)w.className=cw;
  /* Caen los maletines, uno por uno */
  const M=$('fo-m').children;if(e==='mio'&&d<1.7){for(let i=0;i<M.length;i++)mov(M[i],'cae',d-.05-i*.07,.68,q0?APA:[{transform:'translateY(-62vh) rotate(-16deg)',opacity:0,easing:'cubic-bezier(.45,0,.9,.55)'},{transform:'none',opacity:1,offset:.56,easing:'cubic-bezier(.2,.6,.4,1)'},{transform:'translateY(-13%) rotate(1.5deg)',offset:.75,easing:'cubic-bezier(.5,0,.8,.5)'},{transform:'scale(1.05,.94)',offset:.9},{transform:'none'}])}
  if(e==='mio'&&d<1.2)[...$('fo-v').children].forEach((i,n)=>mov(i,'sale',d-n*.035,.4,q0?APA:[{transform:'scale(.4)',opacity:0},{transform:'scale(1.1)',opacity:1,offset:.7},{transform:'none'}]));
  /* El maletín abierto regresa a su lugar y su monto se apaga en la lista */
  if(e==='abre'&&v.u){if(q<FUERA+.6)mov(M[v.u.n-1],'vuelve',q-FUERA,.4,[{transform:'scale(1.16)'},{transform:'none'}]);if(q<TMP.ve+1.6)mov($('fo-v').children[v.mon.indexOf(v.u.v)],'fuera',q-TMP.ve,1.2,[{transform:'scale(1.32)',background:'#fff',color:'#1b1003',zIndex:2},{transform:'scale(1.32)',background:Q.nivel(v,v.u.v)>=6?'#e2434d':'#36c777',color:'#fff',offset:.35},{transform:'none'}],{fill:'none'})}
  if(e==='abre'&&!v.a.length)mov(M[v.m-1],'vuelve',d-MIO,.4,[{transform:'scale(1.16)'},{transform:'none'}]);
  /* Textos y botones: entran suave cuando cambian, no cada vez que se dibujan */
  for(const p of X.children){const n=p.className,t=hace(k+n+(p.querySelector('[data-sube],[data-gira],[data-rul],.mo')?'':p.textContent));
   if(n==='cerrado')mov(p,'t',t,.45,q0?APA:[{transform:'scale(2.1) rotate(-9deg)',opacity:0},{transform:'scale(.93) rotate(-3deg)',opacity:1,offset:.55},{transform:'none'}],{easing:'ease-out'});
   else if(n==='deci')[...p.children].forEach((b,i)=>mov(b,'t',hace(k+'deci')-.12-i*.13,.5,q0?APA:[{transform:'translateY(46px) scale(.7)',opacity:0},{transform:'translateY(-7px) scale(1.05)',opacity:1,offset:.65},{transform:'none'}],{easing:'ease-out'}));
   else if(n==='ofe cae')mov(p.querySelector('b'),'t',t,.6,q0?APA:[{transform:'scale(2.3)',opacity:0},{transform:'scale(.88)',opacity:1,offset:.45},{transform:'scale(1.07)',offset:.72},{transform:'none'}],{easing:'ease-out'});
   else if(n==='turno')mov(p.querySelector('b'),'t',t,.6,q0||p.querySelector('[data-rul]')?APA:[{transform:'scale(.3)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.6},{transform:'none'}],{easing:'ease-out'});
   else mov(p,'t',t,.3,q0?APA:[{transform:'translateY(9px)',opacity:0},{transform:'none',opacity:1}],{easing:'ease-out'})}
  for(const b of $('fo-a').querySelectorAll('button:not(:disabled)'))mov(b,'t',hace(k+'b'+b.textContent),.34,q0?APA:[{transform:'scale(.94)'},{transform:'scale(1.035)',offset:.55},{transform:'none'}],{easing:'ease-out'});
  if(e==='pres'&&mio){const a=v.az?TMP.sorteo+.05:.15;grita(v.g,d-a,4,'¡Te toca!')}else{const g=document.querySelector('.grito');if(g&&!g._f){g._f=1;g.animate([{opacity:1},{opacity:0}],{duration:170,fill:'forwards'});setTimeout(()=>g.remove(),170)}}
  if(e==='trato')llueve(v.g+'t',d-.6);if(e==='final'&&(v.tr?v.f<v.w:Q.nivel(v,v.w)>=5))llueve(v.g+'f',fin-.75);
  lazo()}
 /* Entrada: el logo sube a su lugar y lo demás aparece */
 function entrada(a,y){const l=a.querySelector('.logo');if(!l?.animate)return;const r=l.getBoundingClientRect().top,E='cubic-bezier(.2,.8,.2,1)';if(y!==null&&Math.abs(y-r)>2&&!calma.matches)l.animate([{transform:`translateY(${y-r}px)`},{transform:'none'}],{duration:560,easing:E});[...l.parentNode.children].forEach((e,i)=>{if(e!==l)e.animate(calma.matches?APA:[{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:430,delay:(y===null?0:110)+i*50,fill:'backwards',easing:E})})}
 /* Quien acaba de entrar brinca en la lista */
 let L0=null,Lj='';function lista(e,j){const l=[...e.querySelectorAll('li[data-n]')];if(!L0||Lj!==j){Lj=j;L0=new Set(l.map(x=>x.dataset.n));return}for(const x of l){const n=x.dataset.n;if(!L0.has(n)){L0.add(n);visto.delete('li'+n);hace('li'+n)}if(visto.has('li'+n))mov(x,'t',hace('li'+n),.6,calma.matches?APA:[{transform:'translateX(-40px)',opacity:0,background:'#ffd87655'},{transform:'translateX(5px)',opacity:1,offset:.5},{transform:'none',background:'#0000'}],{easing:'ease-out'})}}
 addEventListener('resize',()=>{if(c&&$('fo-w')){c.mw=$('fo-w').clientWidth;c.W=Math.min(270,c.mw*.62)}});
 /* Las imágenes grandes se bajan desde antes, para que estén listas cuando toque */
 const fotos=[];const trae=()=>{if(fotos.length)return;for(const n of['cerrado','abre','abierto','tel','auri','banca']){const i=new Image();i.src=`objetos/${n}.webp?v=1`;i.decode?.().catch(()=>{});fotos.push(i)}};
 return{partida,entrada,lista,trae,caja,letra,FUERA,MIO};
})();
