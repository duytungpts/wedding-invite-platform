"""Tạo nhạc nền cho thiệp. Âm thanh do máy tính tổng hợp, không dùng bản thu hay mẫu tiếng của ai.
Chạy: uv run --no-project --python 3.12 --with numpy python tao_nhac.py   (cần ffmpeg)
canon.mp3   Canon Rê trưởng, Johann Pachelbel (mất 1706), chuyển soạn cho piano
prelude.mp3 Prelude Đô trưởng BWV 846, J. S. Bach (mất 1750)
nang-som.mp3 bản mới viết cho dự án, đàn guitar"""
import os
import re
import subprocess
import sys
import wave

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)
STEP = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)


def midi(n):
    a, acc, o = re.fullmatch(r'([A-G])([#b]?)(\d)', n).groups()
    return STEP[a] + {'#': 1, 'b': -1, '': 0}[acc] + 12 * (int(o) + 1)


def piano(m, dur, vel):
    f = 440 * 2 ** ((m - 69) / 12)
    ring = float(np.clip(5.5 - (m - 48) * .06, 1.6, 6))
    t = np.arange(int((dur + 1.2) * SR)) / SR
    out = np.zeros_like(t)
    for k in range(1, 13):
        fk = f * k * np.sqrt(1 + .0004 * k * k)
        if fk > 9000:
            break
        amp = k ** -1.5 * np.exp(-k * (1 - vel) * .42)
        env = .75 * np.exp(-t * (2.6 + .7 * k) / ring) + .25 * np.exp(-t * (.8 + .25 * k) / ring)
        for cents in (-.7, .8):
            out += amp * .5 * env * np.sin(2 * np.pi * fk * 2 ** (cents / 1200) * t + rng.uniform(0, 6.28))
    out *= np.minimum(1, t / .006)
    return out * np.where(t > dur, np.exp(-(t - dur) * 7), 1) * vel


def guitar(m, dur, vel):
    f = 440 * 2 ** ((m - 69) / 12)
    n = int((dur + 1.0) * SR)
    size = 1 << int(np.ceil(np.log2(n * 2)))
    # dây gảy: dao động tuần hoàn tắt dần, tính trên miền tần số để đúng cao độ
    w = np.fft.rfftfreq(size, 1 / SR)
    loop = np.exp(-1 / (f * 1.5)) * np.exp(-(w / 5200) ** 2 * .5) * np.exp(-2j * np.pi * w / f)
    burst = np.zeros(size)
    p = int(SR / f)
    b = rng.uniform(-1, 1, p)
    burst[:p] = np.convolve(np.tile(b, 3), np.ones(9) / 9, 'same')[p:2 * p]
    burst[:p] -= burst[:p].mean()
    pick = 1 - np.exp(-2j * np.pi * w * .18 / f)
    x = np.fft.irfft(np.fft.rfft(burst) * pick / (1 - loop), size)[:n]
    t = np.arange(n) / SR
    x *= np.where(t > dur, np.exp(-(t - dur) * 9), 1)
    return x / (np.abs(x).max() + 1e-9) * vel * .8


def render(notes, beat, beats, voice):
    n = int(beats * beat * SR)
    out = np.zeros((2, n))
    for at, name, length, vel in notes:
        m = midi(name)
        x = voice(m, length * beat, vel * rng.uniform(.93, 1.05))
        i = int((at * beat + rng.uniform(0, .012)) * SR)
        pan = np.clip((m - 62) / 60, -.35, .35)
        idx = (i + np.arange(len(x))) % n  # phần ngân cuối bài vòng về đầu để lặp liền mạch
        out[0, idx] += x * np.sqrt(.5 - pan / 2)
        out[1, idx] += x * np.sqrt(.5 + pan / 2)
    t = np.arange(int(2.4 * SR)) / SR
    for c in range(2):
        ir = rng.normal(size=len(t)) * np.exp(-t * 3.2) * np.minimum(1, t / .015)
        ir = np.convolve(ir, np.ones(12) / 12, 'same')
        ir /= np.sqrt((ir ** 2).sum())
        pad = np.zeros(n)
        pad[:len(ir)] = ir
        out[c] += .22 * np.fft.irfft(np.fft.rfft(out[c]) * np.fft.rfft(pad), n)
    return out


def canon():
    N = []
    chords = ['D2 A2 D3 F#3', 'A2 E3 A3 C#4', 'B2 F#3 B3 D4', 'F#2 C#3 F#3 A3',
              'G2 D3 G3 B3', 'D2 A2 D3 F#3', 'G2 D3 G3 B3', 'A2 E3 A3 C#4']
    hi = 'F#5 E5 D5 C#5 B4 A4 B4 C#5'.split()
    lo = 'D5 C#5 B4 A4 G4 F#4 G4 E4'.split()
    v3 = 'D5 F#5 A5 G5 F#5 D5 F#5 E5 D5 B4 D5 A5 G5 B5 A5 G5'.split()
    v4 = 'F#5 D5 E5 C#6 D6 F#6 A6 A5 B5 G5 A5 F#5 D5 D6'.split()
    run = ('A5 F#5 G5 A5 F#5 G5 A5 A4 B4 C#5 D5 E5 F#5 G5 F#5 D5 E5 F#5 F#4 G4 A4 B4 A4 G4 A4 F#4 G4 A4 '
           'G4 B4 A4 G4 F#4 E4 F#4 E4 D4 E4 F#4 G4 A4 B4 G4 B4 A4 B4 C#5 D5 A4 B4 C#5 D5 E5 F#5 G5 A5').split()
    lens = [.5, .25, .25, .5, .25, .25] + [.25] * 8
    for c in range(6):
        o = c * 16
        for i, ch in enumerate(chords):
            a = ch.split()
            for j, x in enumerate([a[0], a[1], a[2], a[3]]):
                N.append((o + i * 2 + j * .5, x, 2 - j * .5, .40 if j == 0 else .27))
        if c in (0, 1, 5):
            for i in range(8):
                N.append((o + i * 2, hi[i], 2, .55))
                if c:
                    N.append((o + i * 2, lo[i], 2, .36))
        if c == 2:
            N += [(o + i, x, 1.1, .52) for i, x in enumerate(v3)]
        if c == 3:
            N += [(o + i, x, 1.1, .44) for i, x in enumerate(v4)] + [(o + 14, 'D6', .75, .4), (o + 15, 'C#6', 1, .4)]
            N = [x for x in N if x[:2] != (o + 13, 'D6')] + [(o + 13, 'D6', 1, .42)]
        if c == 4:
            t = 0
            for i, x in enumerate(run):
                N.append((o + t, x, lens[i % 14] * 1.3, .47))
                t += lens[i % 14]
            assert t == 16
    return render(N, 60 / 72, 96, piano)


def prelude():
    bars = '''C4 E4 G4 C5 E5|C4 D4 A4 D5 F5|B3 D4 G4 D5 F5|C4 E4 G4 C5 E5|C4 E4 A4 E5 A5|C4 D4 F#4 A4 D5|B3 D4 G4 D5 G5
B3 C4 E4 G4 C5|A3 C4 E4 G4 C5|D3 A3 D4 F#4 C5|G3 B3 D4 G4 B4|G3 Bb3 E4 G4 C#5|F3 A3 D4 A4 D5|F3 Ab3 D4 F4 B4
E3 G3 C4 G4 C5|E3 F3 A3 C4 F4|D3 F3 A3 C4 F4|G2 D3 G3 B3 F4|C3 E3 G3 C4 E4|C3 G3 Bb3 C4 E4|F2 F3 A3 C4 E4
F#2 C3 A3 C4 Eb4|Ab2 F3 B3 C4 D4|G2 F3 G3 B3 D4|G2 E3 G3 C4 E4|G2 D3 G3 C4 F4|G2 D3 G3 B3 F4|G2 Eb3 A3 C4 F#4
G2 E3 G3 C4 G4|G2 D3 G3 C4 F4|G2 D3 G3 B3 F4|C2 C3 G3 Bb3 E4'''.replace('\n', '|').split('|')
    N = []
    for b, bar in enumerate(bars):
        a = bar.split()
        for h in (0, 2):
            for j, k in enumerate([0, 1, 2, 3, 4, 2, 3, 4]):
                N.append((b * 4 + h + j * .25, a[k], 2 - j * .25 if j < 2 else .5, (.46, .36)[j] if j < 2 else .38))
    for b, s in ((32, 'C2 C3 F3 A3 C4 F4 C4 A3 C4 A3 F3 A3 F3 D3 F3 D3'), (33, 'C2 B2 G4 B4 D5 F5 D5 B4 D5 B4 G4 B4 D4 F4 E4 D4')):
        for j, x in enumerate(s.split()):
            N.append((b * 4 + j * .25, x, 4 - j * .25 if j < 2 else .5, .4 if j < 2 else .35))
    N += [(136, x, 4, .36) for x in 'C2 C3 E4 G4 C5'.split()]
    return render(N, 60 / 80, 140, piano)


def nang_som():
    shape = {'C': 'C3 G3 C4 E4', 'G': 'G2 D3 G3 B3', 'Am': 'A2 E3 A3 C4', 'F': 'F2 C3 A3 C4', 'Em': 'E2 B2 G3 B3', 'Dm': 'D3 A3 D4 F4'}
    prog = 'C G Am F C G F G  Am F C G Am F G G  C G Am F C G F C'.split()
    tune = '''E5:1.5 D5:.5 C5:1 G4:1|D5:1.5 C5:.5 B4:2|C5:1 E5:1 A4:1 C5:1|A4:3 G4:1|E5:1.5 D5:.5 C5:1 E5:1|D5:1 B4:1 G4:2|A4:1 C5:1 F5:1 E5:1|D5:4
C5:1.5 B4:.5 A4:1 E5:1|C5:2 A4:1 C5:1|E5:1.5 D5:.5 E5:1 G5:1|D5:4|C5:1 B4:1 A4:1 C5:1|F5:1.5 E5:.5 C5:2|D5:1 E5:1 D5:1 B4:1|G4:4
E5:1.5 D5:.5 C5:1 G4:1|D5:1.5 C5:.5 B4:2|C5:1 E5:1 G5:1 E5:1|F5:2 E5:1 C5:1|E5:1.5 D5:.5 C5:1 E5:1|D5:1 B4:1 G4:2|A4:1 C5:1 D5:1 E5:1|C5:4'''.replace('\n', '|').split('|')
    assert len(prog) == len(tune) == 24
    N = []
    for b, (c, t) in enumerate(zip(prog, tune)):
        s = shape[c].split()
        for j, k in enumerate([0, 2, 1, 3, 0, 2, 1, 3]):
            N.append((b * 4 + j * .5, s[k], 1.5, .42 if k == 0 else .26))
        at = 0
        for x in t.split():
            name, d = x.split(':')
            N.append((b * 4 + at, name, float(d) * 1.1, .55))
            at += float(d)
        assert at == 4, (b, t)
    return render(N, 60 / 84, 96, guitar)


for name, fn in (('canon', canon), ('prelude', prelude), ('nang-som', nang_som)):
    x = fn()
    x *= 10 ** (-21 / 20) / np.sqrt((x ** 2).mean())
    print(name, 'dài %.1fs' % (x.shape[1] / SR), 'đỉnh %.2f' % np.abs(x).max())
    x = np.tanh(x * 1.02) if np.abs(x).max() > .95 else x
    wav = os.path.join(sys.argv[1] if len(sys.argv) > 1 else HERE, name + '.wav')
    with wave.open(wav, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x.T * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wav, '-b:a', '96k', os.path.join(HERE, name + '.mp3')], check=True)
