// Bütün testler aynı anda
import{spawn}from'node:child_process';import{root}from'./ortak.mjs';
const r=await Promise.all(['temel','kartlar','hayvanlar','sesler'].map(n=>new Promise(ok=>{const c=spawn(process.execPath,[`tests/${n}.mjs`],{cwd:root}),o=[];const t=setTimeout(()=>{o.push('SÜRE DOLDU '+n+'\n');c.kill()},150000);for(const s of[c.stdout,c.stderr])s.on('data',d=>o.push(d));c.on('close',k=>{clearTimeout(t);process.stdout.write(o.join(''));ok(k)})})));
if(r.some(Boolean)){console.log('BAŞARISIZ');process.exit(1)}console.log('HEPSİ TAMAM');
