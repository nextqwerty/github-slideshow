// Bütün sesler burada üretilir; hazır ses dosyası yok.
let ac=null,bus=null,nz=null,boomAt=0,layN=0;
function audio(){
  if(!sound)return null;
  try{
    if(!ac)setAudio(new(window.AudioContext||window.webkitAudioContext)());
    if(ac.state==='suspended')ac.resume();
    return ac;
  }catch(e){return null}
}
function setAudio(ctx){
  ac=ctx;const c=ac.createDynamicsCompressor();bus=ac.createGain();bus.gain.value=.8;c.threshold.value=-14;c.ratio.value=5;bus.connect(c).connect(ac.destination);
  nz=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
}
const curve=(p,pts,s,k=1)=>{p.setValueAtTime(pts[0][1]*k,s);for(const[t,v]of pts.slice(1))p.exponentialRampToValueAtTime(Math.max(1,v*k),s+t)};
function shape(o,s,src){ // zarf ve sağ-sol yeri
  const g=ac.createGain(),v=(o.v||.3),a=o.a||.008;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v,s+a);g.gain.setValueAtTime(v,s+Math.max(a,o.d*(o.hold||.4)));g.gain.exponentialRampToValueAtTime(.0001,s+o.d);
  src.connect(g);if(ac.createStereoPanner&&o.pan){const p=ac.createStereoPanner();p.pan.value=Math.max(-.7,Math.min(.7,o.pan));g.connect(p).connect(bus)}else g.connect(bus);
}
// f:[[sn,Hz]] perde eğrisi, bp: gırtlak süzgeçleri [Hz,Q], vib/am: [hız,derinlik]
function voice(o){
  const s=ac.currentTime+(o.at||0)+.005,k=o.p||1,os=ac.createOscillator();os.type=o.w||'sawtooth';curve(os.frequency,o.f,s,k);
  let n=os;
  if(o.vib){const l=ac.createOscillator(),g=ac.createGain();l.frequency.value=o.vib[0];g.gain.value=o.vib[1];l.connect(g).connect(os.detune);l.start(s);l.stop(s+o.d)}
  if(o.am){const l=ac.createOscillator(),g=ac.createGain(),m=ac.createGain();l.frequency.value=o.am[0];l.type='square';g.gain.value=o.am[1]/2;m.gain.value=1-o.am[1]/2;l.connect(g).connect(m.gain);n.connect(m);n=m;l.start(s);l.stop(s+o.d)}
  if(o.bp){const sum=ac.createGain();sum.gain.value=1.6;for(const[h,q]of o.bp){const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=h*Math.sqrt(k);b.Q.value=q;n.connect(b);b.connect(sum)}n=sum}
  shape(o,s,n);os.start(s);os.stop(s+o.d+.02);
}
function noise(o){
  const s=ac.currentTime+(o.at||0)+.005,b=ac.createBufferSource(),f=ac.createBiquadFilter();b.buffer=nz;b.loop=true;f.type=o.type||'bandpass';f.Q.value=o.q||1;curve(f.frequency,o.f,s,o.p||1);b.connect(f);shape(o,s,f);b.start(s,Math.random()*.5);b.stop(s+o.d+.02);
}
const bell=(h,d,v,at=0)=>voice({w:'sine',f:[[0,h],[d,h]],d,v,at,hold:.02});
const BOK=[[1050,3],[2300,5]];
const bok=(p,at=0,v=.32,x={})=>voice({f:[[0,400],[.03,520],[.09,300]],d:.1,v,at,p,bp:BOK,...x});
const gaak=(p,at=0,v=.34,x={})=>voice({f:[[0,430],[.07,620],[.16,930],[.24,860],[.36,470]],d:.37,v,at,p,bp:BOK,vib:[26,45],...x});
// Tavukların kendi sesi: lay yumurtlama, cheer sevinç
const HENV={
  tavuk:{lay(p,full){bok(p);if(full){bok(p,.13);gaak(p,.27)}else bok(p*1.08,.12,.24)},cheer(){bok(1);bok(1.05,.13);bok(1.1,.26);gaak(1.05,.42)}},
  horoz:{lay(p,full){bok(p*.72,0,.38);if(full)gaak(p*.75,.14,.34)},cheer(){const x={bp:[[1250,2.5],[2600,4]]};voice({f:[[0,480],[.15,640]],d:.17,v:.32,...x});voice({f:[[0,680],[.13,720]],d:.14,v:.34,at:.21,...x});voice({f:[[0,700],[.12,960],[.55,930],[.95,520]],d:1,v:.38,at:.38,vib:[7,35],hold:.7,...x})}},
  korsan:{lay(p,full){bok(p*.6,0,.4,{am:[34,.6]});if(full)HENV.korsan.arr()},arr(at=.12){voice({f:[[0,150],[.12,185],[.6,105]],d:.62,v:.42,at,bp:[[620,3],[1150,4]],am:[27,.5]})},cheer(){HENV.korsan.arr(0);for(let i=0;i<3;i++)bell(1900+i*420,.35,.09,.55+i*.09)}},
  ninja:{lay(p,full){noise({f:[[0,700],[.08,3200],[.17,900]],d:.18,v:.3,q:1.6});bok(p*1.35,.09,.3);if(full)voice({f:[[0,520],[.06,820],[.14,430]],d:.15,v:.3,at:.17,bp:[[1500,4]]})},cheer(){noise({f:[[0,600],[.15,3600]],d:.17,v:.32,q:2});noise({f:[[0,3600],[.15,600]],d:.17,v:.32,q:2,at:.2});for(const[h,v]of[[196,.24],[293,.13],[417,.09],[623,.05]])bell(h,1.5,v,.42)}},
  astronot:{lay(p,full){bell(1250,.06,.12);bok(p*1.1,.07,.5,{w:'square',bp:[[1700,7]]});noise({f:[[0,2600],[.12,2600]],d:.12,v:.05,q:3,at:.06});if(full){gaak(p,.2,.26,{w:'square',bp:[[1700,7]]});bell(950,.07,.12,.58)}},cheer(){voice({w:'sine',f:[[0,330],[.35,880],[.7,620],[1.1,990]],d:1.15,v:.24,vib:[6,40],hold:.75});[660,880,1320].forEach((h,i)=>bell(h,.12,.1,1.1+i*.1))}}};
// Düşmanların sesi; p perde, dev hayvanlarda kalınlaşır
const FOEV=[
  (p,v,pan)=>{for(const a of[0,.26])voice({f:[[0,430],[.05,390],[.2,300]],d:.21,v:v*.9,at:a/Math.sqrt(p),p,pan,am:[62,.75],bp:[[1350,2.2],[2500,4]]})},
  (p,v,pan)=>{for(let i=0;i<3;i++)voice({w:'triangle',f:[[0,2300],[.04,3300],[.08,2700]],d:.085,v:v*.5,at:i*.1,p,pan})},
  (p,v,pan)=>{for(const a of[0,.2]){voice({f:[[0,360],[.04,640],[.13,250]],d:.14,v,at:a,p,pan,bp:[[850,2],[1900,3]]});noise({f:[[0,1500],[.1,700]],d:.09,v:v*.35,at:a,pan})}},
  null,
  (p,v,pan)=>{for(let i=0;i<4;i++)noise({f:[[0,1900+i*200],[.05,1200]],d:.07,v:v*2.2,q:1.6,at:i*.085,p,pan});voice({f:[[0,170],[.12,210],[.24,150]],d:.25,v:v*.5,at:.34,p,pan,bp:[[700,2]]})},
  (p,v,pan)=>{for(let i=0;i<5;i++)noise({type:'lowpass',f:[[0,700],[.06,250]],d:.07,v:v*2,at:i*.08,p,pan});voice({w:'triangle',f:[[0,900],[.09,650]],d:.12,v:v*.7,at:.42,p,pan})},
  (p,v,pan)=>voice({w:'sine',f:[[0,260],[.08,520],[.2,900]],d:.22,v:v*.8,p,pan,vib:[24,90]}),
  (p,v,pan)=>{for(const[a,d]of[[0,.2],[.3,.13],[.48,.42]])voice({w:'sine',f:[[0,390],[.05,430],[d,345]],d,v,at:a,p,pan,a:.03,hold:.6})},
  (p,v,pan)=>voice({w:'square',f:[[0,130],[.12,95],[.32,150],[.45,70]],d:.46,v:v*.7,p,pan,bp:[[420,1.5],[900,3]],am:[38,.7]})];
const SFX={
  lay(){layN++;(HENV[hen]||HENV.tavuk).lay(.94+Math.random()*.12,layN%4===1)},
  cheer(id){(HENV[id||hen]||HENV.tavuk).cheer()},
  boom(){const n=ac.currentTime;if(n-boomAt<.05)return;boomAt=n;
    noise({type:'lowpass',f:[[0,2600],[.12,900],[.45,140]],d:.46,v:.6,a:.003,hold:.1});voice({w:'sine',f:[[0,150],[.28,42]],d:.3,v:.6,a:.003,hold:.2});
    noise({f:[[0,900],[.13,280]],d:.14,v:.3,at:.05,q:1.4});for(let i=0;i<6;i++)noise({type:'highpass',f:[[0,3500],[.03,5000]],d:.03,v:.16,at:.04+Math.random()*.3})},
  kick(){noise({f:[[0,500],[.07,1500]],d:.08,v:.35});voice({w:'sine',f:[[0,210],[.1,90]],d:.11,v:.45});if(is('ninja'))voice({f:[[0,520],[.07,860],[.16,420]],d:.17,v:.28,at:.03,bp:[[1500,4]]})},
  shield(){bell(1400,.5,.32);bell(2110,.4,.16);noise({f:[[0,4000],[.15,1500]],d:.16,v:.15})},
  die(){const p=is('horoz')?.75:is('korsan')?.65:1.1;voice({f:[[0,900],[.12,1050],[.7,260]],d:.72,v:.4,p,bp:BOK,vib:[18,120],hold:.5});for(let i=0;i<4;i++)bok(p*(1.1-i*.12),.72+i*.12,.2)},
  combo(n){for(let i=0;i<=n;i++)voice({w:'triangle',f:[[0,523*2**([0,4,7,12,16,19,24][Math.min(6,i)]/12)],[.1,523*2**([0,4,7,12,16,19,24][Math.min(6,i)]/12)]],d:.16,v:.2,at:i*.06,hold:.1})},
  foe(k,p=1,v=.3,pan=0){FOEV[k]&&FOEV[k](p,v,pan)},
  gold(){[1319,1568,2093].forEach((h,i)=>bell(h,.4,.2,i*.08))},
  coin(){bell(1976,.09,.26);bell(2637,.45,.26,.08)},
  pick(){voice({w:'triangle',f:[[0,560],[.08,1120]],d:.12,v:.26});bell(1480,.2,.1,.09)},
  win(){[523,659,784,1047].forEach((h,i)=>voice({w:'triangle',f:[[0,h],[.2,h]],d:i===3?.5:.18,v:.22,at:i*.11,hold:.2}));SFX.cheerAt=setTimeout(()=>audio()&&SFX.cheer(),480)},
  wind(){noise({f:[[0,300],[.9,900],[2,280]],d:2.1,v:.75,q:2,a:.5,hold:.5})},
  boss(k){FOEV[k]&&FOEV[k](.45,.5,0);voice({w:'sine',f:[[0,90],[.35,45]],d:.36,v:.5})},
  dig(){for(let i=0;i<5;i++)noise({type:'lowpass',f:[[0,800],[.06,250]],d:.08,v:.7,at:i*.09})},
  puff(){noise({f:[[0,700],[.3,250]],d:.35,v:.65,q:1,a:.05})},
  card(){noise({f:[[0,1200],[.08,3500]],d:.09,v:.18});voice({w:'triangle',f:[[0,660],[.1,990]],d:.2,v:.22,at:.05})},
  no(){voice({w:'triangle',f:[[0,230],[.16,150]],d:.18,v:.3})},
  unlock(id){[392,523,659,784,1047].forEach((h,i)=>voice({w:'triangle',f:[[0,h],[.3,h]],d:i===4?.6:.16,v:.2,at:i*.09,hold:.2}));clearTimeout(SFX.cheerAt);SFX.cheerAt=setTimeout(()=>audio()&&SFX.cheer(id),620)}};
function sfx(n,...a){if(!audio())return;try{SFX[n](...a)}catch(e){}}
// Ara sıra bir hayvan ses çıkarır; yakındaysa daha gür, yönü de duyulur
let ambS=2;
function callOut(dt){
  if((ambS-=dt)>0||!foes.length)return;ambS=2.4+Math.random()*3;
  const f=foes[rnd(foes.length)];if(air(f)||f.fz>0)return;const d=Math.hypot(f.x-hero.x,f.y-hero.y),b=f.k===3;
  sfx('foe',b?f.skin:f.k,b?.5:.92+Math.random()*.16,(b?.3:.22)/(1+d*.16),(f.x-hero.x)/W);
}
