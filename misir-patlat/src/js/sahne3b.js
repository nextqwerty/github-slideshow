// ---- 3 boyutlu görüntü: oyun mantığını yalnızca okur ----
let V=null;
function make3(){
  const R=new THREE.WebGLRenderer({canvas:$('cv3'),antialias:true,alpha:true,powerPreference:'high-performance'});
  R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(13,1,1,400),P=Math.PI;
  const col=c=>new THREE.Color(c).convertSRGBToLinear();
  const hemi=new THREE.HemisphereLight(0xffffff,0x9a8f6a,.62),sun=new THREE.DirectionalLight(0xffffff,.8),boom=new THREE.PointLight(0xff9a30,0,6,1.5);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=3;
  scene.add(hemi,sun,sun.target,boom);
  // Parça listesi -> tek geometri, renkler köşelerde (az çizim çağrısı)
  const sp=(r,a=16,b=12)=>new THREE.SphereGeometry(r,a,b),cy=(a,b,h,n=18)=>new THREE.CylinderGeometry(a,b,h,n),co=(r,h,n=12)=>new THREE.ConeGeometry(r,h,n);
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),EU=new THREE.Euler(),A=new THREE.Vector3(),B=new THREE.Vector3();
  const at=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
  function merge(list){
    const gs=list.map(([g,c,m])=>{g=g.index?g.toNonIndexed():g.clone();if(m)g.applyMatrix4(m);return[g,col(c)]}),n=gs.reduce((a,[g])=>a+g.attributes.position.count,0);
    const p=new Float32Array(n*3),q=new Float32Array(n*3),k=new Float32Array(n*3);let o=0;
    for(const[g,c]of gs){p.set(g.attributes.position.array,o*3);q.set(g.attributes.normal.array,o*3);for(let i=0;i<g.attributes.position.count;i++)c.toArray(k,(o+i)*3);o+=g.attributes.position.count}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('color',new THREE.BufferAttribute(k,3));return g;
  }
  // Köşeleri yuvarlak kutu
  function rbox(w,h,d,r){
    const g=new THREE.BoxGeometry(1,1,1,6,6,6),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2];
    for(let i=0;i<p.count;i++){
      const v=[p.getX(i),p.getY(i),p.getZ(i)].map((t,j)=>{const a=H[j];return[-a,-a+.35*r,-a+r,0,a-r,a-.35*r,a][Math.round((t+.5)*6)]});
      const c=v.map((t,j)=>Math.max(-H[j]+r,Math.min(H[j]-r,t)));A.set(v[0]-c[0],v[1]-c[1],v[2]-c[2]).normalize();
      p.setXYZ(i,c[0]+A.x*r,c[1]+A.y*r,c[2]+A.z*r);n.setXYZ(i,A.x,A.y,A.z);
    }return g;
  }
  const clay=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72}),hotM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,emissive:col('#ff4a10'),emissiveIntensity:.8}),goldM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,emissive:col('#ffb000'),emissiveIntensity:.45});
  const mesh=(g,m=clay,cast=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=true;return o};
  const inst=(g,m,n,cast=true)=>{const o=new THREE.InstancedMesh(g,m,n);o.castShadow=cast;o.receiveShadow=true;o.frustumCulled=false;o.count=0;scene.add(o);return o};
  const eyesG=(d,y,z,r=.08)=>[-1,1].flatMap(s=>[[sp(r,12,10),'#ffffff',at(s*d,y,z,0,0,0,1,1.12,.7)],[sp(r*.62,10,8),'#1d1512',at(s*d*.94,y+r*.1,z+r*.42)],[sp(r*.22,6,5),'#ffffff',at(s*d*.94+r*.2,y+r*.42,z+r*.92)]]);

  // --- modeller ---
  const wing=(a,b)=>merge([[sp(.17),a,at(0,-.1,0,0,0,0,.42,1,.8)],[sp(.1),b,at(0,-.22,-.05,.3,0,0,.4,1,.8)]]);
  const foot=merge([[sp(.075,10,8),'#f0801a',at(0,.05,.04,0,0,0,1,.6,1.5)]]);
  const GEO={
    ...Object.fromEntries(HENS.map(q=>['hen_'+q.id,merge([[sp(.33),q.b,at(0,.36,-.02,0,0,0,1,.95,1.08)],[sp(.25),q.l,at(0,.33,.12)],[sp(.23),q.b,at(0,.62,.08)],[sp(.225),q.b,at(0,.74,.1)],...eyesG(.1,.79,.275,.075),
      [co(.07,.18,10),'#f59a1c',at(0,.71,.37,P/2+.1,0,0,1.2,1,.8)],[sp(.055,10,8),'#e2382a',at(-.04,.6,.32,0,0,0,.8,1.35,.7)],[sp(.055,10,8),'#e2382a',at(.04,.6,.32,0,0,0,.8,1.35,.7)],
      ...(q.id==='tavuk'||q.id==='horoz'?[[.2,.93,.085],[.08,1,.105],[-.05,.97,.09]].map(([z,y,r])=>[sp(q.id==='horoz'?r*1.3:r,12,9),'#e2382a',at(0,y,z,0,0,0,.6,1.15,1)]):[]),
      ...(q.id==='horoz'?[[-.2,.62],[.2,.62],[0,.78]].map(([x,y],i)=>[sp(.12,12,9),i===2?'#e8b02a':'#0f4f3d',at(x,y,-.42,-.75,0,-x*2.4,.45,2.1,.6)]):[]),
      ...(q.id==='korsan'?[[cy(.3,.33,.05,20),'#23263a',at(0,.93,.04,-.15)],[sp(.24,16,10),'#23263a',at(0,.97,.02,-.15,0,0,1.15,.75,.6)],[sp(.06,8,6),'#ffffff',at(0,1.02,.16,-.2)],[sp(.088,10,8),'#23263a',at(-.1,.79,.315,0,0,0,1,1,.5)],[new THREE.TorusGeometry(.232,.018,5,20),'#23263a',at(0,.8,.09,1.25,.35)],[new THREE.TorusGeometry(.2,.05,6,18),'#d23f2b',at(0,.53,.08,P/2)]]:[]),
      ...(q.id==='ninja'?[[cy(.24,.24,.085,20),'#23263a',at(0,.89,.09,-.12)],[sp(.06,8,6),'#23263a',at(.05,.89,-.17)],[sp(.06,8,6),'#23263a',at(.13,.84,-.27,0,0,.5,.6,2.1,.5)],[sp(.06,8,6),'#23263a',at(0,.82,-.28,0,0,-.2,.6,2.1,.5)],[cy(.335,.335,.07,20),'#23263a',at(0,.32,-.01)]]:[]),
      ...(q.id==='astronot'?[[new THREE.TorusGeometry(.27,.045,8,22),'#ff8a2a',at(0,.54,.07,P/2)],[rbox(.34,.34,.16,.05),'#8fa3b8',at(0,.44,-.36)],[cy(.012,.012,.22,5),'#8fa3b8',at(.12,.7,-.36)],[sp(.035,8,6),'#ff4a35',at(.12,.82,-.36)]]:[]),
      [sp(.05,8,6),'#ffb59a',at(-.17,.71,.24)],[sp(.05,8,6),'#ffb59a',at(.17,.71,.24)],
      ...[[-.13,.5],[0,.56],[.13,.5]].map(([x,y],i)=>[sp(.13,12,9),i===1?q.u:q.t,at(x,y,-.36,-.55,0,-x*2.2,.55,1.6,.6)]),[sp(.2,12,9),q.id==='tavuk'?'#e9c79a':q.w,at(0,.44,-.24)]])])),
    chickie:merge([[sp(.2),'#ffd838',at(0,.2,0)],[sp(.16),'#ffe25c',at(0,.42,.03)],...eyesG(.075,.45,.15,.055),[co(.05,.12,8),'#f0801a',at(0,.39,.22,P/2)],[sp(.07,8,6),'#f3bb26',at(0,.24,-.2)]]),
    crow:merge([[sp(.3),'#3d4468',at(0,.34,0,0,0,0,1,1,.95)],[sp(.23),'#59618c',at(0,.28,.1)],[sp(.25),'#3d4468',at(0,.64,.03)],...eyesG(.11,.69,.21,.085),[co(.08,.26,10),'#f7ac20',at(0,.59,.36,P/2+.15)],
      [co(.045,.2,8),'#2a3050',at(0,.92,-.02,-.3)],[co(.04,.16,8),'#2a3050',at(-.07,.89,-.03,-.4,0,.4)],[co(.04,.16,8),'#2a3050',at(.07,.89,-.03,-.4,0,-.4)],[co(.13,.3,8),'#2a3050',at(0,.3,-.36,-2,0,0,1,1,.5)]]),
    mouse:merge([[sp(.31),'#b1aabd',at(0,.31,-.04,0,0,0,1,.92,1.08)],[sp(.24),'#e6e2ec',at(0,.26,.1)],[sp(.23),'#b1aabd',at(0,.5,.14)],...eyesG(.1,.57,.31,.075),[sp(.05,10,8),'#ec6f80',at(0,.48,.38)],
      ...[-1,1].flatMap(s=>[[sp(.17),'#968ea6',at(s*.21,.74,.02,-.2,0,-s*.25,1,1,.35)],[sp(.115),'#ffb4be',at(s*.21,.745,.055,-.2,0,-s*.25,1,1,.3)],[cy(.006,.006,.2,4),'#6b6478',at(s*.17,.46,.33,0,0,P/2+s*.15)]])]),
    fox:merge([[sp(.31),'#f47a28',at(0,.33,-.03)],[sp(.22),'#fff4e2',at(0,.28,.12)],[sp(.27),'#f47a28',at(0,.62,.04,0,0,0,1.08,.92,.95)],[sp(.15),'#fff4e2',at(0,.54,.23,0,0,0,1.1,.75,1)],[sp(.045,10,8),'#1d1512',at(0,.58,.375)],...eyesG(.125,.69,.22,.075),
      ...[-1,1].flatMap(s=>[[co(.11,.26,10),'#c9541a',at(s*.18,.89,-.02,-.15,0,-s*.25)],[co(.06,.17,8),'#fff4e2',at(s*.175,.86,.045,-.15,0,-s*.25)]])]),
    hog:merge([[sp(.31),'#8a5a36',at(0,.33,-.05)],[sp(.24),'#f6ddb4',at(0,.34,.13)],[sp(.075,10,8),'#f6ddb4',at(0,.31,.36)],[sp(.05,10,8),'#1d1512',at(0,.33,.43)],...eyesG(.105,.46,.27,.075),...[-1,1].map(s=>[sp(.07,8,6),'#8a5a36',at(s*.2,.58,.1)]),
      ...[-.35,-.75,-1.15,-1.55,-1.95].flatMap((rx,r)=>[-1.2,-.8,-.4,0,.4,.8,1.2].map(ry=>[co(.055,.21,6),(r+Math.round(ry*2.5))%2?'#5f3d22':'#c99a63',at(0,.35,-.04,0,ry+(r&1)*.2,0).multiply(at(0,0,0,rx)).multiply(at(0,.35,0))]))]),
    hogball:merge([[sp(.3),'#8a5a36'],...Array.from({length:46},(_,i)=>{const y=1-2*(i+.5)/46,a=i*2.39996,r=Math.sqrt(1-y*y);return[co(.06,.22,6),i%3?'#5f3d22':'#c99a63',new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a)*r*.34,y*.34,Math.sin(a)*r*.34),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r)),new THREE.Vector3(1,1,1))]})]),
    mole:merge([[sp(.32),'#6a5d78',at(0,.36,0,0,0,0,1,1.12,1)],[sp(.2),'#9a8cab',at(0,.27,.16)],...eyesG(.1,.6,.235,.055),[sp(.12,12,9),'#9a8cab',at(0,.48,.27)],[sp(.075,10,8),'#ff8d9d',at(0,.5,.38)],
      ...[-1,1].flatMap(s=>[[sp(.12,10,8),'#ffa9b4',at(s*.32,.3,.14,0,0,s*.4,.6,1,1)],...[-1,0,1].map(i=>[co(.025,.1,5),'#fff4e2',at(s*.34,.27+i*.055,.27,P/2)])]),
      [sp(.27,18,10),'#ffc21f',at(0,.68,0,0,0,0,1,.68,1)],[cy(.31,.31,.035,20),'#f0a81a',at(0,.67,.03)],[cy(.075,.075,.08,14),'#5b6270',at(0,.8,.22,P/2-.25)],[sp(.06,10,8),'#fffbd0',at(0,.81,.26)]]),
    rabbit:merge([[sp(.28),'#f1e7da',at(0,.3,-.04)],[sp(.19),'#ffffff',at(0,.27,.1)],[sp(.24),'#f1e7da',at(0,.6,.05)],...eyesG(.115,.65,.23,.075),[sp(.035,8,6),'#ff8d9d',at(0,.58,.29)],[new THREE.BoxGeometry(.075,.075,.03),'#ffffff',at(0,.49,.27)],[sp(.11,10,8),'#ffffff',at(0,.28,-.32)],
      ...[-1,1].flatMap(s=>[[sp(.085,12,9),'#e6d8c6',at(s*.11,.98,-.02,-.12,0,-s*.14,.85,2.7,.6)],[sp(.05,10,8),'#ffb4be',at(s*.112,.97,.03,-.12,0,-s*.14,.8,3.2,.5)],[sp(.06,8,6),'#fff',at(s*.07,.54,.23)]])]),
    owl:merge([[sp(.31),'#8f6a45',at(0,.34,0,0,0,0,1,1.1,.95)],[sp(.22),'#ead4ab',at(0,.3,.13)],[sp(.28),'#8f6a45',at(0,.68,.02)],...[-1,1].flatMap(s=>[[cy(.135,.135,.05,18),'#f6e7c8',at(s*.125,.7,.25,P/2,0,-s*.25)],[co(.075,.24,8),'#6b4d30',at(s*.19,.93,-.02,-.1,0,-s*.45)]]),...eyesG(.125,.71,.27,.095),[co(.05,.14,8),'#f2a51f',at(0,.61,.33,P/2+.5)],
      ...[[-.08,.36],[.08,.36],[0,.27],[-.08,.19],[.08,.19]].map(([x,y])=>[sp(.03,6,5),'#a9804f',at(x,y,.335)])]),
    skunk:merge([[sp(.3),'#34303f',at(0,.33,-.04)],[sp(.25),'#34303f',at(0,.62,.05)],[sp(.1,12,9),'#ffffff',at(0,.8,.04,-.2,0,0,.8,.7,1.9)],[sp(.12,12,9),'#ffffff',at(0,.52,.24,0,0,0,1.15,.75,.9)],[sp(.04,8,6),'#ff8d9d',at(0,.56,.35)],...eyesG(.115,.67,.225,.075),...[-1,1].map(s=>[sp(.075,8,6),'#34303f',at(s*.18,.84,.02)])]),
    skunkTail:merge([[sp(.17,14,10),'#34303f',at(0,.2,-.16,-.35,0,0,.9,2,.8)],[sp(.13,12,9),'#ffffff',at(0,.3,-.27,-.35,0,0,.6,1.9,.6)]]),
    coin:merge([[cy(.12,.12,.04,18),'#ffc928',at(0,0,0,P/2)],[cy(.08,.08,.05,14),'#ffe58a',at(0,0,0,P/2)]]),
    foxTail:merge([[sp(.13),'#f47a28',at(0,.05,-.16,.5,0,0,1,1,1.7)],[sp(.095),'#fff4e2',at(0,.16,-.34,.5,0,0,1,1,1.3)]]),
    mouseTail:merge([[new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,0,0],[.05,.02,-.16],[-.06,.08,-.3],[.03,.2,-.4]].map(p=>new THREE.Vector3(...p))),12,.026,6),'#e79a9f']]),
    ...Object.fromEntries(HENS.map(q=>['w_'+q.id,wing(q.w,q.t)])),wingP:wing('#f9c62c','#e9ad1c'),wingC:wing('#2a3050','#1d2238'),wingO:wing('#6b4d30','#4f3823'),foot,
    paw:merge([[sp(.08,10,8),'#d98d8d',at(0,.05,.04,0,0,0,1,.6,1.4)]]),pawF:merge([[sp(.08,10,8),'#5a2a14',at(0,.05,.04,0,0,0,1,.7,1.4)]]),
    cob:merge([[sp(.21,16,14),'#e9a91a',at(0,.46,0,0,0,0,1,1.75,1)],
      ...Array.from({length:9},(_,r)=>Array.from({length:9},(_,c)=>{const y=-.3+r*.075,rad=.215*Math.sqrt(Math.max(.05,1-(y/.37)**2)),a=(c+(r&1)*.5)/9*2*P;return[sp(.05,7,5),(r+c)%5?'#ffd633':'#ffe46b',at(Math.cos(a)*rad,.46+y,Math.sin(a)*rad)]})).flat(),
      ...[0,1,2,3].map(i=>[sp(.2,10,8),i%2?'#58a83c':'#438d2c',at(0,0,0,0,i*P/2+.5,0).multiply(at(0,.26,.17,.35,0,0,.75,1.35,.28))])]),
    egg:merge([(()=>{const g=sp(.27,20,16),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=y>0?1-y*.55:1;p.setXYZ(i,p.getX(i)*k,y*(y>0?1.45:1.05),p.getZ(i)*k)}g.computeVertexNormals();return[g,'#f6d3a4',at(0,.29,0)]})(),
      ...[[.5,.5],[1.7,.3],[2.6,.55],[3.6,.36],[4.6,.52],[5.6,.3],[1.1,.18],[.1,.27],[2.1,.46],[5.1,.42]].map(([a,h])=>{const y=h-.29,r=.27*Math.sqrt(Math.max(.02,1-(y/(y>0?.39:.284))**2))*(y>0?1-y*.38:1);return[sp(.03,7,5),'#b9783e',at(Math.cos(a)*r,h,Math.sin(a)*r)]})]),
    pop:merge([[sp(.14,9,7),'#ffffff',at(0,0,0,0,0,0,1.15,.6,1.05)],[sp(.1,8,6),'#fffaf0',at(.12,-.02,.05,0,0,0,1,.6,1)],[sp(.1,8,6),'#fffaf0',at(-.1,-.02,.07,0,0,0,1,.6,1)],[sp(.09,8,6),'#ffffff',at(-.02,-.02,-.12,0,0,0,1,.6,1)],[sp(.085,9,7),'#ffb81c',at(0,.055,0)]]),
    shell:merge([[new THREE.SphereGeometry(.17,6,4,0,1.7,.5,1),'#f9dcb4',at(-.08,-.08,-.08)]]),yolk:merge([[sp(.07,8,6),'#ffb81c']]),
    straw:merge([[new THREE.BoxGeometry(.26,.035,.045),'#ffffff']]),
    bale:merge([[rbox(.92,.6,.92,.13),'#f3c04a',at(0,.3,0)],...[-.24,.24].map(x=>[new THREE.BoxGeometry(.09,.622,.94),'#d23f2b',at(x,.3,0)]),
      ...[[-.36,.2],[0,-.3],[.02,.12],[.36,-.1],[-.04,.32],[.35,.3],[-.37,-.25]].map(([x,z],i)=>[new THREE.BoxGeometry(.15,.012,.03),i%2?'#ffe08a':'#d59a2e',at(x,.603,z,0,i*.7)]),
      ...[-.38,-.08,.1,.38].map((x,i)=>[new THREE.BoxGeometry(.03,.15,.012),i%2?'#ffd976':'#d59a2e',at(x,.26+(i%2)*.1,.462,0,0,i*.5)])]),
    snow:merge([[sp(.3,10,7),'#ffffff',at(-.12,.6,-.14,0,0,0,1.05,.24,.85)],[sp(.22,9,6),'#ffffff',at(.17,.6,-.02,0,0,0,1,.3,1)],[sp(.12,8,6),'#ffffff',at(-.3,.58,.2,0,0,0,1,.5,1)]]),
    stalk:merge([[cy(.04,.055,1.1,6),'#86bd4a',at(0,.55,0)],...[0,1,2,3,4,5].map(i=>[sp(.13,5,4),['#6fb23c','#8ccb52','#7dbf45'][i%3],at(0,.28+i*.15,0,0,i*2.2,0).multiply(at(0,.08,.24,-.55,0,0,.85,.2,2.4))]),[sp(.1,6,5),'#ffd13b',at(.12,.74,.08,0,0,-.35,1,1.9,1)],[co(.06,.3,6),'#ecc870',at(0,1.22,0)]]),
    post:merge([[new THREE.BoxGeometry(.16,.55,.16),'#a8692f',at(0,.27,0)]]),rail:merge([[new THREE.BoxGeometry(1.02,.09,.07),'#c48445',at(0,.18,0)],[new THREE.BoxGeometry(1.02,.09,.07),'#c48445',at(0,.38,0)]]),
    gate:merge([[rbox(.16,.95,.18,.05),'#7a4a20',at(-.4,.47,-.2)],[rbox(.16,.95,.18,.05),'#7a4a20',at(.4,.47,-.2)],[rbox(1.02,.18,.24,.06),'#94592a',at(0,.96,-.2)],[rbox(.96,.06,.9,.03),'#94592a',at(0,.03,.02)]]),
    panel:merge([[rbox(.66,.82,.09,.03),'#c98645',at(0,.46,-.2)],[rbox(.7,.09,.12,.03),'#7a4a20',at(0,.27,-.2)],[rbox(.7,.09,.12,.03),'#7a4a20',at(0,.7,-.2)],[rbox(.2,.18,.1,.04),'#ffd23b',at(0,.47,-.11)],[new THREE.TorusGeometry(.065,.02,6,12),'#d8d8d8',at(0,.58,-.11)]]),
    slab:merge([[rbox(.76,.76,.14,.06),'#ffffff']]),heart:merge([[sp(.075,10,8),'#ffffff']])};
  // Kare gibi duran kaya
  {const g=sp(.5,16,11),p=g.attributes.position;for(let i=0;i<p.count;i++){A.fromBufferAttribute(p,i);const l=.5/Math.pow(Math.pow(Math.abs(A.x),4)+Math.pow(Math.abs(A.y),4)+Math.pow(Math.abs(A.z),4),.25);const n=1+.035*Math.sin(A.x*13+A.z*7)+.03*Math.sin(A.y*15-A.x*6);A.multiplyScalar(l*n);p.setXYZ(i,A.x*.93,A.y*.62+.3,A.z*.93)}g.computeVertexNormals();
   GEO.rock=merge([[g,'#ffffff']]);GEO.moss=merge([[sp(.24,12,8),'#ffffff',at(-.13,.57,-.12,0,0,0,1.2,.32,1)],[sp(.17,10,8),'#ffffff',at(.17,.57,.02,0,0,0,1.1,.36,1)],[sp(.13,10,8),'#ffffff',at(-.3,.47,.18,0,0,0,.9,.6,1)]])}

  // --- sabit sahne ---
  const cl=()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});
  const rockM=cl(),mossM=cl(),stalkM=cl(),N=190,I={rock:inst(GEO.rock,rockM,N),moss:inst(GEO.moss,mossM,N,false),bale:inst(GEO.bale,clay,N),snow:inst(GEO.snow,clay,N,false),stalk:inst(GEO.stalk,stalkM,700,false),post:inst(GEO.post,clay,80),rail:inst(GEO.rail,clay,80),pop:inst(GEO.pop,clay,420),straw:inst(GEO.straw,cl(),220),shell:inst(GEO.shell,Object.assign(cl(),{side:THREE.DoubleSide}),260),yolk:inst(GEO.yolk,clay,200),ice:inst(rbox(.95,.05,.95,.024),new THREE.MeshStandardMaterial({color:col('#7fcdf0'),roughness:.12}),N,false),leaf:inst(new THREE.BoxGeometry(.2,.02,.12),new THREE.MeshStandardMaterial({roughness:.8}),80,false),flake:inst(sp(.05,6,5),new THREE.MeshBasicMaterial({color:0xffffff}),80,false),fly:inst(sp(.05,6,5),new THREE.MeshBasicMaterial({color:col('#fff08a')}),40,false)};
  const outer=new THREE.Mesh(new THREE.PlaneGeometry(140,140),new THREE.MeshStandardMaterial({roughness:1}));outer.rotation.x=-P/2;outer.position.y=-.03;outer.receiveShadow=true;scene.add(outer);
  const tex=document.createElement('canvas'),floorT=new THREE.CanvasTexture(tex);floorT.encoding=THREE.sRGBEncoding;floorT.anisotropy=4;
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map:floorT,roughness:1,color:0xd9d9d9}));floor.rotation.x=-P/2;floor.receiveShadow=true;scene.add(floor);
  const soft=document.createElement('canvas');soft.width=soft.height=64;{const g=soft.getContext('2d'),l=g.createRadialGradient(32,32,2,32,32,32);l.addColorStop(0,'#fff');l.addColorStop(.45,'rgba(255,255,255,.55)');l.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=l;g.fillRect(0,0,64,64)}
  const softT=new THREE.CanvasTexture(soft),glowM=(c,o=1)=>new THREE.MeshBasicMaterial({map:softT,color:col(c),transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending});
  const flat=new THREE.PlaneGeometry(1,1);flat.rotateX(-P/2);
  I.ember=inst(flat,new THREE.MeshBasicMaterial({map:softT,color:col('#ff4d0a'),transparent:true,depthWrite:false}),190,false);I.ember.receiveShadow=false;
  {const rg=new THREE.RingGeometry(.3,.44,28);rg.rotateX(-P/2);I.markR=inst(rg,new THREE.MeshBasicMaterial({color:col('#ff2010'),transparent:true,opacity:.9,depthWrite:false}),20,false);I.markO=inst(rg,new THREE.MeshBasicMaterial({color:col('#ff8a10'),transparent:true,opacity:.8,depthWrite:false}),20,false);
   I.dirt=inst(GEO.heart,new THREE.MeshStandardMaterial({color:col('#7a5232'),roughness:1}),60);I.cloud=inst(sp(.24,10,8),new THREE.MeshStandardMaterial({color:col('#a6d63e'),transparent:true,opacity:.62,roughness:1,depthWrite:false}),200,false)}
  I.fire=inst(flat,glowM('#ff8a1c',.95),200,false);I.fire.receiveShadow=false;I.fire.renderOrder=2;
  const hint=new THREE.Mesh(rbox(.98,.68,.98,.14),new THREE.MeshBasicMaterial({color:col('#fff6a8'),transparent:true,depthWrite:false}));hint.position.y=.32;hint.visible=false;scene.add(hint);
  const gateO=new THREE.Group(),panel=mesh(GEO.panel),beam=new THREE.Mesh(cy(.36,.42,1.5,20),new THREE.MeshBasicMaterial({color:col('#fff08a'),transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide})),glow=new THREE.Mesh(flat,glowM('#ffe35a'));
  beam.position.y=.8;glow.position.y=.09;glow.scale.setScalar(2);gateO.add(mesh(GEO.gate),panel,beam,glow);gateO.visible=false;scene.add(gateO);
  const cardG=new THREE.PlaneGeometry(.7,.7),cardM={};for(const k of'brslk'){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),t=T;T=0;g.scale(128/.7,128/.7);g.translate(-.15,-.15);item(g,{x:0,y:0,k});T=t;const m=new THREE.CanvasTexture(c);m.encoding=THREE.sRGBEncoding;cardM[k]=new THREE.MeshStandardMaterial({map:m,roughness:.6,transparent:true})}

  const helmM=new THREE.MeshStandardMaterial({color:col('#bfe6ff'),transparent:true,opacity:.28,roughness:.05,depthWrite:false});
  // --- canlılar --- dış grup: konum ve kameraya hafif yatış, iç grup: yön
  function animal(k){
    const o=new THREE.Group(),b=new THREE.Group();o.add(b);o.rotation.order='YXZ';const H3=HENS.some(q=>q.id===k);b.add(mesh(GEO[['crow','mouse','fox',0,'hog','mole','rabbit','owl','skunk'][k]||(H3?'hen_'+k:'chickie')]));if(k==='astronot'){const m=new THREE.Mesh(sp(.36,20,14),helmM);m.position.set(0,.76,.08);b.add(m)}
    const add=(g,x,y,z)=>{const m=mesh(g);m.position.set(x,y,z);b.add(m);return m},f=k===1||k===5||k===6?GEO.paw:k===2||k===4||k===8?GEO.pawF:GEO.foot;
    const u={b,yaw:0,feet:[add(f,-.13,0,.02),add(f,.13,0,.02)],sq:0,px:null};
    if(k===0||k===7||H3){const w=k===0?GEO.wingC:k===7?GEO.wingO:GEO['w_'+k];u.wings=[add(w,-.3,.47,0),add(w,.3,.47,0)]}if(k==='pal'){u.wings=[add(GEO.wingP,-.19,.27,0),add(GEO.wingP,.19,.27,0)];u.wings.forEach(w=>w.scale.setScalar(.6));u.feet.forEach(f=>f.position.x*=.6)}
    if(k===1)u.tail=add(GEO.mouseTail,0,.2,-.32);if(k===2)u.tail=add(GEO.foxTail,0,.3,-.26);if(k===8)u.tail=add(GEO.skunkTail,0,.2,-.2);if(k===4){u.ball=mesh(GEO.hogball);u.ball.position.y=.38;u.ball.visible=false;o.add(u.ball)}
    o.userData=u;return o;
  }
  function foePose(o,f,dt){
    const u=o.userData;if(f.k===3)return;let up=0;
    if(f.k===0)up=u.up=(u.up||0)+((f.fly?.75:0)-(u.up||0))*Math.min(1,dt*10);
    if(f.k===2){if(f.tel>0){u.b.rotation.x=-.28;o.position.x+=Math.sin(T*70)*.035;const a=[P/2,-P/2,0,P][f.d];u.aim=a}else if(f.dash>0)u.b.rotation.x=.4}
    if(u.ball){const on=f.ball>0;u.ball.visible=on;u.b.visible=!on;if(on)u.ball.rotation.set(T*13,u.yaw,0,'YXZ')}
    if(f.k===6){if(f.hop>0){const k=1-f.hop/.42;up=Math.sin(k*P)*1.05;u.b.scale.set(.9,1.14,.9)}else if(f.mk){u.b.scale.set(1.12,.78,1.12);u.aim=Math.atan2(f.mx-f.x,f.my-f.y)}}
    if(f.k===7){if(f.sw>0){up=.15+Math.sin(Math.min(1,f.sw/f.sd)*P)*.9;u.b.rotation.x=.45}else if(f.mk){u.aim=Math.atan2(f.mx-f.x,f.my-f.y);u.b.rotation.x=.18+Math.sin(T*30)*.03}else u.b.rotation.z=Math.sin(T*1.5+f.v)*.1}
    if(f.k===5){o.visible=!air(f);if(f.ug>1.8){const k=(2.5-f.ug)/.7;up=-k*.95;u.b.rotation.y=u.yaw+k*9}else if(f.next>4.6)u.b.scale.y=1+.15*Math.sin(T*18)}
    o.position.y=f.k===5&&f.ug>0?up:Math.max(o.position.y,up);
  }
  const LEAN=-.3,wx=x=>x-(W-1)/2,wz=y=>y-(H-1)/2;
  function pose(o,x,y,ph,dt,hop,flap){
    const u=o.userData;if(u.px!==null){const dx=x-u.px,dz=y-u.py,l=Math.hypot(dx,dz);if(l>.002&&l<.6){u.aim=Math.atan2(dx,dz);u.mv=.12}}u.px=x;u.py=y;u.mv=Math.max(0,(u.mv||0)-dt);
    let d=(u.aim||0)-u.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));u.yaw+=d*Math.min(1,dt*14);
    const mv=u.mv>0,s=Math.sin(ph);o.position.set(wx(x),mv?Math.abs(s)*hop:0,wz(y));o.rotation.x=LEAN;u.b.rotation.set(mv?.1:0,u.yaw,mv?s*.09:0);
    u.feet[0].position.z=.02+(mv?s*.12:0);u.feet[1].position.z=.02-(mv?s*.12:0);
    u.sq=Math.max(0,u.sq-dt*3.2);const q=u.sq>0?Math.sin(u.sq*P*2)*.28*u.sq:Math.sin(T*3+x)*.012;u.b.scale.set(1+q,1-q,1+q);
    if(u.wings){const a=flap?.9+Math.sin(T*18)*.75:mv?.35+Math.abs(s)*.4:.12;u.wings[0].rotation.z=-a;u.wings[1].rotation.z=a}
    if(u.tail)u.tail.rotation.y=Math.sin(T*8+x)*.45;
  }
  // Her tavuğun kendi hareketi: açılış gösterisinde uzun, oyunda kısa hâli
  const turn=(b,a,z)=>{const c=.45-.45*Math.cos(a),s=.45*Math.sin(a);if(z){b.rotation.z=a;b.position.set(s,b.position.y+c,b.position.z)}else{b.rotation.x=a;b.position.set(b.position.x,b.position.y+c,-s)}};
  function sig(o,id,t){
    const u=o.userData,b=u.b;b.position.set(0,0,0);b.rotation.set(0,0,0);b.scale.set(1,1,1);let f=.12;
    if(id==='horoz'){const k=t%2.6,q=k<.35?k/.35:0;if(k<.35)b.scale.set(1+.1*q,1-.2*q,1+.1*q);else if(k<1.75){const z=Math.min(1,(k-.35)*7);b.scale.set(1-.06*z,1+.16*z,1-.06*z);b.rotation.x=-.32*z+Math.sin(t*34)*.015;f=1.25+Math.sin(t*22)*.6}else b.rotation.z=Math.sin((k-1.75)*9)*.1}
    else if(id==='korsan'){b.position.y=Math.abs(Math.sin(t*5))*.16;b.rotation.z=Math.sin(t*5)*.2;b.rotation.y=Math.sin(t*2.5)*.7;f=.5+Math.sin(t*10)*.35}
    else if(id==='ninja'){const k=t%2.3;if(k<.22)b.scale.set(1.12,1-.9*k,1.12);else if(k<.95){const q=(k-.22)/.73;b.position.y=Math.sin(q*P)*.95;turn(b,q*2*P);f=1.4}else if(k<1.1)b.scale.set(1.14,.82,1.14);else if(k<1.65){b.rotation.y=(k-1.1)/.55*4*P;f=1.35}else{b.rotation.y=.5;b.rotation.z=.12;u.wings&&(f=1.1)}}
    else if(id==='astronot'){b.position.y=.4+Math.sin(t*1.7)*.16;turn(b,Math.sin(t*.8)*.75,1);b.rotation.y=t*.7;f=1.1+Math.sin(t*2)*.3}
    else{const k=t%2;if(k<1){b.rotation.x=Math.max(0,Math.sin(k*4*P))*.6}else{b.position.y=Math.abs(Math.sin((k-1)*2*P))*.35;f=.9+Math.sin(t*26)*.7}}
    if(u.wings){u.wings[0].rotation.z=-f;u.wings[1].rotation.z=f}
  }
  // Yumurtlarken ve yürürken huyu belli olur
  function flair(o,id,act,mv,ph){
    const b=o.userData.b,k=act>0?1-act:0;
    if(mv){if(id==='ninja')b.rotation.x=.3;else if(id==='horoz')b.rotation.x=-.12;else if(id==='korsan')b.rotation.z=Math.sin(ph)*.2}
    b.position.set(0,0,0);if(!(act>0))return;
    if(id==='ninja')b.rotation.y+=k*2*P;else if(id==='horoz')b.rotation.x=-.45*Math.sin(k*P);else if(id==='korsan')b.rotation.z=Math.sin(k*4*P)*.25;else if(id==='astronot')b.position.y=Math.sin(k*P)*.45;
  }
  const HOP={ninja:.05,astronot:.26,horoz:.15,korsan:.11};
  let show=null;
  function showFrame(){
    if(!show||show.id!==hen){
      const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(28,1,.1,60);s.add(new THREE.HemisphereLight(0xffffff,0x9a8f6a,.7));const l=new THREE.DirectionalLight(0xffffff,.85);l.position.set(-3,6,5);s.add(l);
      const o=animal(hen);s.add(o);const rays=new THREE.Group();for(let i=0;i<10;i++){const g=new THREE.BufferGeometry(),a=i*P/5,b=a+P/10;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,0,Math.cos(a)*14,Math.sin(a)*14,0,Math.cos(b)*14,Math.sin(b)*14,0]),3));rays.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col({tavuk:'#ffe98a',horoz:'#ffb648',korsan:'#4aa7c4',ninja:'#8a3f66',astronot:'#3d4f9c'}[hen]),transparent:true,opacity:.35,side:THREE.DoubleSide})))}rays.position.set(0,.6,-3);s.add(rays);
      s.background=col({tavuk:'#3f8f4c',horoz:'#d9682c',korsan:'#17607c',ninja:'#3a1f3f',astronot:'#141a40'}[hen]);const fl=new THREE.Mesh(cy(.95,1.05,.16,40),new THREE.MeshStandardMaterial({color:col('#f3c04a'),roughness:.8}));fl.position.y=-.08;s.add(fl);
      const bits=[];if(hen!=='ninja')for(let i=0;i<22;i++){const m=mesh(hen==='korsan'?GEO.coin:hen==='astronot'?GEO.yolk:hen==='horoz'?GEO.straw:GEO.pop,hen==='astronot'?new THREE.MeshBasicMaterial({color:0xffffff}):hen==='horoz'?new THREE.MeshStandardMaterial({color:col('#ffd23b')}):clay);m.userData.i=i;s.add(m);bits.push(m)}
      const ghosts=[];if(hen==='ninja')for(let i=0;i<4;i++){const m=new THREE.MeshBasicMaterial({color:col('#ff5f86'),transparent:true,opacity:.2-.04*i,depthWrite:false}),q=animal(hen);q.traverse(z=>{if(z.isMesh){z.material=m}});s.add(q);ghosts.push(q)}
      const smoke=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(GEO.heart,new THREE.MeshBasicMaterial({color:col('#fff8e3'),transparent:true,depthWrite:false}));s.add(m);smoke.push(m)}
      show={id:hen,s,c,o,rays,bits,ghosts,smoke};
    }
    const{s,c,o,rays,bits,ghosts,smoke}=show,t=showT;c.aspect=vw/vh;const L=vw>vh;c.fov=28;c.position.set(0,1.5,L?6.4:Math.max(7.4,3.9/c.aspect));c.lookAt(0,L?.85:.8,0);c.updateProjectionMatrix();
    const on=Math.min(1,Math.max(0,(t-.12)*5));sig(o,hen,Math.max(0,t-.35));o.scale.setScalar(Math.max(.01,on));o.rotation.y=.25;if(!calm)rays.rotation.z=t*.25;
    ghosts.forEach((g,i)=>{const q=t-.35-(i+1)*.055,k=q%2.3;g.visible=q>0&&((k>.22&&k<1)||(k>1.1&&k<1.7));if(g.visible){sig(g,hen,q);g.rotation.y=.25}});
    bits.forEach((m,i)=>{const a=mod(i*.618,1),b=mod(i*.414+.2,1);if(hen==='astronot')m.position.set((a-.5)*7,(b-.2)*5,-2+Math.sin(i)),m.scale.setScalar(.35+.3*Math.sin(t*3+i));else{const y=3.4-mod(t*(1+b*.7)+a*4.6,4.6);m.position.set((a-.5)*4.4,y,-.9+b*.8);m.rotation.set(t*2+i,t*3+i,i)}});
    smoke.forEach((m,i)=>{const k=Math.min(1,t/.7),a=i/14*2*P;m.visible=k<1;m.position.set(Math.cos(a)*k*1.3,.45+Math.sin(a)*k*.9,.4);m.scale.setScalar(5*(1-k)+.5);m.material.opacity=1-k});
    R.render(s,c);
  }
  let chickO=animal(hen);scene.add(chickO);const palO=animal('pal');palO.visible=false;scene.add(palO);
  const shO=new THREE.Mesh(flat,glowM('#4ab8ff',.9));shO.scale.setScalar(1.7);shO.visible=false;scene.add(shO);
  const iceB=new THREE.BoxGeometry(.98,1.05,.98),iceM=new THREE.MeshStandardMaterial({color:col('#a9e4ff'),transparent:true,opacity:.5,roughness:.08,depthWrite:false});
  let live=new Map(),gone=[],parts=[],theme3='',tilt=1,shift=[0,0],vw=1,vh=1,stage=null,clock=0,idle=0,lastMode='',had=false,slowN=0,avg=16,qual=0,boomT=0;
  const drop=o=>{scene.remove(o);if(o.userData.ring){scene.remove(o.userData.ring);o.userData.ring.material.dispose()}o.traverse(m=>{if(m.userData.own)m.material.dispose()})};
  function sync(list,make){for(const q of list)if(!live.has(q)){const o=make(q);scene.add(o);live.set(q,o)}}
  function spawn(k,x,z,n,pw){for(let i=0;i<n&&parts.length<560;i++){const a=Math.random()*2*P,v=Math.random()*pw;parts.push({k,x:x+Math.cos(a)*.2,y:.3+Math.random()*.3,z:z+Math.sin(a)*.2,vx:Math.cos(a)*v,vy:2.4+Math.random()*3.4,vz:Math.sin(a)*v,r:Math.random()*6,w:(Math.random()-.5)*16,s:k?1:.5+Math.random()*.55,t:1+Math.random()*.7,c:Math.random()})}}
  const setM=(m,i,x,y,z,rx,ry,rz,sx,sy=sx,sz=sx)=>m.setMatrixAt(i,M.compose(A.set(x,y,z),Q.setFromEuler(EU.set(rx,ry,rz)),B.set(sx,sy,sz)));
  const fini=(m,n)=>{m.count=n;m.instanceMatrix.needsUpdate=true};
  function statics(){
    dirty=false;const ti=chap(),t=TH[ti],q=(x,y,n)=>((x*73+y*151+G.level*37)*2654435761>>>0)%n,key=G.level+'/'+W;
    let a=0,m=0,b=0;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=wx(x),Z=wz(y);
      if(wall(x,y)){setM(I.rock,a++,X,0,Z,0,q(x,y,4)*P/2,0,1,.92+q(y,x,4)*.05,1);if(q(x,y,3)<2||ti===2)setM(I.moss,m++,X,0,Z,0,q(x,y,4)*P/2,0,1)}
      else if(map[y][x]){setM(I.bale,b,X,0,Z,0,q(x,y,2)*P/2,0,1,.95+q(y,x,3)*.05,1);setM(I.snow,b++,X,0,Z,0,0,0,1)}}
    fini(I.rock,a);fini(I.moss,m);fini(I.bale,b);fini(I.snow,ti===2?b:0);
    let ic=0;for(const k in run.ice||{}){const[x,y]=k.split(',').map(Number);if(ic<N)setM(I.ice,ic++,wx(x),.012,wz(y),0,0,0,1)}fini(I.ice,ic);
    if(key===theme3)return;theme3=key;
    rockM.color.copy(col(t.r[1]));mossM.color.copy(col(t.moss));stalkM.color.copy(col(['#c4d6b4','#ffb05a','#cfe6f2','#8f9fd8'][ti]));outer.material.color.copy(col(['#4d8f35','#a8612a','#c3d8e4','#3e5a5c'][ti]));scene.background=col(t.bg);
    hemi.intensity=[.62,.6,.58,.6][ti];hemi.color.copy(col(['#ffffff','#ffeed8','#eaf4ff','#b9c2ff'][ti]));sun.color.copy(col(['#fff6e0','#ffdcae','#ffffff','#cfd6ff'][ti]));sun.intensity=[.82,.86,.52,.62][ti];
    const px=72;tex.width=W*px;tex.height=H*px;const g=tex.getContext('2d');g.scale(px,px);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){g.fillStyle=(x+y)%2?t.a:t.b;g.fillRect(x,y,1.02,1.02);const k=q(x,y,7);
      if(k<3){g.strokeStyle=t.t;g.lineWidth=.05;g.lineCap='round';g.beginPath();for(const[c,l]of[[-.09,-.06],[0,0],[.09,.06]]){g.moveTo(x+.3+k*.2+c*.6,y+.75);g.lineTo(x+.3+k*.2+c+l,y+.57)}g.stroke()}
      if(k===3||k===4){const X=x+.3+k*.08,Y=y+.35+(k-3)*.3,c=t.f[q(y,x,3)];for(let i=0;i<5;i++)el(g,X+Math.cos(i*1.257)*.075,Y+Math.sin(i*1.257)*.075,.055,.055,c);el(g,X,Y,.045,.045,'#f2a51f')}}
    floorT.dispose();floorT.needsUpdate=true;floor.scale.set(W,H,1);
    let s=0,p=0,r=0;const L=W>H,sx=L?7:4,sz=L?3:7;
    for(let z=-sz;z<H+sz;z++)for(let x=-sx;x<W+sx;x++){if(x>-2&&x<W+1&&z>-2&&z<H+1)continue;for(const o of[0,.5]){const h=q(x+50,z+50,97)/97;if(s<700)setM(I.stalk,s++,wx(x)+o+(h-.5)*.3,-.05,wz(z)+(z>=H?.35:0)+(q(z+40,x+60,89)/89-.5)*.4,0,h*6+o*5,0,.85+h*.35)}}
    for(let x=0;x<=W;x++)for(const z of[-.62,H-.38]){setM(I.post,p++,wx(x)-.5,0,wz(z),0,0,0,1,z>0?.75:1,1);if(x<W)setM(I.rail,r++,wx(x),0,wz(z),0,0,0,1,z>0?.75:1,1)}
    for(let y=0;y<=H;y++)for(const x of[-.62,W-.38]){if(y&&y<H)setM(I.post,p++,wx(x),0,wz(y)-.5,0,0,0,1);if(y<H)setM(I.rail,r++,wx(x),0,wz(y),0,P/2,0,1)}
    fini(I.stalk,s);fini(I.post,p);fini(I.rail,r);
    const c=sun.shadow.camera,e=Math.max(W,H)/2+1.5;sun.position.set(-7,16,3);c.left=c.bottom=-e;c.right=c.top=e;c.near=2;c.far=34;c.updateProjectionMatrix();
  }
  // Tarlayı ekrandaki boş alana tam sığdır; kamera açısı ne olursa olsun
  function fit(){
    if(!stage)return;const th=.54+tilt*.38,sw=tilt*Math.sin(T*.35)*.28;cam.aspect=vw/vh;let lo=12,hi=300,bx;
    const box=d=>{cam.position.set(Math.sin(sw)*Math.sin(th)*d,Math.cos(th)*d,Math.cos(sw)*Math.sin(th)*d);cam.up.set(0,1,0);cam.lookAt(0,0,0);cam.near=Math.max(1,d-40);cam.far=d+60;cam.updateProjectionMatrix();cam.updateMatrixWorld();
      let r=[9,-9,9,-9];for(const x of[-1,1])for(const z of[-1,1])for(const y of[0,.6]){A.set(x*(W/2+.25),y,z*(H/2+.25)).project(cam);r=[Math.min(r[0],A.x),Math.max(r[1],A.x),Math.min(r[2],A.y),Math.max(r[3],A.y)]}return r};
    const w=stage.width/vw*2,h=stage.height/vh*2;
    for(let i=0;i<22;i++){const d=(lo+hi)/2;bx=box(d);if(bx[1]-bx[0]>w||bx[3]-bx[2]>h)lo=d;else hi=d}bx=box(hi);
    shift=[(stage.left+stage.width/2)/vw*2-1-(bx[0]+bx[1])/2,1-(stage.top+stage.height/2)/vh*2-(bx[2]+bx[3])/2];
  }
  const px=(x,h,y)=>{A.set(wx(x),h,wz(y)).project(cam);return[(A.x+1)/2*vw,(1-A.y)/2*vh]};
  function label(g,s,x,y,f,w,c,o,al){g.globalAlpha=al;g.font=`800 ${f}px "Baloo 2","Trebuchet MS",sans-serif`;g.lineWidth=w;g.strokeStyle=o;g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)}
  I.leaf.count=80;for(let i=0;i<80;i++)I.leaf.setColorAt(i,col(['#e2582b','#c23a1c','#f0a024'][i%3]));I.leaf.count=0;
  I.straw.count=220;for(let i=0;i<220;i++)I.straw.setColorAt(i,col('#e8b23c'));I.straw.count=0;
  const API={info:()=>R.info.render,
    clear(){for(const o of live.values())drop(o);for(const q of gone)drop(q.o);live=new Map();gone=[];parts=[];theme3='';chickO.userData.px=palO.userData.px=null;idle=0},
    pics:{},hen(){show=null;scene.remove(chickO);chickO=animal(hen);scene.add(chickO)},
    burst(x,y,straw){spawn(0,wx(x),wz(y),straw?2:5,2.6);if(straw)spawn(1,wx(x),wz(y),12,3.4);boom.position.set(wx(x),1.1,wz(y));boomT=.5},
    squash(){chickO.userData.sq=1;chickO.userData.act=1},
    resize(){vw=innerWidth;vh=innerHeight;stage=$('box').getBoundingClientRect();R.setPixelRatio(Math.min([2,1.4,1][qual],devicePixelRatio||1));R.setSize(vw,vh);const c=$('cv'),d=Math.min(2,devicePixelRatio||1);c.width=vw*d;c.height=vh*d;c.style.width=vw+'px';c.style.height=vh+'px';had=false;idle=0;fit()},
    // Açılıştaki kadro da aynı modellerden çekilir
    cast(){
      const s=new THREE.Scene(),c=new THREE.OrthographicCamera(-3,3,1.06,-.07,.1,20);s.add(new THREE.HemisphereLight(0xffffff,0xb0a080,.75));const l=new THREE.DirectionalLight(0xffffff,.7);l.position.set(-3,5,6);s.add(l);
      const eggO=mesh(GEO.egg),au=mesh(GEO.cob,goldM);eggO.scale.setScalar(1.15);au.scale.setScalar(1.05);[animal(hen),eggO,au,animal(0),animal(1),animal(2)].forEach((o,i)=>{o.position.x=i-2.5;if(o.userData.b)o.userData.b.rotation.y=i>2?-.35:.35;s.add(o)});
      c.position.set(0,1.2,8);c.lookAt(0,0,0);c.position.y=1.2;R.setPixelRatio(1);R.setSize(828,156,false);R.setClearColor(0,0);R.render(s,c);const k=$('cast').getContext('2d');k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,828,156);k.drawImage($('cv3'),0,0);
      if(!API.pics.tavuk){const z=new THREE.OrthographicCamera(-.62,.62,1.2,-.04,.1,20);z.position.set(0,1.4,8);z.lookAt(0,.2,0);while(s.children.length>2)s.remove(s.children[2]);R.setSize(140,140,false);for(const q of HENS){const o=animal(q.id);o.userData.b.rotation.y=.4;s.add(o);R.render(s,z);const c=document.createElement('canvas');c.width=c.height=140;c.getContext('2d').drawImage($('cv3'),0,0);API.pics[q.id]=c;s.remove(o)}for(let i=0;i<9;i++){if(i===3)continue;const o=animal(i);o.userData.b.rotation.y=.4;s.add(o);R.render(s,z);const c=document.createElement('canvas');c.width=c.height=140;c.getContext('2d').drawImage($('cv3'),0,0);API.pics['f'+i]=c;s.remove(o)}}
    },
    frame(now){
      const real=Math.min(.1,(now-clock)/1000);clock=now;if(mode==='show'){lastMode=mode;const g=C;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,$('cv').width,$('cv').height);showFrame();return}if(mode!==lastMode){lastMode=mode;idle=0}
      idle+=real;const run3=mode==='play';if(!run3&&mode!=='start'&&idle>1.3&&!dirty)return; // molada pil harcama
      const dt=run3?real*(slow>0?.25:1):0;
      // Cihaz yavaşsa kaliteyi kendiliğinden düşür
      if(run3&&real<.1&&!API.fixed){avg+=(real*1000-avg)*.03;if(avg>25&&++slowN>90&&qual<2){qual++;slowN=0;avg=16;if(qual===2)sun.castShadow=false;else{sun.shadow.mapSize.set(1024,1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}API.resize()}else if(avg<=25)slowN=0}
      if(dirty)statics();
      const want=mode==='start'?1:0;if(Math.abs(want-tilt)>.001||tilt>.01){tilt+=(want-tilt)*Math.min(1,real*(want?3:5));if(!want&&tilt<.01)tilt=0;fit()}
      // tavuk
      const h=hero;const cu=chickO.userData;pose(chickO,h.x,h.y,h.walk*(hen==='astronot'?.75:1.1),real,HOP[hen]||.13);cu.act=Math.max(0,(cu.act||0)-real*2.6);flair(chickO,hen,cu.act,cu.mv>0,h.walk*1.1);chickO.scale.setScalar(1.06);chickO.visible=!!h.dead||h.inv<=0||Math.sin(T*22)>-.4||!run3;
      if(h.dead){const k=1.1-h.dead;chickO.position.y=Math.sin(Math.min(1,k/1.1)*P)*1.1;chickO.userData.b.rotation.y=k*11;chickO.scale.setScalar(Math.max(.05,Math.min(1,h.dead*1.6)))}
      palO.visible=!!pal;if(pal)pose(palO,pal.x,pal.y,pal.walk,real,.12);
      shO.visible=shields()>0&&!h.dead&&mode!=='start';if(shO.visible)shO.position.set(wx(h.x),.04,wz(h.y));
      // hayvanlar
      sync(foes,f=>{const b=f.k===3,o=animal(b?f.skin:f.k);if(b){const g=new THREE.Group();for(let i=0;i<f.max;i++){const m=new THREE.Mesh(GEO.heart,new THREE.MeshBasicMaterial({color:col('#ff4a35')}));m.userData.own=1;m.position.x=(i-(f.max-1)/2)*.19;g.add(m)}g.position.set(0,1.18,0);o.add(g);o.userData.hp=g;const r=new THREE.Mesh(flat,new THREE.MeshBasicMaterial({map:softT,color:col('#e02010'),transparent:true,opacity:.6,depthWrite:false}));r.userData.own=1;o.userData.ring=r;r.scale.setScalar(2.1);scene.add(r)}return o});
      for(const f of foes){const o=live.get(f),u=o.userData,b=f.k===3;if(f.fz>0&&!u.ice){u.ice=new THREE.Mesh(iceB,iceM);u.ice.position.y=.5;o.add(u.ice)}if(u.ice)u.ice.visible=f.fz>0;pose(o,f.x,f.y,f.fz>0?1:T*(6+f.v*3)+f.v*9,f.fz>0?0:real,f.k===1?.05:.1,(b&&(f.skin===0||f.skin===7))||f.fly||f.sw>0);foePose(o,f,real);
        if(b){const over=map[Math.round(f.y)]&&map[Math.round(f.y)][Math.round(f.x)];u.hy=(u.hy||.1)+((over?.62:.1)-(u.hy||.1))*Math.min(1,real*8);o.position.y+=u.hy+(f.skin===0?.08*Math.sin(T*5):0);o.scale.setScalar(1.7);o.visible=!(f.inv>0&&Math.sin(T*30)>.3);u.hp.children.forEach((m,i)=>m.material.color.copy(col(i<f.hp?'#ff4a35':'#4a4038')));u.ring.position.set(wx(f.x),.03,wz(f.y))}}
      // mısırlar ve ödüller
      sync(bombs,()=>mesh(GEO.egg));for(const b of bombs){const o=live.get(b),w=b.t<.8?22:10,k=(b.twin?.72:1)+.09*Math.sin((2.3-b.t)*w),age=Math.min(1,(2.3-b.t)*7);o.material=b.t<.8&&Math.sin(b.t*30)>0?hotM:clay;o.position.set(wx(b.x+b.ox),0,wz(b.y+b.oy));o.rotation.set(LEAN*.8,b.x+b.y,b.dx?-b.dx*.35:Math.sin((2.3-b.t)*(b.t<.8?34:9))*(b.t<.8?.16:.05));o.scale.set(1.08*k*age,1.08*(2-k)*age,1.08*k*age)}
      sync(items,q=>{if(q.k==='g'){const o=new THREE.Group(),c=mesh(GEO.cob,goldM),g=new THREE.Mesh(flat,glowM('#ffc020'));g.position.y=.05;g.userData.own=1;o.add(c,g);return o}const o=new THREE.Group(),s=mesh(GEO.slab),f=new THREE.Mesh(cardG,cardM[q.k]);f.position.z=.075;o.add(s,f);return o});
      for(const q of items){const o=live.get(q);o.position.set(wx(q.x),0,wz(q.y));if(q.k==='g'){const[c,g]=o.children;c.position.y=.12+Math.abs(Math.sin(T*4))*.14;c.rotation.set(-.25,T*3,0);g.scale.setScalar(.7+1.6*q.t/(q.m||8));o.visible=!(q.t<2.5&&Math.sin(q.t*18)>.35)}else{o.position.y=.5+Math.sin(T*4+q.x)*.05;o.rotation.set(-.72,Math.sin(T*2.2+q.x)*.22,0)}}
      // Kaybolanlar: kovulan hayvan havaya savrulur
      if(live.size>foes.length+bombs.length+items.length){const S=new Set([...foes,...bombs,...items]);for(const[q,o]of live)if(!S.has(q)){live.delete(q);if(o.userData.ring)o.userData.ring.visible=false;if(o.userData.b&&run3){if(o.userData.hp)o.userData.hp.visible=false;o.visible=true;gone.push({o,t:.75,s:o.scale.x,y:o.position.y,d:Math.random()<.5?-1:1})}else drop(o)}}
      for(const q of gone){q.t-=dt;const k=1-q.t/.75;q.o.position.y=q.y+Math.sin(k*P*.8)*2;q.o.position.x+=q.d*dt*1.6;q.o.rotation.z=-q.d*k*7;q.o.scale.setScalar(Math.max(.01,q.s*(1-k*k)))}gone=gone.filter(q=>q.t>0||drop(q.o));
      // kapı ve ipucu
      gateO.visible=!!door;if(door){const o=!foes.length;gateO.position.set(wx(door.x),0,wz(door.y));panel.visible=!o;beam.visible=glow.visible=o;beam.material.opacity=.24+.12*Math.sin(T*5);glow.scale.setScalar(1.9+.3*Math.sin(T*5))}
      hint.visible=false;if(!foes.length&&!door)for(const k in hid)if(hid[k]==='door'){const[x,y]=k.split(',').map(Number);hint.visible=true;hint.position.x=wx(x);hint.position.z=wz(y);hint.material.opacity=.35+.3*Math.sin(T*6)}
      // patlama
      {let a=0,b=0,c=0,q=0;marks((x,y,k,r)=>{const p=1+.12*Math.sin(T*16)+r*.4;if(k===5){for(let i=0;i<5&&c<60;i++)setM(I.dirt,c++,wx(x)+Math.cos(i*1.26)*.2,.05+Math.abs(Math.sin(T*22+i*2))*.07,wz(y)+Math.sin(i*1.26)*.2,0,i,0,1.9)}else if(k===7){if(a<20)setM(I.markR,a++,wx(x),.06,wz(y),0,0,0,p*1.15)}else if(b<20)setM(I.markO,b++,wx(x),.055,wz(y),0,0,0,p*.75)});
       for(const o of clouds)for(let i=0;i<3&&q<200;i++)setM(I.cloud,q++,wx(o.x)+Math.sin(T*1.3+i*2.1+o.x)*.22,.28+i*.13+Math.sin(T*2+i)*.04,wz(o.y)+Math.cos(T*1.1+i*2.1+o.y)*.22,0,0,0,Math.min(1,o.t)*(1.25-i*.15));fini(I.markR,a);fini(I.markO,b);fini(I.dirt,c);fini(I.cloud,q)}
      let n=0,m=0,e=0,sn=0,yn=0;
      for(const f of fl){const k=Math.min(1,(.5-f.t)*9)*Math.min(1,f.t*6),X=wx(f.x),Z=wz(f.y);if(e<200)setM(I.fire,e++,X,.06,Z,0,0,0,2*k);if(n<400)for(let i=0;i<4;i++){const a=f.r+i*1.57;setM(I.pop,n++,X+Math.cos(a)*.25,.12+.3*k+(i%2)*.16,Z+Math.sin(a)*.25,Math.sin(f.r+i)*.5+.25,a,0,1.85*k)}}
      let en=0;for(const q of embers){const z=Math.min(1,q.t*2)*(1.25+.15*Math.sin(T*14+q.x*3+q.y));if(en<190)setM(I.ember,en++,wx(q.x),.05,wz(q.y),0,0,0,z);if(e<200)setM(I.fire,e++,wx(q.x),.07,wz(q.y),0,0,0,z*.6)}fini(I.ember,en);
      for(const p of parts){p.t-=dt;p.vy-=11*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=p.w*dt;if(p.y<.09&&p.vy<0){p.y=.09;p.vy*=-.42;p.vx*=.6;p.vz*=.6;p.w*=.5}
        const s=p.s*Math.min(1,p.t*4);if(s<=0)continue;if(p.k){if(m<220){setM(I.straw,m,p.x,p.y,p.z,p.r,p.r*.7,p.r*.4,s);I.straw.setColorAt(m++,C3.setHSL(.115+p.c*.02,.85,.32+p.c*.25))}}else if(p.c<.6){if(sn<260)setM(I.shell,sn++,p.x,p.y,p.z,p.r,p.r*.6,p.r*.3,s*1.25)}else if(yn<200)setM(I.yolk,yn++,p.x,p.y*.9,p.z,0,0,0,s*1.2,p.y<.12?s*.5:s*1.2,s*1.2)}
      parts=parts.filter(p=>p.t>0);fini(I.pop,n);fini(I.shell,sn);fini(I.yolk,yn);fini(I.straw,m);if(I.straw.instanceColor)I.straw.instanceColor.needsUpdate=true;fini(I.fire,e);
      {const c=chap(),n=c&&!calm?ambient(now):0;for(let i=0;i<n;i++){const[x,y,h,a]=amb(i);if(c===1)setM(I.leaf,i,wx(x),h,wz(y),T*2+i,i,ambT*2+i,a);else setM(c===2?I.flake:I.fly,i,wx(x),h,wz(y),0,0,0,c===2?a:a*1.3)}fini(I.leaf,c===1?n:0);fini(I.flake,c===2?n:0);fini(I.fly,c===3?n:0)}
      boomT=Math.max(0,boomT-dt);boom.intensity=boomT*5;
      const q=shake>0&&!calm?shake*.05:0;cam.updateProjectionMatrix();const pe=cam.projectionMatrix.elements;pe[8]=-(shift[0]+Math.sin(T*90)*q);pe[9]=-(shift[1]+Math.cos(T*77)*q);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      R.render(scene,cam);
      // yazılar
      const g=C,d=Math.min(2,devicePixelRatio||1),gold=run3?items.filter(q=>q.k==='g'):[],nite=dark(),txt=pops.length||msg>0||gold.length||nite;if(!txt&&!had)return;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,vw,vh);had=!!txt;if(nite){const u=px(1,0,0)[0]-px(0,0,0)[0];night(g,(x,y)=>px(x-.5,.3,y-.5),u,0,0,vw,vh)}if(!txt||!run3)return;
      g.textAlign='center';g.lineJoin='round';const cx=stage.left+stage.width/2,cy=stage.top+stage.height*.42,u=Math.min(46,stage.width/9);
      for(const q of gold){const[x,y0]=px(q.x,1.05,q.y),y=y0-25,k=q.t/(q.m||8),c=q.t<2.5?'#ff5a42':'#ffd23b';
        g.globalAlpha=1;g.beginPath();g.arc(x,y,14,0,7);g.fillStyle='#33200f';g.fill();g.lineCap='round';g.lineWidth=3.5;
        g.strokeStyle='rgba(255,248,227,.25)';g.beginPath();g.arc(x,y,11,0,7);g.stroke();g.strokeStyle=c;g.beginPath();g.arc(x,y,11,-Math.PI/2,-Math.PI/2+Math.PI*2*k);g.stroke();
        g.textBaseline='middle';label(g,String(Math.ceil(q.t)),x,y+1,14,0.01,q.t<2.5?'#ff9a86':'#fff8e3','#33200f',1);g.textBaseline='alphabetic'}
      for(const p of pops){const a=Math.min(1,p.t*3);if(p.z)label(g,p.s,cx,cy-u*1.25,u*(1+Math.max(0,p.t-1.1)*2),u*.25,'#ffe14a','#a3371f',a);else{const[x,y]=px(p.x-.5,.7,p.y-.3);label(g,p.s,x,y,17,5,'#ffe14a','#33200f',a)}}
      if(msg>0)label(g,toastT,cx,cy,Math.min(u*.95,stage.width/(toastT.length*.56)),u*.24,'#fff8e3','#123c22',Math.min(1,msg*2.5));g.globalAlpha=1;
    }};
  const C3=new THREE.Color();
  $('cv3').addEventListener('webglcontextlost',e=>{e.preventDefault();noGL=true;setView(false)});
  return API;
}
