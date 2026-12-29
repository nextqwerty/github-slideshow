# Uygulama simgesi ve açılış resmini bütün boyutlara dağıtır: python3 kaynak/simgeler.py  (Pillow gerekir)
from PIL import Image, ImageDraw; import glob, os
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(B)
s = Image.open('kaynak/simge.png').convert('RGB').resize((1024, 1024)); on = Image.open('kaynak/on.png').convert('RGBA'); R = Image.LANCZOS
def kose(n, r):
    m = Image.new('L', (n * 4, n * 4), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, n * 4 - 1, n * 4 - 1), r * n * 4, fill=255); i = s.resize((n, n), R).convert('RGBA'); i.putalpha(m.resize((n, n), R)); return i
s.save('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'); kose(256, .18).save('kaynak/simge.ico', sizes=[(k, k) for k in (16, 24, 32, 48, 64, 128, 256)]); s.resize((512, 512), R).save('magaza/simge-512.png')
for f in glob.glob('android/app/src/main/res/mipmap-*/ic_launcher*.png'):
    n = Image.open(f).width; (on.resize((n, n), R) if 'foreground' in f else kose(n, .5 if 'round' in f else .2)).save(f)
for f in glob.glob('android/app/src/main/res/drawable*/splash.png') + glob.glob('ios/App/App/Assets.xcassets/Splash.imageset/*.png'):
    w, h = Image.open(f).size; k = int(min(w, h) * (.2 if 'ios' in f else .4)); i = Image.new('RGB', (w, h), '#2f86a6'); q = kose(k, .2); i.paste(q, ((w - k) // 2, (h - k) // 2), q); i.save(f, optimize=True)
