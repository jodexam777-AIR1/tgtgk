#!/usr/bin/env python3
"""TGT GK app — har release se pehle chalao (commit se theek pehle):

    python3 tools/release.py --bump     # sw.js ka C (version) +1, aur DH (data ki pehchaan) taaza
    python3 tools/release.py            # version pehle hi badha diya ho to sirf DH taaza

Kyun: DH se phone ko pata chalta hai ki kaun-si data file sach me badli. Jo nahi badli, use phone apne
purane cache se utha leta hai — warna har release par ~7 MB dobara download hota hai (22 Dec ka khaali-page bug).
Bhool gaye to bhi app theek chalega (DH ka version C se na mile to phone sab kuch net se le leta hai).
"""
import hashlib, json, re, sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
sw = root / 'sw.js'
s = sw.read_text(encoding='utf-8')
v = int(re.search(r"^const C='tgtgk-v(\d+)';", s, re.M).group(1))
if '--bump' in sys.argv:
    v += 1
    s = re.sub(r"^const C='tgtgk-v\d+';", f"const C='tgtgk-v{v}';", s, count=1, flags=re.M)
files = [f for f in json.loads(re.search(r'^const FILES=(\[.*?\]);', s, re.M).group(1).replace("'", '"')) if f.startswith('./data/')]
# git LF me rakhta hai (Windows par CRLF ho sakta hai), isliye LF karke hash
h = {f: hashlib.sha256((root / f).read_bytes().replace(b'\r\n', b'\n')).hexdigest()[:24] for f in files}
s, n = re.subn(r'^const DH=.*$', lambda _: f'const DH={{v:{v},h:{json.dumps(h, separators=(",", ":"))}}};', s, count=1, flags=re.M)
assert n == 1, 'sw.js me DH line nahi mili'
with open(sw, 'w', encoding='utf-8', newline='\n') as fh:
    fh.write(s)
print(f'sw v{v}, {len(h)} data files')
