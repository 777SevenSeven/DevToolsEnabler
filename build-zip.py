import zipfile, os, hashlib, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
VERSION = '8.8.0'
OUT = os.path.join(ROOT, 'dist', f'devtools-enabler-{VERSION}.zip')

INCLUDE = ['manifest.json', 'background.js', 'inject.js', 'isolated.js',
           'release-notes.json', 'metrics.json']
DIRS = ['src', '_locales']

names = []
for f in INCLUDE:
    names.append(f)
for d in DIRS:
    for base, _, files in os.walk(os.path.join(ROOT, d)):
        for fn in files:
            rel = os.path.relpath(os.path.join(base, fn), ROOT).replace(os.sep, '/')
            names.append(rel)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED) as z:
    for n in sorted(names):
        z.write(os.path.join(ROOT, n), n)

print(OUT)
print(hashlib.sha256(open(OUT, 'rb').read()).hexdigest())
print(len(names), 'entries')
