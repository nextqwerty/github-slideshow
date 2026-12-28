// Her hayvanın tek ve kolay okunan bir huyu var; tehlikeli hareketten önce mutlaka haber verir.
const FOE=[
  {n:'Karga',big:'Dev karga',d:'Ara sıra balyanın üstünden uçar.',p:100,v:1.35},
  {n:'Fare',big:'Dev fare',d:'Yumurtanın yolunu sezer, kaçar. Köşeye sıkıştır!',p:200,v:2.05},
  {n:'Tilki',big:'Dev tilki',d:'Seni düz çizgide görünce "!" der, sonra fırlar.',p:300,v:1.6},
  {n:'Dev',p:1000,v:1.4},
  {n:'Kirpi',big:'Dev kirpi',d:'İlk patlamada top olur. İkinci yumurtayla gider.',p:300,v:1.3},
  {n:'Köstebek',big:'Dev köstebek',d:'Toprağa girer. Toprak kabaran yerden çıkar.',p:300,v:1.25},
  {n:'Tavşan',big:'Dev tavşan',d:'Kayanın ve balyanın üstünden zıplar. Yerdeyken yakala.',p:300,v:1.5},
  {n:'Baykuş',big:'Dev baykuş',d:'Kırmızı işarete süzülür. Konunca dinlenir.',p:400,v:1.5},
  {n:'Kokarca',big:'Dev kokarca',d:'Bulutu seni yavaşlatır, can götürmez.',p:300,v:1.2}];
// Bölüm ilerledikçe yeni hayvanlar; ilk sıradaki o bölümün yıldızı
const pool=l=>l<2?[0]:l<3?[0,1,0]:l<6?[0,2,1,0]:l<8?[4,0,2,1]:l<11?[4,5,2,0,1]:l<13?[6,0,2,4]:l<16?[6,5,4,2,1]:l<18?[7,0,2,6]:l<21?[7,8,2,5,4]:[8,7,6,5,4,2,1,0];
const newFoe=(x,y,k)=>({x,y,tx:x,ty:y,d:rnd(4),k,face:1,v:FOE[k].v+Math.min(.6,G.level*.04)+Math.min(.5,Math.max(0,G.level-5)*.06),rest:1+Math.random()*1.5,next:3+Math.random()*4,cd:1.5});
const bossFoe=(x,y)=>{const q=G.level/5-1,hp=Math.min(6,3+q);return{x,y,tx:x,ty:y,d:0,k:3,skin:[0,4,6,7][q%4],hp,max:hp,inv:0,face:1,v:1.4}};
let clouds=[],seen=[],meet=[],call=[];
// Havada ya da toprağın altında: çarpmaz, vurulmaz
const air=f=>(f.k===5&&f.ug>0&&f.ug<1.8)||(f.k===6&&f.hop>0)||(f.k===7&&f.sw>0);
const open=(x,y)=>!wall(x,y)&&!map[y][x]&&!bombAt(x,y);
const burning=(x,y)=>fl.some(q=>q.x===x&&q.y===y);
const alertAt=f=>pops.push({x:f.x+.5,y:f.y+.1,t:.7,s:'!',a:1});
// Tavuk aynı sırada ve arada engel yoksa yönünü verir
function sees(f){
  if(hero.dead||hero.inv>0)return-1;const hx=Math.round(hero.x),hy=Math.round(hero.y);
  for(let d=0;d<4;d++)for(let i=1;i<=6;i++){const x=f.x+DIR[d][0]*i,y=f.y+DIR[d][1]*i;if(!open(x,y))break;if(x===hx&&y===hy)return d}
  return-1;
}
// Bu kareyi bir yumurta vuracak mı?
const danger=(x,y)=>bombs.some(b=>{
  if(b.x!==x&&b.y!==y)return false;const n=Math.abs(b.x-x)+Math.abs(b.y-y);if(n>G.range)return false;
  const dx=Math.sign(x-b.x),dy=Math.sign(y-b.y);for(let i=1;i<n;i++)if(wall(b.x+dx*i,b.y+dy*i)||map[b.y+dy*i][b.x+dx*i])return false;return true});
const toHen=(x,y)=>Math.abs(x-hero.x)+Math.abs(y-hero.y);
const aim=(f,d,n=1)=>{f.d=d;f.tx=f.x+DIR[d][0]*n;f.ty=f.y+DIR[d][1]*n;if(DIR[d][0])f.face=DIR[d][0]};
function choose(f){
  const big=f.k===3,o=[0,1,2,3].filter(d=>{const x=f.x+DIR[d][0],y=f.y+DIR[d][1];return!wall(x,y)&&(big||!map[y][x])&&!bombAt(x,y)&&!burning(x,y)});
  if(f.k===0&&Math.random()<.22){const c=[0,1,2,3].filter(d=>{const[a,b]=DIR[d],x=f.x+a,y=f.y+b;return!wall(x,y)&&map[y][x]&&open(f.x+2*a,f.y+2*b)&&!burning(f.x+2*a,f.y+2*b)});if(c.length){aim(f,c[rnd(c.length)],2);f.fly=1;return}}
  if(!o.length)return;
  if(f.k===2){
    if(f.dash>0){if(o.includes(f.d)&&f.dash-->1){aim(f,f.d);return}f.dash=0;f.cd=3}
    else if(!(f.cd>0)){const d=sees(f);if(d>=0){f.d=d;if(DIR[d][0])f.face=DIR[d][0];f.tel=.55;f.dash=6;alertAt(f);sfx('foe',2,1.15,.34);return}}
  }
  let c=o;
  if(f.k===1&&Math.random()<.7){const s=o.filter(d=>!danger(f.x+DIR[d][0],f.y+DIR[d][1]));if(s.length){c=s;if(danger(f.x,f.y)){aim(f,s[rnd(s.length)]);return}}else if(!danger(f.x,f.y))return}
  const n=c.filter(d=>d!==(f.d^1));if(n.length)c=n;
  let d=c.includes(f.d)&&Math.random()<(f.k===1?.45:.75)?f.d:c[rnd(c.length)];
  const hunt=f.k===2?.55:big?.6:f.k===8?.35:0;if(Math.random()<hunt)d=o.reduce((a,b)=>toHen(f.x+DIR[b][0],f.y+DIR[b][1])<toHen(f.x+DIR[a][0],f.y+DIR[a][1])?b:a);
  aim(f,d);
}
function foeStep(f,dt){
  if(f.fz>0){f.fz-=dt;if(f.inv>0)f.inv-=dt;return}
  if(f.inv>0)f.inv-=dt;if(f.ball>0)f.ball-=dt;if(f.cd>0)f.cd-=dt;
  if(f.tel>0){f.tel-=dt;if(f.tel<=0)choose(f);return}
  const still=f.x===f.tx&&f.y===f.ty;
  if(f.k===5){ // köstebek: batar, işaret verir, çıkar
    if(f.ug>0){const w=f.ug;f.ug-=dt;if(w>1.8&&f.ug<=1.8){if(open(f.mx,f.my)){f.x=f.tx=f.mx;f.y=f.ty=f.my}else{f.mx=f.x;f.my=f.y}}
      if(f.ug<=0){f.ug=0;f.next=5+Math.random()*3;sfx('foe',5,1.2,.25)}return}
    f.next-=dt;if(f.next<=0&&still){const c=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=toHen(x,y);if(d>=3&&d<=7&&open(x,y)&&!foes.some(q=>q!==f&&Math.abs(q.x-x)+Math.abs(q.y-y)<1))c.push([x,y])}
      if(c.length){[f.mx,f.my]=c[rnd(c.length)];f.ug=2.5;sfx('dig');return}f.next=2}
  }
  if(f.k===6){ // tavşan: çömelir, iki kare zıplar
    if(f.hop>0){f.hop-=dt;const k=1-Math.max(0,f.hop)/.42;f.x=f.sx+(f.tx-f.sx)*k;f.y=f.sy+(f.ty-f.sy)*k;if(f.hop<=0){f.hop=0;f.x=f.tx;f.y=f.ty;f.rest=.7+Math.random()*.5}return}
    f.rest-=dt;
    if(!f.mk&&f.rest<.45){const o=[];for(let d=0;d<4;d++)for(const n of[2,1]){const x=f.x+DIR[d][0]*n,y=f.y+DIR[d][1]*n;if(open(x,y)&&!burning(x,y)){o.push([x,y,d]);break}}
      if(!o.length){f.rest=.8;return}let q=o[rnd(o.length)];if(Math.random()<.4)q=o.reduce((a,b)=>toHen(b[0],b[1])<toHen(a[0],a[1])?b:a);
      f.mk=1;[f.mx,f.my,f.d]=q;if(DIR[f.d][0])f.face=DIR[f.d][0]}
    if(f.rest<=0){f.mk=0;if(!open(f.mx,f.my)){f.rest=.6;return}f.sx=f.x;f.sy=f.y;f.tx=f.mx;f.ty=f.my;f.hop=.42;if(toHen(f.x,f.y)<6)sfx('foe',6,1,.12)}return}
  if(f.k===7){ // baykuş: işaretler, süzülür, dinlenir
    if(f.sw>0){f.sw-=dt;const k=1-Math.max(0,f.sw)/f.sd;f.x=f.sx+(f.mx-f.sx)*k;f.y=f.sy+(f.my-f.sy)*k;if(f.sw<=0){f.sw=0;f.mk=0;f.x=f.tx=f.mx;f.y=f.ty=f.my;f.rest=3+Math.random()*1.5}return}
    f.rest-=dt;if(!f.mk&&f.rest<1.1){if(hero.dead||hero.inv>0||foes.some(q=>q!==f&&q.k===7&&q.mk)){f.rest=1.6;return}f.mk=1;f.mx=Math.round(hero.x);f.my=Math.round(hero.y);sfx('foe',7,1,.36)}
    if(f.rest<=0){f.sx=f.x;f.sy=f.y;if(f.mx!==f.x)f.face=Math.sign(f.mx-f.x);f.sd=f.sw=Math.max(.35,Math.hypot(f.mx-f.x,f.my-f.y)/6.5)}return}
  if(f.k===8&&(f.next-=dt)<=0&&still){ // kokarca: bulut bırakır
    f.next=4+Math.random()*2;for(const[a,b]of[[0,0],...DIR]){const x=f.x+a,y=f.y+b;if(!wall(x,y)&&!map[y][x])clouds.push({x,y,t:4})}sfx('puff');sfx('foe',8,1,.22)}
  const dx=f.tx-f.x,dy=f.ty-f.y,l=Math.abs(dx)+Math.abs(dy);
  if(!f.fly&&l>.5&&bombAt(f.tx,f.ty)){f.tx-=DIR[f.d][0];f.ty-=DIR[f.d][1];f.d^=1;f.dash=0;return}
  const run=f.fly?1.8:f.ball>0?1.6:f.k===1&&danger(Math.round(f.x),Math.round(f.y))?1.35:1,m=(f.dash>0?Math.min(4.4,f.v*2.2):f.v*run)*dt;
  if(l<=m){f.x=f.tx;f.y=f.ty;f.fly=0;choose(f)}else{f.x+=Math.sign(dx)*m;f.y+=Math.sign(dy)*m}
}
// Patlama değdi: gerçekten gitti mi?
function foeHit(f){
  if(f.inv>0||air(f))return false;
  if(f.k===4&&!f.hit){f.hit=1;f.inv=.95;f.ball=3.5;pts(f.x,f.y,50);sfx('foe',4,.8,.4);return false}
  if(f.k===3&&--f.hp>0){f.inv=1.2;f.v+=.25;pts(f.x,f.y,200);hud();shake=.4;slow=.3;sfx('boss',f.skin);buzz(60);
    if((f.calls=(f.calls||0)+1)<=2){const c=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(open(x,y)&&toHen(x,y)>=4&&!burning(x,y))c.push([x,y]);if(c.length){const[x,y]=c.sort((a,b)=>Math.hypot(a[0]-f.x,a[1]-f.y)-Math.hypot(b[0]-f.x,b[1]-f.y))[Math.min(c.length-1,rnd(4))];call.push(newFoe(x,y,f.skin))}}
    return false}
  return true;
}
