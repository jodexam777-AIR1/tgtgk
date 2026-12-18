import json, os, re, time, urllib.parse, urllib.request, urllib.error
UA = {'User-Agent': 'StudyPDFBuilder/1.1 (educational, non-commercial; low rate)'}
OUT = 'imgfetch/out'; os.makedirs(OUT + '/img', exist_ok=True)
def get(url, binary=False, tries=6):
    wait = 5
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=40) as r:
                b = r.read()
                return b if binary else json.loads(b.decode('utf-8'))
        except urllib.error.HTTPError as e:
            if e.code == 429 or e.code >= 500:
                ra = e.headers.get('Retry-After')
                time.sleep(int(ra) if ra and ra.isdigit() else wait); wait = min(wait * 2, 60); continue
            raise
    raise RuntimeError('gave up ' + url[:80])
def slug(t): return re.sub(r'[^A-Za-z0-9]+', '_', t).strip('_')[:80]
mpath = OUT + '/manifest.json'
res = json.load(open(mpath)) if os.path.exists(mpath) else {}
specs = json.load(open('imgfetch/titles.json'))
todo = [s for s in specs if not res.get(s, {}).get('ok')]
alts = sorted({t for s in todo for t in s.split('||')})
info = {}
for i in range(0, len(alts), 40):
    chunk = alts[i:i + 40]
    q = 'https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'format': 'json', 'redirects': 1, 'prop': 'pageimages|description|info', 'inprop': 'url',
        'piprop': 'thumbnail|name', 'pithumbsize': 640, 'pilimit': 50, 'titles': '|'.join(chunk)})
    d = get(q)['query']
    m = {}
    for n in d.get('normalized', []): m[n['from']] = n['to']
    for r in d.get('redirects', []): m[r['from']] = r['to']
    pages = {p.get('title'): p for p in d.get('pages', {}).values()}
    for t in chunk:
        tt = m.get(t, t); tt = m.get(tt, tt)
        info[t] = pages.get(tt)
    time.sleep(2)
for s in todo:
    entry = {'ok': False, 'err': []}
    for t in s.split('||'):
        p = info.get(t)
        if not p or 'missing' in p: entry['err'].append(t + ': missing'); continue
        th = p.get('thumbnail')
        if not th: entry['err'].append(t + ': no image'); continue
        src = th['source']
        ext = os.path.splitext(urllib.parse.urlparse(src).path)[1].lower() or '.jpg'
        fn = slug(s) + ext
        try:
            data = get(src, True)
        except Exception as e:
            entry['err'].append(t + ': dl ' + str(e)[:60]); continue
        open(os.path.join(OUT, 'img', fn), 'wb').write(data)
        entry = {'ok': True, 'used': t, 'title': p.get('title'), 'desc': p.get('description', ''), 'page': p.get('fullurl', ''), 'src': src, 'file': 'img/' + fn, 'bytes': len(data)}
        time.sleep(1.2)
        break
    res[s] = entry
json.dump(res, open(mpath, 'w'), ensure_ascii=False, indent=1)
print('images ok', sum(1 for v in res.values() if v.get('ok')), '/', len(res))
