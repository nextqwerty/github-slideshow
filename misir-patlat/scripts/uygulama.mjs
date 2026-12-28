// Telefon projesini hazırlar: node scripts/uygulama.mjs android | ios
import{existsSync}from'node:fs';import{execSync}from'node:child_process';
const p=process.argv[2];if(!['android','ios'].includes(p)){console.error('android ya da ios yaz');process.exit(1)}
const run=c=>execSync(c,{stdio:'inherit'});
run('node scripts/build.mjs');if(!existsSync(p))run(`npx cap add ${p}`);run(`npx cap sync ${p}`);
console.log(`Hazır. Açmak için: npx cap open ${p}`);
