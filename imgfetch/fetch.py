import json, os, re, time, urllib.parse, urllib.request
UA = {'User-Agent': 'StudyPDFBuilder/1.0 (educational, non-commercial)'}
OUT = 'imgfetch/out'; os.makedirs(OUT + '/img', exist_ok=True)
def get(url, binary=False):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=40) as r:
        b = r.read()
        return b if binary else json.loads(b.decode('utf-8'))
def slug(t): return re.sub(r'[^A-Za-z0-9]+', '_', t).strip('_')[:80]
res = {}
for spec in json.load(open('imgfetch/titles.json')):
    entry = {'ok': False}
    for t in spec.split('||'):
        try:
            s = get('https://en.wikipedia.org/api/rest_v1/page/summary/' + urllib.parse.quote(t.replace(' ', '_'), safe=''))
        except Exception as e:
            entry.setdefault('err', []).append(t + ': ' + str(e)[:80]); continue
        oi, th = s.get('originalimage'), s.get('thumbnail')
        src = None
        if oi and oi.get('width', 9999) <= 1000 and not oi['source'].lower().endswith('.svg'):
            src = oi['source']
        elif th:
            src = re.sub(r'/(\d+)px-', '/640px-', th['source'])
        if not src:
            entry.setdefault('err', []).append(t + ': no image'); continue
        ext = os.path.splitext(urllib.parse.urlparse(src).path)[1].lower() or '.jpg'
        if ext == '.svg': ext = '.png'
        fn = slug(spec) + ext
        data = None
        for u in (src, th['source'] if th else None):
            if not u: continue
            try:
                data = get(u, True); src = u; break
            except Exception as e:
                entry.setdefault('err', []).append(t + ': dl ' + str(e)[:60])
        if not data: continue
        open(os.path.join(OUT, 'img', fn), 'wb').write(data)
        entry = {'ok': True, 'used': t, 'title': s.get('title'), 'desc': s.get('description', ''), 'extract': (s.get('extract') or '')[:300],
                 'page': s.get('content_urls', {}).get('desktop', {}).get('page', ''), 'src': src, 'file': 'img/' + fn, 'bytes': len(data)}
        break
    res[spec] = entry
    time.sleep(0.3)
json.dump(res, open(OUT + '/manifest.json', 'w'), ensure_ascii=False, indent=1)
print('images ok', sum(1 for v in res.values() if v['ok']), '/', len(res))
