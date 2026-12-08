"""Builds css/dark.css: a dark version of every light colour in css/app.css.
Only applies when <html data-theme="dark">, so the light design is untouched."""
import re

SRC = "/home/claude/bizsuite/css/app.css"
OUT = "/home/claude/bizsuite/css/dark.css"
P = 'html[data-theme="dark"]'

def norm(c):
    c = c.strip().lower()
    if c == "white": return "#ffffff"
    if re.fullmatch(r"#[0-9a-f]{3}", c): return "#" + "".join(ch * 2 for ch in c[1:])
    return c

SURF = "#17171b"      # cards
SURF2 = "#1f1f24"     # soft fills inside cards
ELEV = "#2a2a31"      # what was ink (dark chips, dark cards) becomes a lifted dark
LINE = "rgba(255,255,255,.09)"
BG = {}
for c in "#ffffff #fefefe".split(): BG[c] = SURF
for c in ("#fafaf8 #fcfcfa #f7f7f5 #f5f5f3 #f4f4f1 #f6f6f3 #f2f2ef #f2f2ee #f0f0ec #f3f3ef #ededе8 #edede8 #ecece8 #efefea #f8f8f5 "
          "#f1f1ee #fafbff #f4f6fc #f7f9ff #f6f7fb #f4f7ff #f2f3f7 #f5f5f2 #f9f9f7 #fbfbf9 #f8f8f6 #f0f0eb #eeeee9 #e9e9e6 #ebebe6").split(): BG[c] = SURF2
for c in "#d6d6d1 #e4e4df #dcdcd7 #d9dbe1 #dadad4 #e2e2de #c9c9c3 #d9d9d2".split(): BG[c] = "#3a3a42"
for c in "#f1efff #eeecff #ecebff #eceaff #f0ecff #f8f7ff #efecff".split(): BG[c] = "#24214a"
for c in "#e8f6ee #eef9f2 #e7f8ef #f3faf5 #e3f8f3 #eafbd0 #eef8e4 #ddf7f2".split(): BG[c] = "#14301f"
for c in "#fff1ea #fff5e8 #fffbea #fff1e8 #ffede3 #fffbf3 #ffe9d6".split(): BG[c] = "#34240f"
for c in "#fdecec #fff8f8 #fce4f0".split(): BG[c] = "#3a1a1d"
for c in "#f4ffd1".split(): BG[c] = "#2b3311"
for c in "#eff4ff #f1f5ff".split(): BG[c] = "#1a2238"
for c in "#0e0e10 #15171f #000000 #18181b #16161a #26262b".split(): BG[c] = ELEV

TX = {}
for c in "#0e0e10 #15171f #000000 #1f2026 #1e1b4b #26262b".split(): TX[c] = "#f2f2ef"
for c in "#2b2d33 #3b3e46 #3f424c #45474f #4a4d57 #3b3e46 #55585f #3f424c".split(): TX[c] = "#cfd0d5"
for c in "#62656f #6b6e76 #6b6b73 #8b8e98 #9a9aa2 #9a9da6 #8b8b93 #7a7d86".split(): TX[c] = "#9d9fa7"
for c in "#b4b4ba #a9aab0 #b4b6bc #c9c9c3 #a2a4ab #9ea0a7 #a6a6ad #c0c0c6".split(): TX[c] = "#6f717a"
for c in "#1f7a45 #1f5f3a #165f35 #1f8a4c #0c7a69 #1f9d55 #2f7a1f".split(): TX[c] = "#6bd69a"
for c in "#b4500a #b45309 #d97706".split(): TX[c] = "#f2a35e"
for c in "#c73e43 #d93f44".split(): TX[c] = "#ff8a8e"
for c in "#2a1ed6 #2a1fb8 #2752c9 #5b39e0".split(): TX[c] = "#a99fff"
for c in "#4f5e00 #3a5a00".split(): TX[c] = "#ddff4a"

BORDER = set(BG) - {"#0e0e10", "#15171f", "#000000", "#18181b", "#16161a", "#26262b"}
BORDER |= set("#e8e8e3 #e6e6e1 #eaeae6 #e9e9e6 #f0f0ec #ececе8 #ecece8 #ededе9 #edede9 #e4e5e0 #e2e2de #dcdcd6 #d6d6d0 #f0f0eb #f3f3ef #f5f5f2 #f3ead9 #f6d9a8 #f5c7c9 #f9d4d5 #c9d3f0 #eef0f6 #e4e4df #dadad4 #d9d9d2 #f1f1ee".split())

HEX = re.compile(r"#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|\bwhite\b")
SKIP_SEL = re.compile(r"(^|[\s,>+~(])(\.mt-|\.ty-|\.mlo-|::selection|:root|html\b|\.bz-btn-yellow|\.bl-lime|\.pr-)")
BRIGHT_BG = re.compile(r"#ddff4a|#cff530|var\(--yellow\)|#3d2eff|var\(--blue\)|#ff6b2c|#e5484d|#e0177a|#14b8a0|#22c55e|#8a2bff|#2a1ed6|#6d4aff|#ff3b3b", re.I)

def rgb(c):
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def judge_bg(c):
    r, g, b = rgb(c); L = (r + g + b) / 3; sat = max(r, g, b) - min(r, g, b)
    if L >= 246 and sat < 12: return SURF
    if L >= 225 and sat < 18: return SURF2
    if L >= 200 and sat < 22: return "#3a3a42"
    if L >= 225 and sat >= 12:   # pale tint: keep the hue, make it deep
        return "#%02x%02x%02x" % tuple(int(x * 0.16 + 14) for x in (r, g, b))
    return None
def judge_fg(c):
    r, g, b = rgb(c); L = (r + g + b) / 3; sat = max(r, g, b) - min(r, g, b)
    if sat > 60: return None          # real colours (blue, green...) stay
    if L < 45: return "#f2f2ef"
    if L < 80: return "#cfd0d5"
    if L < 150: return "#9d9fa7"
    if L < 200: return "#6f717a"
    return None

def map_value(prop, val, bright):
    if prop in ("color", "fill", "stroke", "caret-color") and not bright:
        val = re.sub(r"var\(--(ink|navy|bz-ink)\)", "#f2f2ef", val)
    if prop.startswith("background"):
        val = re.sub(r"var\(--(ink|navy|bz-ink)\)", ELEV, val)
    def sub(m):
        c = norm(m.group(0))
        if c.startswith("#") and len(c) == 7:
            if prop in ("color", "fill", "stroke", "caret-color") and not bright and c not in TX:
                j = judge_fg(c)
                if j: return j
            if prop.startswith("background") and c not in BG:
                j = judge_bg(c)
                if j: return j
            if (prop.startswith("border") or prop.startswith("outline")) and c not in BORDER:
                r, g, b = rgb(c)
                if (r + g + b) / 3 > 200 and max(r, g, b) - min(r, g, b) < 30: return LINE
        if prop in ("color", "fill", "stroke", "caret-color"):
            return TX.get(c, m.group(0)) if not bright else m.group(0)
        if prop.startswith("border") or prop.startswith("outline"):
            return LINE if c in BORDER else m.group(0)
        if prop.startswith("background"):
            return BG.get(c, m.group(0))
        return m.group(0)
    return HEX.sub(sub, val)

def rules(css):
    """yield (prelude_stack, selector, body) for every plain rule, keeping @media wrappers"""
    i, n, stack = 0, len(css), []
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    n = len(css)
    buf = ""
    while i < n:
        ch = css[i]
        if ch == "{":
            head = buf.strip(); buf = ""
            if head.startswith("@media") or head.startswith("@supports"):
                stack.append(head); i += 1; continue
            # find matching close for a plain rule or @keyframes
            depth, j = 1, i + 1
            while j < n and depth:
                if css[j] == "{": depth += 1
                elif css[j] == "}": depth -= 1
                j += 1
            body = css[i + 1:j - 1]
            if not head.startswith("@"): yield list(stack), head, body
            i = j; continue
        if ch == "}":
            if stack: stack.pop()
            buf = ""; i += 1; continue
        buf += ch; i += 1

out = []
for stack, sel, body in rules(open(SRC, encoding="utf-8").read()):
    parts = [x.strip() for x in sel.split(",") if x.strip() and not SKIP_SEL.search(" " + x.strip())]
    if not parts: continue
    sel = ", ".join(parts)
    decls = [d.strip() for d in body.split(";") if ":" in d]
    bright = any(d.split(":", 1)[0].strip().lower().startswith("background") and BRIGHT_BG.search(d) for d in decls)
    new = []
    for d in decls:
        prop, val = d.split(":", 1); prop = prop.strip().lower(); val = val.strip()
        if prop not in ("color", "background", "background-color", "border", "border-color", "border-top", "border-bottom", "border-left", "border-right",
                        "border-top-color", "border-bottom-color", "outline", "fill", "stroke", "caret-color"): continue
        if prop == "background" and ("gradient" in val and "url(" in val): continue
        nv = map_value(prop, val, bright)
        new.append((prop, nv, nv != val))
    if not any(ch for _, _, ch in new): 
        # nothing to darken here, but it may undo an earlier rule (e.g. "border: 0"), so keep it to preserve the order
        if not any(re.search(r"\b(0|none|transparent)\b", v) for _, v, _ in new): continue
    new = [f"{p_}: {v_}" for p_, v_, _ in new]
    sels = ", ".join(f"{P} {s.strip()}" for s in sel.split(",") if s.strip())
    rule = f"{sels} {{ {'; '.join(new)}; }}"
    for m in reversed(stack): rule = f"{m} {{ {rule} }}"
    out.append(rule)

BASE = f"""/* Tallyo dark mode. Generated by build/darkgen.py from app.css, plus hand-tuned rules. Applies only with <html data-theme="dark">. */
{P} {{ color-scheme: dark; --canvas: #121215; --calm-bg: #121215; --calm-line: {LINE}; --calm-soft: {SURF2}; --stage: #0b0b0d; --fluid-fade: #121215; --faint: #6f717a; --sh-card: 0 1px 2px rgba(0,0,0,.4); --paper: #0f0f12; --surface: {SURF}; --line: {LINE}; --muted: #9d9fa7; --bz-surface: {SURF}; --blue-soft: #24214a; --yellow-soft: #2b3311; --yellow-deep: #ddff4a; --bz-mint: #24214a; }}
{P} body {{ background: #0f0f12; color: #f2f2ef; }}
{P} ::selection {{ background: #DDFF4A; color: #0E0E10; }}
/* Tailwind utility colours */
{P} .bg-white {{ background-color: {SURF} !important; }}
{P} .bg-paper, {P} .hover\\:bg-paper:hover, {P} .bg-\\[\\#F4F4F1\\], {P} .bg-\\[\\#FAFAF8\\], {P} .bg-\\[\\#F4F7FF\\], {P} .bg-\\[\\#F0F0EC\\] {{ background-color: {SURF2} !important; }}
{P} .text-ink, {P} .hover\\:text-ink:hover {{ color: #f2f2ef !important; }}
{P} .text-muted {{ color: #9d9fa7 !important; }} {P} .text-faint {{ color: #6f717a !important; }}
{P} .text-ink\\/80, {P} .text-ink\\/70 {{ color: #cfd0d5 !important; }}
{P} .border-line, {P} .divide-line > * + *, {P} .border-\\[\\#D9D9D2\\], {P} .\\!border-\\[\\#D9D9D2\\] {{ border-color: {LINE} !important; }}
{P} .bg-ink {{ background-color: {ELEV} !important; }}
{P} .bg-yellow-soft, {P} .bg-amber-wash, {P} .bg-sun-soft {{ background-color: #2b3311 !important; }} {P} .text-amber-owe, {P} .text-yellow-deep {{ color: #ddff4a !important; }}
{P} .bg-blue-soft, {P} .bg-ledger-soft {{ background-color: #24214a !important; }} {P} .text-blue-deep, {P} .text-blue, {P} .text-ledger {{ color: #a99fff !important; }}
{P} .bg-orange-soft {{ background-color: #34240f !important; }} {P} .bg-teal-soft {{ background-color: #14302a !important; }} {P} .bg-magenta-soft {{ background-color: #3a1a2a !important; }}
/* buttons: the dark button becomes the light one, so it still stands out */
{P} .bz-btn-dark {{ background: #f2f2ef; color: #0e0e10; }} {P} .bz-btn-dark:hover:not(:disabled) {{ background: #fff; }}
{P} .bz-btn-ghost {{ background: transparent; color: #f2f2ef; border-color: rgba(255,255,255,.14); }} {P} .bz-btn-ghost:hover:not(:disabled) {{ background: rgba(255,255,255,.06); }}
{P} .bz-input, {P} select.bz-input, {P} textarea.bz-input {{ background: #121215; color: #f2f2ef; border-color: rgba(255,255,255,.12); }}
{P} .bz-input::placeholder {{ color: #6f717a; }}
{P} option {{ background: #17171b; color: #f2f2ef; }}
{P} img:not([src$=".svg"]) {{ filter: brightness(.92); }}
/* things sitting on lime or other bright fills keep dark text (fixed at runtime by core.js too) */
{P} .tl-on-bright, {P} .tl-on-bright * {{ color: #0E0E10 !important; }}
"""
# one-off Tailwind colour classes written straight into the pages, e.g. text-[#45454C] or bg-[#F2F3F7]
import glob
found = set()
for f in glob.glob("/home/claude/bizsuite/**/*.html", recursive=True) + glob.glob("/home/claude/bizsuite/js/*.js"):
    if "node_modules" in f: continue
    found |= set(re.findall(r"(?<![\w-])(!?)(text|bg|border)-\[(#[0-9a-fA-F]{6})\]", open(f, encoding="utf-8", errors="ignore").read()))
extra = []
for bang, kind, c in sorted(found):
    cl = norm(c)
    if kind == "text": nv = TX.get(cl) or judge_fg(cl)
    elif kind == "bg": nv = BG.get(cl) or judge_bg(cl)
    else: nv = LINE if (cl in BORDER or (sum(rgb(cl)) / 3 > 200)) else None
    if not nv: continue
    prop = {"text": "color", "bg": "background-color", "border": "border-color"}[kind]
    esc = (r"\!" if bang else "") + f"{kind}-\\[\\{c}\\]"
    extra.append(f"{P} .{esc} {{ {prop}: {nv} !important; }}")
open(OUT, "w", encoding="utf-8").write(BASE + "\n".join(out) + "\n" + "\n".join(extra) + "\n")
print(len(extra), "utility overrides")
print(len(out), "rules")
