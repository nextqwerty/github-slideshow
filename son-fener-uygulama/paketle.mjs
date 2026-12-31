// Windows için "Son Fener.exe" klasörünü üretir: dist/. Kurulum gerektirmez, zip'leyip dağıtılır.
import { packager } from '@electron/packager'; import path from 'path'; import { fileURLToPath } from 'url'; import fs from 'fs';
const B = path.dirname(fileURLToPath(import.meta.url)), p = JSON.parse(fs.readFileSync(path.join(B, 'package.json'))), GEREK = ['', '/package.json', '/www', '/electron', '/kaynak', '/kaynak/simge.png'];
const out = await packager({ dir: B, out: path.join(B, 'dist'), overwrite: true, name: 'Son Fener', executableName: 'Son Fener', platform: process.argv[2] || 'win32', arch: 'x64', asar: true, prune: false, icon: path.join(B, 'kaynak/simge.ico'), appVersion: p.version, appCopyright: 'Son Fener',
  electronVersion: JSON.parse(fs.readFileSync(path.join(B, 'node_modules/electron/package.json'))).version, ignore: f => !(GEREK.includes(f) || f.startsWith('/www/') || f.startsWith('/electron/')) });
console.log(out.join('\n'));
