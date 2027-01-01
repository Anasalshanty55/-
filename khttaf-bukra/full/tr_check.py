# transcribe voice/raw{N} and diff against voice/c{N}.txt.  usage: tr_check.py 1 2 ...  -> voice/w{N}.json
import sys, os, re, json, difflib, subprocess, numpy as np
from faster_whisper import WhisperModel
D = os.path.dirname(os.path.abspath(__file__)) + '/voice/'
def norm(w):
    w = re.sub(r'[^\w]', '', re.sub(r'[\u064b-\u0652\u0640]', '', w))
    return w.translate(str.maketrans('أإآىةؤئ', 'اااياوي'))
m = WhisperModel('large-v3-turbo', compute_type='int8')
for n in sys.argv[1:]:
    a = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', D + 'raw' + n + '.flac', '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    seg, _ = m.transcribe(a, language='ar', word_timestamps=True, condition_on_previous_text=False)
    w = [(x.word.strip(), round(x.start, 2), round(x.end, 2)) for s in seg for x in s.words]
    json.dump(w, open(f'{D}w{n}.json', 'w'), ensure_ascii=False)
    ref = open(f'{D}c{n}.txt').read().split()
    A, B = [norm(x) for x in ref], [norm(x[0]) for x in w]
    sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
    print(f'== chunk {n}: {len(a)/16000:.1f}s, {len(ref)} ref words, {len(w)} heard, match {sum(b.size for b in sm.get_matching_blocks())/len(A):.2f}')
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op != 'equal' and ''.join(A[i1:i2]) != ''.join(B[j1:j2]):
            print(f'  {op} @{i1} [{" ".join(ref[i1:i2])}] heard [{" ".join(x[0] for x in w[j1:j2])}]', w[j1][1] if j1 < len(w) else '')
