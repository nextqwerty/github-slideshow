"""Kurt uluması: örnek kayıt yok, sesin kendisi hesaplanır. Kullanım: python3 ulu.py <çıktı.wav>"""
import sys, numpy as np, soundfile as sf
SR = 44100; r = np.random.default_rng(7); T = 1.9; t = np.arange(int(SR * T)) / SR
def ulu(t0, sure, tepe, g):  # yükselir, tepede titrer, sonunda düşer
    u = np.clip((t - t0) / sure, 0, 1); f = np.interp(u, [0, .16, .3, .68, 1], [tepe * .52, tepe * .8, tepe, tepe * .97, tepe * .6]) * (1 + .012 * np.sin(2 * np.pi * 5.6 * t) * (u > .3))
    a = np.interp(u, [0, .1, .3, .75, 1], [0, .55, 1, .75, 0]); p = 2 * np.pi * np.cumsum(f) / SR; return g * a * sum(k * np.sin(n * p) for n, k in ((1, 1), (2, .42), (3, .2), (4, .07), (5, .03)))
x = ulu(0, 1.45, 455, 1) + ulu(.32, 1.4, 560, .4); h = np.convolve(r.normal(0, 1, len(t)), np.ones(24) / 24, 'same') * .05 * np.abs(x); x = x + h
ir = r.normal(0, 1, (int(SR * .9), 2)) * np.exp(-np.arange(int(SR * .9)) / SR * 5.5)[:, None]; n = len(x) + len(ir); w = np.stack([np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir[:, c], n), n)[:len(x)] for c in (0, 1)], 1)
o = x[:, None] + w / np.abs(w).max() * .4 * np.abs(x).max(); o *= np.interp(t, [0, .01, T - .25, T], [0, 1, 1, 0])[:, None]; sf.write(sys.argv[1], o / np.abs(o).max() * .7, SR)
