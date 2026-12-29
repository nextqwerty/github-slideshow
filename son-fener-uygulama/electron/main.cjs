// Windows (ve Mac/Linux) penceresi. Oyun dosyaları oyun:// adresinden, yalnız www klasöründen okunur.
const { app, BrowserWindow, protocol, net, shell, screen } = require('electron'), path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const W = path.join(__dirname, '../www');
protocol.registerSchemesAsPrivileged([{ scheme: 'oyun', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();
let win; app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
const YER = path.join(app.getPath('userData'), 'pencere.json'); let yer = {}; try { yer = JSON.parse(fs.readFileSync(YER)); } catch { }
app.whenReady().then(() => {
  protocol.handle('oyun', q => { const f = path.normalize(path.join(W, decodeURIComponent(new URL(q.url).pathname))); return f === W || f.startsWith(W + path.sep) ? net.fetch(pathToFileURL(f === W || f === W + path.sep ? path.join(W, 'index.html') : f).toString()) : new Response('', { status: 403 }); });
  const { height } = screen.getPrimaryDisplay().workAreaSize, h = Math.min(940, height - 40);
  win = new BrowserWindow({ width: yer.width || Math.round(h * .56), height: yer.height || h, minWidth: 360, minHeight: 600, backgroundColor: '#10133a', autoHideMenuBar: true, title: 'Son Fener', icon: path.join(__dirname, '../kaynak/simge.png'), webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false } });
  win.removeMenu(); if (yer.max) win.maximize(); win.loadURL('oyun://son-fener/index.html');
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' }; }); win.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('oyun://')) e.preventDefault(); });
  win.webContents.session.setPermissionRequestHandler((w, p, ok) => ok(p === 'fullscreen' || p === 'clipboard-sanitized-write'));
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.on('close', () => { try { const b = win.getNormalBounds(); fs.writeFileSync(YER, JSON.stringify({ width: b.width, height: b.height, max: win.isMaximized() })); } catch { } });
});
app.on('window-all-closed', () => app.quit());
