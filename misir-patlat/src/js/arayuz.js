let view=true,noGL=false,slow=0;const is3=()=>!!V&&view;
function setView(v){view=v&&!noGL;if(view&&!V)try{V=make3();V.cast()}catch(e){noGL=true;view=false;V=null}
  document.documentElement.classList.toggle('d3',is3());if(!is3()){const c=$('cv');c.style.width=c.style.height='';castFlat()}else{V.clear();V.cast()}dirty=true;size();veil()}
function castFlat(){const k=$('cast').getContext('2d');k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,828,156);k.scale(138,138);k.translate(0,.04);chick(k,{x:0,y:0,walk:0,face:1});egg(k,1.5,.5,1);cob(k,2.5,.5,.95);[0,1,2].forEach(i=>foe(k,{x:2.95+i,y:0,k:i,face:-1,v:1}));}
const land=matchMedia('(orientation:landscape)');
function size(){
  const a=$('app'),L=isL(),m=$('stage');if(L!==(W>H))flip();
  if(is3()){const b=$('box').style;b.width=(L?a.clientWidth-256:m.clientWidth)+'px';b.height=(L?a.clientHeight-16:m.clientHeight)+'px';dirty=true;V.resize();render();return}
  $('box').style.width=$('box').style.height='';
  const w=L?a.clientWidth-28-28-200:m.clientWidth,h=L?a.clientHeight-16:m.clientHeight;
  S=Math.max(12,Math.floor(Math.min((w-18)/W,(h-(L?16:22))/H)*2)/2);dpr=Math.min(3,devicePixelRatio||1);
  const c=$('cv');c.width=S*W*dpr;c.height=S*H*dpr;c.style.width=S*W+'px';c.style.height=S*H+'px';dirty=true;render();
}
// Oyun kolu: çubuk ya da yön tuşu yürütür, A yumurta bırakır, Start mola
let gp=null,gpA=false,gpS=false;
function gamepad(){
  const g=navigator.getGamepads&&[...navigator.getGamepads()].find(Boolean);if(!g){gp=null;return}
  const b=i=>!!(g.buttons[i]&&g.buttons[i].pressed),x=g.axes[0]||0,y=g.axes[1]||0;
  gp=b(15)?DIR[0]:b(14)?DIR[1]:b(13)?DIR[2]:b(12)?DIR[3]:Math.max(Math.abs(x),Math.abs(y))>.45?(Math.abs(x)>Math.abs(y)?DIR[x>0?0:1]:DIR[y>0?2:3]):null;
  if(b(0)&&!gpA){if(mode==='play')plant();else if(!$('go').hidden)$('go').click()}gpA=b(0);if(b(9)&&!gpS)$('pause').click();gpS=b(9);
}
function tick(now){gamepad();let dt=Math.min(.1,(now-last)/1000);last=now;if(slow>0){slow-=dt;dt*=.25}if(mode==='show')showT+=dt;while(dt>0&&mode==='play'){step(Math.min(dt,.02));dt-=.02}render(now);requestAnimationFrame(tick)}

// Kontroller: ekranın her yerinde parmak sürükleme ve dokunma, ayrıca klavye
let pad=null,keys=[];const input=()=>keys.length?keys[keys.length-1]:gp||pad&&pad.d;
// Hassasiyet: [harekete başlama px, yön değiştirme direnci, merkez uzaklığı px]
const SENS=[['Az',30,1.6,44],['Orta',22,1.4,34],['Çok',12,1.25,26]];
const pick=(dx,dy,old)=>{const k=SENS[sens][2],ax=Math.abs(dx)*(old&&old[0]?k:1),ay=Math.abs(dy)*(old&&old[1]?k:1);return ax>ay?[Math.sign(dx),0]:[0,Math.sign(dy)]};
// Sürükle: o yöne yürü (parmak basılı kaldıkça). Dokun: mısır bırak. Yürürken ikinci parmakla da bırakılır.
addEventListener('pointerdown',e=>{
  if(mode!=='play'||e.target.closest('button,#veil'))return;
  e.preventDefault();if(pad){plant();return}
  pad={id:e.pointerId,x:e.clientX,y:e.clientY,d:null,t:performance.now()};
});
addEventListener('pointermove',e=>{
  if(!pad||pad.id!==e.pointerId)return;
  const dx=e.clientX-pad.x,dy=e.clientY-pad.y,l=Math.hypot(dx,dy);
  const[,st,,rad]=SENS[sens];
  if(l>(pad.d?st*.8:st))pad.d=pick(dx,dy,pad.d);
  if(l>rad){pad.x+=dx*(1-rad/l);pad.y+=dy*(1-rad/l)} // merkez parmağı izler, yön hemen değişir
});
for(const x of['pointerup','pointercancel'])addEventListener(x,e=>{
  if(!pad||pad.id!==e.pointerId)return;const q=pad;pad=null;
  if(x==='pointerup'&&!q.d&&performance.now()-q.t<450)plant();
});
if(document.fullscreenEnabled)$('full').classList.add('can');
$('full').onclick=()=>{$('full').blur();const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p&&p.catch&&p.catch(()=>$('full').classList.remove('can'))};
const KD={ArrowRight:DIR[0],ArrowLeft:DIR[1],ArrowDown:DIR[2],ArrowUp:DIR[3],d:DIR[0],a:DIR[1],s:DIR[2],w:DIR[3]};
addEventListener('keydown',e=>{const d=KD[e.key];if(mode==='play'&&d){e.preventDefault();if(!keys.includes(d))keys.push(d)}
  else if(e.key===' '&&mode==='play'){e.preventDefault();if(!e.repeat)plant()}else if((e.key==='p'||e.key==='Escape')&&!e.repeat)$('pause').click();else if(e.key==='Enter'&&!e.repeat&&mode!=='play'&&!e.target.closest('button')&&!$('go').hidden)$('go').click()});
addEventListener('keyup',e=>{keys=keys.filter(d=>d!==KD[e.key])});addEventListener('blur',()=>keys=[]);
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
document.addEventListener('contextmenu',e=>e.preventDefault());
const fresh=()=>{G={...FRESH};hud();startLevel()};
let showT=0;
const setPause=()=>{mode='pause';veil();store()};
// Tek tarla: yıldız toplamak için, asıl oyunun kaydına dokunmaz
const solo=l=>{G={...FRESH,level:l,solo:1,bombs:Math.min(4,1+Math.ceil(l/2)),range:Math.min(5,1+l),speed:Math.min(5,3.4+.2*(l-1)),kick:l>2?1:0};hud();startLevel()};
const home=()=>{mode='start';if(saved)restore();else{G={...FRESH};build()}theme();hud();veil()};
const openFields=()=>{store();mode='fields';page=Math.max(0,Math.ceil(G.level/PER)-1);page=Math.min(page,Math.ceil(top/PER)-1);veil()};
let coopMsg='';
// Kart çizimleri
function cardArt(g,k){
  const t=T;T=1;g.scale(140,140);
  const one=(a,b,z,h)=>egg(g,a,b,z,h);
  if(k==='ice'){one(.5,.52,1.05);g.strokeStyle='#2f9be0';g.lineWidth=.055;g.lineCap='round';g.beginPath();for(let i=0;i<3;i++){const a=i*Math.PI/3+.52,c=Math.cos(a)*.3,d=Math.sin(a)*.3;g.moveTo(.5-c,.54-d);g.lineTo(.5+c,.54+d)}g.stroke()}
  else if(k==='pepper'){one(.42,.5,1);inked(()=>{el(g,.7,.62,.1,.25,'#e2382a',-.5);el(g,.8,.4,.07,.07,'#3f8f35')})}
  else if(k==='twin'){one(.34,.5,.95);one(.64,.56,.95)}
  else if(k==='pal')inked(()=>{sh(g,.5,.85,.26,.06);el(g,.5,.6,.27,.25,'#ffd838');el(g,.5,.34,.2,.19,'#ffe05a');eyes(g,.5,.32,.09,1);poly(g,'#f0801a',[.52,.38],[.74,.43],[.52,.48])});
  else if(k==='shield')inked(()=>{g.beginPath();g.moveTo(.5,.1);g.lineTo(.84,.24);g.quadraticCurveTo(.84,.72,.5,.92);g.quadraticCurveTo(.16,.72,.16,.24);g.closePath();fin(g,'#3f9be8');if(OL===2)poly(g,'#bfe2ff',[.5,.2],[.5,.8],[.26,.6],[.25,.3])});
  else if(k==='nest'){inked(()=>el(g,.5,.7,.4,.2,'#b5772f'));one(.36,.5,.6);one(.62,.5,.6);one(.5,.44,.66);inked(()=>el(g,.5,.78,.4,.14,'#d79a45'))}
  else if(k==='rich'){cob(g,.36,.52,1.05);cob(g,.66,.56,1.05)}
  else if(k==='bombs'){one(.44,.54,1.1);inked(()=>{rr(g,.7,.12,.09,.29,.02,'#2f9e60');rr(g,.6,.22,.29,.09,.02,'#2f9e60')})}
  else if(k==='range')inked(()=>pop(g,.5,.5,2,0));
  else if(k==='speed')inked(()=>poly(g,'#ffc21f',[.6,.06],[.2,.56],[.46,.56],[.38,.94],[.8,.42],[.54,.42]));
  else if(k==='lives')inked(()=>{el(g,.34,.38,.2,.2,'#e8452f');el(g,.66,.38,.2,.2,'#e8452f');poly(g,'#e8452f',[.16,.47],[.84,.47],[.5,.88])});
  T=t;
}
function henArt(c,id){const g=c.getContext('2d');if(is3()&&V.pics[id]){g.drawImage(V.pics[id],0,0);return}
  const o=hen,t=T;hen=id;T=1;g.scale(140,140);g.translate(0,.04);chick(g,{x:0,y:0,walk:0,face:1});hen=o;T=t}
function foeArt(c,k){const g=c.getContext('2d');if(is3()&&V.pics['f'+k]){g.drawImage(V.pics['f'+k],0,0);return}const t=T;T=1;g.scale(140,140);foe(g,{x:0,y:0,k,face:1,v:1});T=t}
const openCards=()=>{mode='cards';veil()};
$('cards').onclick=e=>{const b=e.target.closest('button');if(!b||mode!=='cards')return;const k=b.dataset.k,c=CARDS[k];if(c.go)c.go();else G[k]=(G[k]||0)+1;delete G.offer;sfx('card');hud();startLevel()};
$('coop').onclick=()=>{store();back=mode;coopMsg='';mode='coop';veil()};
$('hens').onclick=e=>{let fresh1=false;const b=e.target.closest('button');if(!b)return;const q=HENS.find(h=>h.id===b.dataset.h);
  if(!owned.includes(q.id)){if(coins<q.c){coopMsg=`${q.n} için ${q.c-coins} altın daha lazım.`;sfx('no');veil();return}coins-=q.c;owned.push(q.id);coopMsg='';hen=q.id;fresh1=true}else{coopMsg='';if(hen===q.id)fresh1=true;else sfx('cheer',q.id)}
  hen=q.id;if(is3()){V.hen();V.cast();V.resize()}else castFlat();if(fresh1){mode='show';showT=0;sfx('unlock',q.id)}hud();veil();store()};
$('go').onclick=()=>{$('go').blur();
  if(mode==='pause'){mode='play';veil()}
  else if(mode==='meet'){seen.push(...meet);mode='play';veil();store()}
  else if(mode==='show'){mode='coop';veil()}
  else if(mode==='coop'){mode=back;veil()}
  else if(mode==='fields')home();
  else if(mode==='win'){if(G.solo)openFields();else{G.level++;openCards()}}
  else if(mode==='over'&&G.solo)solo(G.level);
  else if(mode==='start'&&saved&&G.offer)openCards();
  else if(mode==='start'&&saved){hud();mode='play';veil();save();toast('Tarla '+G.level)}else fresh()};
$('again').onclick=()=>G.solo?solo(G.level):fresh();
$('fields').onclick=openFields;
$('prev').onclick=()=>{page--;veil()};$('next').onclick=()=>{page++;veil()};
$('list').onclick=e=>{const b=e.target.closest('button');if(b)solo(+b.dataset.l)};
$('view').onclick=()=>{setView(!view);store()};
$('sens').onclick=()=>{sens=(sens+1)%3;veil();store()};
$('pause').onclick=()=>{$('pause').blur();if(mode==='play')setPause();else if(mode==='pause'){mode='play';veil()}};
const sndUI=()=>{$('snd').setAttribute('aria-pressed',sound);$('wave').setAttribute('d',sound?'M17 9q2 3 0 6M20 6q4 6 0 12':'M17 9l4 6M21 9l-4 6')};
$('snd').onclick=()=>{$('snd').blur();sound=!sound;sndUI();if(sound)sfx('cheer');else if(ac)ac.suspend();store()};
function store(){Platform.save(KEY,JSON.stringify(snap()))}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play')setPause();store();if(ac)ac.suspend()}else if(ac&&sound)ac.resume()});
addEventListener('pagehide',store);

const hot=window.claude?.hot;
function start(d){
  if(!d||!('best'in d))try{d=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  if(d){if(Array.isArray(d.seen))seen=d.seen;coins=d.coins||0;if(Array.isArray(d.owned))owned=d.owned.filter(k=>HENS.some(q=>q.id===k));if(!owned.includes('tavuk'))owned.unshift('tavuk');if(owned.includes(d.hen))hen=d.hen;view=d.view!==false;best=d.best||0;sound=d.sound!==false;if([0,1,2].includes(d.sens))sens=d.sens;saved=d.g||null;stars=d.stars||{};top=d.top||(saved?saved.level-1:0)}
  if(saved)restore();else build();hud();veil();sndUI();theme();
  setView(view);
  const ro=new ResizeObserver(size);ro.observe($('app'));size();requestAnimationFrame(t=>{last=t;tick(t)});
}
hot?.snapshot?.(snap);
if(hot?.ready)hot.ready(start);else Platform.restore(KEY).then(()=>start(hot?.data));
// Telefonun geri tuşu: oyundayken mola, menüde geri
Platform.onBack(()=>{if(mode==='play'){setPause();return true}if(['coop','show','fields','meet'].includes(mode)){$('go').click();return true}if(mode==='pause'){home();return true}store();return false});
