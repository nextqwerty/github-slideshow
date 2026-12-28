// Windows uygulaması: www/ klasörünü pencerede açar. Oyunun internete ya da dosyalara erişimi yoktur.
const{app,BrowserWindow,shell}=require('electron'),path=require('path');
if(!app.requestSingleInstanceLock())app.quit();
let win;
app.whenReady().then(()=>{
  win=new BrowserWindow({width:1100,height:760,minWidth:420,minHeight:420,backgroundColor:'#1f6238',autoHideMenuBar:true,title:'Mısır Patlat',webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
  win.setMenu(null);
  win.webContents.setWindowOpenHandler(({url})=>{if(url.startsWith('https://'))shell.openExternal(url);return{action:'deny'}});
  win.webContents.on('will-navigate',e=>e.preventDefault());
  win.webContents.on('before-input-event',(e,k)=>{if(k.type==='keyDown'&&k.key==='F11'){win.setFullScreen(!win.isFullScreen());e.preventDefault()}});
  win.loadFile(path.join(__dirname,'../www/index.html'));
});
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
app.on('window-all-closed',()=>app.quit());
