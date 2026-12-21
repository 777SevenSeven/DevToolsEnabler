import zipfile, os, hashlib, json, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
VERSION = '8.9.2'
OUT = os.path.join(ROOT, 'dist', f'devtools-enabler-{VERSION}.zip')
AMO_OUT = os.path.join(ROOT, 'dist', f'devtools-enabler-{VERSION}-amo.zip')

INCLUDE = ['manifest.json', 'background.js', 'inject.js', 'isolated.js',
           'observer.js', 'release-notes.json', 'metrics.json']
DIRS = ['src', '_locales']

def collect():
    names = list(INCLUDE)
    for d in DIRS:
        for base, _, files in os.walk(os.path.join(ROOT, d)):
            for fn in files:
                names.append(os.path.relpath(os.path.join(base, fn), ROOT).replace(os.sep, '/'))
    return sorted(names)

names = collect()
os.makedirs(os.path.dirname(OUT), exist_ok=True)

# Canonical zip (Chrome Web Store + Edge Partner Center)
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED) as z:
    for n in names:
        z.write(os.path.join(ROOT, n), n)

# AMO variant: adds background.scripts (Firefox MV3 requires it; Chromium ignores it)
with zipfile.ZipFile(OUT) as zin, zipfile.ZipFile(AMO_OUT, 'w', zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        data = zin.read(item.filename)
        if item.filename == 'manifest.json':
            m = json.loads(data.decode('utf-8'))
            m['background']['scripts'] = [m['background']['service_worker']]
            data = json.dumps(m, indent=2, ensure_ascii=False).encode('utf-8')
        zout.writestr(item.filename, data)

for p in (OUT, AMO_OUT):
    print(p)
    print(' ', hashlib.sha256(open(p, 'rb').read()).hexdigest())
print(len(names), 'entries')
