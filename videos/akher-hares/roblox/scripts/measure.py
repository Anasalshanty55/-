# narration-vs-outside-speech on a finished file, speech windows taken from the clean voice
import sys, subprocess, numpy as np, imageio_ffmpeg
def load(p): return np.frombuffer(subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-i", p, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout, np.int16).astype(np.float32) / 32768
v, m = load(sys.argv[1]), load(sys.argv[2]); n = min(len(v), len(m)); h = 1600; v, m = v[: n // h * h].reshape(-1, h), m[: n // h * h].reshape(-1, h)
s = np.sqrt((v ** 2).mean(1)) > 0.02; db = lambda x: 10 * np.log10((x ** 2).mean() + 1e-12)
out = m[~s]; loud = np.percentile(10 * np.log10((out ** 2).mean(1) + 1e-12), 95)
print(f"speech {db(m[s]):.1f} dB, outside speech {db(out):.1f} dB, difference {db(m[s]) - db(out):.1f} dB; loudest 5% outside is {db(m[s]) - loud:.1f} dB under speech")
