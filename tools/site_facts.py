#!/usr/bin/env python3
"""Visit each cafe's own website once and note the plain facts it publishes for machines: Instagram, hours, menu page, phone.
  site_facts.py sites.json out.jsonl        sites.json: [{"id","web"}]; carries on where it stopped
Follows robots.txt, one home page per site, plus one hours or contact page if the home page has no hours. Keeps no page text, no pictures.
"""
import sys, json, re, html, threading, time, urllib.request, urllib.error, urllib.robotparser, ssl, socket, ipaddress, concurrent.futures as cf
from urllib.parse import urljoin, urlsplit
UA = 'cafe-research/1.0'; CTX = ssl.create_default_context(cafile='/etc/ssl/cert.pem'); LOCK = threading.Lock()
def public(host):
    try: return all(ipaddress.ip_address(a[4][0]).is_global for a in socket.getaddrinfo(host, None))
    except Exception: return False
def get(u, cap=1_500_000, t=8):
    s = urlsplit(u)
    if s.scheme not in ('http', 'https') or not s.hostname or not public(s.hostname): raise ValueError('address')
    for wait in (6, 15, 0): # shared hosts ask for patience now and then
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA, 'Accept': 'text/html'}), timeout=t, context=CTX) as r: return r.geturl(), r.read(cap).decode('utf-8', 'replace')
        except urllib.error.HTTPError as e:
            if e.code != 429 or not wait: raise
            time.sleep(wait)
# lapsed cafe domains get taken over by gambling pages and domain sellers
SPAM = re.compile(r'\b(slot ?gacor|togel|judi|casino|sportsbook|situs slot|bandar|maxwin|betting|domain (is|may be) for sale|buy this domain|parked free)\b', re.I)
def allowed(u):
    s = urlsplit(u); rp = urllib.robotparser.RobotFileParser()
    try: rp.parse(get(f'{s.scheme}://{s.netloc}/robots.txt', 100_000, 5)[1].splitlines())
    except Exception: return True
    return rp.can_fetch(UA, u)
BAD = {'p', 'reel', 'reels', 'explore', 'stories', 'accounts', 'tv', 'share', 'sharer', 'instagram', 'squarespace', 'wix', 'shopify', 'toasttab', 'weebly', 'godaddy', 'about', 'developer', 'legal'}
def walk(x):
    if isinstance(x, dict):
        yield x
        for v in x.values(): yield from walk(v)
    elif isinstance(x, list):
        for v in x: yield from walk(v)
def facts(base, t):
    o = {}; ig = [h.lower().rstrip('.') for h in re.findall(r'instagram\.com/(?:_u/)?([A-Za-z0-9_.]{2,30})(?=[/"\'?&\\#\s<])', t)]; ig = [h for h in ig if h not in BAD]
    if ig: o['ig'] = max(dict.fromkeys(ig), key=ig.count); o['ig_all'] = list(dict.fromkeys(ig))[:5]
    hours = []
    for m in re.findall(r'(?is)<script[^>]+application/ld\+json[^>]*>(.*?)</script>', t):
        try: d = json.loads(html.unescape(m.strip()) if '&quot;' in m else m.strip())
        except Exception: continue
        for n in walk(d):
            a = n.get('address'); a = a.get('streetAddress') if isinstance(a, dict) else a if isinstance(a, str) else None
            h = n.get('openingHours') or None; s = n.get('openingHoursSpecification')
            if h or s: hours.append({'addr': a, 'text': h, 'spec': [{k: x.get(k) for k in ('dayOfWeek', 'opens', 'closes', 'validFrom', 'validThrough')} for x in (s if isinstance(s, list) else [s]) if isinstance(x, dict)] if s else None})
            if isinstance(n.get('telephone'), str): o.setdefault('phone', n['telephone'][:30])
            if isinstance(n.get('priceRange'), str): o.setdefault('price', n['priceRange'][:12])
    if hours: o['hours'] = hours[:12]
    links = [(urljoin(base, html.unescape(h)), re.sub(r'<[^>]+>|\s+', ' ', x).strip().lower()) for h, x in re.findall(r'(?is)<a[^>]+href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', t)]
    menu = [u for u, x in links if re.search(r'\bmenus?\b', x) and u.startswith('http')]
    if menu: o['menu'] = menu[0][:300]
    more = [u for u, x in links if re.search(r'\b(hours|contact|visit|locations?|find us)\b', x) and urlsplit(u).netloc == urlsplit(base).netloc]
    return o, more
def one(c):
    out = {'id': c['id'], 'web': c['web']}
    try:
        u = c['web'] if '://' in c['web'] else 'https://' + c['web']
        if not allowed(u): out['skip'] = 'robots'; return out
        base, t = get(u); out['url'] = base; out.update({'spam': 1} if len(SPAM.findall(t)) > 1 or re.search(r'(?i)(this|the) domain (is|may be) for sale|slot ?gacor|togel', t) else {}); f, more = facts(base, t); out.update(f)
        if ('hours' not in f or 'ig' not in f) and more and more[0].split('#')[0].rstrip('/') != base.rstrip('/'):
            try:
                g, _ = facts(*get(more[0]))
                for k, v in g.items(): out.setdefault(k, v)
            except Exception: pass
    except Exception as e: out['err'] = type(e).__name__ + ' ' + str(e)[:60]
    return out
if __name__ == '__main__':
    socket.setdefaulttimeout(8); sites = json.load(open(sys.argv[1])); done = set()
    try: done = {json.loads(l)['id'] for l in open(sys.argv[2])}
    except FileNotFoundError: pass
    with open(sys.argv[2], 'a') as f, cf.ThreadPoolExecutor(20) as ex:
        for r in ex.map(one, [s for s in sites if s['id'] not in done]):
            with LOCK: f.write(json.dumps(r, ensure_ascii=False) + '\n'); f.flush()
