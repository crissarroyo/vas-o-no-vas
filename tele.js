/* Pantalla de la tele: hace el juego, enseña el código para entrar y sigue la partida. Desde aquí no se juega */
(async()=>{
 const $=i=>document.getElementById(i),VER=(document.currentScript.src.match(/v=(\d+)/)||[])[1];
 const mide=()=>{const k=Math.min(innerWidth/1920,innerHeight/1080);$('tv').style.transform=`scale(${k})`;$('marco').style.width=1920*k+'px';$('marco').style.height=1080*k+'px'};
 addEventListener('resize',mide);document.addEventListener('fullscreenchange',mide);mide();
 /* Al Chromecast se manda pantalla.html, que trae esta página en un marco: allá se enciende sola y obedece a la computadora */
 const DENTRO=parent!==self&&/[?&]marco/.test(location.search),ENVIA=!DENTRO&&'PresentationRequest'in window;let con=null,tv=null;
 let db=null,S=null,J=limpia(location.hash.slice(1))||(DENTRO?'':LS.get('tele-j','')),listo=false,on=DENTRO||!!SS.get('tele-on');
 /* Sonido */
 let son=null,mu=LS.get('tele-mu',true),fx=LS.get('tele-fx',true),vol=LS.get('tele-vol',80);
 const suena=(k,...a)=>{if(son&&(DENTRO||!document.hidden))try{son[k](...a)}catch(e){console.warn(e)}};
 const audio=()=>{if(!son){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;son=hazSonido(new A());son.foroTrae()}son.volumen(con?0:vol/100);son.efectos(fx);son.musica(mu);if(son.ac.state!=='running')son.ac.resume();manda()};
 /* El código del Wi-Fi se guarda solo en esta computadora. Si ya se había puesto en la feria, se aprovecha */
 const wifi=()=>{let w=LS.get('tele-wifi');if(w===null&&!DENTRO)try{w=JSON.parse(localStorage.getItem('feria-tele-wifi'))}catch(e){}return w&&w.d?w:null};
 const manda=()=>{if(con?.state==='connected')con.send(JSON.stringify({j:J,wf:wifi(),mu,fx,vol}))};
 const pinta=()=>{try{Foro.pinta(S,J,wifi())}catch(e){console.warn(e)}};
 /* Mientras se transmite, aquí se calla y suena allá */
 const estado=()=>{const si=!!con,b=$('mando').querySelector('[data-t]');if(b){b.textContent=si?'Dejar de transmitir':'Transmitir a la tele';b.setAttribute('aria-pressed',si)}$('pasa').hidden=!si;$('pasa').textContent=si&&tv?.s&&tv.s!=='running'?'Se está viendo en la tele, pero sin sonido. Deja abierta esta pestaña.':'Se está viendo en la tele. Deja abierta esta pestaña.';if(son)son.volumen(si?0:vol/100);Foro.lento(si)};
 const URLP=new URL('pantalla.html',location.href).href,liga=c=>{con=c;tv=null;SS.set('tele-con',c.id||'');c.onmessage=e=>{try{tv=JSON.parse(e.data);estado()}catch(z){}};const fin=()=>{if(con===c){con=null;SS.set('tele-con','');estado()}};c.onconnect=()=>{manda();estado()};c.onclose=c.onterminate=fin;if(c.state==='connected')manda();estado()};
 const transmite=async()=>{if(con){const c=con;con=null;SS.set('tele-con','');estado();try{c.terminate()}catch(e){}return}try{const c=await new PresentationRequest([URLP]).start();liga(c);prende()}catch(e){console.warn('transmitir:',e.name)}};
 const entera=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch(e){}};
 let luz=null;const vela=async()=>{try{if(!luz||luz.released)luz=await navigator.wakeLock.request('screen')}catch(e){}};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on)vela()});
 /* Juego: se sigue el que ya tenía esta computadora o se hace uno nuevo */
 let vivo=false,ult=0;
 const toma=x=>{S=x;vivo=!!x;if(x&&db.now()-(x.t||0)>36e5&&db.now()-ult>6e4){ult=db.now();db.update(J,{t:TS}).catch(()=>{})}
  cual();pinta();intenta()};
 const pon=j=>{J=j;S=null;vivo=false;if(!DENTRO)LS.set('tele-j',j||null);history.replaceState(null,'',location.pathname+location.search+(j?'#'+j:''));manda();return new Promise(r=>db.sigue(j,x=>{toma(x);r(x)}))};
 const nuevo=async()=>pon(await juegoNuevo(db,{tv:db.uid()}));
 /* Se prenden las luces cuando ya están las dos cosas: el juego y el escenario armado */
 const intenta=()=>{if(on&&vivo&&!Foro.prendido())Foro.carga()?.then(()=>{if(!on||!vivo||Foro.prendido())return;$('espera').hidden=$('inicio').hidden=true;Foro.prende();pinta()})};
 /* Encender: con sonido, a pantalla completa y con un juego listo */
 async function prende(){
  on=true;SS.set('tele-on',1);audio();vela();$('inicio').hidden=true;$('espera').hidden=Foro.prendido();
  if(!db)return;if(!vivo)try{await nuevo()}catch(e){console.warn(e);$('espera').hidden=true;$('inicio').hidden=false;on=false;return dice('No se pudo hacer el juego. Revisa el internet y toca otra vez.')}
  $('espera').hidden=Foro.prendido();intenta()}
 const dice=t=>{$('in-m').textContent=t};
 const cual=()=>{const b=$('in-b');if(b)b.textContent=vivo?'Seguir con el juego '+J:'Encender la tele';$('in-n').hidden=!vivo;const o=$('mando').querySelector('[data-o]');if(o)o.hidden=!(S?.org&&S.tv===db?.uid());$('red').hidden=true;if(on&&db&&!vivo&&!DENTRO&&Foro.prendido()&&S===null){$('fin').hidden=false}else $('fin').hidden=true};
 $('in-b').onclick=()=>{if(!document.fullscreenElement&&!con)entera();prende()};
 $('in-n').onclick=async()=>{if(!document.fullscreenElement&&!con)entera();try{await nuevo();prende()}catch(e){dice('No se pudo hacer el juego. Revisa el internet y toca otra vez.')}};
 $('in-f').onsubmit=async e=>{e.preventDefault();const j=limpia($('in-c').value);if(j.length!==4)return dice('El código son 4 letras.');if(!db)return;dice('Buscando…');try{if(!await db.lee(j))return dice('No hay un juego con ese código.')}catch(z){return dice('No se pudo. Revisa el internet.')}dice('');$('in-c').value='';await pon(j);prende()};
 $('fin').querySelector('button').onclick=()=>nuevo().catch(()=>{});
 /* Botones de abajo: salen al mover el mouse */
 $('mando').innerHTML=`<button data-u="1" aria-pressed="${mu}">Música</button><button data-s="1" aria-pressed="${fx}">Efectos</button><label>Volumen <input id="vo" type="range" min="0" max="100" value="${vol}"></label><button data-w="1">Wi-Fi</button><button data-f="1">Pantalla completa</button>${ENVIA?'<button data-t="1" aria-pressed="false">Transmitir a la tele</button>':''}<button data-o="1" hidden>Cambiar de organizador</button><button data-n="1">Juego nuevo</button>`;
 let seguro=null,sT=0;const dos=(b,f)=>{if(seguro!==b){if(seguro)seguro.textContent=seguro._t;seguro=b;b._t=b.textContent;b.textContent='¿Seguro? Toca otra vez';clearTimeout(sT);sT=setTimeout(()=>{if(seguro===b){b.textContent=b._t;seguro=null}},4000);return}clearTimeout(sT);b.textContent=b._t;seguro=null;f()};
 $('mando').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.f)return entera();if(d.w)return ventana(1);if(d.t)return transmite();if(d.n)return dos(b,()=>db&&nuevo().then(()=>prende()).catch(()=>{}));if(d.o)return dos(b,()=>db.update(J,{org:null}).catch(()=>{}));
  if(d.u)b.setAttribute('aria-pressed',mu=!mu);if(d.s)b.setAttribute('aria-pressed',fx=!fx);LS.set('tele-mu',mu);LS.set('tele-fx',fx);audio()};
 $('vo').oninput=e=>{vol=+e.target.value;LS.set('tele-vol',vol);if(son)son.volumen(con?0:vol/100);manda()};
 /* QR del Wi-Fi: se arma y se guarda en esta computadora. No se manda a la base ni a la página */
 const W0=$('wifi'),avisa=(x,mal)=>{$('wm').textContent=x;$('wm').className=mal?'mal':''},ventana=v=>{W0.hidden=!v;avisa('');W0.reset()};
 const lector=()=>window.jsQR?Promise.resolve():new Promise((a,b)=>{const s=document.createElement('script');s.src='lector.js?v=1';s.onload=a;s.onerror=()=>b(Error('lector'));document.head.append(s)});
 const guardaW=x=>{qrcode.stringToBytes=s=>[...new TextEncoder().encode(s)];LS.set('tele-wifi',trazoQR(x));W0.reset();avisa('Listo. Ya sale en la sala de espera.');manda();pinta()};
 const lee=async f=>{const b=await createImageBitmap(f),c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),L=Math.min(b.width,b.height),z=[[0,0,b.width,b.height]];for(let k=0;k<=6;k++)z.push([(b.width-L)*k/6,(b.height-L)*k/6,L,L]);
  for(const m of[900,1400,600])for(const[l,t,w,h]of z){const s=Math.min(1,m/Math.max(w,h));c.width=w*s;c.height=h*s;x.drawImage(b,l,t,w,h,0,0,c.width,c.height);const r=jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height,{inversionAttempts:'attemptBoth'});if(r?.data)return r.data}return''};
 W0.onclick=e=>{const w=e.target.dataset?.w;if(w==='cierra')ventana(0);if(w==='quita'){LS.set('tele-wifi',{});avisa('Quitado.');manda();pinta()}};
 $('wa').onchange=async e=>{const f=e.target.files[0];if(!f)return;avisa('Leyendo…');try{await lector();const x=await lee(f);if(!x)return avisa('No se pudo leer ese QR. Escribe la red y la contraseña.',1);if(!/^WIFI:/i.test(x))return avisa('Ese QR no es de un Wi-Fi.',1);guardaW(x)}catch(z){console.warn('wifi');avisa('No se pudo leer esa imagen.',1)}};
 W0.onsubmit=e=>{e.preventDefault();const q=s=>s.replace(/([\\;,":])/g,'\\$1'),n=$('wn').value.trim(),c=$('wc').value;if(!n)return avisa('Escribe el nombre de la red.',1);guardaW(`WIFI:T:${c?'WPA':'nopass'};S:${q(n)};${c?`P:${q(c)};`:''};`)};
 /* Dentro del Chromecast: obedece a la computadora y le cuenta cómo va */
 if(DENTRO){$('inicio').hidden=true;$('espera').hidden=false;const n0=Date.now();let cu=0;(function g(){cu++;requestAnimationFrame(g)})();
  addEventListener('message',e=>{if(e.origin!==location.origin)return;if(e.data==='va'){audio();return vela()}try{const m=JSON.parse(e.data);LS.set('tele-wifi',m.wf);mu=m.mu;fx=m.fx;vol=m.vol;if(son)audio();if(m.j&&m.j!==J){J=m.j;if(db)pon(J)}pinta()}catch(z){}});
  parent.postMessage('listo',location.origin);setInterval(()=>{parent.postMessage({est:{v:VER,j:J,s:son?.ac.state||'no',f:Math.round(cu/3),n:n0,w:innerWidth+'x'+innerHeight+'@'+devicePixelRatio}},location.origin);cu=0},3000)}
 /* Si ya estaba encendida y solo se recargó, sigue sola. Si Chrome no deja sonar sin un toque, lo pide en chiquito */
 else if(on){$('inicio').hidden=true;$('espera').hidden=false;audio();vela();setTimeout(()=>{$('toca').hidden=son?.ac.state==='running'||!!con},900);const ya=()=>{audio();$('toca').hidden=true;for(const e of['pointerdown','keydown'])removeEventListener(e,ya)};for(const e of['pointerdown','keydown'])addEventListener(e,ya)}
 /* Versión nueva: la pantalla se cambia sola, sin cortar la transmisión y nunca a media jugada */
 const actualiza=()=>{if(DENTRO)parent.postMessage('recarga',location.origin);else if(!con)location.reload()};
 setInterval(async()=>{try{const v=(await(await fetch('version.txt?n='+Date.now(),{cache:'no-store'})).text()).trim(),[p,h]=(SS.get('tele-int')||'').split('|');if(!/^\d+$/.test(v)||v===VER||Foro.ocupada()||p===v&&Date.now()-h<9e4)return;SS.set('tele-int',v+'|'+Date.now());actualiza()}catch(e){}},30000);
 /* Si se refresca esta pestaña mientras se transmite, se vuelve a ligar sola */
 if(ENVIA&&SS.get('tele-con'))new PresentationRequest([URLP]).reconnect(SS.get('tele-con')).then(c=>{liga(c);$('toca').hidden=true}).catch(()=>SS.set('tele-con',''));
 let t=0;const mueve=()=>{document.body.classList.add('mueve');clearTimeout(t);t=setTimeout(()=>document.body.classList.remove('mueve'),3500)};for(const e of['pointermove','pointerdown','keydown'])addEventListener(e,mueve);
 Foro.inicia({now:()=>db?db.now():Date.now(),suena});
 (function cuadro(t){try{Foro.cuadro(t)}catch(e){console.warn(e)}requestAnimationFrame(cuadro)})(0);
 setInterval(()=>{if(S)pinta()},200);
 for(;;){try{db=await abreBase(window.VAS);break}catch(e){console.warn(e);$('red').hidden=false;await new Promise(r=>setTimeout(r,4000))}}
 $('red').hidden=true;
 if(J){const x=await pon(J);if(!x&&!DENTRO&&!on){J='';LS.set('tele-j',null)}}
 cual();if(on&&!DENTRO)prende();
 let sin=0;setInterval(()=>{sin=db.online()?0:sin+1;$('red').hidden=sin<6},1000);
 if(location.hostname==='127.0.0.1')window.TELE_T={get S(){return S},get J(){return J},get db(){return db},son:()=>son};
})();
