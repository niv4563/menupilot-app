#!/usr/bin/env python3
"""Prüft die gebaute App im Browser: alle Seiten, Selbsttests (nur erfundene Testdaten), keine Fehler.
Aufruf: python3 tests/e2e_test.py www"""
import sys, threading, http.server, functools, socketserver
from playwright.sync_api import sync_playwright
root = sys.argv[1] if len(sys.argv) > 1 else 'www'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
H = functools.partial(Q, directory=root)
srv = socketserver.TCPServer(('127.0.0.1', 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
errs = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for vw in [(1400, 950), (390, 844)]:
        pg = b.new_page(viewport={'width': vw[0], 'height': vw[1]})
        pg.on('pageerror', lambda e: errs.append(f'Seitenfehler: {e}'))
        pg.on('console', lambda m: errs.append('Konsole: ' + m.text) if m.type == 'error' else None)
        pg.on('dialog', lambda d: d.accept())
        pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(600)
        for t in ['plan', 'shop', 'recipes', 'pantry', 'prices', 'nutri', 'season', 'events', 'settings', 'today']:
            pg.evaluate(f"()=>{{tab='{t}';render()}}"); pg.wait_for_timeout(120)
            if 'Darstellungsfehler' in pg.inner_text('#app'): errs.append(f'Seite {t} fehlerhaft ({vw[0]} px)')
        res = pg.evaluate('()=>runTests()')
        bad = [r for r in res if not r['ok']]
        print(f'{vw[0]} px: {len(res) - len(bad)}/{len(res)} Selbsttests bestanden')
        errs += [f"Test «{r['n']}»: {r.get('msg')}" for r in bad]
        pg.close()
    b.close()
srv.shutdown()
if errs:
    print('\n'.join(errs)); sys.exit(1)
print('Alle Prüfungen bestanden.')
