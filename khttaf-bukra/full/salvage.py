# codex sometimes generates but cannot copy the file: take it from its session folder
import glob, re, shutil, os
D = os.path.dirname(os.path.abspath(__file__))
for log in glob.glob('/tmp/claude-0/s/641016883018/scratchpad/gen/*/log.txt'):
    n = log.split('/')[-2]; out = f'{D}/gen/{n}.png'
    m = re.search(r'session id: (\S+)', open(log).read())
    f = glob.glob(f'/root/.codex/generated_images/{m[1]}/*.png') if m else []
    if f and not os.path.exists(out):
        shutil.copy(f[0], out); print('salvaged', n)
