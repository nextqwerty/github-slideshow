// Her hayvanın huyu: haber verir, sonra yapar; hep yenilebilir
import{ac,eq,kur}from'./ortak.mjs';
await ac(async(p,x)=>{
await x(kur);await p.click('#go');await x("hero.x=0;hero.y=12;hero.inv=99;G.level=4;1");
// karga balyanın üstünden uçar, balya kalır
eq(await x("EMPTY();map[0][1]=1;map[1][0]=1;foes=[F(0,0,0,{v:1.35}),F(10,12)];let mx=0;for(let i=0;i<900&&foes[0].x+foes[0].y<2;i++)step(.02);[foes[0].x+foes[0].y>=1.9,map[0][1],map[1][0]]"),[true,1,1]);
// fare yumurtanın yolundan çıkar
eq(await x("(()=>{let ok=0;for(let i=0;i<20;i++){EMPTY();foes=[F(4,0,1,{v:2.05}),F(10,12)];bombs=[{x:2,y:0,t:2.2,pass:false,dx:0,dy:0,ox:0,oy:0}];G.range=3;ST(115);if(foes.length===2)ok++}return ok>=14})()"),true);
// tilki önce uyarır (yerinde durur), sonra düz fırlar
eq(await x("EMPTY();hero.x=0;hero.y=0;hero.inv=0;foes=[F(6,0,2,{v:1.6}),F(10,12)];ST(1);const a=[foes[0].tel>0,foes[0].x,pops.some(q=>q.s==='!')];ST(22);const b2=foes[0].x;ST(50);[...a,b2,foes[0].x<4,G.lives]"),[true,6,true,6,true,3]);
// kirpi iki yumurta ister, ikiz yumurtanın ikincisi hemen vurmaz
eq(await x("EMPTY();hero.y=12;hero.inv=99;const hit=()=>{fl=[{x:4,y:4,t:.5,r:0}];ST(30)};foes=[F(4,4,4),F(10,12)];hit();const r1=[foes.length,foes[0].ball>0];foes[0].x=foes[0].tx=4;foes[0].y=foes[0].ty=4;ST(25);foes[0].x=foes[0].tx=4;foes[0].y=foes[0].ty=4;hit();[...r1,foes.length]"),[2,true,1]);
// köstebek batar, işaretli yerden çıkar; yerin altındayken vurulmaz ve çarpmaz
eq(await x("EMPTY();hero.x=4;hero.y=6;foes=[F(4,2,5,{next:.01}),F(10,12)];ST(2);const f=foes[0],m=[f.mx,f.my];ST(50);const u=[air(f),foeHit(f)];ST(90);[...u,air(f),f.x===m[0]&&f.y===m[1]]"),[true,false,false,true]);
// tavşan ineceği kareyi gösterir, kayanın üstünden atlar, duvara inmez
eq(await x("EMPTY();foes=[F(0,1,6,{rest:.5}),F(10,12)];let shown=0,bad=0,over=0;for(let i=0;i<3000;i++){const f=foes[0],w=f.hop>0;step(.02);if(f.mk)shown++;if(!w&&f.hop>0&&(f.tx!==f.mx||f.ty!==f.my))bad++;if(!(f.hop>0)&&wall(f.x,f.y))bad++;if(f.hop>0&&wall(Math.round(f.x),Math.round(f.y)))over++}[shown>50,bad,over>0]"),[true,0,true]);
// baykuş: işaret en az 1 sn görünür, kaçan tavuğa çarpmaz, sonra dinlenir
eq(await x("EMPTY();hero.x=4;hero.y=6;hero.inv=0;foes=[F(10,0,7,{rest:1.2}),F(10,12)];let w=0;const o=foes[0];ST(8);const mk=[o.mk,o.mx,o.my];while(o.mk&&!(o.sw>0)){step(.02);w+=.02}hero.x=0;ST(120);[...mk,w>.9,o.x,o.y,o.rest>1,G.lives]"),[1,4,6,true,4,6,true,3]);
// kokarca bulutu yavaşlatır ama can götürmez
eq(await x("EMPTY();hero.x=6;hero.y=0;hero.inv=0;foes=[F(10,12,8,{next:.01}),F(0,8)];ST(2);const c=clouds.length;clouds=[{x:6,y:0,t:4}];const s1=spd();ST(150);const s2=spd()/G.speed;ST(80);[c>1,s1<G.speed*.6,s2<.6,clouds.length,spd()===G.speed,G.lives]"),[true,true,true,0,true,3]);
// dev vurulunca en çok iki kez yardım çağırır
eq(await x("EMPTY();hero.x=0;hero.y=12;hero.inv=999;foes=[{...bossFoe(4,4),skin:5,hp:5,max:5,v:0}];const q=foes[0],z=[];for(let i=0;i<4;i++){fl=[{x:Math.round(q.x),y:Math.round(q.y),t:.5,r:0}];step(.02);fl=[];q.inv=0;z.push(foes.length)}z"),[2,3,3,3]);
// yeni hayvan ekranı bir kez gelir ve kaydedilir
await x("seen=[];G={...FRESH,level:6};startLevel();1");eq(await x("[mode,meet[0]]"),['meet',4]);eq(await p.locator('#cards>div').count()>0,true);await p.click('#go');eq(await x("[mode,seen.includes(4)]"),['play',true]);await x("startLevel();1");eq(await x("mode"),'play');
// yarım kalan tarla hayvanın o anki hâliyle döner
await x("foes=[F(4,2,5,{ug:1.2,mx:6,my:2,x:6,tx:6}),F(2,2,7,{mk:1,mx:0,my:2,rest:.5})];store();1");await p.reload();eq(await x("[foes[0].ug,foes[1].mk]"),[1.2,1]);
console.log('hayvanlar tamam')});
