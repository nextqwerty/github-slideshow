// Çizimler: 1 birim = 1 kare
const C=$('cv').getContext('2d'),bg=document.createElement('canvas');
// OL 1: koyu kontur geçişi, 2: renk geçişi
const fin=(g,f)=>{if(OL===1){g.strokeStyle='#33200f';g.lineWidth=.1;g.lineJoin='round';g.stroke()}else{g.fillStyle=f;g.fill()}};
const inked=f=>{OL=1;f();OL=2;f();OL=0};
const sh=(g,x,y,a,b)=>{if(OL!==2){g.fillStyle='rgba(30,35,25,.3)';g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()}};
const el=(g,x,y,a,b,f,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,7);fin(g,f)};
const poly=(g,f,...p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();fin(g,f)};
const rr=(g,x,y,w,h,r,f)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);fin(g,f)};
// Her tarlanın kendi mevsimi var
const TH=[
 {bg:'#1f6238',dk:'#113c21',a:'#a9d852',b:'#99ca45',t:'#78ab31',f:['#fff','#ffd9e6','#ffe14a'],r:['#7c7f8c','#aeb2bd','#d3d6dd'],moss:'#7fb135'},
 {bg:'#96431c',dk:'#5c270f',a:'#ecc063',b:'#e2b052',t:'#c78f33',f:['#e2582b','#c23a1c','#f08a24'],r:['#7b6a62','#a99589','#cdbcb0'],moss:'#d9772b'},
 {bg:'#2d6388',dk:'#173c56',a:'#eef5f9',b:'#dfebf2',t:'#bcd0dc',f:['#fff','#cfe2ee','#fff'],r:['#6d7a8c','#98a6b8','#c3cedb'],moss:'#fff'},
 {bg:'#4a3a78',dk:'#2b2050',a:'#7fae7a',b:'#71a06e',t:'#578656',f:['#ffe98a','#fff6c4','#c9b8ff'],r:['#565478','#7f7da6','#a9a8cc'],moss:'#5d8c5c'}];
function ground(){
  const t=TH[chap()],q=(x,y,n)=>((x*73+y*151+G.level*37)*2654435761>>>0)%n;
  bg.width=S*W*dpr;bg.height=S*H*dpr;const g=bg.getContext('2d');g.scale(S*dpr,S*dpr);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    g.fillStyle=(x+y)%2?t.a:t.b;g.fillRect(x,y,1.02,1.02);
    const k=q(x,y,7);
    if(k<3){g.strokeStyle=t.t;g.lineWidth=.05;g.lineCap='round';g.beginPath();for(const[a,l]of[[-.09,-.06],[0,0],[.09,.06]]){g.moveTo(x+.3+k*.2+a*.6,y+.75);g.lineTo(x+.3+k*.2+a+l,y+.57)}g.stroke()}
    if(k===3||k===4){const X=x+.3+k*.08,Y=y+.35+(k-3)*.3,c=t.f[q(y,x,3)];for(let i=0;i<5;i++)el(g,X+Math.cos(i*1.257)*.075,Y+Math.sin(i*1.257)*.075,.055,.055,c);el(g,X,Y,.045,.045,'#f2a51f')}
    if(k===5){el(g,x+.65,y+.3,.06,.045,t.t);el(g,x+.74,y+.36,.04,.03,t.t)}
  }
  for(const k in run.ice||{}){const[x,y]=k.split(',').map(Number);rr(g,x+.03,y+.03,.94,.94,.16,'#8fd3f2');g.strokeStyle='#e8f8ff';g.lineWidth=.05;g.lineCap='round';g.beginPath();g.moveTo(x+.2,y+.45);g.lineTo(x+.45,y+.2);g.moveTo(x+.5,y+.75);g.lineTo(x+.78,y+.47);g.stroke()}
  // çitin gölgesi
  let l=g.createLinearGradient(0,0,0,.5);l.addColorStop(0,'rgba(30,35,25,.32)');l.addColorStop(1,'rgba(30,35,25,0)');g.fillStyle=l;g.fillRect(0,0,W,.5);
  l=g.createLinearGradient(0,0,.4,0);l.addColorStop(0,'rgba(30,35,25,.25)');l.addColorStop(1,'rgba(30,35,25,0)');g.fillStyle=l;g.fillRect(0,0,.4,H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(wall(x,y)){ // kaya
      sh(g,x+.56,y+.84,.52,.17);
      inked(()=>rr(g,x+.06,y+.05,.88,.84,[.36,.3,.2,.24],t.r[0]));rr(g,x+.06,y+.05,.88,.62,[.36,.3,.26,.3],t.r[1]);
      el(g,x+.36,y+.22,.2,.09,t.r[2],-.25);g.strokeStyle=t.r[0];g.lineWidth=.04;g.beginPath();g.moveTo(x+.62,y+.3);g.lineTo(x+.7,y+.42);g.lineTo(x+.66,y+.54);g.stroke();
      if(q(x,y,3)<2||t.moss==='#fff'){el(g,x+.3,y+.15,.24,.1,t.moss,-.3);el(g,x+.55,y+.12,.2,.08,t.moss,.1);el(g,x+.17,y+.27,.09,.1,t.moss)}
    }else if(map[y][x]){ // saman balyası
      sh(g,x+.55,y+.88,.5,.13);
      inked(()=>rr(g,x+.06,y+.04,.88,.87,.14,'#bd7c20'));rr(g,x+.06,y+.04,.88,.64,.14,'#f0bd4a');rr(g,x+.11,y+.07,.78,.1,.05,'#ffdc85');
      g.lineCap='round';g.lineWidth=.04;g.strokeStyle='#cf9128';g.beginPath();for(const[a,b,w]of[[.13,.26,.12],[.42,.24,.14],[.74,.3,.12],[.4,.4,.16],[.13,.5,.1],[.76,.52,.1],[.44,.57,.12]]){g.moveTo(x+a,y+b);g.lineTo(x+a+w,y+b+.02)}g.stroke();
      g.strokeStyle='#95591a';g.beginPath();for(const a of[.14,.45,.78]){g.moveTo(x+a,y+.79);g.lineTo(x+a+.09,y+.8)}g.stroke();
      for(const a of[.27,.65]){g.fillStyle='#c23a28';g.fillRect(x+a,y+.04,.08,.64);g.fillStyle='#8f2517';g.fillRect(x+a,y+.68,.08,.22)}
      if(t.moss==='#fff'){rr(g,x+.07,y+.02,.86,.16,.08,'#fff');el(g,x+.3,y+.19,.12,.06,'#fff');el(g,x+.7,y+.18,.14,.06,'#fff')}
    }
  }
  dirty=false;
}
function cob(g,x,y,k,hot){inked(()=>cob0(g,x,y,k,hot))}
function cob0(g,x,y,k,hot){
  g.save();g.translate(x,y);g.scale(k,k);
  sh(g,0,.36,.3,.08);
  el(g,0,-.04,.24,.36,hot?'#ff8a3c':'#ffd23b');if(OL===2)el(g,-.09,-.16,.06,.15,hot?'#ffc08a':'#ffeb9c',.15);
  if(OL===2)g.fillStyle=hot?'#e35a1c':'#e6a512';if(OL===2)for(let r=-3;r<4;r++)for(let c=-1;c<2;c++)g.fillRect(c*.13-.03+(r&1?.03:0),r*.09-.06,.055,.045);
  el(g,-.17,.16,.12,.26,'#4f9a35',.35);el(g,.17,.16,.12,.26,'#3c8029',-.35);g.restore();
}
function egg(g,x,y,k,hot){inked(()=>{g.save();g.translate(x,y);g.scale(k,k);sh(g,0,.34,.27,.08);
  g.beginPath();g.moveTo(0,-.38);g.bezierCurveTo(.2,-.38,.3,-.06,.3,.08);g.bezierCurveTo(.3,.45,-.3,.45,-.3,.08);g.bezierCurveTo(-.3,-.06,-.2,-.38,0,-.38);fin(g,hot?'#ff8a4a':'#f6d3a4');
  if(OL===2){el(g,-.1,-.12,.06,.12,hot?'#ffc39a':'#fff0d8',.25);for(const[a,b]of[[.1,-.1],[.17,.12],[-.02,.05],[-.17,.18],[.05,.24]])el(g,a,b,.025,.025,hot?'#c2410c':'#b9783e')}g.restore()})}
function pop(g,x,y,r,a){g.save();g.translate(x,y);g.rotate(a);el(g,-.12*r,.05*r,.17*r,.14*r,'#fff6e6');el(g,.13*r,.05*r,.16*r,.14*r,'#ffffff');el(g,0,-.09*r,.18*r,.15*r,'#ffffff');el(g,.01*r,0,.1*r,.1*r,'#ffb81c');g.restore()}
const eyes=(g,x,y,d,f)=>{if(T%3.1<.13&&OL===2){g.strokeStyle='#33200f';g.lineWidth=.04;g.beginPath();for(const s of[-1,1]){g.moveTo(x+s*d-.05,y);g.lineTo(x+s*d+.05,y)}g.stroke();return}for(const s of[-1,1]){el(g,x+s*d+f*.04,y,.07,.085,'#fff');el(g,x+s*d+f*.065,y+.01,.036,.05,'#1d1512')}};
function chick(g,h){inked(()=>chick0(g,h))}
function chick0(g,h){
  g.save();g.translate(h.x+.5,h.y+.5);
  if(h.dead){g.rotate((1.1-h.dead)*7);const k=Math.max(.05,h.dead/1.1);g.scale(k,k)}
  const b=Math.sin(h.walk)*.035,f=h.face;
  sh(g,0,.4,.28,.07);
  g.fillStyle='#ef7d1a';g.fillRect(-.15,.3+b,.07,.12);g.fillRect(.08,.3-b,.07,.12);
  const q=HEN();el(g,-f*.3,-.02,.09,.19,q.t,-f*.6);el(g,-f*.36,.08,.08,.17,q.u,-f*1);
  if(q.id==='tavuk'||q.id==='horoz'){const z=q.id==='horoz'?1.25:1;for(const[a,b,r]of[[.14,-.36,.075],[.04,-.4,.09],[-.07,-.36,.075]])el(g,f*a,b,r*z,r*1.15*z,'#e2382a')}
  el(g,0,.12,.33,.27,q.b);el(g,f*.05,-.13,.22,.21,q.b);el(g,-f*.12,.14,.16,.14,q.w,f*.3);
  if(q.id==='ninja'){rr(g,f*.05-.22,-.32,.44,.1,.04,'#23263a')}
  if(q.id==='korsan'){poly(g,'#23263a',[f*.05-.3,-.24],[f*.05,-.52],[f*.05+.3,-.24]);el(g,f*.05,-.33,.05,.05,'#fff')}
  el(g,f*.2,.06,.045,.075,'#e2382a');eyes(g,f*.09,-.14,.1,f);if(q.id==='korsan')el(g,f*.09-f*.1+f*.05,-.14,.075,.085,'#23263a');poly(g,'#f59a1c',[f*.18,-.09],[f*.42,-.03],[f*.18,.03]);
  if(q.id==='astronot'&&OL===2){g.globalAlpha=.32;el(g,f*.05,-.13,.33,.32,'#8fd0ff');g.globalAlpha=1;g.strokeStyle='#fff';g.lineWidth=.03;g.beginPath();g.arc(f*.05,-.13,.32,0,7);g.stroke()}
  g.restore();
}
function foe(g,f){
  if(f.k!==3){
    if(f.k===5&&air(f))return;const k=f.hop>0?1-f.hop/.42:0,z=f.fly?.45:f.k===7&&f.sw>0?.5:Math.sin(k*Math.PI)*.8,sink=f.k===5&&f.ug>0?Math.min(1,(2.5-f.ug)/.7):0;
    if(z){g.fillStyle='rgba(30,35,25,.3)';g.beginPath();g.ellipse(f.x+.5,f.y+.9,.24,.07,0,0,7);g.fill()}
    const jit=f.tel>0?Math.sin(T*60)*.05:0,q={...f,x:f.x+jit,y:f.y-z};if(sink){g.save();g.translate(f.x+.5,f.y+.9);g.scale(1,1-sink*.9);inked(()=>foe0(g,{...q,x:-.5,y:-.9}));g.restore()}else inked(()=>foe0(g,q));return}
  if(f.inv>0&&Math.sin(T*30)>.3)return;
  g.save();g.translate(f.x+.5,f.y+.42);g.scale(1.75,1.75);inked(()=>foe0(g,{...f,k:f.skin,x:-.5,y:-.5}));g.restore();
  const w=f.max*.24,x=Math.max(w/2+.1,Math.min(W-w/2-.1,f.x+.5)),y=Math.max(.2,f.y-.5);
  for(let i=0;i<f.max;i++)inked(()=>el(g,x-w/2+.12+i*.24,y,.09,.09,i<f.hp?'#ff5a42':'#6b5a4a'));
}
function foe0(g,f){
  g.save();g.translate(f.x+.5,f.y+.5);const s=f.face,w=Math.sin(T*10+f.v*9);
  sh(g,0,.4,.28,.07);
  if(f.k===0){g.translate(0,w*.03);poly(g,'#1f2233',[-s*.2,.1],[-s*.46,.28],[-s*.16,.28]);el(g,0,.06,.31,.32,'#3a3f5c');el(g,-s*.12,.1,.15,.22+w*.05,'#262a40',s*.4);
    poly(g,'#3a3f5c',[-.1,-.22],[0,-.42],[.1,-.2]);eyes(g,s*.07,-.04,.1,s);poly(g,'#f2a51f',[s*.16,.03],[s*.45,.1],[s*.16,.17])}
  else if(f.k===1){g.strokeStyle='#d98d8d';g.lineWidth=.05;g.beginPath();g.moveTo(-s*.25,.25);g.quadraticCurveTo(-s*.5,.3+w*.06,-s*.44,0);g.stroke();
    el(g,-.2,-.2,.15,.15,'#8d8796');el(g,.2,-.2,.15,.15,'#8d8796');el(g,-.2,-.2,.08,.08,'#eeb0b0');el(g,.2,-.2,.08,.08,'#eeb0b0');
    el(g,0,.1,.31,.28,'#aba5b5');el(g,s*.06,.2,.16,.13,'#dcd8e2');eyes(g,s*.06,.02,.11,s);el(g,s*.2,.15,.05,.04,'#d65f6b')}
  else if(f.k===4){if(f.ball>0){g.rotate(T*12*s);for(let i=0;i<12;i++){const a=i*Math.PI/6;poly(g,'#5f3d22',[Math.cos(a-.2)*.26,Math.sin(a-.2)*.26],[Math.cos(a)*.42,Math.sin(a)*.42],[Math.cos(a+.2)*.26,Math.sin(a+.2)*.26])}el(g,0,0,.3,.3,'#8a5a36')}
    else{for(let i=0;i<9;i++){const a=Math.PI*(.95+i*.115)-s*.35;poly(g,'#5f3d22',[Math.cos(a-.18)*.28,.08+Math.sin(a-.18)*.28],[Math.cos(a)*.46,.08+Math.sin(a)*.46],[Math.cos(a+.18)*.28,.08+Math.sin(a+.18)*.28])}el(g,0,.1,.32,.28,'#8a5a36');el(g,s*.11,.15,.21,.18,'#f6ddb4');eyes(g,s*.1,.07,.09,s);el(g,s*.31,.17,.055,.05,'#1d1512')}}
  else if(f.k===5){el(g,-.27,.25,.11,.07,'#ffa9b4',.4);el(g,.27,.25,.11,.07,'#ffa9b4',-.4);el(g,0,.06,.3,.33,'#6a5d78');el(g,0,.2,.18,.15,'#9a8cab');eyes(g,0,-.03,.1,s);el(g,s*.04,.09,.085,.065,'#ff8d9d');poly(g,'#ffc21f',[-.27,-.14],[-.2,-.36],[.2,-.36],[.27,-.14]);el(g,0,-.27,.06,.06,'#fff8d0')}
  else if(f.k===6){if(f.mk)g.scale(1.08,.88);el(g,-.11,-.32,.075,.2,'#e6d8c6',-.12);el(g,.11,-.32,.075,.2,'#e6d8c6',.12);el(g,-.11,-.31,.035,.13,'#ffb4be',-.12);el(g,.11,-.31,.035,.13,'#ffb4be',.12);el(g,-s*.28,.2,.09,.09,'#fff');el(g,0,.1,.29,.28,'#f1e7da');eyes(g,s*.04,.02,.11,s);el(g,s*.06,.13,.045,.035,'#ff8d9d');rr(g,s*.06-.045,.17,.09,.08,.01,'#fff')}
  else if(f.k===7){const u=f.sw>0?Math.sin(T*22)*.12:0;el(g,-.3,.08-u,.1,.24,'#6b4d30',.25+(f.sw>0?.7:0));el(g,.3,.08-u,.1,.24,'#6b4d30',-.25-(f.sw>0?.7:0));poly(g,'#6b4d30',[-.28,-.12],[-.27,-.42],[-.06,-.26]);poly(g,'#6b4d30',[.28,-.12],[.27,-.42],[.06,-.26]);el(g,0,.05,.31,.33,'#8f6a45');el(g,0,.18,.18,.17,'#ead4ab');el(g,-.12,-.07,.13,.13,'#f6e7c8');el(g,.12,-.07,.13,.13,'#f6e7c8');eyes(g,0,-.07,.12,s);poly(g,'#f2a51f',[-.05,.02],[.05,.02],[0,.12])}
  else if(f.k===8){el(g,-s*.32,-.1,.15,.32,'#2a2733',-s*(.3+w*.08));el(g,-s*.33,-.14,.06,.25,'#fff',-s*(.3+w*.08));el(g,0,.1,.31,.28,'#34303f');el(g,-s*.03,-.1,.07,.1,'#fff');eyes(g,s*.08,.04,.11,s);el(g,s*.08,.17,.13,.09,'#fff');el(g,s*.12,.14,.05,.04,'#ff8d9d')}
  else{el(g,-s*.32,.2,.17,.1,'#d9601d',-s*(.6+w*.15));el(g,-s*.42,.13,.07,.06,'#fff');
    poly(g,'#b34812',[-.3,-.05],[-.26,-.43],[-.04,-.2]);poly(g,'#b34812',[.3,-.05],[.26,-.43],[.04,-.2]);
    el(g,0,.07,.32,.3,'#ee7426');poly(g,'#fff4e2',[-.2,.14],[.2,.14],[0,.38]);eyes(g,0,.02,.13,s);el(g,0,.2,.055,.045,'#1d1512')}
  g.restore();
}
// Yer işaretleri: nereye ineceğini ya da çıkacağını önceden gösterir
function marks(fn){for(const f of foes)if(f.k===5&&f.ug>0&&f.ug<1.8)fn(f.mx,f.my,5,0);else if(f.k>=6&&f.mk&&!(f.fz>0))fn(f.mx,f.my,f.k,Math.max(0,Math.min(1,f.sw>0?0:f.rest)))}
// Sade görünümde açılış gösterisi
function show2(){
  const c=$('show'),g=c.getContext('2d'),t=showT,id=hen;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,600,440);g.translate(300,250);
  g.fillStyle=TH[0].bg;for(let i=0;i<12;i++){g.fillStyle=i%2?'rgba(255,225,74,.32)':'rgba(255,248,227,.14)';g.beginPath();g.moveTo(0,0);g.arc(0,0,280,i*Math.PI/6+t*.3,(i+1)*Math.PI/6+t*.3);g.fill()}
  const one=(x,y,r,sx=1,sy=1,al=1)=>{g.save();g.globalAlpha=al;g.translate(x,y);g.rotate(r);g.scale(230*sx,230*sy);chick(g,{x:-.5,y:-.5,walk:t*10,face:1});g.restore()};
  if(id==='ninja'){const k=t%2.2;if(k>.25&&k<.95){const q=(k-.25)/.7;for(let i=3;i;i--)one(-40*i,-Math.sin(Math.max(0,q-i*.08)*Math.PI)*110,(q-i*.08)*6.28,1,1,.18);one(0,-Math.sin(q*Math.PI)*110,q*6.28)}else one(k>1.3&&k<1.8?Math.sin(k*30)*40:0,0,0,k<.25?1.1:1,k<.25?.8:1)}
  else if(id==='horoz'){const k=t%2.6,u=k>.35&&k<1.7;one(0,u?-14:8,u?-.3+Math.sin(t*30)*.02:0,u?.95:1.08,u?1.15:.9)}
  else if(id==='korsan'){one(Math.sin(t*2.5)*60,-Math.abs(Math.sin(t*5))*30,Math.sin(t*5)*.2);for(let i=0;i<9;i++)el(g,Math.sin(i*9)*230,((t*160+i*77)%420)-230,13,13,'#ffd23b')}
  else if(id==='astronot'){for(let i=0;i<16;i++)el(g,Math.sin(i*7)*270,Math.cos(i*5)*190,4+Math.sin(t*4+i)*2,4+Math.sin(t*4+i)*2,'#fff');one(Math.sin(t)*50,-30+Math.sin(t*1.6)*30,Math.sin(t*.9)*.7)}
  else one(0,-Math.abs(Math.sin(t*6))*30,Math.sin(t*6)*.12);
}
function item(g,q){
  if(q.k==='g'){if(q.t<2.5&&Math.sin(q.t*18)>.35)return;const x=q.x+.5,y=q.y+.5;
    g.globalAlpha=.45+.2*Math.sin(T*7);el(g,x,y,.6,.6,'#fff3a0');g.globalAlpha=1;
    g.lineWidth=.09;g.lineCap='round';g.strokeStyle='#e8452f';g.beginPath();g.arc(x,y,.5,-Math.PI/2,-Math.PI/2+Math.PI*2*q.t/(q.m||8));g.stroke();
    cob(g,x,y-.02+Math.sin(T*6)*.04,.95);
    for(let i=0;i<3;i++){const a=T*2+i*2.1,X=x+Math.cos(a)*.4,Y=y+Math.sin(a)*.4;poly(g,'#fff',[X,Y-.11],[X+.03,Y],[X,Y+.11],[X-.03,Y]);poly(g,'#fff',[X-.11,Y],[X,Y-.03],[X+.11,Y],[X,Y+.03])}
    return}
  const y=q.y+.5+Math.sin(T*4+q.x)*.03,x=q.x+.5;sh(g,x,q.y+.88,.26,.06);
  rr(g,x-.36,y-.36,.72,.72,.2,'#fff');rr(g,x-.31,y-.31,.62,.62,.16,{b:'#2f9e60',r:'#e8452f',s:'#2b7fd0',l:'#ffd0d6',k:'#8a55c7'}[q.k]);
  if(q.k==='k'){rr(g,x-.17,y-.23,.2,.36,.05,'#ffd23b');rr(g,x-.17,y+.02,.4,.16,.07,'#ffd23b');rr(g,x-.19,y+.17,.44,.07,.03,'#fff')}
  if(q.k==='b')egg(g,x,y,.68);if(q.k==='r'){pop(g,x,y,.95,0)}
  if(q.k==='s')poly(g,'#ffe14a',[x+.06,y-.26],[x-.17,y+.05],[x-.02,y+.05],[x-.07,y+.27],[x+.17,y-.07],[x+.02,y-.07]);
  if(q.k==='l'){el(g,x-.09,y-.05,.11,.11,'#e8452f');el(g,x+.09,y-.05,.11,.11,'#e8452f');poly(g,'#e8452f',[x-.19,y],[x+.19,y],[x,y+.22])}
}
function gate(g,q){inked(()=>rr(g,q.x+.08,q.y+.08,.84,.86,.1,'#7a4a20'));gate0(g,q)}
function gate0(g,q){
  const o=!foes.length,x=q.x,y=q.y;if(o){g.globalAlpha=.4+.25*Math.sin(T*6);el(g,x+.5,y+.5,.62,.62,'#fff7b0');g.globalAlpha=1}
  rr(g,x+.08,y+.08,.84,.86,.1,'#7a4a20');rr(g,x+.18,y+.18,.64,.76,.05,o?'#1d3a24':'#b9783a');
  if(o)poly(g,'#ffd23b',[x+.32,y+.42],[x+.52,y+.42],[x+.52,y+.28],[x+.74,y+.55],[x+.52,y+.82],[x+.52,y+.68],[x+.32,y+.68]);
  else{g.fillStyle='#7a4a20';g.fillRect(x+.38,y+.18,.04,.76);g.fillRect(x+.58,y+.18,.04,.76);rr(g,x+.36,y+.46,.28,.24,.05,'#ffd23b');el(g,x+.5,y+.57,.04,.05,'#3a2a10')}
}
// Gece: tavuğun, yumurtaların, altının ve açık kapının çevresi aydınlık; hayvanların gözleri parlar
const dark=()=>chap()===3&&mode!=='start'&&mode!=='fields',nc=document.createElement('canvas');
function night(g,at,u,X,Y,w,h){
  const k=u===1?14:.35;nc.width=Math.ceil(w*k);nc.height=Math.ceil(h*k);const n=nc.getContext('2d');n.setTransform(k,0,0,k,-X*k,-Y*k);
  n.fillStyle='rgba(8,9,34,.8)';n.fillRect(X,Y,w,h);n.globalCompositeOperation='destination-out';
  const hole=(x,y,r,a=1)=>{const[p,q]=at(x+.5,y+.5),l=n.createRadialGradient(p,q,0,p,q,r*u);l.addColorStop(0,`rgba(0,0,0,${a})`);l.addColorStop(.6,`rgba(0,0,0,${a*.9})`);l.addColorStop(1,'rgba(0,0,0,0)');n.fillStyle=l;n.fillRect(p-r*u,q-r*u,2*r*u,2*r*u)};
  hole(hero.x,hero.y,3.9);for(const b of bombs)hole(b.x+b.ox,b.y+b.oy,1.6,.8);for(const f of fl)hole(f.x,f.y,1.8,Math.min(1,f.t*4));for(const e of embers)hole(e.x,e.y,1.2,.7*Math.min(1,e.t));for(const q of items)hole(q.x,q.y,q.k==='g'?1.8:1.1,.8);if(door)hole(door.x,door.y,foes.length?1.1:2,.9);
  if(!foes.length&&!door)for(const k in hid)if(hid[k]==='door'){const[x,y]=k.split(',').map(Number);hole(x,y,1.7,.9)}
  g.imageSmoothingEnabled=true;g.globalAlpha=1;g.drawImage(nc,X,Y,w,h);
  marks((x,y,k)=>{if(k!==7)return;const[p,q]=at(x+.5,y+.5);g.globalAlpha=.6+.4*Math.sin(T*16);g.strokeStyle='#ff4a35';g.lineWidth=.08*u;g.beginPath();g.arc(p,q,.45*u,0,7);g.stroke();g.globalAlpha=1});
  for(const f of foes){const d=Math.hypot(f.x-hero.x,f.y-hero.y);if(d<3||f.k===5&&air(f))continue;const[p,q]=at(f.x+.5,f.y+.3),z=f.k===3?1.8:1;g.globalAlpha=Math.min(1,d-3);g.fillStyle=['#ffe04a','#ff9ab0','#ff9a3a','#ff4a35','#ffd9a0','#ff9ab0','#ffd0d8','#fff27a','#c8ff7a'][f.k];for(const i of[-1,1]){g.beginPath();g.arc(p+i*.13*u*z,q,.07*u*z,0,7);g.fill()}}
  g.globalAlpha=1;
}
// Yaprak, kar ve ateşböceği: ortak hareket hesabı
let ambT=0,ambX=0,ambY=0,ambL=0;
function ambient(now){const d=Math.min(.1,(now-ambL)/1000);ambL=now;ambT+=d;const c=chap(),g=c===1&&run.wt>0&&mode==='play';const[dx,dy]=g?DIR[run.wd]:[0,0];ambX+=d*((c===1?.35:c===2?.25:0)+dx*9);ambY+=d*((c===1?.3:c===2?.5:0)+dy*9);return c===1?46:c===2?70:26}
const mod=(a,b)=>(a%b+b)%b;
function amb(i){const c=chap(),a=mod(i*7.137,1),b=mod(i*3.713+.31,1),w=W+3,h=H+3;
  if(c===3)return[a*W+Math.sin(ambT*.5+i)*1.2,b*H+Math.cos(ambT*.4+i*2)*1.2,.7+.3*Math.sin(ambT+i),Math.max(0,Math.sin(ambT*1.7+i*2.4))];
  const v=mod(i*.618,1),t=mod(ambT*(.16+v*.1)+a,1);return[mod(a*w+ambX*(.8+v*.5)+Math.sin(ambT+i)*.3,w)-1.5,mod(b*h+ambY*(.8+v*.5),h)-1.5,2.6*(1-t),Math.min(1,t*6,(1-t)*6)]}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function render(now){
  if(!map)return;if(mode==='show'&&!is3()){show2();return}if(is3()){V.frame(now||performance.now());return}if(dirty)ground();const g=C;
  const q=shake>0&&!calm?shake*S*dpr*.35:0,ox=Math.sin(T*90)*q,oy=Math.cos(T*77)*q;
  g.setTransform(1,0,0,1,0,0);g.drawImage(bg,ox,oy);g.setTransform(S*dpr,0,0,S*dpr,ox,oy);
  if(!foes.length&&!door)for(const k in hid)if(hid[k]==='door'){const[x,y]=k.split(',').map(Number);g.globalAlpha=.25+.25*Math.sin(T*6);rr(g,x+.05,y+.06,.9,.86,.12,'#fffbd0');g.globalAlpha=1}
  if(door)gate(g,door);items.forEach(q=>item(g,q));
  for(const b of bombs)egg(g,b.x+b.ox+.5,b.y+b.oy+.5,1+.09*Math.sin((2.3-b.t)*(b.t<.8?22:10)),b.t<.8&&Math.sin(b.t*30)>0);
  if(fl.length){g.globalCompositeOperation='lighter';for(const f of fl){const l=g.createRadialGradient(f.x+.5,f.y+.5,.1,f.x+.5,f.y+.5,1.3);l.addColorStop(0,'rgba(255,150,30,'+.5*Math.min(1,f.t*4)+')');l.addColorStop(1,'rgba(255,120,20,0)');g.fillStyle=l;g.fillRect(f.x-.9,f.y-.9,2.8,2.8)}g.globalCompositeOperation='source-over'}
  for(const f of fl){const k=Math.min(1,(.5-f.t)*9)*Math.min(1,f.t*6);g.globalAlpha=.75*k;rr(g,f.x+.02,f.y+.02,.96,.96,.3,'#ffb52e');g.globalAlpha=1;pop(g,f.x+.3,f.y+.33,k*1.25,f.r);pop(g,f.x+.7,f.y+.4,k*1.3,f.r+2);pop(g,f.x+.48,f.y+.72,k*1.35,f.r+4)}
  for(const e of embers){g.globalAlpha=Math.min(1,e.t*2)*(.75+.2*Math.sin(T*14+e.x*3+e.y));el(g,e.x+.5,e.y+.6,.36,.22,'#ff6a1c');el(g,e.x+.5,e.y+.55,.2,.16,'#ffd23b');g.globalAlpha=1}
  if(pal)inked(()=>{const x=pal.x+.5,y=pal.y+.62-Math.abs(Math.sin(pal.walk))*.06;el(g,x,y,.18,.17,'#ffd838');eyes(g,x,y-.06,.07,1);poly(g,'#f0801a',[x-.04,y],[x+.04,y],[x,y+.08])});
  marks((x,y,k,a)=>{if(k===5){for(const[u,v]of[[-.18,.1],[.16,.12],[0,-.05]])el(g,x+.5+u,y+.6+v+Math.sin(T*24+u*9)*.03,.17,.12,'#7a5232')}else{g.globalAlpha=.55+.4*Math.sin(T*16);g.strokeStyle=k===7?'#ff2e1c':'#ff9a1c';g.lineWidth=k===7?.09:.06;g.beginPath();g.arc(x+.5,y+.5,(k===7?.44:.3)*(1+a*.5),0,7);g.stroke();g.globalAlpha=1}});
  for(const c of clouds){g.globalAlpha=.5*Math.min(1,c.t);for(const[u,v]of[[-.2,0],[.2,.06],[0,-.17],[.02,.2]])el(g,c.x+.5+u+Math.sin(T*2+c.x+u*9)*.05,c.y+.5+v,.27,.24,'#9ccc3c');g.globalAlpha=1}
  foes.forEach(f=>{foe(g,f);if(f.fz>0){g.globalAlpha=.55;const z=f.k===3?1.5:.92;rr(g,f.x+.5-z/2,f.y+.5-z/2,z,z,.16,'#a9e4ff');g.globalAlpha=1}});
  if(shields()>0&&!hero.dead){g.strokeStyle='rgba(90,190,255,.85)';g.lineWidth=.05;g.beginPath();g.arc(hero.x+.5,hero.y+.5,.5,0,7);g.stroke()}
  if(hero.dead||hero.inv<=0||Math.sin(T*22)>-.4)chick(g,hero);
  for(const p of puffs)if(p.s){g.save();g.translate(p.x,p.y);g.rotate(p.t*14+p.vx);g.fillStyle=p.vx>0?'#f0bd4a':'#cf9128';g.fillRect(-.13,-.025,.26,.05);g.restore()}else pop(g,p.x,p.y,Math.min(.8,p.t*1.6),p.t*8);
  {const c=chap();if(c&&!calm){const n=ambient(now||performance.now());for(let i=0;i<n;i++){const[x,y,h,a]=amb(i);g.globalAlpha=a;if(c===1){g.save();g.translate(x+.5,y+.5-h*.3);g.rotate(i+T*3);g.fillStyle=['#e2582b','#c23a1c','#f0a024'][i%3];g.fillRect(-.09,-.05,.18,.1);g.restore()}else el(g,x+.5,y+.5-h*.3,.05,.05,c===2?'#fff':'#ffe98a')}g.globalAlpha=1}}
  if(dark())night(g,(x,y)=>[x,y],1,0,0,W,H);
  g.textAlign='center';g.lineJoin='round';for(const p of pops){g.globalAlpha=Math.min(1,p.t*3);g.font=`800 ${p.z||.5}px "Baloo 2",sans-serif`;g.lineWidth=p.z?.26:.14;g.strokeStyle='#33200f';g.strokeText(p.s,p.x,p.y);g.fillStyle='#ffe14a';g.fillText(p.s,p.x,p.y)}g.globalAlpha=1;
  if(msg>0&&mode==='play'){g.globalAlpha=Math.min(1,msg*2.5);g.font=`800 ${Math.min(.95,(W-.6)/(toastT.length*.56))}px "Baloo 2","Trebuchet MS",sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=.24;g.strokeStyle='#123c22';g.strokeText(toastT,W/2,H/2-.6);g.fillStyle='#fff8e3';g.fillText(toastT,W/2,H/2-.6);g.globalAlpha=1}
}
