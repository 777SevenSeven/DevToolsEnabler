import zipfile, os, hashlib, json, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
VERSION = '8.9.5'
OUT = os.path.join(ROOT, 'dist', f'devtools-enabler-{VERSION}.zip')
AMO_OUT = os.path.join(ROOT, 'dist', f'devtools-enabler-{VERSION}-amo.zip')

# Mojibake / corruption markers that must NEVER appear in shipped text files.
# U+00AD soft hyphen and U+FFFD are unambiguous corruption. The regexes catch
# classic double-encoded UTF-8: a lead char (Ã/â/Â) followed by a byte that was
# an UTF-8 continuation (U+0080–U+00BF). Plain 'Ã'/'â'/'Â' alone are allowed —
# legit Portuguese uses 'Ã' (NÃO, SÃO) and 'Â' (Ânimo).
import re
BAD_PATTERNS = [
    re.compile(r'[ÃÂ][\u0080-\u00bf]'),   # Ã§ Ã£ Â© — lead + UTF-8 continuation byte
    re.compile(r'â€'),                  # â€œ â€" â€™ — mojibake of curly quotes/dashes
    re.compile(r'­'),                  # soft hyphen
    re.compile(r'�'),                  # replacement char
]
TEXT_EXT = ('.json', '.js', '.html', '.css')


def check_package(path):
    """Fail loudly if any text file inside the package contains mojibake.
    Run on the SOURCE files before zipping — a dirty package must never ship."""
    problems = []
    for n in collect():
        full = os.path.join(ROOT, n)
        if not os.path.isfile(full) or not n.endswith(TEXT_EXT):
            continue
        raw = open(full, 'rb').read()
        try:
            txt = raw.decode('utf-8')
        except UnicodeDecodeError:
            problems.append(f'{n}: not valid UTF-8')
            continue
        for pat in BAD_PATTERNS:
            m = pat.search(txt)
            if m:
                i = m.start()
                problems.append(f'{n}: mojibake near {txt[max(0,i-30):i+30]!r}')
                break
    if problems:
        print('PACKAGE CHECK FAILED — refusing to ship dirty texts:', file=sys.stderr)
        for p in problems:
            print('  ' + p, file=sys.stderr)
        sys.exit(1)
    print('package check: all text files clean (UTF-8, no mojibake)')

INCLUDE = ['manifest.json', 'background.js', 'inject.js', 'isolated.js',
           'observer.js', 'sentinel.js', 'release-notes.json', 'metrics.json']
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
check_package(OUT)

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
