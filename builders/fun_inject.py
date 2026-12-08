"""Adds css/fun.css and js/fun.js (dashboard board, motion, homepage value section) to every built page.
Safe to run again: it skips pages that already have it. Run after any builder."""
import glob, os, re, time

import os as _os
def _root():
    here = _os.path.dirname(_os.path.abspath(__file__))
    for c in (_os.environ.get("TALLYO_ROOT"), _os.path.join(here, "..", "tallyo"), "/home/claude/bizsuite"):
        if c and _os.path.isdir(c): return _os.path.abspath(c)
    raise SystemExit("Set TALLYO_ROOT to your tallyo folder")
ROOT = _root()
V = str(int(time.time()))
FONT = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&display=swap">'

def inject(path):
    s = open(path, encoding="utf-8").read()
    pre = "../" if os.path.dirname(path) != ROOT else ""
    s = re.sub(r'\s*<link rel="stylesheet" href="(?:\.\./)?css/fun\.css[^"]*">', "", s)
    s = re.sub(r'\s*<script src="(?:\.\./)?js/fun\.js[^"]*"></script>', "", s)
    s = re.sub(r'<link rel="stylesheet" href="(?:\.\./)?css/shell2\.css[^"]*">', "", s)
    s = re.sub(r'<script src="(?:\.\./)?js/shell2\.js[^"]*"></script>', "", s)
    s = re.sub(r'<script src="(?:\.\./)?js/welcome\.js[^"]*"></script>', "", s)
    s = re.sub(r'<link rel="stylesheet" href="(?:\.\./)?css/dash3\.css[^"]*">', "", s)
    s = re.sub(r'<script src="(?:\.\./)?js/dash3\.js[^"]*"></script>', "", s)
    s = re.sub(r'<script src="(?:\.\./)?js/icons2\.js[^"]*"></script>', "", s)
    s = re.sub(r'<script src="(?:\.\./)?js/art2\.js[^"]*"></script>', "", s)
    s = re.sub(r'<link rel="stylesheet" href="(?:\.\./)?css/dash4\.css[^"]*">', "", s)
    s = re.sub(r'<script src="(?:\.\./)?js/dash4\.js[^"]*"></script>', "", s)
    s = re.sub(r'<link rel="stylesheet" href="(?:\.\./)?css/dash5\.css[^"]*">', "", s)
    s = re.sub(r'<script src="(?:\.\./)?js/dash5\.js[^"]*"></script>', "", s)
    s = re.sub(r'<link rel="stylesheet" href="(?:\.\./)?css/ai2\.css[^"]*">', "", s)
    s = re.sub(r'<link rel="stylesheet" href="(?:\.\./)?css/app2\.css[^"]*">', "", s)
    s = re.sub(r'<link rel="stylesheet" href="(?:\.\./)?css/lt\.css[^"]*">', "", s)
    s = re.sub(r'<script src="(?:\.\./)?js/app2\.js[^"]*"></script>', "", s)
    s = re.sub(r'<script src="(?:\.\./)?js/ai2\.js[^"]*"></script>', "", s)
    s = s.replace(FONT, "")
    if "</head>" not in s:
        return False
    tags = f'<link rel="stylesheet" href="{pre}css/fun.css?v={V}">'
    s = s.replace("</head>", tags + "</head>", 1)
    # October 21 design: no Finexy shell; the dashboard gets a few extra cards in its own style
    if path.endswith("/app/dashboard.html"):
        s = s.replace("</head>", f'<link rel="stylesheet" href="{pre}css/dash5.css?v={V}"></head>', 1)
        s = s.replace("</body>", f'<script src="{pre}js/dash5.js?v={V}"></script></body>', 1)
    if "js/core.js" in s and "/app/" in path:   # app polish on every app page
        s = s.replace("</head>", f'<link rel="stylesheet" href="{pre}css/app2.css?v={V}"></head>', 1)
        s = s.replace("</body>", f'<script src="{pre}js/app2.js?v={V}"></script></body>', 1)
    if path.endswith("/app/ai.html"):   # Tally AI start screen
        s = s.replace("</head>", f'<link rel="stylesheet" href="{pre}css/ai2.css?v={V}"></head>', 1)
        s = s.replace("</body>", f'<script src="{pre}js/ai2.js?v={V}"></script></body>', 1)
    if path.endswith("/app/products.html") or path.endswith("/app/ledger.html"):   # product pictures and faces
        s = s.replace("</body>", f'<script src="{pre}js/art2.js?v={V}"></script></body>', 1)
    if path.endswith("/app/ledger.html") or path.endswith("/app/trash.html"):   # timeline list
        s = s.replace("</head>", f'<link rel="stylesheet" href="{pre}css/lt.css?v={V}"></head>', 1)
    if "js/core.js" in s:
        s = s.replace("</body>", f'<script src="{pre}js/fun.js?v={V}"></script><script src="{pre}js/welcome.js?v={V}"></script></body>', 1)
    open(path, "w", encoding="utf-8").write(s)
    return True

n = 0
for p in glob.glob(ROOT + "/*.html") + glob.glob(ROOT + "/app/*.html") + glob.glob(ROOT + "/admin/*.html"):
    n += inject(p)
print("toon layer on", n, "pages")
