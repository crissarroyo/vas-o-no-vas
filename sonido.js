/* Sonidos del foro: golpes, público y música de suspenso que se repite. Se bajan completos antes de usarse */
function hazSonido(ac){
 const sal=ac.createDynamicsCompressor(),tot=ac.createGain(),fx=ac.createGain(),mus=ac.createGain();
 sal.threshold.value=-14;sal.ratio.value=5;fx.connect(tot);mus.connect(tot);tot.connect(sal);sal.connect(ac.destination);
 const T=()=>ac.currentTime+.01,rb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);{const d=rb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const nota=(f,t,d,v,a)=>{const s=ac.createOscillator(),g=ac.createGain();s.type='triangle';s.frequency.setValueAtTime(f,t);if(a)s.frequency.exponentialRampToValueAtTime(a,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(g);g.connect(fx);s.start(t);s.stop(t+d+.03)};
 const ruido=(t,d,v,f)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=rb;s.loop=true;b.type='bandpass';b.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.003);g.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(b);b.connect(g);g.connect(fx);s.start(t,Math.random()*.8);s.stop(t+d+.03)};
 const LISTA=['cama','entra','nombre','sel','abre','bien','mal','timbre','banco','oferta','trato','final','poco','cruza','cuelga'],DUR={cama:36.923,banco:9.6},bajo={},suena={};
 const trae=n=>bajo[n]??=fetch('sonidos/'+n+'.mp3?v=1').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).catch(()=>{delete bajo[n];return null});
 const nace=(b,v,g,lazo,en=0)=>{const s=ac.createBufferSource(),k=ac.createGain();s.buffer=b;if(lazo){s.loop=true;s.loopEnd=Math.min(b.duration,lazo)}k.gain.value=v;s.connect(k);k.connect(g);s.start(ac.currentTime+.01,en);return{s,k}};
 return{ac,
  foroTrae:()=>LISTA.reduce((p,n)=>p.then(()=>trae(n)),Promise.resolve()),
  /* Un golpe. Si tardó en bajar, entra en el segundo que le toca */
  foro(n,v=1,en=0){const t=performance.now();trae(n).then(b=>{const q=en+(performance.now()-t)/1000;if(b&&q-en<1.5&&q<b.duration)nace(b,v,fx,0,q)})},
  /* Música de fondo: una a la vez, y cambia de volumen sin cortes */
  cama(n,v){for(const k in suena)if(k!==n||!v){const x=suena[k];delete suena[k];x.no=1;if(x.k){x.k.gain.setTargetAtTime(0,ac.currentTime,.3);x.s.stop(ac.currentTime+1.8)}}if(!n||!v)return;const x=suena[n];if(x){if(x.v!==v){x.v=v;x.k?.gain.setTargetAtTime(v,ac.currentTime,.35)}return}const y=suena[n]={v};trae(n).then(b=>{if(!b||y.no)return;Object.assign(y,nace(b,.0001,mus,DUR[n]));y.k.gain.setTargetAtTime(y.v,ac.currentTime,.5)})},
  tic(f,v=.3){const t=T();nota(f,t,.07,v,f*.7);ruido(t,.025,v*.6,4200)},
  sello(){const t=T();ruido(t,.05,.5,1700);nota(520,t,.1,.3,780)},
  musica(on){mus.gain.setTargetAtTime(on?1:0,ac.currentTime,.2)},efectos(on){fx.gain.setTargetAtTime(on?1:0,ac.currentTime,.05)},volumen(v){tot.gain.setTargetAtTime(v,ac.currentTime,.03)},
  suenan:()=>Object.keys(suena)};
}
