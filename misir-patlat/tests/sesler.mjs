// Sesleri dosyaya çevirip ölçer: her biri duyuluyor mu, patlıyor mu, tavuklar birbirinden farklı mı?
import{ac,eq}from'./ortak.mjs';import{writeFileSync,mkdirSync}from'node:fs';
const out=process.env.SES_KLASOR;
await ac(async(p,x)=>{
  const names=await x("[...HENS.flatMap(h=>[['yumurtla-'+h.id,`HENV['${h.id}'].lay(1,true)`],['sevinc-'+h.id,`HENV['${h.id}'].cheer()`]]),...[0,1,2,4,5,6,7,8].map(k=>['hayvan-'+FOE[k].n,`SFX.foe(${k},1,.3)`]),...['boom','kick','shield','die','gold','coin','pick','wind','dig','puff','card','no'].map(n=>[n,`SFX.${n}()`]),['kombo','SFX.combo(4)'],['dev','SFX.boss(4)']]");
  const res=[];
  for(const[n,code]of names){
    const r=await p.evaluate(async({code,wav})=>{
      const c=new OfflineAudioContext(1,44100*2.2,44100);window.X(`setAudio.call;1`);window.__c=c;window.X(`setAudio(window.__c);boomAt=-1;${code};1`);
      const d=(await c.startRendering()).getChannelData(0);let pk=0,sum=0,last=0,zc=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);pk=Math.max(pk,a);sum+=a*a;if(a>.004)last=i;if(i&&d[i]*d[i-1]<0&&a>.002)zc++}
      return{pk:+pk.toFixed(2),sn:+(last/44100).toFixed(2),parlak:Math.round(zc/(last/44100)/2),rms:+Math.sqrt(sum/Math.max(1,last)).toFixed(3),pcm:wav?Array.from(d.slice(0,last+2000),v=>Math.round(Math.max(-1,Math.min(1,v))*32767)):null}},{code,wav:!!out});
    if(out){mkdirSync(out,{recursive:true});const b=Buffer.alloc(44+r.pcm.length*2);b.write('RIFF');b.writeUInt32LE(36+r.pcm.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(44100,24);b.writeUInt32LE(88200,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(r.pcm.length*2,40);r.pcm.forEach((v,i)=>b.writeInt16LE(v,44+i*2));writeFileSync(`${out}/${n}.wav`,b)}
    delete r.pcm;res.push([n,r]);
  }
  if(process.env.AYRINTI)for(const[n,r]of res)console.log(n.padEnd(20),JSON.stringify(r));
  eq(res.filter(([,r])=>r.pk<.04||r.pk>1||r.sn<.05).map(([n])=>n),[]);
  console.log('sesler tamam',res.length);
});
