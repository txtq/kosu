#!/usr/bin/env python3
"""Look at each cafe's own website for pictures it publishes and for its own words about itself.
  site_media.py sites.json <work folder>        sites.json: [{"id","web"}]; carries on where it stopped
Follows robots.txt; home page plus one about page. Pictures are measured and kept only as small thumbnails in the work folder, for choosing by eye:
the app never copies them, it shows the cafe's own file from the cafe's own address, credited and linked. Text is raw material for our own words, never published.
"""
import sys, json, re, html, io, hashlib, threading, socket, urllib.request, concurrent.futures as cf
from pathlib import Path
from urllib.parse import urljoin, urlsplit
sys.path.insert(0, str(Path(__file__).resolve().parent))
from site_facts import get, allowed, public, walk, SPAM, UA, CTX
from PIL import Image
Image.MAX_IMAGE_PIXELS = 60_000_000; W = Path(sys.argv[2]); LOCK = threading.Lock()
def picture(u):
    """size, look and hotlink check of one picture, or None"""
    s = urlsplit(u)
    if s.scheme != 'https' or not s.hostname or not public(s.hostname): return None
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA, 'Accept': 'image/jpeg,image/webp,image/png', 'Referer': 'https://example.org/'}), timeout=8, context=CTX); b = r.read(7_000_000)
        im = Image.open(io.BytesIO(b)); w, h = im.size
        if w < 640 or h < 420 or not .5 < w / h < 2.4: return None
        im = im.convert('RGBA'); a = im.getchannel('A').getextrema()[0]; im = im.convert('RGB'); im.thumbnail((420, 420))
        if a < 250: return None # cut-outs and logos
        small = im.resize((48, 48)).quantize(64).histogram()[:64]; flat = max(small) / 2304
        if flat > .55: return None # mostly one colour: a logo or a poster
        n = hashlib.sha1(b).hexdigest()[:14]; im.save(W / 'thumb' / f'{n}.jpg', quality=82); return {'url': u, 'w': w, 'h': h, 'kb': len(b) // 1024, 'thumb': n}
    except Exception: return None
SKIP = re.compile(r'logo|icon|favicon|sprite|badge|placeholder|avatar|payment|banner-?ad|\.svg|\.gif|data:', re.I)
def big(u): # the common site builders serve any width asked for
    if 'squarespace-cdn.com' in u: return re.sub(r'\?.*$', '', u) + '?format=1500w'
    if 'cdn.shopify.com' in u or '/cdn/shop/' in u: return re.sub(r'([?&])width=\d+', r'\1width=1400', re.sub(r'_\d+x\d*(?=\.\w+)', '', u))
    return re.sub(r'(static\.wixstatic\.com/media/[^/]+)/v1/.*', r'\1/v1/fit/w_1400,h_1400,q_85/file.jpg', u)
def images(base, t):
    meta = re.findall(r'(?is)<meta[^>]+(?:property|name)=["\'](?:og:image(?::secure_url)?|twitter:image)["\'][^>]*>', t); L = [m for x in meta for m in re.findall(r'content=["\']([^"\']+)', x)]
    for m in re.findall(r'(?is)<script[^>]+application/ld\+json[^>]*>(.*?)</script>', t):
        try: d = json.loads(m.strip())
        except Exception: continue
        for n in walk(d):
            i = n.get('image'); L += [x if isinstance(x, str) else x.get('url', '') for x in (i if isinstance(i, list) else [i]) if x and isinstance(x, (str, dict))]
    for tag in re.findall(r'(?is)<img[^>]+>', t):
        if re.search(r'(?i)logo', tag): continue
        sets = re.findall(r'(?i)srcset=["\']([^"\']+)', tag); src = re.findall(r'(?i)(?:data-src|data-image|\ssrc)=["\']([^"\']+)', tag)
        if sets: L.append(max((p.strip().split() for p in re.split(r',\s+', html.unescape(sets[0])) if p.strip()), key=lambda p: float(re.sub(r'[^\d.]', '', p[-1]) or 0) if len(p) > 1 else 0)[0])
        elif src: L.append(src[0])
    L += re.findall(r'background-image:\s*url\(["\']?([^"\')]+)', t)
    return list(dict.fromkeys(big(urljoin(base, html.unescape(str(u)).strip()).replace('http://', 'https://')) for u in L if u and isinstance(u, str) and not SKIP.search(u)))
def words(t):
    d = [html.unescape(m) for x in re.findall(r'(?is)<meta[^>]+(?:property|name)=["\'](?:og:)?description["\'][^>]*>', t) for m in re.findall(r'content="([^"]*)"|content=\'([^\']*)\'', x) for m in m if m]
    b = re.sub(r'(?is)<(script|style|nav|header|footer|noscript|svg|form)\b.*?</\1>', ' ', t); P = [re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', p))).strip() for p in re.findall(r'(?is)<(?:p|h1|h2|li)\b[^>]*>(.*?)</(?:p|h1|h2|li)>', b)]
    return ' | '.join(dict.fromkeys(d[:2] + [p for p in P if len(p) > 45]))
def one(web):
    out = {'web': web}
    try:
        u = web if '://' in web else 'https://' + web
        if not allowed(u): return {**out, 'skip': 'robots'}
        base, t = get(u)
        if len(SPAM.findall(t)) > 1: return {**out, 'spam': 1}
        imgs, text = images(base, t), words(t)
        for h, x in re.findall(r'(?is)<a[^>]+href=["\']([^"\'#]+)["\'][^>]*>(.*?)</a>', t):
            v = urljoin(base, html.unescape(h))
            if re.search(r'(?i)\b(about|our story|story|gallery|the space)\b', re.sub(r'<[^>]+>', ' ', x)) and urlsplit(v).netloc == urlsplit(base).netloc and v.rstrip('/') != base.rstrip('/'):
                try: b2, t2 = get(v); imgs += [i for i in images(b2, t2) if i not in imgs]; text += ' | ' + words(t2)
                except Exception: pass
                break
        got = []; seen = set()
        for i in imgs[:16]:
            p = picture(i)
            if p and p['thumb'] not in seen: seen.add(p['thumb']); got.append(p)
            if len(got) == 6: break
        out.update(imgs=got, text=text[:2600], tried=len(imgs[:16]))
    except Exception as e: out['err'] = type(e).__name__ + ' ' + str(e)[:60]
    return out
if __name__ == '__main__':
    socket.setdefaulttimeout(8); (W / 'thumb').mkdir(parents=True, exist_ok=True); f = W / 'sites.jsonl'; by = {}
    for s in json.load(open(sys.argv[1])): by.setdefault(s['web'].rstrip('/'), s['web'])
    done = {json.loads(l)['web'].rstrip('/') for l in f.open()} if f.exists() else set()
    with f.open('a') as o, cf.ThreadPoolExecutor(28) as ex:
        for r in cf.as_completed([ex.submit(one, w) for k, w in by.items() if k not in done]):
            with LOCK: o.write(json.dumps(r.result(), ensure_ascii=False) + '\n'); o.flush()
