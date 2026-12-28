// Telefon uygulaması ve masaüstü farkları tek yerde. Web'de hepsi sessizce atlanır.
const Platform=(()=>{
  const cap=window.Capacitor,plug=n=>cap&&cap.isNativePlatform&&cap.isNativePlatform()&&cap.Plugins&&cap.Plugins[n];
  return{
    // iOS, tarayıcı deposunu silebilir: uygulamada kaydın bir kopyası cihazın kendi ayarlarında durur
    async restore(key){try{const p=plug('Preferences');if(p&&!localStorage.getItem(key)){const{value}=await p.get({key});if(value)localStorage.setItem(key,value)}}catch(e){}},
    save(key,value){try{localStorage.setItem(key,value)}catch(e){}try{const p=plug('Preferences');if(p)p.set({key,value})}catch(e){}},
    buzz(n){try{const h=plug('Haptics');if(h)h.vibrate({duration:n});else if(navigator.vibrate)navigator.vibrate(n)}catch(e){}},
    // Android geri tuşu: oyundaysan mola, menüdeysen geri
    onBack(fn){try{const a=plug('App');if(a)a.addListener('backButton',()=>{if(!fn())a.minimizeApp?a.minimizeApp():a.exitApp()})}catch(e){}}
  };
})();
