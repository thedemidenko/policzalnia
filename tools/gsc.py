#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Google Search Console dla policzalnia.pl (token OAuth właściciela z ~/.config/pokerlogy – ma dostęp do wszystkich właściwości).

Użycie:
  python3 tools/gsc.py test                  # sprawdza dostęp
  python3 tools/gsc.py sitemaps              # zgłasza sitemapę (po publikacji)
  python3 tools/gsc.py inspect URL [URL...]  # stan indeksu dla adresów
  python3 tools/gsc.py report [DNI]          # stan indeksu adresów z sitemapy zmienionych w ostatnich DNI (domyślnie 3)
IndexNow (Bing i in.) wysyła GitHub Actions po każdym deployu (tools/indexnow-ci.py).
"""
import base64, datetime, json, os, re, sys, time, urllib.parse, urllib.request

KEY = os.path.expanduser('~/.config/pokerlogy/gsc-key.json')
SITE = 'https://policzalnia.pl'
SITEMAPS = [SITE + '/sitemap.xml']
SCOPE = 'https://www.googleapis.com/auth/webmasters'
UA = {'User-Agent': 'Mozilla/5.0 (eko-gsc)'}


def b64(b):
    return base64.urlsafe_b64encode(b).rstrip(b'=').decode()


CFG = os.path.expanduser('~/.config/pokerlogy')
OCLIENT, OTOKEN = os.path.join(CFG, 'oauth-client.json'), os.path.join(CFG, 'oauth-token.json')


def oclient():
    c = json.load(open(OCLIENT))
    return c.get('installed') or c.get('web')


def auth():
    import http.server, secrets, webbrowser
    c = oclient()
    port, state = 8799, secrets.token_urlsafe(16)
    redir = f'http://127.0.0.1:{port}/'
    url = 'https://accounts.google.com/o/oauth2/v2/auth?' + urllib.parse.urlencode({
        'client_id': c['client_id'], 'redirect_uri': redir, 'response_type': 'code', 'scope': SCOPE,
        'access_type': 'offline', 'prompt': 'consent', 'state': state})
    got = {}

    class H(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            got.update({k: v[0] for k, v in q.items()})
            self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.end_headers()
            self.wfile.write('Gotowe, możesz zamknąć tę kartę.'.encode())

        def log_message(self, *a):
            pass

    srv = http.server.HTTPServer(('127.0.0.1', port), H)
    print('Otwieram przeglądarkę. Jeśli się nie otworzy, wejdź na:\n' + url)
    webbrowser.open(url)
    while 'code' not in got and 'error' not in got:
        srv.handle_request()
    if got.get('state') != state or 'code' not in got:
        sys.exit(f'Logowanie przerwane: {got}')
    data = urllib.parse.urlencode({'code': got['code'], 'client_id': c['client_id'],
                                   'client_secret': c['client_secret'], 'redirect_uri': redir,
                                   'grant_type': 'authorization_code'}).encode()
    t = json.load(urllib.request.urlopen('https://oauth2.googleapis.com/token', data))
    if 'refresh_token' not in t:
        sys.exit('Brak refresh_token w odpowiedzi Google.')
    fd = os.open(OTOKEN, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    os.write(fd, json.dumps({'refresh_token': t['refresh_token']}).encode()); os.close(fd)
    print('Zapisano token:', OTOKEN)


def token():
    if os.path.exists(OTOKEN):
        c = oclient()
        data = urllib.parse.urlencode({'client_id': c['client_id'], 'client_secret': c['client_secret'],
                                       'refresh_token': json.load(open(OTOKEN))['refresh_token'],
                                       'grant_type': 'refresh_token'}).encode()
        return json.load(urllib.request.urlopen('https://oauth2.googleapis.com/token', data))['access_token']
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import padding
    k = json.load(open(KEY))
    now = int(time.time())
    head = b64(json.dumps({'alg': 'RS256', 'typ': 'JWT'}).encode())
    body = b64(json.dumps({'iss': k['client_email'], 'scope': SCOPE, 'aud': k['token_uri'],
                           'iat': now, 'exp': now + 3600}).encode())
    pk = serialization.load_pem_private_key(k['private_key'].encode(), None)
    sig = b64(pk.sign(f'{head}.{body}'.encode(), padding.PKCS1v15(), hashes.SHA256()))
    data = urllib.parse.urlencode({'grant_type': 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                                   'assertion': f'{head}.{body}.{sig}'}).encode()
    return json.load(urllib.request.urlopen(k['token_uri'], data))['access_token']


def call(tok, method, url, body=None):
    req = urllib.request.Request(url, method=method, headers={'Authorization': 'Bearer ' + tok,
                                                              'Content-Type': 'application/json'},
                                 data=json.dumps(body).encode() if body is not None else None)
    try:
        r = urllib.request.urlopen(req)
        txt = r.read()
        return r.status, (json.loads(txt) if txt else {})
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()[:400]


def prop(tok):
    st, d = call(tok, 'GET', 'https://www.googleapis.com/webmasters/v3/sites')
    if st != 200:
        sys.exit(f'Błąd {st}: {d}')
    sites = [s['siteUrl'] for s in d.get('siteEntry', [])]
    for cand in ('sc-domain:policzalnia.pl', SITE + '/'):
        if cand in sites:
            return cand, sites
    sys.exit(f'Konto nie ma dostępu do policzalnia.pl. Widzi: {sites or "nic"}')



def urls_recent(days):
    od = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=days)
    idx = urllib.request.urlopen(urllib.request.Request(SITEMAPS[0], headers=UA), timeout=60).read().decode()
    out = []
    podmapy = [SITEMAPS[0]] if '<urlset' in idx else re.findall(r'<loc>([^<]+)</loc>', idx)
    for sm in podmapy:
        try:
            x = urllib.request.urlopen(urllib.request.Request(sm, headers=UA), timeout=60).read().decode()
        except Exception:
            continue
        for loc, lm in re.findall(r'<url>\s*<loc>([^<]+)</loc>\s*<lastmod>([^<]+)</lastmod>', x):
            try:
                d = datetime.datetime.fromisoformat(lm.replace('Z', '+00:00'))
                if (d if d.tzinfo else d.replace(tzinfo=datetime.timezone.utc)) >= od:
                    out.append(loc)
            except ValueError:
                pass
    return sorted(set(out))


def inspect(tok, p, urls):
    for u in urls:
        st, d = call(tok, 'POST', 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',
                     {'inspectionUrl': u, 'siteUrl': p})
        if st != 200:
            print(f'{st}  {u}  {d}')
            continue
        r = d['inspectionResult']['indexStatusResult']
        print(f"{r.get('coverageState', '?'):45} {r.get('lastCrawlTime', '-')[:10]:10}  {u}")
        time.sleep(0.5)


def main():
    a = sys.argv[1:] or ['test']
    tok = token()
    p, sites = prop(tok)
    if a[0] == 'test':
        print('OK, właściwość:', p)
    elif a[0] == 'sitemaps':
        for sm in SITEMAPS:
            st, d = call(tok, 'PUT', f'https://www.googleapis.com/webmasters/v3/sites/{urllib.parse.quote(p, safe="")}'
                                     f'/sitemaps/{urllib.parse.quote(sm, safe="")}')
            print('GSC sitemap', st, sm)
    elif a[0] == 'inspect':
        inspect(tok, p, a[1:])
    elif a[0] == 'report':
        urls = urls_recent(int(a[1]) if len(a) > 1 else 3)
        print(len(urls), 'adresów')
        inspect(tok, p, urls)
    else:
        print(__doc__)


if __name__ == '__main__':
    main()
