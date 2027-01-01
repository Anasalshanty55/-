# generate the assets.md images through codex image_gen, 3 at a time.  usage: gen.py 11 14 15 ...
import re, sys, os, subprocess, shutil
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__)); G = D + '/gen'
REF = {'khttaf_sheet.png': D + '/../img/khttaf_sheet.png', 'kids.png': D + '/../gen/kids.png', 'roof.png': D + '/../gen/roof.png'}
A = {m[0]: m[1:] for m in re.findall(r'^## (\d+)\. (\w+)\.png([^\n]*)\n```\n(.*?)\n```', open(D + '/assets.md').read(), re.S | re.M)}
def run(i):
    name, head, prompt = A[i]
    if os.path.exists(f'{G}/{name}.png'):
        return print(i, name, 'exists', flush=True)
    refs = re.findall(r'(\w+\.png)', head)
    cmd = ['codex', 'exec']
    for r in refs:
        cmd += ['-i', REF.get(r, f'{G}/{r}')]
    w = f'/tmp/claude-0/s/641016883018/scratchpad/gen/{name}'; os.makedirs(w, exist_ok=True)
    cmd += ['-m', 'gpt-6-luna', '-c', 'model_reasoning_effort=low', '--disable', 'apps', '--skip-git-repo-check', '-s', 'workspace-write', '-C', w, '-']
    p = 'Use only the built-in image_gen tool. Call it exactly once. ' if 'image_gen' not in prompt else ''
    try:
        r = subprocess.run(cmd, input=p + prompt, capture_output=True, text=True, timeout=900); log = r.stdout + r.stderr
    except subprocess.TimeoutExpired:
        log = 'TIMEOUT'
    open(w + '/log.txt', 'w').write(log)
    if os.path.exists(f'{w}/{name}.png'):
        shutil.copy(f'{w}/{name}.png', f'{G}/{name}.png'); print(i, name, 'OK', flush=True)
    else:
        print(i, name, 'FAIL', log[-600:].replace('\n', ' '), flush=True)
with ThreadPoolExecutor(3) as ex:
    list(ex.map(run, sys.argv[1:]))
