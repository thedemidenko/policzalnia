#!/usr/bin/env python3
"""IndexNow w GitHub Actions (Bing, Yandex, Seznam, Naver).
  python3 tools/indexnow-ci.py diff   # po buildzie: porównuje dist/sitemap.xml z sitemapą na żywo, wypisuje nowe/zmienione adresy do indexnow-urls.txt
  python3 tools/indexnow-ci.py send   # po deployu: wysyła adresy z indexnow-urls.txt
Klucz: public/081bff1f2a529afa8295491599553427.txt"""
import json, re, sys, urllib.request
HOST = 'policzalnia.pl'
KEY = '081bff1f2a529afa8295491599553427'
PLIK = 'indexnow-urls.txt'


def mapa(xml):
    return {u: (m or '') for u, m in re.findall(r'<loc>([^<]+)</loc>(?:<lastmod>([^<]+)</lastmod>)?', xml)}


def diff():
    nowa = mapa(open('dist/sitemap.xml', encoding='utf-8').read())
    try:
        req = urllib.request.Request(f'https://{HOST}/sitemap.xml', headers={'User-Agent': 'Mozilla/5.0 (indexnow-ci)', 'Cache-Control': 'no-cache'})
        stara = mapa(urllib.request.urlopen(req, timeout=30).read().decode())
    except Exception as e:
        print('Nie pobrano sitemapy na żywo – pomijam IndexNow:', e)
        stara = None
    urls = [] if stara is None else sorted([u for u, m in nowa.items() if stara.get(u) != m] + [u for u in stara if u not in nowa])
    open(PLIK, 'w').write('\n'.join(urls))
    print(len(urls), 'adresów do IndexNow'); [print(' ', u) for u in urls[:50]]


def send():
    try:
        urls = [u for u in open(PLIK).read().split('\n') if u]
    except FileNotFoundError:
        urls = []
    if not urls:
        print('Brak zmian – nic nie wysyłam'); return
    body = json.dumps({'host': HOST, 'key': KEY, 'keyLocation': f'https://{HOST}/{KEY}.txt', 'urlList': urls[:10000]}).encode()
    req = urllib.request.Request('https://api.indexnow.org/indexnow', data=body, headers={'Content-Type': 'application/json; charset=utf-8', 'User-Agent': 'indexnow-ci'})
    try:
        with urllib.request.urlopen(req, timeout=30) as r: print('IndexNow:', r.status, len(urls), 'adresów')
    except urllib.error.HTTPError as e:
        print('IndexNow błąd:', e.code, e.read()[:300])  # nie wywracamy deployu


if __name__ == '__main__':
    {'diff': diff, 'send': send}.get(sys.argv[1] if len(sys.argv) > 1 else '', lambda: print(__doc__))()
