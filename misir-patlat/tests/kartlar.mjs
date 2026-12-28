// Kartlar, bölüm kuralları ve kümes
import{ac,eq,kur}from'./ortak.mjs';
await ac(async(p,x)=>{
await x(kur);
await p.click('#go');
// kalkan, yuva
eq(await x("EMPTY();foes=[F(10,12)];G.shield=1;hero.inv=0;hurt();const a=[G.lives,shields()];hero.inv=0;G.nest=1;G.bombs=4;hurt();[...a,G.lives,G.bombs]"),[3,0,2,4]);
// ikiz: iki sıra balya, ikizden ikiz çıkmaz, limit sayılmaz
eq(await x("hero.dead=0;hero.inv=99;EMPTY();foes=[F(10,12)];G.twin=1;G.range=3;map[0][1]=1;map[0][2]=1;hero.x=0;hero.y=6;bombs=[{x:0,y:0,t:.01,pass:false,dx:0,dy:0,ox:0,oy:0}];ST(2);const m1=[map[0][1],map[0][2],bombs.length];ST(60);[...m1,map[0][2],bombs.length]"),[0,1,1,0,0]);
// buz: dondurur, donuk hayvan zarar vermez
eq(await x("EMPTY();G.twin=0;G.ice=1;G.range=1;foes=[F(2,2),F(10,12)];bombs=[{x:0,y:2,t:.01,pass:false,dx:0,dy:0,ox:0,oy:0}];ST(1);const z=foes.map(f=>f.fz>0);hero.x=2;hero.y=2;hero.inv=0;const l=G.lives;ST(5);[z,G.lives===l]"),[[true,false],true]);
// acı biber: yerdeki ateş hayvanı kovar, tavuğa dokunmaz
eq(await x("EMPTY();G.ice=0;G.pepper=1;hero.x=0;hero.y=6;hero.inv=0;foes=[F(10,12)];bombs=[{x:4,y:0,t:.01,pass:false,dx:0,dy:0,ox:0,oy:0}];ST(35);const e=embers.length;hero.x=4;hero.y=0;foes.push(F(5,0));const l2=G.lives;hero.inv=0;foes[1].inv=0;step(.02);[e>0,foes.length,G.lives===l2]"),[true,1,true]);
// civciv altını getirir, altın kayda geçer
eq(await x("EMPTY();G.pepper=0;foes=[F(10,12)];pal={x:0,y:0,tx:0,ty:0,d:0,walk:0};hero.x=0;hero.y=0;hero.inv=99;coins=0;G.rich=1;items=[{x:6,y:0,k:'g',t:8,m:8}];ST(120);[coins,items.length,JSON.parse(localStorage.getItem(KEY)).coins]"),[2,0,2]);
// rüzgâr yumurtayı iter
eq(await x("G.level=6;theme();build();EMPTY();foes=[F(10,12)];hero.x=0;hero.y=8;hero.inv=99;bombs=[{x:4,y:4,t:9,pass:false,dx:0,dy:0,ox:0,oy:0}];run.wn=0;ST(1);run.wd=0;ST(150);[chap(),bombs[0].x]"),[1,10]);
// buz: parmak kalkınca buzun sonuna kadar, hayvana doğru kaymaz
eq(await x("G.level=11;build();EMPTY();foes=[F(10,12)];hero.inv=99;run.ice={'3,0':1,'4,0':1,'5,0':1};hero.x=2.5;hero.y=0;went=[1,0];ST(100);const e1=hero.x;foes=[F(5,0)];foes[0].fz=99;hero.x=2.5;went=[1,0];ST(100);[e1,hero.x]"),[6,3]);
await x("flip();flip();if(mode==='pause')mode='play';1");
// kart: teklif 3 farklı kart; yeniden açınca aynı teklif durur, seçince kalıcı
await x("G.level=7;build();EMPTY();G.nest=0;door={x:0,y:0};hero.x=hero.y=0;hero.dead=0;step(.02);1");eq(await x("mode"),'win');const of=await x("saved.offer");eq(new Set(of).size,3);
await p.click('#go');await p.reload();await p.click('#go');eq(await x("[mode,G.level,G.offer]"),['cards',8,of]);
const k=await p.getAttribute('#cards button:nth-child(1)','data-k');await p.click('#cards button:nth-child(1)');eq(await x(`[mode,G.${k}>0,'offer' in G]`),['play',true,false]);
await p.reload();eq(await x(`G.${k}>0`),true);
// kümes: yetmeyince almaz, yetince alır, kayıtta kalır
await x("coins=2;1");await p.click('#coop');await p.click('#hens button:nth-child(2)');eq(await x("[hen,coins]"),['tavuk',2]);await x("coins=12;1");await p.click('#hens button:nth-child(4)');eq(await x("[hen,coins,kicks()]"),['ninja',2,true]);eq(await x('mode'),'show');await p.click('#go');await p.click('#go');eq(await x("mode"),'start');await p.reload();eq(await x("[hen,coins,owned]"),['ninja',2,['tavuk','ninja']]);
// tüm kartlar bitince de teklif boş kalmaz
eq(await x("Object.assign(G,{ice:2,pepper:2,twin:1,pal:1,shield:1,nest:1,rich:1,bombs:6,range:7,speed:5.4,lives:9});roll().length"),0);
console.log('kartlar tamam')});
