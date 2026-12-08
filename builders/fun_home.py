"""Homepage: value-first hero copy and the "What Tallyo does for you" section.
Idempotent: re-running replaces the block between the VALUE markers."""
import re

import os as _os
def _root():
    here = _os.path.dirname(_os.path.abspath(__file__))
    for c in (_os.environ.get("TALLYO_ROOT"), _os.path.join(here, "..", "tallyo"), "/home/claude/bizsuite"):
        if c and _os.path.isdir(c): return _os.path.abspath(c)
    raise SystemExit("Set TALLYO_ROOT to your tallyo folder")
P = _os.path.join(_root(), "index.html")
s = open(P, encoding="utf-8").read()

# ---- hero: lead with the outcome
s = re.sub(r'<h1 class="ty-h1">.*?</h1>', '<h1 class="ty-h1">Know where every<br><span class="ty-fade">naira goes.</span></h1>', s, count=1, flags=re.S)
s = re.sub(r'<p class="ty-hero-sub">.*?</p>',
           '<p class="ty-hero-sub">Record a sale in three taps. Tallyo adds it up, shows your real profit and tells you who still owes you, so you actually get paid. Built for 32 kinds of work, from tailors to tech.</p>',
           s, count=1, flags=re.S)
s = re.sub(r'\s*<div class="tn-proof".*?</div><!--/proof-->', "", s, flags=re.S)
s = s.replace('<a href="#product" class="ty-link">See how it works <i class="fa-solid fa-arrow-down text-[11px]"></i></a></div>',
              '<a href="#value" class="ty-link">See what you get <i class="fa-solid fa-arrow-down text-[11px]"></i></a></div>'
              '\n  <div class="tn-proof"><span><i class="fa-solid fa-check"></i>Free to start</span><span><i class="fa-solid fa-check"></i>Works on any phone</span><span><i class="fa-solid fa-check"></i>Reminders on WhatsApp</span></div><!--/proof-->', 1)
s = s.replace('href="#product" class="ty-link"', 'href="#value" class="ty-link"')

UI = {
"profit": '''<div class="tn-ui"><small>Profit this month</small><div class="big">₦759,500</div><span class="up" style="align-self:flex-start"><i class="fa-solid fa-arrow-up"></i>12% on last month</span>
<div class="bars"><i style="height:40%"></i><i style="height:55%"></i><i style="height:48%"></i><i style="height:72%"></i><i style="height:100%"></i></div></div>''',
"paid": '''<div class="tn-ui"><small>Who to chase first</small><div class="row"><span class="av">E</span><span class="grow"><b>Emeka</b><span class="late">₦45,000 · 19 days late</span></span></div>
<span class="btn"><i class="fa-brands fa-whatsapp"></i>Remind on WhatsApp</span></div>''',
"record": '''<div class="tn-ui"><small>Record a sale</small><div class="field"><span>Agbada × 2</span><small>Item</small></div><div class="field"><b>₦45,000</b><small>Price filled in</small></div><span class="save">Save sale</span></div>''',
"invoice": '''<div class="tn-ui"><small>Invoices</small><div class="row"><span class="grow"><b>INV-1042</b><small>Greenfield School · ₦185,000</small></span><span class="paid">PAID</span></div>
<div class="row"><span class="grow"><b>INV-1043</b><small>Nexbyte Ltd · ₦450,000</small></span><small>Link sent</small></div></div>''',
}

CARDS = [
    ("profit", "See your real profit", "Every sale and expense adds itself up as you go, so you know what you actually kept this week and this month."),
    ("paid", "Get paid what you're owed", "Tallyo lists who owes you, oldest first, and sends a polite WhatsApp reminder with a link they can pay from."),
    ("record", "Record a sale in seconds", "Pick what you sold and the price fills itself in. Your totals and stock update the moment you tap save."),
    ("invoice", "Send invoices that get paid", "Invoices, receipts and quotes with your logo and bank details. When a customer pays online, the invoice marks itself paid."),
]

cards = "\n".join(f'''    <article class="tn-vcard" data-reveal="up" data-delay="{i * 80}">
      {UI[k]}
      <h3>{t}</h3><p>{d}</p>
    </article>''' for i, (k, t, d) in enumerate(CARDS))

BLOCK = f'''<!-- VALUE -->
<section class="ty-sec ty-wrap tn-value" id="value">
  <div class="tn-vhead" data-reveal="up"><div class="ty-eyebrow">What you get</div><h2 class="ty-h2 mt-4">What Tallyo does<br><span class="ty-fade">for you.</span></h2>
    <p class="ty-p">Not more apps to learn. Fewer things to worry about: your money adds up, the people who owe you get reminded, and your paperwork looks the part.</p></div>
  <div class="tn-vgrid">
{cards}
  </div>
  <div class="tn-vs" data-reveal="up">
    <div class="tn-vs-col old"><h3>With a notebook</h3><ul><li><i class="fa-solid fa-xmark"></i>Add it all up by hand at night</li><li><i class="fa-solid fa-xmark"></i>Forget who still owes you</li><li><i class="fa-solid fa-xmark"></i>Lose the book, lose everything</li><li><i class="fa-solid fa-xmark"></i>No idea what you really made</li></ul></div>
    <div class="tn-vs-col new"><h3>With Tallyo</h3><ul><li><i class="fa-solid fa-check"></i>Totals itself the moment you save</li><li><i class="fa-solid fa-check"></i>Reminds them on WhatsApp, with a pay link</li><li><i class="fa-solid fa-check"></i>Backed up, and yours to download any time</li><li><i class="fa-solid fa-check"></i>Your profit, this week and this month</li></ul>
      <a href="signup.html" class="ty-btn ty-btn-ink">Start free <i class="fa-solid fa-arrow-right"></i></a></div>
  </div>
</section>
<!-- /VALUE -->
'''
s = re.sub(r"<!-- VALUE -->.*?<!-- /VALUE -->\n?", "", s, flags=re.S)
s = s.replace("<!-- MONEY SPLIT -->", BLOCK + "\n<!-- MONEY SPLIT -->", 1)
open(P, "w", encoding="utf-8").write(s)
print("homepage value section in")
