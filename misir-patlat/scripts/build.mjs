// Kaynak dosyaları tek sayfada birleştirir.
//   dist/index.html : tek dosya, tarayıcı/artifact için (three.js ve yazı tipi internetten)
//   www/            : telefon ve Windows uygulaması için, internetsiz çalışır
import{readFileSync as rd,writeFileSync as wr,mkdirSync,copyFileSync}from'node:fs';
import{dirname,join}from'node:path';import{fileURLToPath}from'node:url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),r=f=>rd(join(root,f),'utf8');
// Sıra önemli: hepsi tek blokta, aynı adları paylaşır
const js='{\n'+['platform','oyun','ses','hayvanlar','cizim2b','sahne3b','arayuz'].map(f=>r(`src/js/${f}.js`)).join('\n')+'}\n';
const page=(style,three)=>r('src/index.html').replace('<!--STIL-->',()=>`${style}\n<style>\n${r('src/style.css')}</style>`).replace('<!--KOD-->',()=>`<script src="${three}"></script>\n<script>\n${js}</script>`);
mkdirSync(join(root,'dist'),{recursive:true});mkdirSync(join(root,'www/fonts'),{recursive:true});
wr(join(root,'dist/index.html'),page('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&display=swap">','https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'));
if(process.argv.includes('--web'))process.exit();
const faces=[];for(const w of[600,800])for(const[s,u]of[['latin-ext','U+0100-02FF,U+1E00-1EFF,U+20A0-20CF'],['latin','U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+2190-2193']]){
  const f=`baloo-2-${s}-${w}-normal.woff2`;copyFileSync(join(root,'node_modules/@fontsource/baloo-2/files',f),join(root,'www/fonts',f));
  faces.push(`@font-face{font-family:"Baloo 2";font-weight:${w};font-display:swap;src:url(fonts/${f}) format("woff2");unicode-range:${u}}`)}
copyFileSync(join(root,'node_modules/three/build/three.min.js'),join(root,'www/three.min.js'));
wr(join(root,'www/index.html'),page(`<style>${faces.join('')}</style>`,'three.min.js').replace('width=device-width,initial-scale=1','width=device-width,initial-scale=1,viewport-fit=cover'));
