let W=11,H=13;
const $=i=>document.getElementById(i),KEY='misir3d',DIR=[[1,0],[-1,0],[0,1],[0,-1]];
const FRESH={level:1,score:0,lives:3,bombs:1,range:1,speed:3.4};
let G={...FRESH},best=0,sound=true,saved=null,sens=1,stars={},top=0,won=null,page=0;
// run: bu tarlanın süresi, can kaybı ve altın mısır sayacı
let run,combo=0,comboT=0,embers=[],pal=null,coins=0,hen='tavuk',owned=['tavuk'],back='start';
const newRun=()=>({t:0,lost:0,gold:0,next:12+Math.random()*8,sh:0,wn:5,wt:0,wd:0,ice:chap()===2?icy():{}});
// Bölümler: her 5 tarlada yeni bir kural
const chap=()=>Math.floor((G.level-1)/5)%4,RULE=['','Sonbahar: rüzgâr yumurtayı iter','Kış: buzda kayarsın','Gece: yalnızca yakınını görürsün'];
function icy(){const o={};for(let i=0;i<9;i++){let x=rnd(W),y=rnd(H);for(let k=0;k<7;k++){if(!wall(x,y)&&x+y>2)o[x+','+y]=1;const[a,b]=DIR[rnd(4)];if(!wall(x+a,y+b)){x+=a;y+=b}}}return o}
// Tavuklar: her birinin küçük bir farkı var, altınla açılır
const HENS=[
 {id:'tavuk',n:'Tavuk',d:'Her şeyin başı',c:0,b:'#fff3dc',l:'#fffaf0',w:'#c9793a',t:'#944a1c',u:'#b5622a'},
 {id:'horoz',n:'Horoz',d:'Bir adım daha hızlı',c:3,b:'#d9682c',l:'#f2a23a',w:'#a8401c',t:'#14664f',u:'#1f8a63'},
 {id:'korsan',n:'Korsan',d:'Altın mısır 3 sn uzun durur',c:6,b:'#fff3dc',l:'#fffaf0',w:'#7a6a5c',t:'#4a3f38',u:'#7a6a5c'},
 {id:'ninja',n:'Ninja',d:'Tekmeyi baştan bilir',c:10,b:'#c23450',l:'#e2566c',w:'#8a1f38',t:'#8a1f38',u:'#c23450'},
 {id:'astronot',n:'Astronot',d:'Her tarlada bir kalkan',c:15,b:'#f4f7fb',l:'#dfe8f2',w:'#ff8a2a',t:'#8fa3b8',u:'#ff8a2a'}];
const HEN=()=>HENS.find(q=>q.id===hen)||HENS[0],is=(k)=>hen===k;
const kicks=()=>!!G.kick||is('ninja'),spd=()=>(G.speed+(is('horoz')?.4:0))*(clouds.some(c=>Math.abs(c.x-hero.x)<.6&&Math.abs(c.y-hero.y)<.6)?.55:1),shields=()=>(G.shield?1:0)+(is('astronot')?1:0)-run.sh;
// Kartlar: v = en çok kaç kez alınabilir. Hiçbiri can gidince kaybolmaz
const CARDS={
 ice:{n:'Buz yumurtası',d:['Patlama yakındaki hayvanları dondurur','Hayvanlar daha uzun donuk kalır'],v:2,sp:1},
 pepper:{n:'Acı biberli yumurta',d:['Yerde ateş bırakır, sana zarar vermez','Yerdeki ateş daha uzun yanar'],v:2,sp:1},
 twin:{n:'İkiz yumurta',d:['Arka arkaya iki kez patlar, iki sıra balya açar'],v:1,sp:1},
 pal:{n:'Civciv yardımcı',d:['Peşinden gelir, ödülleri toplar'],v:1,sp:1},
 shield:{n:'Kalkan',d:['Her tarlada bir çarpmayı karşılar'],v:1,sp:1},
 nest:{n:'Sıcak yuva',d:['Can gidince güçlerin azalmaz'],v:1,sp:1},
 rich:{n:'Bereket',d:['Altın mısır iki kat altın verir'],v:1,sp:1},
 bombs:{n:'+1 yumurta',d:['Aynı anda bir yumurta daha'],ok:()=>G.bombs<6,go:()=>G.bombs++},
 range:{n:'+1 menzil',d:['Patlama bir kare uzağa gider'],ok:()=>G.range<7,go:()=>G.range++},
 speed:{n:'+1 hız',d:['Daha hızlı koşarsın'],ok:()=>G.speed<5.3,go:()=>G.speed=Math.min(5.4,G.speed+.4)},
 lives:{n:'+1 can',d:['Bir can daha'],ok:()=>G.lives<9,go:()=>G.lives++}};
function roll(){
  const ok=Object.keys(CARDS).filter(k=>{const c=CARDS[k];return c.v?(G[k]||0)<c.v:c.ok()}),out=[],take=f=>{const l=ok.filter(k=>!out.includes(k)&&f(CARDS[k]));if(l.length)out.push(l[rnd(l.length)])};
  take(c=>c.sp);take(c=>c.sp);take(c=>!c.sp);while(out.length<3&&out.length<ok.length)take(()=>1);
  return out;
}
let map,hid,items,bombs,fl,foes,hero,door,mode='start',msg=0,T=0,last=0,S=30,dpr=1,dirty=true,puffs=[],pops=[],shake=0,OL=0;
const wall=(x,y)=>x<0||y<0||x>=W||y>=H||(x%2===1&&y%2===1);
const bombAt=(x,y)=>bombs.find(b=>b.x===x&&b.y===y);
const rnd=n=>Math.random()*n|0;

// Tarlanın uzun kenarı ekrana göre seçilir: kısa kenar hep 11 kare
const isL=()=>{const a=$('app');return a.clientWidth>a.clientHeight&&land.matches};
function dims(){
  const a=$('app'),L=isL(),q=L?(a.clientHeight-32)/11:(a.clientWidth-34)/11,n=Math.floor((L?a.clientWidth-270:$('stage').clientHeight-20)/q);
  const long=Math.max(13,Math.min(17,n%2?n:n-1));[W,H]=L?[long,11]:[11,long];
}
function build(){
  dims();if(V)V.clear();clouds=[];call=[];went=glide=null;run=newRun();combo=comboT=0;embers=[];pal=G.pal?{x:0,y:0,tx:0,ty:0,d:0,walk:0}:null;
  map=Array.from({length:H},()=>Array(W).fill(0));hid={};items=[];bombs=[];fl=[];foes=[];puffs=[];pops=[];shake=0;door=null;
  hero={x:0,y:0,d:0,face:1,walk:0,inv:1.5,dead:0};
  const free=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(wall(x,y)||x+y<2)continue;if(Math.random()<Math.min(.58,.42+G.level*.02))map[y][x]=1;free.push([x,y])}
  const far=free.filter(([x,y])=>x+y>=8),boss=G.level%5===0,all=Math.min(10,2+G.level+(W+H>26?1:0)),n=boss?Math.max(3,all-4):all;
  for(let i=0;i<n;i++){
    const[x,y]=far.splice(rnd(far.length),1)[0];map[y][x]=0;
    const po=pool(G.level);foes.push(newFoe(x,y,po[i%po.length]));
    // Kuşlar kapalı kalmasın: yanında bir çıkış aç
    const o=DIR.map(([a,b])=>[x+a,y+b]).filter(([a,b])=>!wall(a,b));const q=o[rnd(o.length)];map[q[1]][q[0]]=0;
  }
  // Her 5. tarlada dev hayvan: balyaların üstünden geçer, birkaç vuruş ister
  if(boss){const[x,y]=far[rnd(far.length)];foes.push(bossFoe(x,y))}
  const bales=[];map.forEach((r,y)=>r.forEach((c,x)=>{if(c)bales.push(x+','+y)}));
  for(let i=bales.length-1;i>0;i--){const j=rnd(i+1);[bales[i],bales[j]]=[bales[j],bales[i]]}
  hid[bales.pop()]='door';
  const st=['r','b','s'],L=G.level;for(const t of[...(L===1?st:[st[L%3],st[(L+1)%3]]),...(L%3?[]:['l']),...(L>1&&!kicks()?['k']:[])])if(bales.length)hid[bales.pop()]=t;
  dirty=true;size();
}
// Ekran dönünce tarla da döner: her şeyin x ve y'si yer değiştirir
function flip(){
  map=Array.from({length:W},(_,y)=>Array.from({length:H},(_,x)=>map[x][y]));[W,H]=[H,W];
  const h2={};for(const k in hid)h2[k.split(',').reverse().join(',')]=hid[k];hid=h2;
  run.wd^=2;run.ice=Object.fromEntries(Object.keys(run.ice||{}).map(k=>[k.split(',').reverse().join(','),1]));
  for(const f of foes){if('mx'in f)[f.mx,f.my]=[f.my,f.mx];if('sx'in f)[f.sx,f.sy]=[f.sy,f.sx]}
  for(const o of[hero,pal,door,...clouds,...embers,...items,...bombs,...fl,...foes,...puffs,...pops])if(o){[o.x,o.y]=[o.y,o.x];if('tx'in o){[o.tx,o.ty]=[o.ty,o.tx];o.d^=2}}
  for(const b of bombs){[b.ox,b.oy]=[b.oy,b.ox];[b.dx,b.dy]=[b.dy,b.dx]}
  if(V)V.clear();pad=went=glide=null;keys=[];if(mode==='play')setPause();
}
function theme(){const t=TH[chap()],r=document.documentElement.style;r.setProperty('--leaf',t.bg);r.setProperty('--deep',t.dk);dirty=true}
const pts=(x,y,n)=>{G.score+=n;pops.push({x:x+.5,y:y+.3,t:.9,s:'+'+n})};
function startLevel(){theme();build();mode='play';veil();save();const b=foes.find(f=>f.k===3);if(b)sfx('boss',b.skin);toast(b?FOE[b.skin].big+' geldi!':G.level%5===1&&RULE[chap()]?RULE[chap()]:'Tarla '+G.level);if(G.level%5===1&&chap())msg=3.6;
  // Yeni hayvan önce kendini tanıtır
  meet=[...new Set(foes.map(f=>f.k===3?f.skin:f.k))].filter(k=>k&&!seen.includes(k));if(meet.length){mode='meet';veil();sfx('foe',meet[0],1,.4)}}
let toastT='';function toast(s){toastT=s;msg=1.4}

let lastD=null,turnT=0;
const solid=(x,y)=>{if(wall(x,y)||map[y][x])return true;const b=bombAt(x,y);return!!b&&!b.pass};
const slideOk=(b,dx,dy)=>{const x=b.x+dx,y=b.y+dy;return!wall(x,y)&&!map[y][x]&&!bombAt(x,y)&&!foes.some(f=>Math.abs(f.x-x)<.9&&Math.abs(f.y-y)<.9)&&!(Math.round(hero.x)===x&&Math.round(hero.y)===y)};
// Kayan mısır: x,y hep tam kare, ox,oy çizim kayması
function slide(b,dt){
  if(!b.dx&&!b.dy)return;
  let m=9*dt,l=Math.abs(b.ox+b.oy);
  if(l<=m){b.ox=b.oy=0;if(!slideOk(b,b.dx,b.dy)){b.dx=b.dy=0;return}b.x+=b.dx;b.y+=b.dy;l=1+l;}
  b.ox=-b.dx*(l-m);b.oy=-b.dy*(l-m);
  if(fl.some(f=>f.x===b.x&&f.y===b.y))b.t=Math.min(b.t,.06);
}
function walk(dx,dy,dt,buf){
  const h=hero,a=dx?'x':'y',o=dx?'y':'x',s=dx||dy,at=(p,q)=>dx?solid(p,q):solid(q,p);
  let st=spd()*dt,c=Math.round(h[a]),row=Math.round(h[o]),off=h[o]-row;
  if(dx)h.face=dx;if(!buf)h.walk+=dt*11;
  let goal=row;
  if(at(c+s,row)&&Math.abs(off)>.12){const alt=row+Math.sign(off);if(!at(c+s,alt)&&!at(c,alt))goal=alt}
  // Tekme: mısıra doğru yürüyünce kayar
  if(kicks()&&!buf&&goal===row&&Math.abs(h[a]-c)<.05){const b=dx?bombAt(c+s,row):bombAt(row,c+s);if(b&&!b.pass&&!b.dx&&!b.dy&&slideOk(b,dx,dy)){b.dx=dx;b.dy=dy;sfx('kick')}}
  // Dönüş biraz erken basıldıysa eski yönde gidip ilk boşlukta dön
  if(goal===row&&at(c+s,row)&&Math.abs(h[a]-c)<.02&&!buf&&lastD&&turnT>0&&(dx?lastD[1]:lastD[0])){turnT-=dt;walk(lastD[0],lastD[1],dt,true);return}
  if(!buf&&!at(c+s,goal)){lastD=[dx,dy];turnT=.32}
  const need=goal-h[o],m=Math.min(Math.abs(need),st);h[o]+=Math.sign(need)*m;st-=m;
  if(goal!==row||Math.abs(goal-h[o])>.001)return;
  h[o]=goal;h[a]+=s*st;
  if(at(c+s,row))h[a]=s>0?Math.min(h[a],c):Math.max(h[a],c);
}
// Parmak kalkınca iki kare arasında kalma: yakın karenin tam ortasına otur
let went=null,glide=null;
function settle(dt){
  const h=hero;
  if(went){const a=went[0]?'x':'y',s=went[0]||went[1],p=h[a],base=s>0?Math.floor(p+.01):Math.ceil(p-.01);
    glide={x:Math.round(h.x),y:Math.round(h.y)};glide[a]=Math.abs(p-base)>.22?base+s:base;glide.d=went;went=null;
    if(solid(glide.x,glide.y))glide={x:Math.round(h.x),y:Math.round(h.y),d:glide.d}}
  if(!glide)return;
  let m=spd()*dt;for(const a of['x','y']){const q=glide[a]-h[a],n=Math.min(Math.abs(q),m);h[a]+=Math.sign(q)*n}
  h.walk+=dt*11;if(h.x===glide.x&&h.y===glide.y){const d=glide.d,x=h.x+(d?d[0]:0),y=h.y+(d?d[1]:0);
    // Tehlikeye kaydırmaz: ateş, hayvan ya da engel varsa durur
    glide=d&&run.ice[h.x+','+h.y]&&!solid(x,y)&&!fl.some(q=>q.x===x&&q.y===y)&&!foes.some(f=>Math.abs(f.x-x)+Math.abs(f.y-y)<1.6)?{x,y,d}:null}
}
function plant(){
  if(mode!=='play'||hero.dead||bombs.filter(b=>!b.twin).length>=G.bombs)return;
  const x=Math.round(hero.x),y=Math.round(hero.y);if(bombAt(x,y))return;
  bombs.push({x,y,t:2.3,pass:true,dx:0,dy:0,ox:0,oy:0});if(V)V.squash();sfx('lay');
}
function burst(b){
  bombs.splice(bombs.indexOf(b),1);shake=.28;
  const put=(x,y)=>{fl.push({x,y,t:.5,r:Math.random()*6});if(is3())V.burst(x,y,map[y][x]);for(let i=0;i<3;i++)puffs.push({x:x+.5,y:y+.5,vx:(Math.random()-.5)*4,vy:-1-Math.random()*3,t:.7})};
  put(b.x,b.y);
  for(const[dx,dy]of DIR)for(let i=1;i<=G.range;i++){
    const x=b.x+dx*i,y=b.y+dy*i;if(wall(x,y))break;put(x,y);
    if(map[y][x]){map[y][x]=0;dirty=true;pts(x,y,10);for(let i=0;i<7;i++)puffs.push({x:x+.5,y:y+.4,vx:(Math.random()-.5)*6,vy:-2-Math.random()*3,t:.6,s:1});const k=x+','+y,q=hid[k];if(q){delete hid[k];if(q==='door')door={x,y};else items.push({x,y,k:q})}break}
    const o=bombAt(x,y);if(o){o.t=Math.min(o.t,.06);break}
  }
  if(G.pepper)for(const q of fl)if(q.t===.5&&!embers.some(e=>e.x===q.x&&e.y===q.y))embers.push({x:q.x,y:q.y,t:G.pepper>1?3:1.9});
  if(G.ice)for(const f of foes)if(!air(f)&&Math.hypot(f.x-b.x,f.y-b.y)<3.4)f.fz=(G.ice>1?4.5:2.8)/(f.k===3?2:1);
  if(G.twin&&!b.twin)bombs.push({x:b.x,y:b.y,t:.6,twin:1,pass:Math.abs(hero.x-b.x)<.97&&Math.abs(hero.y-b.y)<.97,dx:0,dy:0,ox:0,oy:0});
  sfx('boom');
  hud();
}
// Can gidince en çok gelişmiş güç bir basamak düşer
function weaken(){
  if(G.nest)return;
  const p=[['yumurta',G.bombs-1],['menzil',G.range-1],['hız',Math.round((G.speed-3.4)/.4)]].reduce((a,b)=>b[1]>a[1]?b:a);
  if(p[1]<1)return;
  if(p[0]==='yumurta')G.bombs--;else if(p[0]==='menzil')G.range--;else G.speed=Math.max(3.4,G.speed-.4);
  toast('-1 '+p[0]);
}
const buzz=n=>Platform.buzz(n);
function hurt(){if(hero.dead||hero.inv>0)return;
  if(shields()>0){run.sh++;hero.inv=2;toast('Kalkan korudu!');sfx('shield');buzz(60);return}
  hero.dead=1.1;G.lives--;run.lost++;buzz(120);if(G.lives>0)weaken();hud();store();sfx('die')}
function choose(f){
  const inF=(x,y)=>fl.some(q=>q.x===x&&q.y===y);
  const o=[0,1,2,3].filter(d=>{const x=f.x+DIR[d][0],y=f.y+DIR[d][1];return!wall(x,y)&&(f.k===3||!map[y][x])&&!bombAt(x,y)&&!inF(x,y)});
  if(!o.length)return;
  const back=f.d^1;let c=o.filter(d=>d!==back);if(!c.length)c=o;
  let d=c.includes(f.d)&&Math.random()<(f.k===1?.45:.75)?f.d:c[rnd(c.length)];
  if(f.k>=2&&Math.random()<(f.k===3?.6:.75)){const ds=d=>Math.abs(f.x+DIR[d][0]-hero.x)+Math.abs(f.y+DIR[d][1]-hero.y);d=o.reduce((a,b)=>ds(b)<ds(a)?b:a)}
  f.d=d;f.tx=f.x+DIR[d][0];f.ty=f.y+DIR[d][1];if(DIR[d][0])f.face=DIR[d][0];
}
// Altın mısır: yürüyerek ulaşılabilen, biraz uzak bir karede 8 saniye durur
function gold(){
  const sx=Math.round(hero.x),sy=Math.round(hero.y),seen={[sx+','+sy]:0},q=[[sx,sy]],ok=[];
  for(const[x,y]of q){const n=seen[x+','+y];if(n>=4&&n<=14&&!items.some(i=>i.x===x&&i.y===y)&&!(door&&door.x===x&&door.y===y))ok.push([x,y]);
    for(const[a,b]of DIR){const X=x+a,Y=y+b,k=X+','+Y;if(!(k in seen)&&!solid(X,Y)){seen[k]=n+1;q.push([X,Y])}}}
  if(!ok.length){run.next=3;return}
  const[x,y]=ok[rnd(ok.length)];{const t=is('korsan')?11:8;items.push({x,y,k:'g',t,m:t})}run.gold++;run.next=18+Math.random()*10;toast('Altın mısır!');sfx('gold');
}
// Yıldız hedefleri: 1 süre, 2 can, 4 balya
const limit=l=>Math.min(150,70+l*6+(l%5?0:25)),left=()=>map.flat().filter(Boolean).length;
const mask=()=>(run.t<=limit(G.level)?1:0)|(run.lost?0:2)|(left()?0:4);
function win(){
  const l=G.level,m=mask();won={level:l,mask:m};G.score+=200+100*[1,2,4].filter(b=>m&b).length;
  stars[l]=(stars[l]||0)|m;top=Math.max(top,l);hud();if(!G.solo){G.offer=roll();saved={...G,level:l+1}}
  mode='win';pad=null;sfx('win');veil();store();
}
function collect(i){
  const{k,x,y}=items.splice(i,1)[0];let w='';
  if(k==='b')G.bombs=Math.min(6,G.bombs+1);if(k==='r')G.range=Math.min(7,G.range+1);if(k==='s')G.speed=Math.min(5.4,G.speed+.4);if(k==='l')G.lives=Math.min(9,G.lives+1);if(k==='k')G.kick=1;
  if(k==='g'){const n=G.rich?2:1;coins+=n;w='+'+n+' altın!'}
  toast({b:'+1 yumurta',r:'+1 menzil',s:'+1 hız',l:'+1 can',k:'Tekme! Yumurtaya yürü, kaysın',g:w}[k]);if(k==='k')msg=2.6;pts(x,y,k==='g'?500:50);sfx(k==='g'?'coin':'pick');hud();if(k==='g')store();
}
// Civciv: en yakın ödüle, yoksa tavuğun yanına gider
function palStep(dt){
  const p=pal;if(!p)return;
  if(p.x===p.tx&&p.y===p.ty){
    const i=items.findIndex(q=>q.x===p.x&&q.y===p.y);if(i>=0)collect(i);
    const hx=Math.round(hero.x),hy=Math.round(hero.y),seen={[p.x+','+p.y]:null},q=[[p.x,p.y,0]];let hit=null,home=null;
    for(const[x,y,n]of q){if(n&&items.some(i=>i.x===x&&i.y===y)){hit=[x,y];break}if(x===hx&&y===hy)home=[x,y,n];
      for(const[a,b]of DIR){const X=x+a,Y=y+b,k=X+','+Y;if(!(k in seen)&&!wall(X,Y)&&!map[Y][X]){seen[k]=[x,y];q.push([X,Y,n+1])}}}
    let c=hit||(home&&home[2]>1?home:null);if(c){let e;while((e=seen[c[0]+','+c[1]])&&(e[0]!==p.x||e[1]!==p.y))c=e;p.tx=c[0];p.ty=c[1]}
  }
  const m=3.9*dt;p.walk+=dt*12;for(const a of['x','y']){const q=p['t'+a]-p[a];p[a]=Math.abs(q)<=m?p['t'+a]:p[a]+Math.sign(q)*m}
}
// Rüzgâr: önce haber verir, sonra yumurtaları iter
function wind(dt){
  if(chap()!==1)return;
  if(run.wt>0){run.wt-=dt;if(run.wt<1)for(const b of bombs){const[dx,dy]=DIR[run.wd];if(!b.dx&&!b.dy&&!b.twin&&slideOk(b,dx,dy)){b.dx=dx;b.dy=dy}}}
  else if((run.wn-=dt)<=0){run.wd=rnd(4);run.wt=2.4;run.wn=8+Math.random()*4;toast('Rüzgâr '+'→←↓↑'[run.wd]);sfx('wind')}
}
function step(dt){
  T+=dt;if(msg>0)msg-=dt;if(shake>0)shake-=dt;for(const p of pops){p.t-=dt;p.y-=dt*.9}pops=pops.filter(p=>p.t>0);
  const h=hero;
  run.t+=dt;if(comboT>0)comboT-=dt;
  for(const q of items)if(q.k==='g')q.t-=dt;items=items.filter(q=>q.k!=='g'||q.t>0);
  if(foes.length&&run.gold<2&&!h.dead&&(run.next-=dt)<=0)gold();
  wind(dt);palStep(dt);for(const e of embers)e.t-=dt;embers=embers.filter(e=>e.t>0);
  if(h.dead){h.dead-=dt;if(h.dead<=0){h.dead=0;
    if(G.lives<=0){end();return}
    // Başlangıca dön, kısa süre korunmalı
    h.x=h.y=0;went=glide=null;h.inv=3;bombs.length=0}}
  else{
    if(h.inv>0)h.inv-=dt;
    const d=input();if(d){walk(d[0],d[1],dt);went=d;glide=null}else settle(dt);
    for(const b of bombs)if(b.pass&&(Math.abs(h.x-b.x)>=.97||Math.abs(h.y-b.y)>=.97))b.pass=false;
    const cx=Math.round(h.x),cy=Math.round(h.y);
    const i=items.findIndex(q=>q.x===cx&&q.y===cy);
    if(i>=0)collect(i);
    if(door&&!foes.length&&cx===door.x&&cy===door.y){win();return}
  }
  for(const b of[...bombs]){slide(b,dt);b.t-=dt;if(b.t<=0&&bombs.includes(b))burst(b)}
  for(const f of fl)f.t-=dt;fl=fl.filter(f=>f.t>0);
  for(const p of puffs){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=9*dt}puffs=puffs.filter(p=>p.t>0);
  callOut(dt);for(const c of clouds)c.t-=dt;clouds=clouds.filter(c=>c.t>0);
  for(const f of foes){
    foeStep(f,dt);if(f.fz>0||air(f))continue;
    const near=f.k===3?.8:.62;if(!h.dead&&Math.abs(f.x-h.x)<near&&Math.abs(f.y-h.y)<near)hurt();
  }
  const lit=(x,y)=>fl.some(q=>q.t>.12&&Math.abs(q.x-x)<.6&&Math.abs(q.y-y)<.6);
  const n=foes.length;foes=foes.filter(f=>{if((!(lit(f.x,f.y)||embers.some(e=>Math.abs(e.x-f.x)<.6&&Math.abs(e.y-f.y)<.6))||!foeHit(f)))return true;sfx('foe',f.k===3?f.skin:f.k,f.k===3?.6:1.45,.4,(f.x-hero.x)/W);
    // Kombo: peş peşe kovulan her hayvan puanı katlar
    combo=comboT>0?combo+1:1;comboT=.6;const x=Math.min(8,2**(combo-1));pts(f.x,f.y,FOE[f.k].p*x);
    if(combo>2||f.k===3)slow=.35;
    if(combo>1){pops=pops.filter(p=>!p.z);pops.push({x:W/2,y:H/2-1.6,t:1.3,z:1.05,s:(combo===2?'Güzel!':combo===3?'Süper!':'Efsane!')+' x'+x});sfx('combo',combo);buzz(30*combo)}
    if(f.k===3){coins+=2;toast('+2 altın!')}
    return false});
  if(call.length){foes.push(...call);call=[];toast('Yardım çağırdı!')}
  if(foes.length<n){hud();if(!foes.length&&!(toastT==='+2 altın!'&&msg>1.3))toast(door?'Kapı açıldı!':'Kapıyı bul!')}
  if(!h.dead&&lit(h.x,h.y))hurt();
}
function end(){mode='over';if(!G.solo)saved=null;hud();veil();save()}
function hud(){if(!G.solo&&G.score>best)best=G.score;$('pk').hidden=!kicks();$('lives').textContent=Math.max(0,G.lives);$('lvl').textContent=G.level;$('score').textContent=G.score.toLocaleString('tr');$('best').textContent=best.toLocaleString('tr');$('pb').textContent=G.bombs;$('pr').textContent=G.range;$('ps').textContent=Math.round((G.speed-3.4)/.4)+1}
const STAR='M12 2.800l2.900 6 6.500.9-4.700 4.600 1.100 6.500-5.800-3.100-5.800 3.100 1.100-6.500L2.600 9.700l6.500-.9z';
const star=on=>`<svg class="st${on?' on':''}" viewBox="0 0 24 24"><path d="${STAR}"/></svg>`;
const PER=12,count=()=>{let n=0;for(let l=1;l<=top;l++)for(const b of[1,2,4])if(stars[l]&b)n++;return n};
function veil(){
  const solo=!!G.solo,at=(...m)=>m.includes(mode),pages=Math.ceil(top/PER);
  $('veil').hidden=at('play');
  $('again').hidden=!(at('pause')||(at('start')&&saved)||(at('win')&&solo));
  $('again').textContent=at('win')?'Tekrar oyna':'Baştan başla';
  $('sens').hidden=!at('pause');$('sens').textContent='Hassasiyet: '+SENS[sens][0];
  $('cast').hidden=!at('start');$('view').hidden=noGL||!at('start','pause');$('view').textContent='Görüntü: '+(view?'3D':'Sade');$('fields').hidden=at('play','fields','cards','coop','meet','show')||!top||(at('win')&&solo);
  $('vp').hidden=false;$('list').hidden=!at('fields');$('prev').hidden=!at('fields')||page<1;$('next').hidden=!at('fields')||page>=pages-1;
  $('goals').hidden=!at('pause','win');$('goals').className=at('win')?'win':'';
  if(at('pause','win')){const m=mask(),k=left();
    $('goals').innerHTML=[[1,limit(G.level)+' sn içinde',Math.floor(run.t)+' sn oldu'],[2,'Can kaybetme',run.lost?run.lost+' can gitti':'Hepsi tamam'],[4,'Tüm balyalar',k?k+' kaldı':'Hepsi patladı']].map(([b,a,c])=>`<div>${star(m&b)}${a}<span>${c}</span></div>`).join('')}
  if(at('start')){$('vt').textContent='Mısır patlat 3D';$('vp').textContent=saved?`${saved.level}. tarlada kalmıştın.`:'Parmağını sürükle: yürü. Dokun: yumurta bırak ve kaç! Yürürken ikinci parmağınla dokun. Hayvanları kov, balyaların altındaki kapıyı bul.';$('go').textContent=saved?'Devam et':'Başla'}
  if(at('pause')){$('vt').textContent='Mola';{const c=Object.keys(CARDS).filter(k=>CARDS[k].sp&&G[k]).map(k=>CARDS[k].n+(G[k]>1?' x'+G[k]:''));$('vp').textContent=c.length?'Kartların: '+c.join(', '):RULE[chap()]||'İpucu: yürürken ikinci parmağınla dokunup yumurta bırakabilirsin.'};$('go').textContent='Devam et'}
  if(at('win')){$('vt').textContent=won.mask===7?'Kusursuz!':'Tarla tamam!';$('vp').textContent=won.mask===7?'Üç yıldızı da topladın.':solo?'Eksik yıldızlar için yine dene.':'Eksik yıldızlar için Tarlalar\'dan dönebilirsin.';$('go').textContent=solo?'Tarlalara dön':'Kart seç'}
  if(at('fields')){$('vt').textContent='Tarlalar';$('vp').textContent=`${count()} / ${top*3} yıldız (rekora sayılmaz)`;$('go').textContent='Geri';
    $('list').innerHTML=Array.from({length:Math.min(PER,top-page*PER)},(_,i)=>{const l=page*PER+i+1;return`<button data-l="${l}" aria-label="${l}. tarla, ${[1,2,4].filter(b=>stars[l]&b).length} yıldız">${l}<br>${[1,2,4].map(b=>star(stars[l]&b)).join('')}</button>`}).join('')}
  if(at('over')){const r=!solo&&G.score>0&&G.score>=best;$('vt').textContent=r?'Yeni rekor!':solo?'Olmadı':'Oyun bitti';$('vp').textContent=`${G.score.toLocaleString('tr')} puan, ${G.level}. tarla`;$('go').textContent=solo?'Tekrar dene':'Tekrar oyna'}
  $('go').hidden=at('cards');$('cards').hidden=!at('cards','meet');$('show').hidden=!at('show')||is3();$('veil').classList.toggle('show',at('show'));$('hens').hidden=!at('coop');
  $('coop').hidden=!at('start','win','over','pause');$('coop').textContent='Kümes: '+coins+' altın';
  if(at('cards')){$('vt').textContent='Bir kart seç';$('vp').textContent='Bu oyun boyunca senin olur.';
    $('cards').innerHTML=G.offer.map(k=>{const c=CARDS[k];return`<button data-k="${k}"><canvas width="140" height="140"></canvas><b>${c.n}</b><span>${c.d[Math.min(c.d.length-1,c.v?G[k]||0:0)]}</span></button>`}).join('');
    for(const b of $('cards').children)cardArt(b.firstChild.getContext('2d'),b.dataset.k)}
  if(at('meet')){$('vt').textContent=meet.length>1?'Yeni hayvanlar!':'Yeni hayvan!';$('vp').textContent='';$('vp').hidden=true;$('go').textContent='Hazırım';
    $('cards').innerHTML=meet.map(k=>`<div><canvas width="140" height="140"></canvas><b>${FOE[k].n}</b><span>${FOE[k].d}</span></div>`).join('');
    [...$('cards').children].forEach((b,i)=>foeArt(b.firstChild,meet[i]))}
  if(at('show')){const q=HEN();$('vt').textContent=q.n+'!';$('vp').textContent=q.d;$('go').textContent='Tamam'}
  if(at('coop')){$('vt').textContent='Kümes';$('vp').textContent=coopMsg||`${coins} altının var. Altın mısır topla!`;$('go').textContent='Geri';
    $('hens').innerHTML=HENS.map(q=>{const o=owned.includes(q.id);return`<button data-h="${q.id}" class="${hen===q.id?'on':o?'':'no'}"><canvas width="140" height="140"></canvas><b>${q.n}</b><span>${q.d}</span><i>${hen===q.id?'Seçili ▸':o?'Seç':q.c+' altın'}</i></button>`}).join('');
    for(const b of $('hens').children)henArt(b.firstChild,b.dataset.h)}
}
// Kayıt tarlanın o anki hâlini de taşır; son can gittiyse kayıt kalmaz
const pack=()=>G.lives<=0?null:{...G,f:{W,H,map,hid,items,door,foes,run,hero:hero.dead?{x:0,y:0}:{x:hero.x,y:hero.y}}};
const snap=()=>{if((mode==='play'||mode==='pause')&&!G.solo)saved=pack();return{g:saved,best,sound,sens,stars,top,coins,hen,owned,seen,view:noGL||view}};
function save(){store()}
function restore(){
  const{f,...g}=JSON.parse(JSON.stringify(saved));G={...FRESH,...g};build();if(pal&&f&&f.hero)Object.assign(pal,{x:Math.round(f.hero.x),y:Math.round(f.hero.y)},{tx:Math.round(f.hero.x),ty:Math.round(f.hero.y)});
  if(f&&f.map){if(V)V.clear();W=f.W;H=f.H;map=f.map;hid=f.hid;items=f.items;door=f.door;foes=f.foes;if(f.run){run={...run,...f.run}}hero.x=f.hero.x;hero.y=f.hero.y;hero.inv=3;size()}
}
