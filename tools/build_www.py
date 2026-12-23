#!/usr/bin/env python3
"""Baut den Web-Teil von MenuPilot nach www/.
Aufruf: python3 tools/build_www.py web <version> <kanal: direct|web> [<github owner/repo>] [<build-nr>]
Kopiert NUR Programmdateien – niemals persönliche Daten (Backups, Exporte)."""
import json, re, shutil, sys, pathlib
src, version, channel = pathlib.Path(sys.argv[1]), sys.argv[2], sys.argv[3]
repo = sys.argv[4] if len(sys.argv) > 4 else ''
build = sys.argv[5] if len(sys.argv) > 5 else ''
assert re.fullmatch(r'\d+\.\d+\.\d+', version), 'Version muss so aussehen: 1.2.3'
assert channel in ('direct', 'web')
assert repo == '' or re.fullmatch(r'[\w.-]+/[\w.-]+', repo)
root = pathlib.Path(__file__).resolve().parent.parent
out = root / 'www'
shutil.rmtree(out, ignore_errors=True); out.mkdir()
for f in ['index.html', 'app.css', 'privacypolicy.html']:
    shutil.copy(src / f, out / f)
shutil.copytree(src / 'js', out / 'js')
if not (src / 'icons').is_dir():  # Symbole sind nicht im Repository (.gitignore), sie werden erzeugt
    import subprocess
    subprocess.run([sys.executable, str(pathlib.Path(__file__).with_name('make_icons.py'))], check=True)
shutil.copytree(src / 'icons', out / 'icons')
# Schriften lokal in der App (kein Nachladen aus dem Internet)
nm = root / 'node_modules' / '@fontsource'
fonts = {'Figtree': ('figtree', [400, 500, 600, 700]), 'Bricolage Grotesque': ('bricolage-grotesque', [500, 600, 700])}
(out / 'fonts').mkdir()
css = []
for fam, (pkg, weights) in fonts.items():
    for w in weights:
        fn = f'{pkg}-latin-{w}-normal.woff2'
        p = nm / pkg / 'files' / fn
        assert p.is_file(), f'{fn} fehlt – zuerst «npm install» ausführen'
        shutil.copy(p, out / 'fonts' / fn)
        css.append(f"@font-face{{font-family:'{fam}';font-style:normal;font-weight:{w};font-display:swap;src:url(fonts/{fn}) format('woff2')}}")
    lic = nm / pkg / 'LICENSE'
    if lic.is_file(): shutil.copy(lic, out / 'fonts' / f'{pkg}-LICENSE.txt')
(out / 'fonts.css').write_text('\n'.join(css) + '\n', encoding='utf-8')
# Scannen (läuft auf dem Gerät): Strichcode (ZXing) und Texterkennung (Tesseract, Deutsch) lokal mitliefern
nmr = root / 'node_modules'
vend = {
    'zxing/reader.js': 'zxing-wasm/dist/iife/reader/index.js',
    'zxing/zxing_reader.wasm': 'zxing-wasm/dist/reader/zxing_reader.wasm',
    'zxing/LICENSE.txt': 'zxing-wasm/LICENSE',
    'tesseract/tesseract.min.js': 'tesseract.js/dist/tesseract.min.js',
    'tesseract/worker.min.js': 'tesseract.js/dist/worker.min.js',
    'tesseract/LICENSE.txt': 'tesseract.js/LICENSE.md',
    'tesseract/core/tesseract-core-simd-lstm.wasm.js': 'tesseract.js-core/tesseract-core-simd-lstm.wasm.js',
    'tesseract/lang/deu.traineddata.gz': '@tesseract.js-data/deu/4.0.0_best_int/deu.traineddata.gz',
}
for dst, srcp in vend.items():
    p = nmr / srcp
    if not p.is_file() and dst.endswith('LICENSE.txt'):
        continue
    assert p.is_file(), f'{srcp} fehlt – zuerst «npm install» ausführen'
    (out / 'vendor' / dst).parent.mkdir(parents=True, exist_ok=True)
    shutil.copy(p, out / 'vendor' / dst)
# LifePilot-Server (optional): erlaubte Adressen nur aus LIFEPILOT_ORIGINS (Leerzeichen-getrennt). Ohne Angabe bleibt LifePilot aus.
import os
lp_origins = [o for o in os.environ.get('LIFEPILOT_ORIGINS', '').split() if o]
for o in lp_origins:
    assert re.fullmatch(r'https://[a-z0-9.-]+(:\d+)?|http://(127\.0\.0\.1|localhost)(:\d+)?', o), f'LIFEPILOT_ORIGINS: ungültige Adresse {o}'
info = {'version': version, 'channel': channel, 'repo': repo, 'build': build, 'lifepilot': lp_origins}
(out / 'build-info.js').write_text('window.APP_BUILD = Object.freeze(' + json.dumps(info) + ');\n', encoding='utf-8')
html = (out / 'index.html').read_text(encoding='utf-8')
connect = "'self' https://api.github.com" if channel == 'direct' else "'self'"
connect += ' https://world.openfoodfacts.org'
connect += ' https://*.ts.net'  # eigenes NAS über Tailscale (gemeinsamer Speicher, nur privates Netz)
connect += ''.join(' ' + o for o in lp_origins)
csp = (f"default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; "
       f"connect-src {connect}; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'self'; manifest-src 'self'")
html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n<meta name="referrer" content="no-referrer">')
if channel == 'web':
    shutil.copy(src / 'manifest.webmanifest', out / 'manifest.webmanifest')
    files = sorted(str(p.relative_to(out)).replace('\\', '/') for p in out.rglob('*') if p.is_file())
    sw = (src / 'sw.js').read_text(encoding='utf-8').replace('__VERSION__', f'{version}-{build or 0}').replace('__FILES__', json.dumps(['./'] + files))
    (out / 'sw.js').write_text(sw, encoding='utf-8')
else:
    html = re.sub(r'<link rel="manifest"[^>]*>', '', html)
assert 'build-info.js' in html and 'Content-Security-Policy' in html and '<script>' not in html and 'js/' in html
(out / 'index.html').write_text(html, encoding='utf-8')
leaks = [str(p) for p in out.rglob('*') if p.suffix in ('.csv', '.xlsx') or re.search(r'backup', p.name, re.I)]
assert not leaks, f'Persönliche Daten dürfen nicht in die App: {leaks}'
print(f'www gebaut: Version {version}, Kanal {channel}, Repo {repo or "-"}')
