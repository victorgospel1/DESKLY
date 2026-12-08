"""Puts the Tallyo "Progress O" logo everywhere: inline logos, favicons, app icons.
Safe to run again. Run it after the page builders and before pwa_build.py."""
import glob, os, re, urllib.parse

def _root():
    here = os.path.dirname(os.path.abspath(__file__))
    for c in (os.environ.get("TALLYO_ROOT"), os.path.join(here, "..", "tallyo"), "/home/claude/bizsuite"):
        if c and os.path.isdir(c):
            return os.path.abspath(c)
    raise SystemExit("Set TALLYO_ROOT to your tallyo folder")
ROOT = _root()
HERE = os.path.dirname(os.path.abspath(__file__))

INK, LIME, TRACK = "#121214", "#C8F25A", "#2A2A30"
# 64x64 mark: dark tile, a lime ring filling up, a white t inside
MARK = (f'<rect x="2" y="2" width="60" height="60" rx="18" fill="{INK}"/>'
        f'<circle cx="32" cy="32" r="19" fill="none" stroke="{TRACK}" stroke-width="7"/>'
        f'<path d="M32 13a19 19 0 1 1 -19 19" fill="none" stroke="{LIME}" stroke-width="7" stroke-linecap="round"/>'
        f'<path d="M30 23v12c0 3 1.6 4.5 4.5 4.5H36M25 28h11" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/>')
SVG = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">{MARK}</svg>'
DATA = "data:image/svg+xml," + urllib.parse.quote(SVG.replace('"', "'"), safe="/:=' ,")

OLD_INLINE = re.compile(r'<svg([^>]*?)viewBox="0 0 32 32"([^>]*)>((?:(?!</svg>).)*?rotate\(-12 12\.5 18\)(?:(?!</svg>).)*?)</svg>', re.S)
OLD_DATA = re.compile(r"data:image/svg\+xml,(?:(?![\"`]).)*?rotate\(-12 12\.5 18\)(?:(?![\"`]).)*?%3C/svg%3E", re.S)
OLD_DATA_RAW = re.compile(r"data:image/svg\+xml,<svg(?:(?!</svg>).)*?rotate\(-12 12\.5 18\).*?</svg>", re.S)

def swap(s):
    s = OLD_INLINE.sub(lambda m: f'<svg{m.group(1)}viewBox="0 0 64 64"{m.group(2)}>{MARK}</svg>', s)
    s = OLD_DATA.sub(DATA, s)
    s = OLD_DATA_RAW.sub(DATA, s)
    return s

n = 0
files = (glob.glob(ROOT + "/*.html") + glob.glob(ROOT + "/app/*.html") + glob.glob(ROOT + "/admin/*.html")
         + glob.glob(ROOT + "/js/*.js") + glob.glob(ROOT + "/css/*.css") + glob.glob(HERE + "/*.py") + glob.glob(HERE + "/*.js"))
for f in files:
    if f.endswith("logo_apply.py"):
        continue
    s = open(f, encoding="utf-8").read(); t = swap(s)
    if t != s:
        open(f, "w", encoding="utf-8").write(t); n += 1
open(ROOT + "/img/tallyo-mark.svg", "w").write(SVG)
os.makedirs(ROOT + "/img/icons", exist_ok=True)
open(ROOT + "/img/icons/icon.svg", "w").write(SVG)
print("logo swapped in", n, "files")
