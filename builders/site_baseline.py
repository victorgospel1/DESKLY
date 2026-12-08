"""Tallyo homepage in the "Baseline" layout, Tallyo colours (green, lime, ink; no red).
Writes index.html. Uses real screenshots of the app: img/hero-dash.webp, img/hero-ledger.webp, img/hero-phone.webp.
Run before fun_inject.py / logo_apply.py / vendor_libs.py / pwa_build.py."""
import os

def _root():
    here = os.path.dirname(os.path.abspath(__file__))
    for c in (os.environ.get("TALLYO_ROOT"), os.path.join(here, "..", "tallyo"), "/home/claude/bizsuite"):
        if c and os.path.isdir(c):
            return os.path.abspath(c)
    raise SystemExit("Set TALLYO_ROOT to your tallyo folder")
ROOT = _root()

LOGO = ('<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="18" fill="#121214"/>'
        '<circle cx="32" cy="32" r="19" fill="none" stroke="#2A2A30" stroke-width="7"/>'
        '<path d="M32 13a19 19 0 1 1 -19 19" fill="none" stroke="#C8F25A" stroke-width="7" stroke-linecap="round"/>'
        '<path d="M30 23v12c0 3 1.6 4.5 4.5 4.5H36M25 28h11" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/></svg>')

JOBS = [("fa-scissors", "Tailors"), ("fa-store", "Traders"), ("fa-cake-candles", "Bakers"), ("fa-camera", "Photographers"), ("fa-code", "Developers"), ("fa-stethoscope", "Clinics"), ("fa-graduation-cap", "Schools")]

VALUE = [
    ('<div class="ui"><small>Profit this month</small><div class="big">₦759,500<span class="up"><i class="fa-solid fa-arrow-up"></i>12% on last month</span>'
     '<div class="bars"><i style="height:40%"></i><i style="height:55%"></i><i style="height:48%"></i><i style="height:72%"></i><i style="height:100%"></i></div></div>',
     "See your real profit", "Every sale and expense adds itself up as you go, so you know what you actually kept this week and this month."),
    ('<div class="ui"><small>Who to chase first</small><div class="row"><span class="av">E</span><span class="grow"><b>Emeka</b><span class="late">₦45,000 · 19 days late</span></span></div>'
     '<span class="wa"><i class="fa-brands fa-whatsapp"></i>Remind on WhatsApp</span></div>',
     "Get paid what you're owed", "Tallyo lists who owes you, oldest first, and sends a polite WhatsApp reminder with a link they can pay from."),
    ('<div class="ui"><small>Record a sale</small><div class="field"><span>Agbada × 2</span><small>Item</small></div><div class="field"><b>₦45,000</b><small>Price filled in</small></div><span class="save">Save sale</span></div>',
     "Record a sale in seconds", "Pick what you sold and the price fills itself in. Totals and stock update the moment you tap save, even offline."),
    ('<div class="ui"><small>Invoices</small><div class="row"><span class="grow"><b>INV-1042</b><small>Greenfield School · ₦185,000</small></span><span class="paid">PAID</span></div>'
     '<div class="row"><span class="grow"><b>INV-1043</b><small>Nexbyte Ltd · ₦450,000</small></span><small>Link sent</small></div></div>',
     "Send invoices that get paid", "Invoices, receipts and quotes with your logo and bank details. Paid online? The invoice marks itself paid."),
]

GAMES = [("chess", "Chess", "Four levels", "fa-chess-knight", "repeating-conic-gradient(#111113 0 25%,#2B2B31 0 50%) 0 0/36px 36px"),
         ("sudoku", "Sudoku", "Fresh puzzles", "fa-table-cells", "radial-gradient(#fff 2px,transparent 2.5px) 0 0/16px 16px,#0F4D33"),
         ("ayo", "Ayo", "The seed game", "fa-seedling", "radial-gradient(circle at 30% 70%,#C8F25A 0 14%,transparent 15%),radial-gradient(circle at 70% 70%,#C8F25A 0 14%,transparent 15%),#1F9D55"),
         ("wordle", "Word Guess", "Six tries", "fa-spell-check", "repeating-linear-gradient(90deg,#C8F25A 0 26px,#111113 26px 32px)"),
         ("g2048", "2048", "Slide and merge", "fa-square", "conic-gradient(from 200deg,#1F9D55,#C8F25A,#0F4D33,#1F9D55)"),
         ("snake", "Snake", "Eat and grow", "fa-worm", "repeating-linear-gradient(45deg,#1F9D55 0 14px,#0F4D33 14px 28px)")]

FAQ = [
    ("Is Tallyo free?", "Yes. The free plan is free forever and covers recording sales, expenses, customers and who owes you. Pro adds longer history and extra tools."),
    ("Does it work without internet?", "Yes, once installed. You can still see your last numbers, and new sales, expenses and payments save on your phone and sync when you're back online."),
    ("Is my data safe?", "Your records are stored securely, only you and the staff you add can see them, and you can download a full backup any time."),
    ("Can my staff use it?", "Yes. Add staff and choose what they can do. They can record sales at the counter without seeing your profit."),
    ("Can customers pay me online?", "Yes. Send an invoice or payment link and customers pay by card, transfer or USSD. Paid invoices mark themselves paid."),
    ("Does it work on any phone?", "It works in any modern browser on Android, iPhone, tablets and computers, and you can install it like an app."),
    ("What kind of work is it for?", "Tailors, traders, barbers, bakers, photographers, developers, clinics, schools and 32 kinds of work in all. Pick yours when you sign up."),
]

def faq_html():
    items = [f'<details><summary>{q}<i class="fa-solid fa-chevron-down"></i></summary><p>{a}</p></details>' for q, a in FAQ]
    half = (len(items) + 1) // 2
    left, right = items[:half], items[half:]
    right.append('<div class="ask">Still have questions? We\'re happy to help.<a href="contact.html" class="btn btn-ink btn-sm">Talk to us</a></div>')
    return f'<div class="faq"><div style="display:grid;gap:14px">{"".join(left)}</div><div style="display:grid;gap:14px">{"".join(right)}</div></div>'

BOOKS = """<svg class="books" viewBox="0 0 560 400" fill="none" stroke="#141416" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="A stack of record books, with the Tallyo app sitting on top">
<ellipse cx="280" cy="372" rx="200" ry="14" fill="rgba(20,20,22,.08)" stroke="none"/>
<g class="bk b1"><rect x="110" y="300" width="330" height="62" rx="12" fill="#F6EFD9"/><path d="M110 318h330M136 300v62"/><path d="M160 334h120"/><text x="300" y="342" font-family="Inter,sans-serif" font-size="18" font-weight="600" fill="#141416" stroke="none">Sales book</text></g>
<g class="bk b2"><rect x="130" y="244" width="300" height="56" rx="12" fill="#DFF0C9"/><path d="M130 260h300M408 244v56"/><text x="168" y="282" font-family="Inter,sans-serif" font-size="18" font-weight="600" fill="#141416" stroke="none">Who owes me</text><path d="M330 276h50"/></g>
<g class="bk b3"><rect x="100" y="190" width="320" height="54" rx="12" fill="#E7E3F8"/><path d="M100 206h320M124 190v54"/><text x="150" y="228" font-family="Inter,sans-serif" font-size="18" font-weight="600" fill="#141416" stroke="none">Receipts &amp; expenses</text></g>
<g class="bk b4"><rect x="150" y="146" width="250" height="44" rx="11" fill="#FFF6D6"/><path d="M150 160h250"/><text x="178" y="180" font-family="Inter,sans-serif" font-size="16" font-weight="600" fill="#141416" stroke="none">Price list</text><path d="M300 175h70"/></g>
<g class="tapp"><rect x="226" y="38" width="108" height="108" rx="30" fill="#121214"/>
<circle cx="280" cy="92" r="30" stroke="#2A2A30" stroke-width="11"/><path d="M280 62a30 30 0 1 1 -30 30" stroke="#C8F25A" stroke-width="11"/>
<path d="M277 76v19c0 5 2.5 7 7 7h2.5M269 84h17" stroke="#fff" stroke-width="6.5"/></g>
<path class="spk" d="M140 70l6 15 15 6-15 6-6 15-6-15-15-6 15-6z" fill="#C8F25A"/>
<path class="spk s2" d="M430 96l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#C8F25A"/>
<g class="coin"><circle cx="464" cy="214" r="22" fill="#FFD34D"/><text x="464" y="222" text-anchor="middle" font-family="Inter,sans-serif" font-size="22" font-weight="700" fill="#141416" stroke="none">₦</text></g>
<path d="M190 120c-16-6-30-2-40 10M372 120c14-8 30-6 40 4" stroke-dasharray="2 9"/>
</svg>"""

HILLS = """<svg class="hills" viewBox="0 0 1200 260" preserveAspectRatio="none" fill="none" stroke="#1D5E3B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
<path d="M0 150c140-60 260-70 400-30s260 50 420 0 280-40 380 0v140H0z" fill="#BFE39A" stroke="none"/>
<path d="M0 190c180-50 320-40 480 0s300 40 460-10 200-20 260 0v80H0z" fill="#9ED36F" stroke="none"/>
<path d="M0 150c140-60 260-70 400-30s260 50 420 0 280-40 380 0" stroke-opacity=".35"/>
<path d="M0 190c180-50 320-40 480 0s300 40 460-10 200-20 260 0" stroke-opacity=".35"/>
<g stroke-opacity=".45"><path d="M90 214l6-16 6 16M110 220l5-12 5 12M300 206l6-15 6 15M640 222l6-16 6 16M660 226l5-12 5 12M900 210l6-15 6 15M1080 218l6-16 6 16"/>
<circle cx="200" cy="210" r="5" fill="#fff"/><circle cx="216" cy="216" r="4" fill="#FFF3A8"/><circle cx="760" cy="214" r="5" fill="#fff"/><circle cx="1000" cy="206" r="4" fill="#FFF3A8"/><circle cx="460" cy="222" r="4" fill="#fff"/></g>
</svg>"""

CLOUDS = """<svg class="clouds" viewBox="0 0 1200 200" fill="#fff" stroke="#9CB6D3" stroke-width="2" stroke-linecap="round" aria-hidden="true">
<path d="M120 90c-24 0-40-16-34-34 6-16 28-20 40-10 6-22 40-28 54-8 18-6 36 6 34 24 18 4 22 28 0 28z" fill-opacity=".85" stroke-opacity=".5"/>
<path d="M960 70c-20 0-34-14-28-28 5-14 24-17 34-8 5-18 34-24 46-7 15-5 30 5 29 20 15 3 18 23 0 23z" fill-opacity=".8" stroke-opacity=".45"/>
<path d="M660 40c-14 0-24-9-20-20 4-9 16-12 24-6 4-13 24-16 32-5 11-3 21 4 20 14 10 2 13 17 0 17z" fill-opacity=".7" stroke-opacity=".4"/>
</svg>"""

FAV = "img/icons/favicon-32.png"

HTML = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tallyo · Know where every naira goes</title>
<meta name="description" content="Tallyo helps you record sales and expenses in seconds, see your real profit, chase who owes you on WhatsApp and send invoices that get paid. Free to start, works on any phone.">
<meta name="theme-color" content="#FFFFFF">
<link rel="icon" href="{FAV}" sizes="32x32"><link rel="icon" href="img/icons/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/vendor/fontawesome/css/all.min.css">
<link rel="stylesheet" href="css/site2.css">
<link rel="preload" as="image" href="img/hero-dash.webp">
</head>
<body class="s2">

<header class="nav"><div class="wrap">
  <a href="index.html" class="brand" aria-label="Tallyo home">{LOGO}tallyo</a>
  <nav class="nav-links" aria-label="Main"><a href="#top">Home</a><a href="#value">Features</a><a href="#how">How it works</a><a href="#games">Games</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a></nav>
  <div class="nav-r"><a href="login.html" class="signin" data-auth-hide>Sign in</a><a href="signup.html" class="btn btn-ink btn-sm" data-auth-cta>Start free</a>
    <button type="button" class="burger" aria-label="Open menu" aria-expanded="false" aria-controls="mnav"><i class="fa-solid fa-bars"></i></button></div>
</div></header>
<nav class="mnav" id="mnav" aria-label="Menu"><a href="#top">Home</a><a href="#value">Features</a><a href="#how">How it works</a><a href="#games">Games</a><a href="pricing.html">Pricing</a><a href="#faq">FAQ</a><a href="login.html" data-auth-hide>Sign in</a></nav>

<main id="top">
  <section class="hero"><div class="wrap">
    <div class="hero-card">{CLOUDS}{HILLS}
      <span class="hero-badge" data-in><b>Free</b>Works on any phone, even offline</span>
      <h1 data-in>Run your business like<br>a <em>well-tuned</em> engine.</h1>
      <p class="sub" data-in>Sales, expenses, who owes you and your real profit, laid out so clearly it feels unfair. Tallyo turns daily records into money you can see.</p>
      <div class="hero-cta" data-in><a href="signup.html" class="btn btn-ink" data-auth-cta>Start free</a><a href="#how" class="btn btn-white">See how it works</a>
        <button type="button" class="btn btn-white" data-install hidden><i class="fa-solid fa-download"></i>Install the app</button></div>
      <div class="hero-shot" data-in>
        <span class="hero-chip c1"><i class="fa-solid fa-arrow-up"></i>Profit up 12% this month</span>
        <span class="hero-chip c2"><i class="fa-solid fa-bell"></i>3 people owe you ₦347,000</span>
        <img src="img/hero-dash.webp" alt="The Tallyo dashboard: money in, money out, who owes you, profit and loss, and recent sales" width="1440" height="900" fetchpriority="high">
      </div>
    </div>
  </div></section>

  <section class="trust"><div class="wrap">
    <p>Made for people who do the work, from the market to the clinic.</p>
    <div class="jobs">{"".join(f'<span><i class="fa-solid {i}"></i>{n}</span>' for i, n in JOBS)}</div>
  </div></section>

  <section class="sec"><div class="wrap split">
    <div class="shot shot-art" data-in><span class="tag t1"><i class="fa-solid fa-circle-check"></i>All in one place</span><span class="tag t2"><i class="fa-solid fa-circle-check"></i>Adds itself up</span>
      {BOOKS}</div>
    <div data-in>
      <span class="eyebrow"><i class="fa-solid fa-circle"></i>The main problem</span>
      <h2 class="h2">Too many notebooks.<br><span class="soft">Too little meaning.</span></h2>
      <p class="lead">Sales in one book, debts in another, payments buried in WhatsApp. At the end of the month you still don't know what you made.</p>
      <ul class="ticks"><li><i class="fa-solid fa-check"></i>Every sale and expense in one ledger that adds itself up</li><li><i class="fa-solid fa-check"></i>Who owes you, how much and for how long, oldest first</li><li><i class="fa-solid fa-check"></i>Your real profit this week and this month, at a glance</li></ul>
    </div>
  </div></section>

  <section class="sec" id="value"><div class="wrap">
    <div data-in><span class="eyebrow"><i class="fa-solid fa-circle"></i>What you get</span><h2 class="h2">What Tallyo does<br><span class="soft">for you.</span></h2></div>
    <div class="vgrid">{"".join(f'<article class="vcard" data-in>{ui}<h3>{t}</h3><p>{d}</p></article>' for ui, t, d in VALUE)}</div>
  </div></section>

  <section class="sec" id="how"><div class="wrap">
    <div data-in><span class="eyebrow"><i class="fa-solid fa-circle"></i>How it works</span><h2 class="h2">Set up in minutes.<br><span class="soft">Clear from day one.</span></h2></div>
    <div class="steps">
      <div class="step" data-in><b>1</b><h3>Pick your work</h3><p>Tell Tallyo what you do. It sets up the right sections: orders and measurements for tailors, stock for traders, bookings for barbers.</p></div>
      <div class="step" data-in><b>2</b><h3>Record as you go</h3><p>Tap to record a sale or expense. Prices fill in, credit is tracked, and it works offline on your phone.</p></div>
      <div class="step" data-in><b>3</b><h3>See it and get paid</h3><p>Watch your profit, remind customers who owe you, and send invoices with a pay link.</p></div>
    </div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="appband" data-in>
      <div><span class="eyebrow"><i class="fa-solid fa-circle"></i>On your phone</span><h2 class="h2">Install Tallyo<br>like an app.</h2>
        <p class="lead">No app store needed. Add it to your home screen in a tap and it opens full screen, even when the network is bad.</p>
        <div class="row"><button type="button" class="btn btn-lime" data-install hidden><i class="fa-solid fa-download"></i>Install the app</button><a href="signup.html" class="btn btn-white" data-auth-cta>Start free</a></div>
        <div class="pts"><span><i class="fa-solid fa-wifi"></i>Works offline</span><span><i class="fa-solid fa-mobile-screen"></i>Any phone</span><span><i class="fa-solid fa-rotate"></i>Syncs by itself</span></div></div>
      <div class="phone"><img src="img/hero-phone.webp" alt="Tallyo on a phone" width="390" height="844" loading="lazy"></div>
    </div>
  </div></section>

  <section class="sec" id="games"><div class="wrap">
    <div data-in><span class="eyebrow"><i class="fa-solid fa-circle"></i>Take a break</span><h2 class="h2">Games for<br><span class="soft">the quiet moments.</span></h2>
      <p class="lead">40 games built in, from chess to Ayo. They work offline and keep your best scores.</p></div>
    <div class="games">{"".join(f'<a class="game" href="app/game.html?g={k}#{k}" data-in><span class="art" style="background:{bg}"><i class="fa-solid {ic}"></i></span><b>{n}</b><small>{d}</small></a>' for k, n, d, ic, bg in GAMES)}</div>
  </div></section>

  <section class="sec" id="pricing"><div class="wrap">
    <div data-in><span class="eyebrow"><i class="fa-solid fa-circle"></i>Simple pricing</span><h2 class="h2">Start free.<br><span class="soft">Grow when you're ready.</span></h2></div>
    <div class="plans">
      <div class="plan" data-in><h3>Free</h3><div class="price">₦0<small>forever</small></div><ul><li><i class="fa-solid fa-check"></i>Sales, expenses and customers</li><li><i class="fa-solid fa-check"></i>Who owes you and WhatsApp reminders</li><li><i class="fa-solid fa-check"></i>Invoices, receipts and quotes</li><li><i class="fa-solid fa-check"></i>Works offline, installs like an app</li></ul><a href="signup.html" class="btn btn-white" data-auth-cta>Start free</a></div>
      <div class="plan pro" data-in><span class="pill">Most popular</span><h3>Pro</h3><div class="price">₦3,500<small>a month</small></div><ul><li><i class="fa-solid fa-check"></i>Everything in Free</li><li><i class="fa-solid fa-check"></i>Your full history, not just 30 days</li><li><i class="fa-solid fa-check"></i>More Tally AI questions and receipt reading</li><li><i class="fa-solid fa-check"></i>No ads. Or ₦35,000 a year</li></ul><a href="pricing.html" class="btn btn-lime">See all plans</a></div>
    </div>
  </div></section>

  <section class="sec" id="faq"><div class="wrap">
    <div class="faq-head" data-in><span class="eyebrow"><i class="fa-solid fa-circle"></i>Frequently asked questions</span><h2 class="h2">Everything you might be wondering.</h2>
      <p class="lead">Clear answers to common questions, so you can focus on your work.</p></div>
    {faq_html()}
  </div></section>
</main>

<footer class="foot"><div class="wrap">
  <div class="foot-top">
    <div><span class="eyebrow"><i class="fa-solid fa-circle"></i>Takes minutes. Feels instant.</span><h2>Your numbers are ready<br>to make sense.</h2></div>
    <div><p>See your sales, profit and who owes you in one clear view, updated the moment you save.</p><a href="signup.html" class="btn btn-lime btn-sm" style="background:#C8F25A;color:#111113" data-auth-cta>Start free</a></div>
  </div>
  <div class="foot-cols">
    <div><h4>Product</h4><a href="#value">Features</a><a href="#how">How it works</a><a href="pricing.html">Pricing</a><a href="#games">Games</a></div>
    <div><h4>Company</h4><a href="contact.html">Contact</a><a href="legal.html">Terms</a><a href="legal.html#privacy">Privacy</a></div>
    <div><h4>Get started</h4><a href="signup.html">Create an account</a><a href="login.html">Sign in</a><a href="#" data-install hidden>Install the app</a></div>
    <div><h4>We'd love to help</h4><a href="contact.html" class="mail">Talk to us</a></div>
  </div>
  <div class="wordmark" aria-hidden="true">tallyo<span>.</span></div>
</div>
<div class="foot-bottom wrap"><span>© 2026 Tallyo. All rights reserved.</span><span><a href="legal.html">Terms &amp; conditions</a><a href="legal.html#privacy">Privacy policy</a></span></div>
</footer>

<script>
(() => {{
  // reveal on scroll
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => {{ if (e.isIntersecting) {{ e.target.classList.add("in"); io.unobserve(e.target); }} }}), {{ rootMargin: "0px 0px -8% 0px" }}) : null;
  document.querySelectorAll("[data-in]").forEach((el, i) => {{ el.style.transitionDelay = (i % 4) * 70 + "ms"; io ? io.observe(el) : el.classList.add("in"); }});
  // phone menu
  const bg = document.querySelector(".burger"), mn = document.getElementById("mnav");
  bg.addEventListener("click", () => {{ const on = mn.classList.toggle("on"); bg.setAttribute("aria-expanded", on); bg.innerHTML = on ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>'; }});
  mn.addEventListener("click", (e) => {{ if (e.target.closest("a")) {{ mn.classList.remove("on"); bg.setAttribute("aria-expanded", "false"); bg.innerHTML = '<i class="fa-solid fa-bars"></i>'; }} }});
  // already signed in? send people straight to their workspace
  let t = null; try {{ t = localStorage.getItem("bz_token"); }} catch (e) {{}}
  if (t) {{ document.querySelectorAll("[data-auth-cta]").forEach((a) => {{ a.textContent = "Open Tallyo"; a.href = "app/dashboard.html"; }}); document.querySelectorAll("[data-auth-hide]").forEach((a) => a.remove()); }}
}})();
</script>
</body>
</html>
'''

open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(HTML)
print("homepage written")
