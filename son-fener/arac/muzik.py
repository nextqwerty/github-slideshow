"""Son Fener müzikleri ve sesleri: gerçek çalgı kayıtlarından (VSCO 2 Community Edition, CC0) üretilir.
Kullanım: python3 muzik.py <VSCO-2-CE klasörü> <çıktı klasörü> [parça adı ...]
Beste ve düzenleme bu dosyadadır. Bütün parçalar aynı "Fener" ezgisini paylaşır."""
import sys, os, re, glob, subprocess, zlib
import numpy as np, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt, resample_poly
SR = 44100; SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def m(s):  # 'D5', 'Bb4', 'C#3' -> midi (C4 = 60)
    r = re.match(r'([A-G])([#b]?)(-?\d)$', s); return NOTE[r[1]] + {'#': 1, 'b': -1, '': 0}[r[2]] + 12 * (int(r[3]) + 1)

def pitch(x, guess):  # adındaki notayı gerçek frekansla doğrular, oktav ve akort farkını düzeltir
    s = x.mean(1); a = int(np.argmax(np.abs(s))); s = s[a + 1500:a + 1500 + 16384]
    if len(s) < 6000: return guess
    f = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 17)); fr = np.fft.rfftfreq(1 << 17, 1 / SR); best = (-1, guess)
    for o in (-24, -12, 0, 12, 24):
        for c in np.arange(-.5, .51, .1):
            h = 440 * 2 ** ((guess + o + c - 69) / 12)
            if h < 28 or h > 4500: continue
            e = sum(f[int(h * k / fr[1])] / k ** .4 for k in range(1, 7) if h * k < 15000) - .8 * sum(f[int(h * (k + .5) / fr[1])] for k in range(0, 4) if h * (k + .5) < 15000)
            if e > best[0]: best = (e, guess + o + c)
    return best[1]

class Inst:
    def __init__(s, pat, gain=1, pan=0, wet=.3, att=.004, rel=.18, tune=True):
        s.gain, s.pan, s.wet, s.att, s.rel, s.z, s.last = gain, pan, wet, att, rel, [], None
        for f in sorted(glob.glob(os.path.join(SRC, pat))):
            n = re.search(r'_([A-G]#?)(-?\d)(?=[_.])', f); v = re.search(r'_v(\d)|_(pp|mf|f)(?=[_.])', f)
            if not n: continue
            s.z.append(dict(f=f, k=NOTE[n[1][0]] + (len(n[1]) > 1) + 12 * (int(n[2]) + 2), v=int(v[1]) if v and v[1] else {'pp': 1, 'mf': 2, 'f': 3}.get(v[2] if v else '', 1), x=None))
        assert s.z, pat
        if tune:  # adlandırma oktavını çalgının tamamı için bir kez bul
            d = []
            for z in s.z[::max(1, len(s.z) // 7)]: d.append(round((pitch(load(z['f']), z['k']) - z['k']) / 12) * 12)
            o = max(set(d), key=d.count)
            for z in s.z: z['k'] += o
        s.vs = sorted({z['v'] for z in s.z})
    def get(s, note, vel, r):
        want = s.vs[min(len(s.vs) - 1, int(vel * len(s.vs)))]; c = sorted(s.z, key=lambda z: abs(z['k'] - note) * 2 + abs(z['v'] - want) * 1.5 + (3 if z is s.last else 0) + r.random() * .5); z = s.last = c[0]
        if z['x'] is None:
            x = load(z['f']); p = pitch(x, z['k']); z['p'] = p if abs(p - z['k']) < .8 else z['k']; e = np.sqrt(np.convolve((x[:SR] ** 2).mean(1), np.ones(882) / 882, 'same'))
            z['x'] = x * np.clip((.16 / (np.sqrt((x[:int(.7 * SR)] ** 2).mean()) + 1e-6)) ** .75, .35, 3); z['lag'] = min(.13, np.argmax(e > e.max() * .5) / SR)  # notalar eşit gürlükte, yavaş başlayan çalgı biraz önden girer
        return z
cache = {}
def load(f):
    if f not in cache:
        x, sr = sf.read(f, always_2d=True); x = x[:, :2] if x.shape[1] > 1 else np.repeat(x, 2, 1)
        if sr != SR: x = resample_poly(x, SR, sr, axis=0)
        e = np.abs(x).max(1); t = np.argmax(e > e.max() * .02); x = x[max(0, t - 60):]; cache[f] = (x / (np.abs(x).max() + 1e-9)).astype(np.float32)
    return cache[f]
def shift(x, semi, n):
    r = 2 ** (semi / 12); t = np.arange(min(n, int((len(x) - 2) / r))) * r; i = t.astype(int); f = (t - i)[:, None]; return x[i] * (1 - f) + x[i + 1] * f

def room(sec, seed, bright=5200):
    r = np.random.default_rng(seed); n = int(sec * SR); t = np.arange(n) / SR; x = r.standard_normal((n, 2)) * np.exp(-6.2 * t / sec)[:, None]; x[:int(.012 * SR)] = 0
    x = sosfilt(butter(1, bright, 'low', fs=SR, output='sos'), x, axis=0); x = sosfilt(butter(2, 180, 'high', fs=SR, output='sos'), x, axis=0)
    for d, g in ((.017, .5), (.029, .38), (.041, .3), (.057, .2)): x[int(d * SR), r.integers(2)] += g * 6
    return x / np.sqrt((x ** 2).sum(0))
HALL = room(2.3, 5)

PRE = .15
class Song:
    def __init__(s, bpm, bars, seed=1): s.b = 60 / bpm; s.L = int(round(bars * 4 * s.b * SR)); s.dry = np.zeros((s.L + 7 * SR, 2)); s.wet = np.zeros_like(s.dry); s.r = np.random.default_rng(seed)
    def put(s, x, t, g, pan, wet):
        i = max(0, int((t + PRE) * SR)); x = x[:len(s.dry) - i] * g; a = (pan + 1) * np.pi / 4; x = x * np.array([np.cos(a), np.sin(a)]) * 1.41
        s.dry[i:i + len(x)] += x * (1 - wet * .45); s.wet[i:i + len(x)] += x * wet
    def n(s, ins, beat, dur, note, vel=.7, hum=.011):
        if isinstance(note, str): note = m(note)
        vel = np.clip(vel * s.r.normal(1, .06), .05, 1); z = ins.get(note, vel, s.r); d = dur * s.b; n = int((d + ins.rel) * SR); x = shift(z['x'], note - z['p'], n).copy(); a = max(2, int(ins.att * SR)); x[:a] *= np.linspace(0, 1, min(a, len(x)))[:, None][:len(x)]
        k = min(len(x), int(ins.rel * SR)); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None] ** 2
        s.put(x, beat * s.b - z['lag'] * .8 + abs(s.r.normal(0, hum)), ins.gain * (.25 + .75 * vel ** 1.5), ins.pan, ins.wet)
    def line(s, ins, beat, txt, vel=.7, leg=1.04, up=0):  # 'D5:1.5 E5:.5 -:2'
        for w in txt.split():
            p, d = w.split(':'); d = float(d)
            if p != '-': s.n(ins, beat, d * leg, m(p) + up, vel * (1.06 if beat % 4 == 0 else .97 if beat % 1 == 0 else .9))
            beat += d
    def hit(s, f, beat, vel=.7, pan=0, wet=.35, semi=0, sec=4, hum=.006):
        x = load(f[s.r.integers(len(f))] if isinstance(f, list) else f); x = shift(x, semi + s.r.normal(0, .12), int(sec * SR)).copy(); k = min(len(x), 4000); x[-k:] *= np.linspace(1, 0, k)[:, None]; s.put(x, beat * s.b + abs(s.r.normal(0, hum)), vel * s.r.normal(1, .05), pan, wet)
    def mix(s, loop=True, wet=.34):
        w = fftconvolve(s.wet, HALL, axes=0)[:len(s.dry)] * wet; x = s.dry + w
        x = sosfilt(butter(2, 32, 'high', fs=SR, output='sos'), x, axis=0)
        if loop: y = x[:s.L].copy(); t = x[s.L:]; y[:len(t)] += t; return y  # kuyruk başa sarılır, döngü yeri duyulmaz
        return x[max(0, np.argmax(np.abs(x).max(1) > .004) - 80):]
def finish(xs, rms=.105):  # aynı parçanın katmanları aynı oranda ayarlanır
    g = rms / np.sqrt((sum(xs) ** 2).mean()); lim = lambda x: np.tanh(x * g * 1.15) / 1.15; return [lim(x) for x in xs]
def save(x, name, loop=True, q=5, rate=SR):
    if loop: p = int(.25 * SR); x = np.concatenate([x[-p:], x, x[:p]])  # çözücünün eklediği boşluk döngüye girmesin
    else:
        e = np.abs(x).max(1); x = x[:np.nonzero(e > .0012)[0][-1] + 1].copy(); k = min(len(x), 6000); x[-k:] *= np.linspace(1, 0, k)[:, None]
    w = f'{OUT}/{name}.wav'; sf.write(w, x, SR); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-ar', str(rate), '-c:a', 'libmp3lame', '-q:a', str(q), f'{OUT}/{name}.mp3'], check=True); os.remove(w)
    print(name, round(len(x) / SR, 2), 'sn', os.path.getsize(f'{OUT}/{name}.mp3') // 1024, 'KB', 'tepe', round(float(np.abs(x).max()), 2), 'rms', round(float(np.sqrt((x ** 2).mean())), 3), flush=True)

P = lambda pat: sorted(glob.glob(os.path.join(SRC, pat))) or sys.exit('kayıt yok: ' + pat)
_i = {}
def I(k):
    if k not in _i: _i[k] = Inst(**{
        'arp': dict(pat='Strings/Harp/*.wav', gain=.5, pan=-.35, wet=.45, rel=1.3), 'flut': dict(pat='Woodwinds/Flute/susvib/*.wav', gain=.34, pan=-.12, wet=.5, att=.03, rel=.16),
        'obua': dict(pat='Woodwinds/Oboe/Vib/*.wav', gain=.26, pan=.15, wet=.45, att=.03, rel=.15), 'klar': dict(pat='Woodwinds/Clarinet/susLong/*.wav', gain=.26, pan=.2, wet=.45, att=.04, rel=.2),
        'keman': dict(pat='Strings/Violin Section/susVib/*.wav', gain=.44, pan=-.4, wet=.5, att=.07, rel=.35), 'viyola': dict(pat='Strings/Viola Section/susvib/*.wav', gain=.28, pan=.2, wet=.5, att=.08, rel=.4),
        'cello': dict(pat='Strings/Cello Section/susvib/*.wav', gain=.36, pan=.4, wet=.45, att=.06, rel=.4), 'bas': dict(pat='Strings/Solo Contrabass/SusVib/*.wav', gain=.34, pan=.3, wet=.3, att=.05, rel=.3), 'solo': dict(pat='Strings/Solo Violin/Arco Vib/*.wav', gain=.4, pan=-.1, wet=.55, att=.05, rel=.25),
        'kspic': dict(pat='Strings/Violin Section/Spic/*.wav', gain=.42, pan=-.45, wet=.4, rel=.25), 'vspic': dict(pat='Strings/Viola Section/spic/*.wav', gain=.34, pan=.1, wet=.4, rel=.25), 'cspic': dict(pat='Strings/Cello Section/spic/*.wav', gain=.42, pan=.4, wet=.35, rel=.25),
        'kpizz': dict(pat='Strings/Violin Section/Pizz/*.wav', gain=.34, pan=-.4, wet=.4, rel=.4), 'cpizz': dict(pat='Strings/Cello Section/pizzT/*.wav', gain=.46, pan=.35, wet=.35, rel=.5), 'bpizz': dict(pat='Strings/Solo Contrabass/Pizz/*.wav', gain=.5, pan=.2, wet=.3, rel=.5),
        'ktrem': dict(pat='Strings/Violin Section/Trem/*.wav', gain=.3, pan=-.4, wet=.5, att=.08, rel=.3), 'korno': dict(pat='Brass/F Horn/sus/*.wav', gain=.34, pan=-.25, wet=.6, att=.03, rel=.28), 'kstac': dict(pat='Brass/F Horn/stac/*.wav', gain=.4, pan=-.25, wet=.55, rel=.3),
        'trom': dict(pat='Brass/Tenor Trombone/sus/*.wav', gain=.32, pan=.35, wet=.5, att=.02, rel=.25), 'tstac': dict(pat='Brass/Tenor Trombone/stac/*.wav', gain=.46, pan=.35, wet=.5, rel=.3), 'tuba': dict(pat='Brass/Tuba/sus/*.wav', gain=.36, pan=.15, wet=.4, att=.02, rel=.25), 'trp': dict(pat='Brass/Trumpet/sus/*.wav', gain=.26, pan=.1, wet=.55, att=.02, rel=.2), 'trstac': dict(pat='Brass/Trumpet/stac/*.wav', gain=.3, pan=.1, wet=.5, rel=.25),
        'glok': dict(pat='Percussion/Glock/*.wav', gain=.2, pan=.25, wet=.55, rel=1.2), 'mar': dict(pat='Percussion/Marimba/*.wav', gain=.4, pan=.2, wet=.35, rel=.5)}[k])
    return _i[k]
def chord(s):  # 'Dm','F/A','C' -> pes, kök sesler
    r = re.match(r'([A-G][b#]?)(m?)(?:/([A-G][b#]?))?', s); c = m(r[1] + '3') % 12; t = [c, (c + (3 if r[2] else 4)) % 12, (c + 7) % 12]; return (m(r[3] + '3') % 12 if r[3] else c), t
near = lambda pc, c: min((pc + 12 * o for o in range(11)), key=lambda x: abs(x - c))
DEV = lambda: P('VSCO 1 Percussion/drums/other/ethnic/giant/mallet/*f_*.wav') + P('VSCO 1 Percussion/drums/other/ethnic/giant/hand/*hit_f*.wav') + P('VSCO 1 Percussion/drums/other/ethnic/giant/sticks/*hit_*f_*.wav')
TIMP = lambda n: P(f'Percussion/Timpani/Timpani{n}_Hit_v[34]*.wav')
ANA = 'A4:1.5 C5:.5 F5:2 E5:1 D5:.5 C5:.5 G4:2 A4:1.5 D5:.5 F5:1 E5:1 D5:3 -:1'  # Fener ezgisi

def harita():
    s = Song(78, 24, 3); A = 'F C/E Dm Bb F/A Bb C C'.split(); B = 'F C/E Dm Bb Gm C F F'.split(); C = 'Dm Am Bb F Gm Dm Bb C'.split()
    for b, c in enumerate(A + B + C):
        t = b * 4; bs, tr = chord(c); lo = near(bs, 41); up = sorted(near(p, 60) for p in tr); hi = sorted(near(p, 72) for p in tr); d = [0, .1, 0][b // 8]
        for k, x in enumerate([lo, up[0], up[1], up[2], hi[1], up[2], up[1], up[0]] if b % 2 == 0 else [lo, up[1], up[2], hi[0], hi[2], hi[0], up[2], up[1]]): s.n(I('arp'), t + k * .5, 1.5, x, (.62 if k == 0 else .42) + d * .5, .014)
        s.n(I('cello'), t, 4.05, near(bs, 45), .34 + d); s.n(I('bas'), t, 3.9, near(bs, 34), .3 + d)
        if b >= 4: s.n(I('viyola'), t, 4.05, up[1], .28 + d); s.n(I('viyola'), t, 4.05, up[2], .26 + d)
        if b >= 8: s.n(I('keman'), t, 4.05, hi[0], .24 + d)
        if b >= 8: s.n(I('cpizz'), t, 1, near(bs, 41), .4); s.n(I('cpizz'), t + 2, 1, up[2] - 12, .34)
        if b % 4 == 3 or b >= 16 and b % 2: s.n(I('glok'), t + 2, 2, hi[2] + 12, .32); s.n(I('glok'), t + 3, 2, hi[1] + 12, .26)
    s.line(I('flut'), 0, ANA + ' C5:1.5 F5:.5 A5:2 G5:1 F5:.5 D5:.5 F5:2 E5:1.5 F5:.5 G5:1 E5:1 C5:3 -:1', .6)
    s.line(I('obua'), 32, ANA, .55); s.line(I('flut'), 32, '-:8 -:4 -:2 F5:1 A5:1 D5:1 Bb5:1 G5:1.5 F5:.5 E5:1 F5:.5 G5:.5 C5:2 F5:4 -:4', .55); s.line(I('korno'), 32, 'C4:4 G3:4 A3:4 F3:4 G3:4 C4:4 A3:4 C4:4', .3)
    s.line(I('solo'), 64, 'D5:1.5 E5:.5 F5:2 E5:1 D5:.5 C5:.5 E5:2 D5:1.5 F5:.5 Bb5:2 A5:3 G5:1 Bb5:1 A5:.5 G5:.5 D5:2 F5:1 E5:.5 D5:.5 A4:2 D5:2 F5:2 E5:2 G5:2', .62); s.line(I('klar'), 64, 'F4:4 E4:4 F4:4 F4:4 G4:4 F4:4 F4:4 E4:4', .35)
    save(finish([s.mix()], .085)[0], 'harita', q=5)

def savas():  # iki katman aynı anda çalar: sakin (hazırlık) ve sert (dalga)
    n = 32; a, h = Song(124, n, 7), Song(124, n, 8); Pr = ('Dm Dm Bb C Dm Dm Gm A ' + 'Dm C Bb F Gm Dm Bb A ' + 'F C Dm Bb Bb F Gm A ' + 'Dm C Bb F Gm Dm Gm A').split()
    dev, bd, ten, ten2 = DEV(), P('Percussion/BDrumNewhit_v[567]*.wav'), P('VSCO 1 Percussion/drums/tenor/tenor_lower/*_f*.wav'), P('VSCO 1 Percussion/drums/tenor/tenor_higher/*_f*.wav'); log = P('Percussion/LogDrumLo_MedM*.wav'); tam = P('Percussion/Tamb1-Hit*.wav'); sus = P('VSCO 1 Percussion/varMetal/Cymbals/clash/crash_hit_f*.wav')
    for b, c in enumerate(Pr):
        t = b * 4; bs, tr = chord(c); lo = near(bs, 41); up = sorted(near(p, 60) for p in tr); q = b // 8
        pat = [lo, lo, lo + 12, lo, near(tr[2], 45), lo, lo + 12, near(tr[2], 45)] if b % 2 == 0 else [lo, lo, near(tr[1], 45), lo, near(tr[2], 45), lo, lo + 12, near(tr[1], 45)]
        for k, x in enumerate(pat): a.n(I('cpizz' if q in (0, 2) else 'cspic'), t + k * .5, .5, x, .6 if k % 4 == 0 else .4, .008)
        a.n(I('bpizz'), t, 1, near(bs, 34), .6); a.n(I('bpizz'), t + 2.5, 1, near(bs, 34), .42)
        for p in up[:2]: a.n(I('viyola'), t, 4.05, p, .26)
        a.n(I('klar'), t, 4, up[2], .24)
        for k in (1, 2.5, 3): a.n(I('arp'), t + k, 1.5, up[int(k) % 3] + 12, .36)
        a.hit(log, t, .16, .3); a.hit(log, t + 1.5, .1, .3); a.hit(log, t + 3, .13, .3)
        # sert katman
        for k in range(16):
            x = [up[0], up[0], up[2], up[0], up[1], up[0], up[2], up[1]][k % 8] + (12 if q == 3 else 0); h.n(I('vspic' if k % 2 else 'kspic'), t + k * .25, .25, x, [.8, .35, .5, .4][k % 4], .006)
        for k, x in enumerate(pat): h.n(I('cspic'), t + k * .5, .5, x, .85 if k % 4 == 0 else .55, .006)
        for k in ((0, 1.5, 3) if b % 2 == 0 else (0, 1.5, 2.5, 3.5)): h.hit(dev, t + k, .62 if k == 0 else .42, 0, .4)
        h.hit(bd, t, .5, 0, .35); h.hit(TIMP(2 if c[0] in 'DBG' else 3), t, .34, .15, .45)
        for k in (.5, 1, 1.75, 2, 2.25, 3, 3.25): h.hit(ten if k in (1, 3) else ten2, t + k, .34 if k in (1, 3) else .15, -.3, .35)
        for k in (1, 3): h.hit(tam, t + k, .1, .5, .3)
        if b % 4 == 3:
            for k in range(6): h.hit(ten, t + 2.5 + k * .25, .2 + k * .06, -.2, .4)
        if b % 8 == 0: h.hit(sus, t, .26, .2, .5, 0, 5)
        for k in ((0, 2.5) if q != 2 else (0,)): h.n(I('tstac'), t + k, .6, near(bs, 46), .7); h.n(I('tstac'), t + k, .6, near(tr[2], 53), .6)
        h.n(I('tuba'), t, 3.6, near(bs, 34), .5)
    a.line(I('flut'), 32, 'A5:1.5 G5:.5 F5:2 E5:1 F5:.5 G5:.5 E5:2 D5:1.5 F5:.5 Bb5:2 A5:3 -:1 G5:1 A5:.5 Bb5:.5 G5:2 F5:1 E5:.5 D5:.5 A5:2 G5:1 F5:1 D5:2 E5:3 -:1', .48); a.line(I('obua'), 64, ANA + ' D5:1.5 F5:.5 Bb5:2 A5:1 G5:.5 F5:.5 C5:2 D5:1 G5:1 Bb5:2 A5:3 -:1', .42)
    T1 = 'D4:1.5 F4:.5 A4:2 G4:1 F4:.5 E4:.5 C4:2 D4:1.5 F4:.5 Bb4:1 A4:1 A4:3 -:1 Bb4:1.5 A4:.5 G4:2 F4:1 E4:.5 D4:.5 A4:2 Bb4:1 A4:1 G4:1 F4:1 E4:3 -:1'
    h.line(I('korno'), 0, 'D4:3 A3:1 D4:4 F4:3 D4:1 E4:4 F4:3 E4:1 D4:4 Bb3:2 D4:2 C#4:4', .62); h.line(I('korno'), 32, T1, .78); h.line(I('trom'), 32, T1, .5, up=-12)
    h.line(I('trp'), 64, ANA + ' D5:1.5 F5:.5 Bb4:2 A4:1 G4:.5 F4:.5 C5:2 D5:1 Bb4:1 G4:2 A4:3 -:1', .6, up=0); h.line(I('keman'), 64, ANA + ' D5:1.5 F5:.5 Bb5:2 A5:1 G5:.5 F5:.5 C5:2 D5:1 G5:1 Bb5:2 A5:4', .66); h.line(I('korno'), 64, 'C4:4 E4:4 D4:4 F4:4 F4:4 F4:4 G4:4 E4:4', .5)
    h.line(I('korno'), 96, T1, .85); h.line(I('trp'), 96, T1, .55, up=12); h.line(I('keman'), 96, T1, .8, up=12)
    A, H = a.mix(), h.mix(); g = .068 / np.sqrt((A ** 2).mean()); k = .115 / np.sqrt((H ** 2).mean()); lim = lambda x: np.tanh(x * 1.1) / 1.1; save(lim(A * g), 'savas-sakin'); save(lim(H * k), 'savas-sert')

def boss():
    s = Song(138, 24, 11); Pr = ('Dm Dm Eb Dm Dm Bb Eb A ' + 'Dm Eb Dm C Bb Gm Eb A ' + 'Gm Dm Eb Bb Gm Dm Eb A').split(); dev, bd, ten = DEV(), P('Percussion/BDrumNewhit_v[67]*.wav'), P('VSCO 1 Percussion/drums/tenor/tenor_lower/*_f*.wav'); sus = P('VSCO 1 Percussion/varMetal/Cymbals/clash/crash_hit_f*.wav'); gong = P('VSCO 1 Percussion/varMetal/Gong/gong_hit_*f*.wav'); anv = P('Percussion/Anvil*.wav')
    s.hit(gong, 0, .5, 0, .5, -2, 7); s.hit(gong, 64, .4, 0, .5, -3, 7)
    for b, c in enumerate(Pr):
        t = b * 4; bs, tr = chord(c); lo = near(bs, 38); up = sorted(near(p, 60) for p in tr)
        for k, d in enumerate([0, 0, 1, 0, 3, 0, 1, -1] if c == 'Dm' else [0, 0, 7, 0, 12, 0, 7, 0]): s.n(I('cspic'), t + k * .5, .5, lo + d, .95 if k in (0, 4) else .65, .005); s.n(I('vspic'), t + k * .5, .5, lo + 12 + d, .8 if k in (0, 4) else .5, .005); s.n(I('tstac'), t + k * .5, .4, lo + d + 12, .45) if k in (0, 3, 6) else 0
        for p in up: s.n(I('ktrem'), t, 4.05, p + 12, .5 + .1 * (b // 8))
        s.n(I('tuba'), t, 3.7, near(bs, 33), .75); s.n(I('trom'), t, 3.7, near(bs, 45), .55); s.n(I('trom'), t, 3.7, near(tr[2], 50), .5)
        for k in (0, .75, 1.5, 2, 3, 3.5): s.hit(dev, t + k, .66 if k in (0, 2) else .4, 0, .4)
        s.hit(bd, t, .6); s.hit(bd, t + 2, .42); s.hit(TIMP(2), t, .4, .2, .45); s.hit(TIMP(3), t + 2.5, .26, .2, .45)
        for k in range(16): s.hit(ten, t + k * .25, .22 if k % 4 == 2 else .09, -.3, .35)
        if b % 2: s.hit(anv, t + 3, .13, .4, .5, -3, 2)
        if b % 8 == 0: s.hit(sus, t, .34, .2, .5, 0, 5)
    s.line(I('korno'), 0, 'D4:4 F4:2 D4:2 Eb4:3 D4:1 A3:4 D4:2 F4:2 Bb4:4 Bb4:2 G4:2 A4:4', .85); K = 'D4:1.5 F4:.5 A4:2 Bb4:3 G4:1 A4:1.5 F4:.5 D4:2 E4:3 C4:1 D4:1.5 F4:.5 Bb4:2 Bb4:1 A4:1 G4:2 G4:2 Bb4:2 A4:4'; s.line(I('korno'), 32, K, .95); s.line(I('trp'), 32, K, .6, up=12); s.line(I('keman'), 32, K, .8, up=12)
    s.line(I('trp'), 64, 'Bb4:3 A4:1 F4:4 G4:3 F4:1 D4:4 Bb4:2 D5:2 A4:4 Bb4:2 G4:2 C#5:4', .75); s.line(I('korno'), 64, 'G4:3 F4:1 D4:4 Eb4:3 D4:1 Bb3:4 G4:4 F4:4 G4:4 E4:4', .85); s.line(I('keman'), 64, 'G5:1 A5:1 Bb5:2 A5:1 F5:1 D5:2 G5:1 Bb5:1 Eb5:2 D5:1 F5:1 Bb5:2 G5:2 Bb5:2 A5:2 F5:2 G5:2 Bb5:2 A5:4', .8)
    save(finish([s.mix()], .125)[0], 'boss')

def kisa():  # kısa ezgiler ve oyun sesleri
    def bit(name, fn, sec=2, bpm=120, gain=None, wet=.3, rate=SR, q=6, pk=.8):
        s = Song(bpm, 1, zlib.crc32(name.encode())); s.L = int(sec * SR); s.dry = np.zeros((s.L + 2 * SR, 2)); s.wet = np.zeros_like(s.dry); fn(s); x = s.mix(False, wet)[:int(sec * SR)]; save(x / np.abs(x).max() * pk, name, False, q, rate)
    V1, PC = 'VSCO 1 Percussion/', 'Percussion/'; dev, bd = DEV(), P(PC + 'BDrumNewhit_v[567]*.wav'); anv, clash, gong = P(PC + 'Anvil*.wav'), P(V1 + 'varMetal/Cymbals/clash/crash_hit_f*.wav'), P(V1 + 'varMetal/Gong/gong_hit_*f*.wav'); log, tri = P(PC + 'LogDrumLo_MedM*.wav'), P(PC + 'Triangle6-Hit_*.wav'); logh = P(PC + 'LogDrumHi_MedM*.wav'); bell = P(PC + 'BellTree*.wav'); cl, brk, tam = P(PC + 'Claves1*.wav'), P(PC + 'BrakeDrum1_Hammer*.wav'), P(PC + 'Tamb1-Hit*.wav')
    def win(s):
        s.line(I('trp'), 0, 'C5:.5 C5:.25 C5:.25 F5:1 E5:.5 F5:.5 G5:1 A5:3', .85); s.line(I('korno'), 0, 'A4:.5 A4:.25 A4:.25 C5:1 C5:.5 C5:.5 C5:1 C5:3', .8); s.line(I('trom'), 0, 'F3:1 F3:1 C4:1 C4:1 F3:3', .7); s.line(I('keman'), 4, 'C6:3', .7); s.line(I('viyola'), 4, 'F4:3', .6)
        for k, v in ((0, .5), (1, .6), (3, .5), (4, .9)): s.hit(bd, k, v); s.hit(TIMP(3), k, v * .6)
        s.hit(clash, 4, .5, 0, .5, 0, 5); [s.n(I('arp'), 4 + k * .12, 2, x, .6) for k, x in enumerate((65, 69, 72, 77, 81, 84, 89))]
    bit('zafer', win, 5.2, 132)
    def lose(s): s.line(I('cello'), 0, 'D4:1 C4:1 Bb3:1 A3:4', .7); s.line(I('korno'), 0, 'F4:1 E4:1 D4:1 C#4:4', .5); s.line(I('bas'), 3, 'A2:4', .7); s.hit(gong, 3, .4, 0, .5, -4, 5); s.hit(TIMP(2), 3, .5)
    bit('yenilgi', lose, 5, 92)
    def horn(s): s.line(I('korno'), 0, 'D4:.5 A4:2', .95); s.line(I('trom'), 0, 'D3:.5 A3:2', .7); s.hit(dev, 0, .6); s.hit(dev, .5, .9); s.hit(bd, .5, .6)
    bit('dalga', horn, 2.4, 112)
    def bs(s): s.hit(gong, 0, .9, 0, .5, -5, 5); [s.hit(dev, k, .9) for k in (0, 1, 2, 2.5)]; s.line(I('trom'), 0, 'D3:2 Eb3:1 D3:2', 1); s.line(I('tuba'), 0, 'D2:2 Eb2:1 D2:2', 1); s.line(I('korno'), 2, 'Ab3:1 A3:2', .9)
    bit('boss-gelis', bs, 4, 100)
    def night(s): s.line(I('ktrem'), 0, 'D5:3', .5); s.line(I('ktrem'), 0, 'Ab5:3', .4); s.line(I('klar'), .5, 'A4:.75 Ab4:.75 D4:1.5', .6); s.hit(gong, 0, .25, 0, .6, 3, 4); s.hit(bell, 1, .16, 0, .6)
    bit('gece', night, 3.2, 84)
    def lvl(s): [s.n(I('arp'), k * .11, 1.5, x, .8) for k, x in enumerate((62, 65, 69, 74, 77, 81, 86))]; [s.n(I('glok'), .77 + k * .12, 1, x, .7) for k, x in enumerate((86, 89, 93))]; s.line(I('trp'), .8, 'D5:.2 F5:1', .6)
    bit('seviye', lvl, 2, 120)
    bit('kur', lambda s: (s.hit(log, 0, .9, -.1), s.hit(anv, .12, .35, .1, .3, 2), s.hit(logh, .3, .7, .1), s.hit(bd, 0, .5)), .8, 120, wet=.18)
    bit('gelistir', lambda s: (s.hit(anv, 0, .45, 0, .3, 4), s.hit(anv, .34, .5, 0, .3, 6), [s.n(I('glok'), .5 + k * .13, 1, x, .7) for k, x in enumerate((77, 81, 84, 89))]), 1.4, 130)
    bit('sat', lambda s: (s.hit(logh, 0, .8), s.hit(tam, .15, .5), s.hit(tri, .25, .3)), .7)
    for i in (1, 2, 3): bit(f'altin{i}', lambda s: (s.hit(tri, 0, .5, 0, .2, 4 + i), s.n(I('glok'), .03, .5, 90 + i * 2, .8)), .45, wet=.12)
    for i in (1, 2, 3):
        bit(f'ok{i}', lambda s: (s.n(I('kpizz'), 0, .3, 74 + i, .9), s.hit(cl, 0, .18, 0, .1, -8)), .26, wet=.06, pk=.6)
        bit(f'vur{i}', lambda s: (s.hit(brk, 0, .3, 0, .15, 3 + i * 2, .5), s.hit(logh, 0, .7, 0, .1, -3 + i, .4)), .3, wet=.08, pk=.7)
        bit(f'gulle{i}', lambda s: (s.hit(dev, 0, 1, 0, .3, -3 - i), s.hit(bd, 0, .8, 0, .3, -2)), 1, wet=.2)
        bit(f'olum{i}', lambda s: (s.n(I('mar'), 0, .2, 62 - i * 2, .9), s.n(I('mar'), .1, .2, 57 - i * 2, .8), s.hit(cl, .02, .3, 0, .1, -10)), .4, wet=.08, pk=.6)
    bit('firlat', lambda s: (s.hit(bd, 0, .8, 0, .15, 2, .6), s.n(I('cpizz'), 0, .3, 40, .9)), .5, wet=.1, pk=.65)
    bit('buz', lambda s: (s.hit(tri, 0, .4, 0, .3, 7), s.n(I('glok'), 0, .6, 98, .8), s.n(I('glok'), .07, .6, 103, .5)), .6, wet=.25, pk=.5)
    bit('buz-buyuk', lambda s: (s.hit(bell, 0, .7, 0, .5, 2, 2.4), [s.n(I('glok'), k * .08, 1, x, .7) for k, x in enumerate((103, 98, 95, 91, 86))]), 2, wet=.4, pk=.7)
    bit('buyu', lambda s: (s.n(I('ktrem'), 0, .35, 81, .9), s.n(I('arp'), 0, .4, 86, .9), s.hit(tam, 0, .3)), .5, wet=.3, pk=.55)
    bit('agir', lambda s: (s.hit(dev, 0, .9, 0, .2, 2, .7), s.hit(brk, 0, .4, 0, .2, 0, .5)), .6, wet=.12, pk=.8)
    bit('patlama', lambda s: (s.hit(dev, 0, 1, 0, .4, -7), s.hit(bd, 0, 1, 0, .4, -5), s.hit(clash, 0, .3, 0, .5, -9, 2), s.hit(dev, .12, .6, 0, .4, -9)), 2, wet=.3, pk=.9)
    bit('kart', lambda s: [s.n(I('arp'), k * .1, 1.2, x, .75) for k, x in enumerate((65, 69, 72, 76, 81))], 1.4, wet=.3, pk=.7)
    bit('secim', lambda s: (s.line(I('kpizz'), 0, 'F4:.25 A4:.25 C5:.25 F5:.5', .8), s.line(I('cpizz'), 0, 'F3:.75 C3:.5', .8)), 1.3, 120, pk=.7)
    bit('tik', lambda s: s.hit(cl, 0, .8, 0, .05, -5, .12), .14, wet=.03, pk=.4); bit('hayir', lambda s: (s.hit(log, 0, .9, 0, .1, -3, .3), s.hit(log, .22, .8, 0, .1, -6, .3)), .45, wet=.05, pk=.55)
    bit('can', lambda s: (s.hit(gong, 0, .5, 0, .3, 6, 1.4), s.hit(dev, 0, .8), s.line(I('tstac'), 0, 'D3:.25 C#3:.5', .9)), 1.2, wet=.2)
    bit('koy', lambda s: (s.line(I('flut'), 0, 'F5:.5 A5:.5 C6:1.5', .7), [s.n(I('arp'), k * .25, 1.5, x, .7) for k, x in enumerate((65, 69, 72, 77, 81, 84))], [s.n(I('glok'), 1 + k * .25, 1, x, .6) for k, x in enumerate((89, 93, 96))]), 2.6, 120)
def dusman():  # her düşmanın kendi gelişi (d-) ve ölümü (o-): kemik tahta, zırh demir, hayalet üfleme, dev davulla konuşur
    def bit(name, fn, sec=1, bpm=120, wet=.25, pk=.75):
        s = Song(bpm, 1, zlib.crc32(name.encode())); s.L = int(sec * SR); s.dry = np.zeros((s.L + 2 * SR, 2)); s.wet = np.zeros_like(s.dry); fn(s); x = s.mix(False, wet)[:int(sec * SR)]; save(x / np.abs(x).max() * pk, name, False, 6, SR)
    V1, PC = 'VSCO 1 Percussion/', 'Percussion/'; dev, bd = DEV(), P(PC + 'BDrumNewhit_v[567]*.wav'); anv, brk, cl = P(PC + 'Anvil*.wav'), P(PC + 'BrakeDrum1*.wav'), P(PC + 'Claves1*.wav'); log, logh = P(PC + 'LogDrumLo_MedM*.wav'), P(PC + 'LogDrumHi_MedM*.wav')
    guiro, rat, ten = P(PC + 'Guiro-*.wav'), P(PC + 'Ratchet1-*.wav'), P(V1 + 'drums/tenor/tenor_lower/tenor*.wav'); gong, bow, scr = P(V1 + 'varMetal/Gong/gong_hit_*f*.wav'), P(PC + 'susCymb1-bow*.wav'), P(PC + 'gongscrape*.wav'); tri, bell, conga, clash = P(PC + 'Triangle6-Hit_*.wav'), P(PC + 'BellTree*.wav'), P(PC + 'Conga-HitN*.wav'), P(V1 + 'varMetal/Cymbals/clash/crash_hit_f*.wav')
    def seq(s, ins, notes, d, dur, vel=.8, at=0): [s.n(ins, at + k * d, dur, x, vel) for k, x in enumerate(notes)]
    # gelişler
    bit('d-kemik', lambda s: (seq(s, I('mar'), (50, 53, 49, 52, 47), .17, .15), [s.hit(cl, k * .17 + .04, .35, 0, .1, -7) for k in range(5)]), .8)
    bit('d-tazi', lambda s: ([s.hit(conga, k * .14, .8 - k * .05, 0, .1, -3) for k in range(6)], s.line(I('cello'), 0, 'D3:.3 F3:.3 D3:.6', .9)), .9, 130)
    bit('d-zirhli', lambda s: ([(s.hit(brk, k, .5, 0, .2, -6), s.hit(dev, k, .5, 0, .2, -2, .5)) for k in (0, .7, 1.4)]), 1.2)
    bit('d-hayalet', lambda s: (s.line(I('flut'), 0, 'E5:.5 F5:.5 Eb5:1.5', .6, 1.4), s.line(I('ktrem'), 0, 'Bb4:2.5', .5), s.hit(bow, 0, .12, 0, .6)), 1.6, wet=.55)
    bit('d-kalkan', lambda s: (s.hit(log, 0, 1, 0, .1, -6), s.hit(anv, .02, .3, 0, .2, -8), s.hit(log, .6, .9, 0, .1, -8), s.hit(brk, .62, .3, 0, .2, -9)), .9)
    bit('d-sifaci', lambda s: (s.line(I('klar'), 0, 'D4:.4 G#4:.4 A4:1', .6), s.hit(bell, .1, .15, 0, .5, -3, 1)), 1.2, wet=.45)
    bit('d-kazici', lambda s: (s.hit(guiro, 0, .8, 0, .1, -9), s.hit(guiro, .5, .8, 0, .1, -12), s.hit(bd, .1, .4, 0, .2, -4)), .9, wet=.12)
    bit('d-bolunen', lambda s: (s.line(I('keman'), 0, 'C5:1.6', .6), s.line(I('viyola'), 0, 'C#4:1.6', .6), s.hit(rat, .2, .15, 0, .3, -10, 1)), 1.1, wet=.4)
    bit('d-dev', lambda s: ([(s.hit(dev, k, 1, 0, .35, -8), s.hit(bd, k, .9, 0, .35, -6)) for k in (0, 1.2)], s.line(I('tuba'), 0, 'D2:1.1 C#2:1.6', 1)), 1.8)
    bit('d-kizak', lambda s: (s.hit(scr, 0, .5, 0, .2, 8, .8), [s.hit(tri, .1 + k * .12, .4, 0, .3, 9) for k in range(4)]), .8, wet=.3)
    bit('d-buzlu', lambda s: (s.hit(brk, 0, .4, 0, .2, -4), [s.n(I('glok'), k * .14, .6, x, .8) for k, x in enumerate((97, 91, 96, 90))], s.hit(brk, .8, .4, 0, .2, -6)), 1.1)
    bit('d-golge', lambda s: (s.line(I('cello'), 0, 'C#3:.9 D3:.9 C3:1', .4, 1.3), s.line(I('klar'), .5, 'C#4:1.5', .3), s.hit(bow, 0, .2, 0, .7, -7)), 1.7, wet=.6)
    bit('d-davulcu', lambda s: [s.hit(ten, b, v, 0, .15, -3) for b, v in ((0, 1), (.5, .6), (.75, .6), (1, 1), (1.5, .6), (1.75, .6), (2, 1), (2.5, .9))], 1.6, 118, wet=.15)
    bit('d-kor', lambda s: (s.hit(bow, 0, .25, 0, .3, 5), [s.hit(cl, b, .5, 0, .1, -4) for b in (0, .1, .28, .33, .52, .6, .78)], s.line(I('trom'), 0, 'F2:1.6', .5)), 1)
    bit('d-agitci', lambda s: (s.line(I('viyola'), 0, 'A4:.5 Bb4:.75 A4:.4 F4:1.6', .7, 1.2), s.line(I('cello'), 0, 'D3:3.2', .5)), 2, 105, wet=.5)
    # ölümler
    bit('o-tazi', lambda s: (s.line(I('cello'), 0, 'A3:.2 E3:.4', 1), s.hit(conga, 0, .8, 0, .1, -5)), .45, 140)
    bit('o-demir', lambda s: (s.hit(brk, 0, .7, 0, .2, -5), s.hit(anv, .08, .5, 0, .2, -5), s.hit(brk, .28, .5, 0, .2, -9), s.hit(log, .4, .6, 0, .1, -8)), .8)
    bit('o-hayalet', lambda s: (seq(s, I('flut'), (77, 74, 70, 65), .16, .3, .7), s.hit(bell, 0, .12, 0, .5, -4, 1)), .9, wet=.55)
    bit('o-dev', lambda s: (s.hit(dev, 0, 1, 0, .4, -9), s.hit(bd, .1, 1, 0, .4, -8), s.line(I('tuba'), 0, 'D2:.4 A1:1', 1), s.hit(log, .4, .7, 0, .2, -10)), 1.3)
    bit('o-davul', lambda s: (s.hit(ten, 0, 1, 0, .2, -6), s.hit(ten, .14, .7, 0, .2, -8), s.hit(ten, .34, .5, 0, .2, -10), s.hit(logh, .5, .4, 0, .1, -6)), .7)
    bit('o-ruh', lambda s: (s.line(I('klar'), 0, 'C#4:.2 C4:.2 A3:.6', .7), s.hit(bow, 0, .15, 0, .6, -5)), .8, 130, wet=.5)
    bit('o-buz', lambda s: ([s.n(I('glok'), k * .06, .5, x, .8) for k, x in enumerate((103, 97, 94, 88))], s.hit(brk, 0, .4, 0, .2, -2)), .7)
    # büyük düşmanlar: her birinin kendi cümlesi
    bit('b-boss', lambda s: ([s.hit(anv, k, .6, 0, .4, -10) for k in (0, 1, 2)], [s.hit(dev, k, 1, 0, .4, -6) for k in (0, 1, 2)], s.line(I('trom'), 0, 'D2:1 D2:1 Eb2:2', 1), s.line(I('tuba'), 0, 'D2:4', .9)), 3, 92)
    bit('b-kaptan', lambda s: (s.line(I('tuba'), 0, 'A1:3.5', 1), s.line(I('korno'), 0, 'A2:3.5', .8), s.hit(bell, .6, .3, 0, .6, -5), [s.n(I('glok'), 1 + k * .2, 1, x, .6) for k, x in enumerate((93, 88, 81))]), 3, 84, wet=.5)
    bit('b-ayna', lambda s: (s.line(I('korno'), 0, 'A4:.5 D4:2.5', .8), s.line(I('ktrem'), 0, 'Eb5:3.5', .6), s.line(I('flut'), .5, 'Ab5:3', .5), s.hit(bow, 0, .3, 0, .6, -4)), 3.2, 96, wet=.6)
    snr = P(PC + 'Snare2-HitSN*.wav'); bit('b-karan', lambda s: (s.line(I('trp'), 0, 'D5:.75 D5:.25 F5:1 E5:.5 C#5:.5 D5:1.5', .95), s.line(I('trom'), 0, 'D4:1 Bb3:1 A3:1 D3:1.5', .8), [s.hit(snr, k, .7, 0, .25) for k in (0, .5, .75, 1, 1.5, 1.75, 2, 2.5, 2.75, 3)], [s.hit(dev, k, .6, 0, .3, -3) for k in (0, 2, 3)]), 2.6, 112)
    bit('b-adsiz', lambda s: (s.hit(gong, 0, 1, 0, .6, -9, 5), s.line(I('tuba'), 0, 'C2:4', 1), s.line(I('bas'), 0, 'C#2:4', .9), s.line(I('cello'), .5, 'F#3:3', .7), s.line(I('ktrem'), 1, 'C6:2.5', .5), s.hit(scr, 1, .4, 0, .6, -8), s.hit(dev, 2.6, 1, 0, .5, -10)), 4, 80, wet=.6)
    bit('cagri', lambda s: (s.line(I('viyola'), 0, 'F4:.3 A4:.3 Bb4:.9', .8, 1.2), s.hit(log, .5, .7, 0, .2, -7), s.hit(guiro, .3, .4, 0, .2, -8)), 1.1, wet=.45)
    bit('sur', lambda s: (s.hit(anv, 0, .8, 0, .4, -4), s.hit(gong, 0, .3, 0, .4, 5, 1)), 1, wet=.35)
want = sys.argv[3:] or ['harita', 'savas', 'boss', 'kisa', 'dusman']
for w in want: globals()[w]()
