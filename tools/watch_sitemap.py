#!/usr/bin/env python3
"""Strażnik indeksacji policzalnia.pl (launchd na Macu, co 30 min).

Czyta /sitemap.xml. Gdy pojawi się nowy adres albo zmieni się lastmod (deploy z GitHub Actions,
też edycja w Pages CMS), zgłasza sitemapę w Google Search Console (tools/gsc.py sitemaps).
IndexNow wysyła osobno GitHub Actions (tools/indexnow-ci.py).
Stan: ~/.config/policzalnia/sitemap-lastmod.json, log: ~/.config/policzalnia/watch.log
"""
import datetime, json, os, re, subprocess, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = os.path.expanduser('~/.config/policzalnia')
STATE = os.path.join(CFG, 'sitemap-lastmod.json')


def log(msg):
    with open(os.path.join(CFG, 'watch.log'), 'a') as f:
        f.write(f'{datetime.datetime.now():%Y-%m-%d %H:%M} {msg}\n')


def main():
    req = urllib.request.Request('https://policzalnia.pl/sitemap.xml', headers={'Cache-Control': 'no-cache', 'User-Agent': 'Mozilla/5.0 (Macintosh) eko-watch'})
    xml = urllib.request.urlopen(req, timeout=60).read().decode()
    now = {u: (m or '') for u, m in re.findall(r'<loc>([^<]+)</loc>(?:<lastmod>([^<]+)</lastmod>)?', xml)}
    old = json.load(open(STATE)) if os.path.exists(STATE) else {}
    zmiany = [k for k, v in now.items() if old.get(k) != v]
    if not zmiany:
        return
    if old:  # pierwsze uruchomienie tylko zapamiętuje stan
        r = subprocess.run([sys.executable, 'tools/gsc.py', 'sitemaps'], cwd=ROOT, capture_output=True, text=True)
        log(f'zmienione adresy: {len(zmiany)} ({", ".join(z.split("policzalnia.pl", 1)[-1] for z in zmiany[:6])}) -> ' + (r.stdout + r.stderr).strip().replace('\n', ' | '))
    else:
        log(f'start: zapamiętano {len(now)} adresów')
    json.dump(now, open(STATE, 'w'))


if __name__ == '__main__':
    main()
