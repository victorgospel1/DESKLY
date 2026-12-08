# New homepage hero (carousel of feature cards), "built for" strip, dashboard showcase and business toolkit.

def mrow(icon, bg, t, sub, amt, neg=False):
    return (f'<div class="hc-row"><span class="hc-ic {bg}"><i class="fa-solid {icon}"></i></span>'
            f'<span class="min-w-0 flex-1"><b>{t}</b><small>{sub}</small></span><b class="{"text-muted" if neg else ""}">{amt}</b></div>')

def bars(vals):
    return '<div class="hc-bars">' + ''.join(f'<i style="height:{h}%" class="{"on" if i > 8 else ""}"></i>' for i, h in enumerate(vals)) + '</div>'

LEDGER = ('<div class="hc-pane"><div class="hc-tile"><small>Profit this month</small><div class="flex items-end justify-between">'
          '<b class="text-[26px] tracking-tight">₦280,500</b><span class="hc-up"><i class="fa-solid fa-arrow-up"></i>8%</span></div>'
          + bars([30, 42, 36, 55, 48, 61, 58, 70, 66, 82, 77, 92]) + '</div>'
          '<div class="hc-list"><div class="hc-day">Today</div>'
          + mrow("fa-plus", "bg-blue-soft text-blue", "Agbada sewing", "Mrs Bello · Transfer", "+₦45,000")
          + mrow("fa-minus", "bg-yellow-soft text-yellow-deep", "Generator fuel", "Expense · Cash", "−₦9,000", True)
          + mrow("fa-plus", "bg-blue-soft text-blue", "Kaftan × 2", "Tunde · POS", "+₦30,000") + '</div></div>')

INVOICE = ('<div class="hc-pane"><div class="hc-inv"><div class="flex justify-between items-start"><div><span class="hc-logo">N</span>'
           '<b class="block mt-2 text-[13px]">Nexbyte Studio</b></div><div class="text-right"><b class="text-blue text-[17px]">Invoice</b>'
           '<small class="block">INV-0042 · due 18 Oct</small></div></div>'
           + ''.join(f'<div class="hc-line"><span>{a}</span><b>{b}</b></div>' for a, b in [("Website design", "₦250,000"), ("Development", "₦150,000"), ("Hosting, 1 year", "₦50,000")])
           + '<div class="hc-line hc-total"><span>Total</span><b>₦450,000</b></div><span class="hc-stamp"><i class="fa-solid fa-check"></i>Paid</span></div>'
           '<div class="flex flex-wrap gap-2 mt-3"><span class="hc-pill"><i class="fa-brands fa-whatsapp"></i>Sent on WhatsApp</span>'
           '<span class="hc-pill dash"><i class="fa-solid fa-book"></i>Added to ledger</span></div></div>')

def col(h, dot, items, add=False):
    out = f'<div><div class="hc-colh"><i class="{dot}"></i>{h}</div>'
    out += ''.join(f'<div class="hc-task"><b>{t}</b><span>{f}</span></div>' for t, f in items)
    if add:
        out += '<div class="hc-task dash"><i class="fa-solid fa-plus"></i>Add task</div>'
    return out + '</div>'

TASKS = ('<div class="hc-pane"><div class="grid grid-cols-2 gap-2.5">'
         + col("To do", "bg-[#C9CAC4]", [("Order fabric", "Wed"), ("Quote for Ada Bakes", '<em class="hc-flag">High</em> · Tue')], True)
         + col("In progress", "bg-yellow", [("Wedding outfits × 6", '<em class="hc-flag u">Urgent</em> · Today'), ("Shop website", "Fri")])
         + '</div></div>')

AI = ('<div class="hc-pane flex flex-col gap-2.5"><div class="hc-msg me">Who owes me the most?</div>'
      '<div class="hc-msg ai"><b class="hc-ai"><span class="tl-tally tl-tally-xs tl-still" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></span>Tally AI</b>'
      'Emeka owes you <b>₦240,000</b> from 2 unpaid sales. Mrs Bello owes <b>₦86,000</b>. Start with Emeka.</div>'
      '<div class="flex flex-wrap gap-1.5"><span class="hc-pill">Plan my day</span><span class="hc-pill">Monthly report</span><span class="hc-pill">Where is my money going?</span></div></div>')

EXPENSES = ('<div class="hc-pane"><div class="hc-list">'
            + mrow("fa-gas-pump", "bg-paper text-ink", "Total Energies", "Fuel · today", "₦18,500")
            + mrow("fa-plane", "bg-paper text-ink", "Air Peace", "Travel · Mon", "₦96,000")
            + mrow("fa-hotel", "bg-paper text-ink", "Hotel, 2 nights", "Accommodation · Mon", "₦70,000") + '</div>'
            '<div class="hc-tile mt-2.5"><div class="flex justify-between items-center"><b class="text-[13px]">Abuja client trip</b><span class="hc-chip">Submitted</span></div>'
            '<div class="hc-line hc-total !mt-2"><span>Total</span><b>₦190,800</b></div></div></div>')

STAFF = ('<div class="hc-pane"><div class="hc-tile"><small>Payroll this month</small><b class="block text-[24px] tracking-tight">₦420,000</b><small>3 staff · 1 left to pay</small></div><div class="hc-list mt-2.5">'
         + ''.join(f'<div class="hc-row"><span class="hc-av" style="background:{c}">{n[0]}</span><span class="min-w-0 flex-1"><b>{n}</b><small>{r}</small></span>{a}</div>'
                   for n, r, c, a in [("Blessing O.", "Sales attendant · paid", "#3D2EFF", '<i class="fa-solid fa-circle-check text-blue"></i>'),
                                      ("Musa K.", "Tailor · paid", "#0E0E10", '<i class="fa-solid fa-circle-check text-blue"></i>'),
                                      ("Joy A.", "Cashier · due 28th", "#9BBF00", '<span class="hc-btn">Pay</span>')])
         + '</div></div>')

JOBCARD = ('<div class="hc-pane"><div class="hc-tile"><div class="flex items-center gap-2"><span class="hc-ic bg-ink text-yellow"><i class="fa-solid fa-ruler"></i></span><b class="text-[13px]">Mrs Bello · Agbada</b></div>'
           '<div class="grid grid-cols-3 gap-1.5 mt-3">' + ''.join(f'<span class="hc-meas"><small>{a}</small><b>{b}</b></span>' for a, b in [("Chest", "40"), ("Waist", "34"), ("Shoulder", "18"), ("Sleeve", "24"), ("Length", "58"), ("Neck", "16")])
           + '</div></div><div class="hc-row mt-2.5"><span class="hc-ic bg-blue text-white"><i class="fa-solid fa-calendar-check"></i></span><span class="min-w-0 flex-1"><b>Fitting · Emeka</b><small>Today · 2:00 pm</small></span><span class="hc-chip">Booked</span></div></div>')

CARDS = [
    ("Your money, counted", "Every sale and expense in one ledger. Tallyo works out your profit and who still owes you.", LEDGER),
    ("Invoices that get paid", "Send a clean invoice on WhatsApp. Mark it paid and the money lands in your books by itself.", INVOICE),
    ("Tasks for every job", "Plan the week on a board, list or calendar, then tick things off from your dashboard.", TASKS),
    ("Ask Tally AI", "Ask in plain words and get answers from your own records: who owes you, what sells, where money goes.", AI),
    ("Expense reports", "Snap a receipt and Tallyo reads it. Group trips and costs into a report and export a PDF.", EXPENSES),
    ("Staff, suppliers & stock", "Pay salaries, track what you owe suppliers, and follow purchase orders until they arrive.", STAFF),
    ("Made for your job", "A tailor gets measurements and fittings. A developer gets projects and time tracking.", JOBCARD),
]

FOR = [("fa-store", "Traders"), ("fa-shirt", "Tailors"), ("fa-code", "Developers"), ("fa-scissors", "Salons"), ("fa-scale-balanced", "Lawyers"),
       ("fa-chalkboard-user", "Tutors"), ("fa-bed", "Shortlets"), ("fa-truck", "Drivers"), ("fa-utensils", "Caterers"), ("fa-camera", "Photographers"),
       ("fa-house-chimney", "Estate agents"), ("fa-seedling", "Farmers"), ("fa-cake-candles", "Bakers"), ("fa-screwdriver-wrench", "Repairers"),
       ("fa-music", "Musicians"), ("fa-church", "Churches")]

TOOLS = [("fa-id-badge", "Staff & payroll", "Salaries, paydays and a one-tap “Pay salary”."),
         ("fa-truck-field", "Suppliers", "Who you buy from and how much you owe each."),
         ("fa-cart-flatbed", "Purchase orders", "Order stock, track delivery, post the cost."),
         ("fa-filter-circle-dollar", "Sales pipeline", "Leads from first chat to closed deal."),
         ("fa-toolbox", "Assets & equipment", "What you own, its value, and service dates."),
         ("fa-file-signature", "Contracts", "Leases and agreements with renewal reminders."),
         ("fa-scale-balanced", "Budgets", "Spending limits that show what's left."),
         ("fa-hand-holding-dollar", "Loans & debts", "Borrowed or lent, interest and balance.")]


def hero(jobs):
    HERO_FX_ = HERO_FX
    chips = ''.join(f'<a href="signup.html" class="hc-job"><i class="fa-solid {i}"></i>{l}</a>' for k, l, i in jobs[:5])
    cards = ''.join(f'<article class="hc-card" data-i="{n}"><div class="hc-art">{art}</div><h3>{t}</h3><p>{d}</p></article>' for n, (t, d, art) in enumerate(CARDS))
    dots = ''.join(f'<i data-d="{n}"></i>' for n in range(len(CARDS)))
    return f'''
<!-- HERO -->
<section class="hc-hero">
  <svg class="hc-lines" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true"><path d="M-40 700 C 300 560, 520 860, 900 620 S 1400 520, 1500 640"/><path d="M-40 260 C 260 140, 640 420, 980 220 S 1380 120, 1500 200"/><path d="M200 -20 C 260 300, 120 600, 380 940"/></svg>
  <div class="hc-wrap">
    <div class="hc-copy bz-load">
      <a href="#tour" class="hc-badge"><span>New</span>Business toolkit, games and Tally AI <i class="fa-solid fa-arrow-right"></i></a>
      <h1>Your work,<br>better organised.</h1>
      <p class="hc-sub">Sales, expenses, invoices, tasks, clients and staff in one place, set up for the job you do. Tally AI answers questions about your own numbers.</p>
      <div class="flex flex-wrap gap-3 mt-8"><a href="signup.html" class="bz-btn bz-btn-primary !rounded-[12px] !px-6 !py-3.5 !text-base">Start free</a><a href="#tour" class="bz-btn bz-btn-ghost !rounded-[12px] !px-5 !py-3.5 !text-base !bg-white"><i class="fa-solid fa-play text-xs"></i>See how it works</a></div>
      <p class="text-[13px] text-muted mt-4 font-semibold">Free plan forever · No card needed · Works on any phone</p>
      <div class="hc-start"><div class="text-[14px] text-muted font-semibold mb-3">Get started as a</div><div class="flex flex-wrap gap-2.5">{chips}<a href="signup.html" class="hc-job"><i class="fa-solid fa-ellipsis"></i>27 more</a></div></div>
    </div>
    <div class="hc-stage">
      {HERO_FX_}
      <div class="hc-track" id="hcTrack">{cards}</div>
      <div class="hc-nav"><button id="hcPrev" aria-label="Previous"><i class="fa-solid fa-arrow-left"></i></button><div class="hc-dots" id="hcDots">{dots}</div><button id="hcNext" aria-label="Next"><i class="fa-solid fa-arrow-right"></i></button></div>
    </div>
  </div>
</section>

<!-- BUILT FOR -->
<section class="max-w-6xl mx-auto px-5 mt-4">
  <div class="hc-for"><span class="text-[13px] font-bold text-muted shrink-0">Built for</span><div class="bz-marquee overflow-hidden flex-1 min-w-0"><div class="bz-marquee-track">{''.join(f'<span class="hc-for-item"><i class="fa-solid {i}"></i>{t}</span>' for i, t in FOR * 2)}</div></div></div>
</section>
'''


def showcase(mock):
    pts = ''.join(f'<li class="flex gap-3"><span class="w-6 h-6 rounded-full bg-blue-soft text-blue grid place-items-center text-[11px] shrink-0 mt-0.5"><i class="fa-solid fa-check"></i></span>{x}</li>'
                  for x in ["Today, week, month or year in one tap", "Your job's sections as tiles: orders, fittings, projects", "Choose what shows on your dashboard"])
    tools = ''.join(f'<div class="hc-tool" data-reveal="up"><span class="hc-ic bg-ink text-yellow"><i class="fa-solid {i}"></i></span><b>{t}</b><p>{d}</p></div>' for i, t, d in TOOLS)
    return f'''
<!-- DASHBOARD SHOWCASE -->
<section class="max-w-6xl mx-auto px-5 pt-24">
  <div class="grid lg:grid-cols-[1fr_1.55fr] gap-10 items-center">
    <div data-reveal="up"><div class="bz-kicker">Your home base</div><h2 class="text-3xl md:text-[2.6rem] font-extrabold leading-[1.05] mt-3 tracking-tight">Open the app and know where you stand.</h2>
      <p class="text-lg text-muted mt-4 leading-relaxed">Money in, money out, profit and who owes you, next to today's tasks, bookings and goals. Pick a period and everything updates.</p>
      <ul class="mt-6 space-y-3 text-[15px] font-semibold">{pts}</ul></div>
    <div class="relative min-w-0" data-reveal="zoom">
      <div class="hidden md:block absolute -right-6 -bottom-10 z-20 w-[200px] pointer-events-none" aria-hidden="true"><div class="absolute bottom-0 left-1/2 -translate-x-1/2 w-[190px] h-[190px] rounded-full bg-[#E8ECF7]"></div><img src="img/hero-person.webp" alt="" loading="lazy" class="bz-heroimg2 relative w-[200px] h-auto"></div>
      <div class="rounded-[22px] bg-[#E9EAF0] p-2 shadow-[0_50px_100px_-50px_rgba(14,17,23,.55)] border border-white">{mock}</div>
    </div>
  </div>
</section>

<!-- BUSINESS TOOLKIT -->
<section class="max-w-6xl mx-auto px-5 pt-24">
  <div class="text-center max-w-2xl mx-auto" data-reveal="up"><div class="bz-kicker">Business toolkit</div><h2 class="text-3xl md:text-[2.6rem] font-extrabold leading-[1.05] mt-3 tracking-tight">Everything a growing business runs on.</h2>
    <p class="text-lg text-muted mt-4">Switch on what you need from “All sections”. Every payment you record goes straight into your ledger.</p></div>
  <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-10" data-stagger="50">{tools}</div>
</section>
'''


GAMES = '''
<!-- GAMES -->
<section class="max-w-6xl mx-auto px-5 pt-24">
  <div class="rounded-[28px] bg-ink text-white p-7 md:p-10 grid md:grid-cols-[1.2fr_1fr] gap-8 items-center overflow-hidden relative" data-reveal="up">
    <div class="relative"><div class="text-[12px] font-extrabold text-yellow">Take a break</div><h2 class="text-3xl md:text-[2.4rem] font-extrabold leading-[1.05] mt-2 tracking-tight">40 games, right inside Tallyo.</h2>
      <p class="text-white/70 text-lg mt-3 max-w-[40ch]">Chess with four computer levels, Tag, Sudoku, Ayo, Solitaire, Blocks and more. No downloads, they work even with a weak connection.</p>
      <a href="signup.html" class="bz-btn !bg-white !text-ink hover:!bg-yellow mt-7">Play free</a></div>
    <div class="relative grid grid-cols-4 gap-2.5">''' + ''.join(f'<div class="aspect-square rounded-2xl {bg} grid place-items-center text-xl"><i class="fa-solid {i}"></i></div>' for i, bg in [
        ("fa-chess-knight", "bg-white/10 text-yellow"), ("fa-people-arrows", "bg-blue text-white"), ("fa-table-cells", "bg-white/10 text-white"), ("fa-seedling", "bg-white/10 text-yellow"),
        ("fa-heart", "bg-white text-danger"), ("fa-cubes", "bg-white/10 text-white"), ("fa-spell-check", "bg-yellow text-ink"), ("fa-bomb", "bg-white/10 text-white")]) + '''</div>
  </div>
</section>
'''


HERO_FX = '''<div class="hc-fx" aria-hidden="true">
  <div class="hc-toast t1"><span class="hc-ic bg-blue text-white"><i class="fa-solid fa-check"></i></span><span><b>₦45,000 received</b><small>Mrs Bello · added to ledger</small></span></div>
  <div class="hc-toast t2"><span class="hc-ic bg-yellow text-ink"><i class="fa-solid fa-bell"></i></span><span><b>Fitting in 30 min</b><small>Emeka · Agbada</small></span></div>
  <div class="hc-toast t3"><span class="hc-ic bg-[#6D4AFF] text-white"><i class="fa-solid fa-wand-magic-sparkles"></i></span><span><b>Profit is up 8%</b><small>Tally AI · this month</small></span></div>
  <svg class="hc-cursor" viewBox="0 0 24 24" width="30" height="30"><path d="M5 3l14 8-6 1.5L10 19z" fill="#0E0E10" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>
</div>'''

FACTS = [("fa-briefcase", "32", "kinds of work", "#EEECFF", "#3D2EFF"), ("fa-toolbox", "8", "business tools", "#F4FFD1", "#4F5E00"),
         ("fa-gamepad", "40", "games built in", "#F0ECFF", "#6D4AFF"), ("fa-wand-magic-sparkles", "1", "AI that knows your numbers", "#E7F8EF", "#1F8A4C"),
         ("fa-naira-sign", "0", "to get started", "#FDECEC", "#E5484D")]


def facts():
    items = ''.join(f'<div class="hc-fact" data-reveal="up"><span class="hc-fact-ic" style="background:{bg};color:{c}"><i class="fa-solid {i}"></i></span>{('<b>₦0</b>' if n == '0' else f'<b data-count="{n}">{n}</b>')}<span>{t}</span></div>' for i, n, t, bg, c in FACTS)
    return f'<section class="max-w-6xl mx-auto px-5 pt-14"><div class="hc-facts">{items}</div></section>'


TRYIT = '''
<!-- TRY IT -->
<section id="try" class="max-w-6xl mx-auto px-5 pt-24">
  <div class="hc-try" data-reveal="up">
    <div class="hc-try-l">
      <span class="hc-tag"><i class="fa-solid fa-hand-pointer"></i>Try it now, no sign-up</span>
      <h2 class="text-3xl md:text-[2.5rem] font-extrabold leading-[1.05] mt-4 tracking-tight">Record a sale. Watch your profit move.</h2>
      <p class="text-[17px] text-muted mt-4 leading-relaxed">This is a real mini version of the Tallyo ledger. Tap a button or type your own amount. Nothing here is saved.</p>
      <div class="hc-try-quick"><button data-q="sale" data-a="15000" data-n="Kaftan sewing"><i class="fa-solid fa-plus"></i>Sale ₦15,000</button><button data-q="sale" data-a="4500" data-n="Alterations"><i class="fa-solid fa-plus"></i>Sale ₦4,500</button><button data-q="expense" data-a="6000" data-n="Generator fuel" class="out"><i class="fa-solid fa-minus"></i>Fuel ₦6,000</button><button data-q="expense" data-a="12000" data-n="Fabric" class="out"><i class="fa-solid fa-minus"></i>Fabric ₦12,000</button></div>
      <form class="hc-try-form" id="tryF"><select id="tryT" aria-label="Type"><option value="sale">Sale</option><option value="expense">Expense</option></select><input id="tryN" placeholder="What for?" aria-label="What for"><input id="tryA" type="number" min="1" placeholder="₦ Amount" aria-label="Amount"><button aria-label="Add"><i class="fa-solid fa-arrow-right"></i></button></form>
      <a href="signup.html" class="bz-btn bz-btn-primary !rounded-[12px] !px-6 !py-3 mt-6 w-fit">Keep going for free <i class="fa-solid fa-arrow-right"></i></a>
    </div>
    <div class="hc-try-r">
      <div class="hc-try-k"><div><small>Money in</small><b id="tIn">₦0</b></div><div><small>Money out</small><b id="tOut">₦0</b></div><div class="hl"><small>Profit</small><b id="tP">₦0</b></div></div>
      <div class="hc-try-chart" id="tChart"></div>
      <div class="hc-try-list" id="tList"><p class="hc-try-empty">Your entries show up here.</p></div>
      <div class="hc-try-ai" id="tAi"><span class="tl-tally tl-tally-xs tl-still" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></span><span id="tAiT">Add a sale and Tally AI will tell you how you're doing.</span></div>
    </div>
  </div>
</section>
'''

STORIES = [
    ("fa-shirt", "A tailor", "#EEECFF", "#3D2EFF", [("8:00", "Checks today's fittings on the dashboard"), ("11:30", "Saves a new client's measurements"), ("4:00", "Marks an order ready and sends a WhatsApp"), ("7:00", "Sees ₦62,000 came in today")]),
    ("fa-store", "A shop owner", "#F4FFD1", "#4F5E00", [("7:30", "Gets a low-stock alert for rice"), ("10:00", "Raises a purchase order to a supplier"), ("1:00", "Records sales at the till"), ("8:00", "Pays a staff salary in one tap")]),
    ("fa-code", "A developer", "#F0ECFF", "#6D4AFF", [("9:00", "Starts a timer on a client project"), ("2:00", "Turns logged hours into an invoice"), ("5:00", "Asks Tally AI who hasn't paid"), ("9:00", "Plays a round of chess")]),
]


def stories():
    cards = ''.join(f'''<article class="hc-story" data-reveal="up"><div class="flex items-center gap-3"><span class="hc-fact-ic" style="background:{bg};color:{c}"><i class="fa-solid {i}"></i></span><div><div class="text-[11px] font-extrabold text-muted">A day for</div><b class="text-[17px]">{who}</b></div></div>
      <div class="hc-day-tl">''' + ''.join(f'<div><span style="color:{c}">{t}</span><p>{x}</p></div>' for t, x in day) + '</div></article>' for i, who, bg, c, day in STORIES)
    return f'''
<!-- WAYS TO USE -->
<section class="max-w-6xl mx-auto px-5 pt-24">
  <div class="text-center max-w-2xl mx-auto" data-reveal="up"><div class="bz-kicker">Ways to use Tallyo</div><h2 class="text-3xl md:text-[2.6rem] font-extrabold leading-[1.05] mt-3 tracking-tight">One app, a different day for everyone.</h2>
    <p class="text-lg text-muted mt-4">Examples of how a typical day can look, depending on what you do.</p></div>
  <div class="grid md:grid-cols-3 gap-4 mt-10">{cards}</div>
</section>'''


VIDEO = '''
<!-- DEMO VIDEO -->
<section class="max-w-6xl mx-auto px-5 pt-24">
  <div class="grid lg:grid-cols-[1fr_1.4fr] gap-10 items-center">
    <div data-reveal="up"><div class="bz-kicker">See it in action</div><h2 class="text-3xl md:text-[2.6rem] font-extrabold leading-[1.05] mt-3 tracking-tight">A minute with Tallyo.</h2>
      <p class="text-lg text-muted mt-4 leading-relaxed">Record a sale, send an invoice, snap a receipt and ask Tally AI a question, all from your phone.</p>
      <div class="flex flex-wrap gap-2 mt-6">''' + ''.join(f'<span class="hc-pill !text-[13px] !py-2 !px-3"><i class="fa-solid {i} text-blue"></i>{t}</span>' for i, t in [("fa-mobile-screen", "Works on any phone"), ("fa-bolt", "Set up in a minute"), ("fa-lock", "Your data stays yours")]) + '''</div></div>
    <div class="hc-video" data-reveal="zoom"><video id="homeVid" src="media/home-demo.mp4" muted loop playsinline preload="metadata"></video>
      <div class="hc-video-fallback" id="homeVidFb"><div class="hc-vstage" id="hcVStage"></div><div class="hc-vcap" id="hcVCap"></div></div>
      <button class="hc-vplay" id="homeVidBtn" aria-label="Play"><i class="fa-solid fa-play"></i></button></div>
  </div>
</section>
'''
