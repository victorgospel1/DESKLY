"""Points every page at the pinned copies of outside libraries in /vendor instead of CDNs.
Faster on slow networks, works fully offline in the installed app, and nobody can swap the code
under you (the old link loaded whatever "convex@1" was newest). Safe to run again.
Run it after the page builders and before pwa_build.py."""
import glob, os

def _root():
    here = os.path.dirname(os.path.abspath(__file__))
    for c in (os.environ.get("TALLYO_ROOT"), os.path.join(here, "..", "tallyo"), "/home/claude/bizsuite"):
        if c and os.path.isdir(c):
            return os.path.abspath(c)
    raise SystemExit("Set TALLYO_ROOT to your tallyo folder")
ROOT = _root()
HERE = os.path.dirname(os.path.abspath(__file__))

MAP = {
    "https://unpkg.com/convex@1/dist/browser.bundle.js": "/vendor/convex/browser.bundle.js",
    "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css": "/vendor/fontawesome/css/all.min.css",
    "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js": "/vendor/chart.umd.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js": "/vendor/xlsx.full.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js": "/vendor/qrcode.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js": "/vendor/pdf.worker.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js": "/vendor/pdf.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js": "/vendor/pdf-lib.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js": "/vendor/jszip.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js": "/vendor/html2pdf.bundle.min.js",
}

files = (glob.glob(ROOT + "/*.html") + glob.glob(ROOT + "/app/*.html") + glob.glob(ROOT + "/admin/*.html")
         + glob.glob(ROOT + "/js/*.js") + glob.glob(ROOT + "/media/**/*.html", recursive=True)
         + [f for f in glob.glob(HERE + "/*.py") + glob.glob(HERE + "/*.js") if not f.endswith("vendor_libs.py")])
n = 0
for f in files:
    s = open(f, encoding="utf-8").read(); t = s
    for a, b in MAP.items():
        t = t.replace(a, b)
    if t != s:
        open(f, "w", encoding="utf-8").write(t); n += 1
missing = [b for b in MAP.values() if not os.path.isfile(ROOT + b)]
print("libraries now local in", n, "files", "| MISSING: " + ", ".join(missing) if missing else "")
