// Temel oyun: kayıt, tekme, kombo, altın, yıldız, dev, ekran düzeni ve rastgele oynatma
import{ac,eq}from'./ortak.mjs';
await ac(async(p,x,errs)=>{
// old v2 save migrates
await x("mode='start';saved={level:4,score:900,lives:2,bombs:2,range:2,speed:3.8}");await x("top=0;seen=[1,2,4,5,6,7,8];localStorage.setItem(KEY,JSON.stringify({seen:[1,2,4,5,6,7,8],g:saved,best:900,sound:false,sens:1}));mode='x';store=()=>{}");
await p.reload();eq(await x("[top,G.level,G.lives,best]"),[3,4,2,900]);await p.click('#go');
// kick: clear row 0, bomb slides to the wall, foe blocks
eq(await x("(()=>{foes=[];map[0].fill(0);map.forEach(r=>r[0]=0);G.kick=1;hero.x=0;hero.y=0;bombs=[];plant();const b=bombs[0];keys=[DIR[0]];for(let i=0;i<20;i++)step(.02);keys=[];b.pass=false;b.t=9;hero.x=1;bombs[0].x=2;keys=[DIR[0]];step(.02);keys=[];for(let i=0;i<80;i++)step(.02);return[b.x,b.y,b.ox,b.dx]})()"),[10,0,0,0]);
eq(await x("(()=>{bombs=[];hero.x=0;hero.y=0;foes=[{x:6,y:0,tx:6,ty:0,d:0,k:0,v:0,face:1}];bombs=[{x:1,y:0,t:9,pass:false,dx:0,dy:0,ox:0,oy:0}];keys=[DIR[0]];step(.02);keys=[];for(let i=0;i<80;i++)step(.02);return bombs[0].x})()"),5);
// combo of three => 100+200+400
eq(await x("(()=>{bombs=[];hero.x=0;hero.y=4;hero.inv=9;foes=[5,6,7].map(q=>({x:q,y:0,tx:q,ty:0,d:0,k:0,v:0,face:1}));const s=G.score;fl=[5,6,7].map(q=>({x:q,y:0,t:.5,r:0}));step(.02);return[G.score-s,combo,foes.length]})()"),[700,3,0]);
// gold
eq(await x("(()=>{foes=[{x:10,y:12,tx:10,ty:12,d:0,k:0,v:0,face:1}];fl=[];items=[];run.next=0;run.gold=0;step(.02);return items.filter(q=>q.k==='g').length})()"),1);
await x("hero.inv=99;for(let i=0;i<420;i++)step(.02)");eq(await x("items.filter(q=>q.k==='g').length"),0);
// win screen + stars
await x("foes=[];map.forEach(r=>r.fill(0));run.t=20;run.lost=0;door={x:Math.round(hero.x),y:Math.round(hero.y)};step(.02)");
eq(await x("[mode,stars[4],top,saved.level]"),['win',7,4,5]);
await p.reload();eq(await x("[G.level,stars[4],mode]"),[5,7,'start']);
await p.click('#go');eq(await x('mode'),'cards');await p.click('#cards button');eq(await x("[foes.filter(f=>f.k===3).length,mode]"),[1,'play']);await x("Object.assign(foes.at(-1),{x:4,y:6,tx:4,ty:6,v:0})");
const hits=await x("(()=>{hero.inv=999;const f=foes.at(-1);let n=0;f.v=0;while(foes.includes(f)&&n<9){fl=[{x:Math.round(f.x),y:Math.round(f.y),t:.5,r:0}];f.x=f.tx=Math.round(f.x);f.y=f.ty=Math.round(f.y);step(.02);n++;for(let i=0;i<80;i++){f.v=0;step(.02)}}return n})()");eq(hits,3);
// boss mid-field reload, pause, fields, solo leave main save alone
await x("hero.inv=99");const sc=await x("G.score");await p.click('#pause');await p.click('#fields');
await p.click('#list button:nth-child(2)');eq(await x("[G.level,G.solo,saved.level,saved.score]"),[2,1,5,sc]);
await x("G.score=999999;foes=[];door={x:0,y:0};hero.x=hero.y=0;step(.02)");eq(await x("[mode,best<900000,saved.level]"),['win',true,5]);
await p.click('#again');await x("G.lives=1;hero.inv=0;hurt()");await p.waitForFunction(()=>window.X("mode==='over'"));eq(await x("[mode,saved.level]"),['over',5]);
await p.reload();eq(await x("[G.level,G.score,!!G.solo]"),[5,sc,false]);
// landscape layouts
await p.setViewportSize({width:740,height:360});await p.waitForTimeout(150);await p.click('#go');await p.click('#pause');
const fit=()=>x("(()=>{const v=$('veil');return v.scrollHeight<=v.clientHeight&&[...v.children].filter(e=>!e.hidden).every(e=>{const a=e.getBoundingClientRect(),b=v.getBoundingClientRect();return a.top>=b.top&&a.bottom<=b.bottom})})()");
eq(await fit(),true);await x("top=30");await p.click('#fields');eq(await fit(),true);
await p.setViewportSize({width:320,height:568});await p.waitForTimeout(150);eq(await fit(),true);await p.click('#go');await p.click('#go');await p.click('#pause');eq(await fit(),true);
eq(await x('is3()'),true);await p.click('#view');eq(await x('is3()'),false);await p.reload();eq(await x('is3()'),false);await p.click('#view');eq(await x('is3()'),true);await p.click('#go');await p.click('#pause');
// fuzz incl. rotation, kick, bosses
await p.click('#again');
const n=await x("(()=>{let d=0,k=0;for(let i=0;i<45000;i++){if(i%25===0)keys=[DIR[rnd(4)]];if(i%90===0)plant();if(i%4001===0){flip();dims=dims;if(mode==='pause')mode='play';flip();if(mode==='pause')mode='play'}const l=G.lives;step(.02);if(i%300===0)V.frame(performance.now());if(bombs.some(b=>b.dx||b.dy))k++;if(G.lives<l)d++;if(G.lives<2)G.lives=9;if(mode==='meet')throw 'meet';if(mode==='win'){($('go').onclick(),mode==='cards'&&$('cards').onclick({target:$('cards').children[rnd(3)]}))}if(i%3000===2999){foes=[];hero.dead=0;door={x:Math.round(hero.x),y:Math.round(hero.y)};step(.001);if(mode==='win')($('go').onclick(),mode==='cards'&&$('cards').onclick({target:$('cards').children[rnd(3)]}))}for(const b of bombs)if(wall(b.x,b.y)||map[b.y][b.x])throw 'bomb in wall';for(const f of foes)if(!air(f)&&wall(Math.round(f.x),Math.round(f.y)))throw 'foe in wall '+JSON.stringify(f);if(mode!=='play')throw mode}return{can:d,tekme:k,tarla:G.level}})()");
console.log('temel tamam',n)});
