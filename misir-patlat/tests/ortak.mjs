// Testler oyunu gerçek tarayıcıda açar. window.X oyunun iç değişkenlerine erişir.
import{createRequire}from'node:module';import{readFileSync as rd}from'node:fs';import{dirname,join}from'node:path';import{fileURLToPath}from'node:url';import assert from'node:assert/strict';
const{chromium}=createRequire(import.meta.url)('playwright');
export const root=join(dirname(fileURLToPath(import.meta.url)),'..'),eq=assert.deepEqual;
const three=rd(join(root,'node_modules/three/build/three.min.js')),html=()=>rd(join(root,'dist/index.html'),'utf8').replace('const hot=window','window.X=c=>eval(c);\nconst hot=window');
export async function ac(fn,opt={}){
  const b=await chromium.launch({args:['--use-gl=swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']}),c=await b.newContext({viewport:{width:390,height:780},hasTouch:true,...opt});
  await c.route('**/*',r=>{const u=r.request().url();u.startsWith('http://t.test')?r.fulfill({contentType:'text/html',body:html()}):u.includes('three.min')?r.fulfill({contentType:'text/javascript',body:three}):r.abort()});
  const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,600)));const x=s=>p.evaluate(s=>window.X(s),s);
  try{await p.goto('http://t.test/');await fn(p,x,errs);if(errs.length)throw Error(errs.slice(0,3).join('\n'))}catch(e){console.log('HATA',e.stack.slice(0,1200),errs.slice(0,2));process.exitCode=1}
  await b.close();
}
export const kur=`window.EMPTY=()=>{map.forEach(r=>r.fill(0));foes=[];bombs=[];items=[];fl=[];embers=[];clouds=[];hid={};door=null;run.next=999};window.F=(x,y,k=0,o={})=>({x,y,tx:x,ty:y,d:0,k,v:0,face:1,rest:99,next:99,cd:0,...o});window.ST=n=>{for(let i=0;i<n;i++)step(.02)};if(V)V.fixed=1;tick=()=>{};seen=[1,2,4,5,6,7,8];1`;
