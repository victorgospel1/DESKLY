from base import *
import json

# ---------------- hero fan: seven photo cards with a live data chip ----------------
def ov(label, value, dark=False):
    return f'<div class="ov{" dark" if dark else ""}"><span>{label}</span><b>{value}</b></div>'

FAN = [
  # (x, y, r, z, photo, tag, overlay)
  (0, -18, 0, 10, "market_orange", "@funke · trader", ov("Sale · just now", "+₦45,000", True)),
  (-172, -2, -6, 9, "tailor", "Tailor", ov("Agbada × 2", "Ready ✓")),
  (172, -2, 6, 9, "barber2", "Barber", ov("Bookings today", "9")),
  (-330, 26, -11, 8, "chef_w1", "Baker", ov("Cakes this week", "₦212k")),
  (330, 26, 11, 8, "laptop_woman", "Developer", ov("INV-0042", "Paid")),
  (-478, 66, -16, 7, "doc_coat", "Clinic", ov("Patients today", "14")),
  (478, 66, 16, 7, "photog1", "Photographer", ov("Saturday shoot", "₦180k")),
]
def fan_html(cards, cls="ty-fan", w=640):
    return f'<div class="{cls}" id="tyFan"><div class="ty-fan-in">' + "".join(
        f'<div class="ty-fc ph" style="--x:{x}px;--y:{y}px;--r:{r}deg;--d:{abs(x)/900:.2f}s;z-index:{z};background-image:url({img(ph, w)})">{f"<span class=\"tag\">{tag}</span>" if tag else ""}{o}</div>' for x, y, r, z, ph, tag, o in cards) + "</div></div>"

# ---------------- professions with a photo each ----------------
PROFS = [("Traders", "market_green"), ("Tailors", "tailor_m1"), ("Barbers", "barber1"), ("Developers", "laptop_bench"), ("Lawyers", "suit_table"), ("Bakers", "chef_w2"),
         ("Doctors", "doc_w"), ("Drivers", "lagos_bus"), ("Photographers", "photog2"), ("Teachers", "teacher"), ("Caterers", "grill_man"), ("Farmers", "farmer1"),
         ("Makeup artists", "makeup"), ("Mechanics", "mech_engine"), ("Stylists", "braids"), ("Musicians", "drummer"), ("Gyms", "gym1"),
         ("Creators", "yellow_fan"), ("Labs", "lab"), ("Artists", "painter_woman"), ("Carpenters", "woodwork"), ("Fashion", "textiles"), ("Nail techs", "manicure"), ("Riders", "mech_moto")]

def tiles(n0, n1, row):
    out = []
    for k, (name, ph) in enumerate(PROFS[n0:n1]):
        left = 2 + k * (96 / max(1, n1 - n0 - 1)) * .96
        top = [10, 46, 4, 52, 18, 40, 0, 60, 24, 50, 8, 44][k % 12] if row == "top" else [56, 14, 62, 6, 40, 20, 66, 2, 48, 12, 58, 28][k % 12]
        out.append(f'<span class="ty-tile ph" title="{name}" style="left:{left:.1f}%;top:{top}px;background-image:url({av(ph, 160)});--r:{[-8, 6, -3, 10, -6, 4][k % 6]}deg"></span>')
    return "".join(out)

# ---------------- games ----------------
GAMES = [("chess", "Chess", "Four computer levels", "fa-chess-knight", "repeating-conic-gradient(#0E0E10 0 25%, #2B2B33 0 50%) 0 0 / 40px 40px"),
         ("tag", "Tag", "Pass the bomb", "fa-people-arrows", "radial-gradient(circle at 70% 30%, #FFD84A 0 18%, transparent 19%), linear-gradient(160deg, #3D2EFF, #8A2BFF)"),
         ("sudoku", "Sudoku", "Fresh puzzles every time", "fa-table-cells", "radial-gradient(#fff 2.5px, transparent 3px) 0 0 / 18px 18px, #0E0E10"),
         ("ayo", "Ayo", "The Yoruba seed game", "fa-seedling", "radial-gradient(circle at 30% 70%, #DDFF4A 0 14%, transparent 15%), radial-gradient(circle at 70% 70%, #DDFF4A 0 14%, transparent 15%), #1F9D55"),
         ("g2048", "2048", "Slide and merge", "fa-square", "conic-gradient(from 200deg, #FF6B2C, #E0177A, #8A2BFF, #3D2EFF, #14B8A0, #DDFF4A, #FF6B2C)"),
         ("wordle", "Word Guess", "Five letters, six tries", "fa-spell-check", "repeating-linear-gradient(90deg, #DDFF4A 0 28px, #0E0E10 28px 34px)"),
         ("tetris", "Blocks", "Hold, ghost and levels", "fa-cubes", "linear-gradient(90deg, #00A3FF 25%, transparent 0) 0 0 / 50px 50px, linear-gradient(#FF3D57 25%, #F2B300 0)"),
         ("solitaire", "Solitaire", "Classic Klondike", "fa-heart", "radial-gradient(circle at 50% 120%, #E0177A 0 40%, transparent 41%), #FF6B2C"),
         ("snake", "Snake", "Eat, grow, survive", "fa-worm", "repeating-linear-gradient(45deg, #14B8A0 0 16px, #0E7C6B 16px 32px)"),
         ("minesweeper", "Minesweeper", "Clear the field", "fa-bomb", "radial-gradient(circle, #FF3D57 0 22%, transparent 23%) 0 0 / 34px 34px, #2B2B33")]

# ---------------- folder: jobs and their sections ----------------
JOBS = {
 "trader": ("Trader", "fa-store", [("fa-bag-shopping", "Orders", "12 open", "market_orange"), ("fa-boxes-stacked", "Inventory", "4 running low", "market_tomato"), ("fa-file-invoice", "Invoices", "₦96k owed", "phone_floral"), ("fa-truck-field", "Suppliers", "3 to pay", "shop_man"), ("fa-cart-flatbed", "Purchases", "PO-019 sent", "market_green"), ("fa-chart-line", "Ledger", "₦1.28M in", "market_sun")]),
 "tailor": ("Tailor", "fa-shirt", [("fa-bag-shopping", "Orders", "6 due", "tailor"), ("fa-ruler", "Measurements", "48 clients", "tailor_scissors"), ("fa-calendar-check", "Appointments", "2 fittings", "tailor_station"), ("fa-images", "Portfolio", "31 styles", "fabric_paint"), ("fa-file-invoice", "Invoices", "₦62k today", "tailor_table"), ("fa-receipt", "Receipts", "Fabric, thread", "textiles")]),
 "salon": ("Salon", "fa-scissors", [("fa-calendar-check", "Appointments", "9 today", "braids"), ("fa-boxes-stacked", "Inventory", "Relaxer low", "hair_done"), ("fa-users", "Staff", "Pay on Friday", "barber3"), ("fa-images", "Portfolio", "New looks", "makeup"), ("fa-book", "Ledger", "₦86k today", "manicure"), ("fa-bullhorn", "Leads", "5 enquiries", "barber4")]),
 "programmer": ("Developer", "fa-code", [("fa-diagram-project", "Projects", "3 active", "laptop_bench"), ("fa-stopwatch", "Timesheets", "31.5h this week", "phone_laptop_m"), ("fa-file-invoice", "Invoices", "₦850k unpaid", "laptop_w2"), ("fa-code", "Snippets", "64 saved", "desk_w"), ("fa-terminal", "Dev tools", "JSON, regex", "couch_laptop"), ("fa-handshake", "Agreements", "2 to sign", "team_laptop")]),
 "lawyer": ("Lawyer", "fa-scale-balanced", [("fa-gavel", "Cases", "12 active", "suit_table"), ("fa-calendar-check", "Hearings", "3 this week", "phone_tie"), ("fa-file-invoice", "Invoices", "₦1.4M owing", "crossed_w"), ("fa-file-signature", "Agreements", "Retainers", "orange_blazer"), ("fa-stopwatch", "Time", "Billable hours", "woman_table"), ("fa-folder-open", "Files", "Briefs, exhibits", "arms_crossed")]),
 "doctor": ("Clinic", "fa-user-doctor", [("fa-hospital-user", "Patients", "212 records", "doc_coat"), ("fa-calendar-check", "Appointments", "14 today", "doc_phone"), ("fa-pills", "Inventory", "Stock alerts", "lab"), ("fa-file-invoice", "Bills", "₦310k due", "scrubs"), ("fa-users", "Staff", "Rota & pay", "doc_w"), ("fa-book", "Ledger", "Daily takings", "smiling_woman2")]),
}
JOBS_JS = {k: {"t": v[0], "tiles": [[ic, l, sub, img(ph, 500)] for ic, l, sub, ph in v[2]]} for k, v in JOBS.items()}

STORY = [
  ("hair_done", "@grace", "Tallyo tells me who hasn't paid before I even ask. My Saturdays are mine again.", "Grace O.", "Salon owner, Lagos", "G"),
  ("tailor_m1", "@musa", "Measurements, fittings and payments in one place. I stopped losing clients' sizes.", "Musa A.", "Tailor, Kano", "M"),
  ("laptop_woman", "@adaeze", "I invoice from my timesheet and get paid on WhatsApp. It just feels professional.", "Adaeze N.", "Developer, Enugu", "A"),
  ("market_orange", "@funke", "I see my profit every evening. I know what to restock and what to stop buying.", "Funke B.", "Trader, Ibadan", "F"),
]

home = head("Tallyo · One app for all your work", 0) + '''<body class="ty">
''' + pub_header(0) + '''
<main>
<!-- HERO -->
<section class="ty-hero ty-wrap" id="tyHero">
  <h1 class="ty-h1">One place for all<br><span class="ty-fade">your work.</span></h1>
  <div class="relative">
    <span class="ty-at" style="left:calc(50% - 330px);top:6px;--rot:-6deg">@ada · tailor</span>
    <span class="ty-at teal r slow" style="right:calc(50% - 340px);top:24px;--rot:5deg">@tunde · trader</span>
    ''' + fan_html(FAN) + '''
  </div>
  <p class="ty-hero-sub">Tasks, invoices, expenses, files and your money, set up for the work you do. Built for 32 kinds of work, from tailors to tech.</p>
  <div class="ty-hero-cta"><a href="signup.html" class="ty-btn ty-btn-ink">Start free <i class="fa-solid fa-arrow-right"></i></a><a href="#product" class="ty-link">See how it works <i class="fa-solid fa-arrow-down text-[11px]"></i></a></div>
</section>

<!-- MONEY SPLIT -->
<section class="ty-sec ty-wrap" id="product">
  <div class="ty-split">
    <div data-reveal="up">
      <div class="ty-eyebrow">Money</div>
      <h2 class="ty-h2 mt-4">Track, invoice,<br><span class="ty-red">&amp; get paid</span> for<br>your <span class="ty-fade">work.</span></h2>
      <p class="ty-p mt-6 max-w-[34ch]">Every sale and expense lands in one ledger. Tallyo works out your profit, who owes you and where your money goes.</p>
      <div class="flex items-center gap-5 mt-7"><a href="signup.html" class="ty-btn ty-btn-ink">Start free</a><a href="pricing.html" class="ty-link">See plans</a></div>
    </div>
    <div class="ty-cascade" id="tyCascade">
      <span class="ty-at red" style="left:22%;top:2%;--rot:-5deg">@chioma · baker</span>''' + "".join(
        f'<div class="ty-cc" style="--l:{l}%;--t:{t}%;--d:{n*0.12:.2f}s;background-color:{c};background-image:url({img(p, 600)})"><div class="cap"><span>{a}</span><b>{b}</b></div></div>'
        for n, (p, l, t, c, a, b) in enumerate([("chef_w2", 0, 14, "#FF6B2C", "Sale · cakes", "+₦45,000"), ("tailor_m1", 13, 26, "#3D2EFF", "Agbada × 2", "Ready"), ("market_green", 26, 36, "#E0177A", "Rice 50kg", "3 left"),
                                                 ("grill_apron", 39, 22, "#14B8A0", "Catering", "₦171,500"), ("mac_smile", 51, 40, "#DDFF4A", "Invoice paid", "₦450k"), ("barber1", 62, 28, "#0E0E10", "Profit", "+18%")])) + '''
    </div>
  </div>
</section>

<!-- GATEWAY MEDIA -->
<section class="ty-sec ty-wrap">
  <div class="flex flex-wrap items-end justify-between gap-6 relative">
    <div data-reveal="up"><div class="ty-eyebrow">Made for <em>people who work</em></div><h2 class="ty-h2 mt-4">Built for people<br>who do the work.</h2></div>
    <span class="ty-at ink" style="right:12%;top:20px;--rot:6deg;position:absolute">@victor · founder</span>
    <p class="ty-p max-w-[36ch]" data-reveal="up">Not for accountants. For the tailor at her machine, the trader at his stall and the developer between calls.</p>
  </div>
  <div class="ty-media" id="tyMedia" data-reveal="zoom">''' + "".join(f'<div class="sl {"on" if n == 0 else ""}" data-cap="{cap}" style="background-image:url({img(p, 1600)})"></div>' for n, (p, cap) in enumerate([("team_laptop", "Plan the week together"), ("tailor_station", "Every fitting, every measurement"), ("market_tomato", "Sales recorded at the stall"), ("lagos_street", "Your business, wherever you are"), ("chef_w3", "Orders, deposits and deliveries"), ("mech_engine", "Jobs, parts and payments"), ("teacher2", "Students, fees and lessons")])) + '''
    <div class="ty-media-sq" aria-hidden="true"><i></i><i></i></div>
    <div class="ty-media-dots" id="tyMDots"><i class="on"></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <div class="ty-media-cap"><button class="ty-btn ty-btn-white ty-btn-sm" id="tyWatch"><i class="fa-solid fa-play text-[10px]"></i>Watch</button><b id="tyMCap">Plan the week together</b></div>
    <div class="ty-media-nav"><button class="ty-round" id="tyMPrev" aria-label="Previous"><i class="fa-solid fa-chevron-left"></i></button><button class="ty-round" id="tyMNext" aria-label="Next"><i class="fa-solid fa-chevron-right"></i></button></div>
  </div>
</section>

<!-- TRADES -->
<section class="ty-wrap" style="padding-top:90px">
  <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1"><h3 class="ty-h3">Trusted by <span class="ty-fade">every trade.</span></h3><span class="ty-small">From the market to the courtroom.</span></div>
  <div class="ty-marq mt-8"><div class="ty-marq-track">''' + "".join(f'<span class="ty-wm"><img src="{av(ph, 96)}" alt="" loading="lazy">{n}</span>' for n, ph in PROFS * 2) + '''</div></div>
</section>

<!-- STATEMENT -->
<section class="ty-sec ty-wrap">
  <div class="ty-state" id="tyState">
    <span class="ty-at" style="left:4%;top:90px;--rot:-6deg">@kemi</span><span class="ty-at orange r slow" style="right:3%;top:60px;--rot:6deg">@daniel</span>
    ''' + fan_html([(-60, 6, -10, 1, "yellow_wall", "", ""), (-30, 2, -5, 2, "barber4", "", ""), (0, 0, 0, 3, "market_head", "", ov("Profit", "₦872k", True))], "ty-fan ty-state-fan", 300) + '''
    <p id="tyStateP">Whether you're a tailor <span class="ty-ichip ph" style="background-image:url(''' + av("tailor_scissors", 120) + ''')"></span> counting fittings or a trader counting stock <span class="ty-ichip ph" style="background-image:url(''' + av("market_sun", 120) + ''')"></span>, Tallyo connects your work to your money <span class="ty-ichip ph" style="background-image:url(''' + av("phone_man", 120) + ''')"></span> and tells you how you're really doing.</p>
    <div class="ty-icons"><a href="#jobs" class="ty-round line"><i class="fa-solid fa-shapes"></i></a><a href="#games" class="ty-round line"><i class="fa-solid fa-gamepad"></i></a><a href="#try" class="ty-round line"><i class="fa-solid fa-calculator"></i></a></div>
  </div>
</section>

<!-- VISION + FOLDER -->
<section class="ty-sec ty-wrap" id="jobs">
  <div class="ty-vision">
    <div data-reveal="up">
      <span class="ty-round line" aria-hidden="true"><i class="fa-regular fa-eye"></i></span>
      <h2 class="ty-h2 mt-6" style="font-size:clamp(2rem,4vw,3.2rem)">Our vision<br>for any <span class="ty-fade">kind of work.</span></h2>
      <p class="ty-p mt-5 max-w-[40ch]">Tell Tallyo what you do when you sign up. It switches on the right sections, uses your words (clients, patients, guests, members) and builds your dashboard around them.</p>
      <div class="ty-orbs" aria-hidden="true">''' + "".join(f'<span class="ty-orb ph" style="left:{l}%;top:{t}px;background-image:url({av(k, 120)})"></span>' for l, t, k in [(10, 10, "painter_woman"), (2, 92, "photog3"), (22, 70, "tailor_scissors"), (42, 120, "barber4"), (52, 30, "phone_tie"), (68, 96, "laptop_w2"), (80, 18, "lagos_bus"), (24, 150, "bread"), (88, 140, "guitar")]) + '''</div>
    </div>
    <div class="ty-folder" data-reveal="zoom">
      <div class="ty-ftabs" id="tyTabs" role="tablist">''' + "".join(f'<button role="tab" data-j="{k}"><i class="fa-solid {v[1]}"></i>{v[0]}</button>' for k, v in JOBS.items()) + '''<a href="signup.html" class="ty-btn ty-btn-line ty-btn-sm !h-[34px] ml-1">+26 more</a></div>
      <div class="ty-fbar"><b id="tyFTitle">Trader</b><span>Your sections</span></div>
      <div class="ty-fgrid" id="tyFGrid"></div>
    </div>
  </div>
</section>

<!-- BENTO -->
<section class="ty-sec ty-wrap">
  <div class="text-center" data-reveal="up"><div class="ty-eyebrow">Your story <em>telling</em></div><h2 class="ty-h2 mt-4">Every piece of work<br>tells a story.</h2></div>
  <div class="ty-bento">
    <article class="ty-card" data-reveal="up">
      <div class="ty-card-art" style="background:#2B2B33 url(''' + img("tailor_table", 1000) + ''') center/cover"><span class="ty-chip absolute left-4 top-4"><i class="fa-solid fa-play"></i>Play video</span><span class="ty-at" style="right:16%;top:26px;--rot:6deg">@robin</span>
        <div class="relative" style="width:160px;height:190px">''' + "".join(f'<div style="position:absolute;inset:0;border-radius:14px;background:{bg};transform:rotate({r}deg) translate({x}px,0);box-shadow:0 18px 30px -18px rgba(0,0,0,.5);padding:12px;color:{fg};font-size:10px">{inner}</div>' for bg, fg, r, x, inner in [("#DDFF4A", "#0E0E10", -14, -30, ""), ("#3D2EFF", "#fff", -6, -14, ""), ("#fff", "#0E0E10", 4, 0, '<div style="display:flex;justify-content:space-between"><b style="font-size:12px">Invoice</b><b style="color:#3D2EFF">#0042</b></div><div style="margin-top:14px;display:grid;gap:6px">' + "".join(f'<div style="display:flex;justify-content:space-between;border-bottom:1px solid #eee;padding-bottom:5px"><span>{a}</span><b>{b}</b></div>' for a, b in [("Design", "₦250k"), ("Build", "₦150k"), ("Hosting", "₦50k")]) + '</div><div style="margin-top:14px;font:600 20px Inter Tight;letter-spacing:-.04em">₦450,000</div>')]) + '''</div></div>
      <div class="ty-card-body"><h3>Connect, create, get paid</h3><p>Quotes become invoices in one tap. Send on WhatsApp, mark paid, and it lands in your books.</p><a href="signup.html" class="ty-btn ty-btn-line ty-btn-sm">How it works?</a></div>
    </article>
    <article class="ty-card" data-reveal="up" data-delay="100">
      <div class="ty-card-art" style="background:#3D2EFF" id="tyEyeBox"><i class="ty-streak" style="width:160px;left:8%;top:58%"></i><i class="ty-streak" style="width:110px;right:6%;top:30%"></i><i class="ty-streak" style="width:80px;right:14%;top:70%"></i>
        <div class="ty-eye"><div class="lid"></div><div class="iris" id="tyIris"></div></div></div>
      <div class="ty-card-body"><h3>Where work meets money</h3><p>Tally AI reads your whole workspace and answers in plain words: who owes you, what sold, what to do next.</p><a href="signup.html" class="ty-btn ty-btn-line ty-btn-sm">Ask Tally AI</a></div>
    </article>
    <article class="ty-card" data-reveal="up">
      <div class="ty-card-art" style="background:#E0177A url(''' + img("laptop_woman", 1000) + ''') center/cover"><div class="absolute left-4 bottom-4 right-4 flex gap-2">''' + "".join(f'<div class="ty-rcpt"><span>{a}</span><b>{b}</b></div>' for a, b in [("Fuel", "₦18,500"), ("Flight", "₦96,000"), ("Hotel", "₦70,000")]) + '''</div></div>
      <div class="ty-card-body"><h3>Expenses on autopilot</h3><p>Snap a receipt and Tallyo reads it. Group expenses and mileage into a clean PDF report.</p><a href="signup.html" class="ty-btn ty-btn-line ty-btn-sm">Join us now</a></div>
    </article>
    <article class="ty-card" data-reveal="up" data-delay="100">
      <div class="ty-card-art" style="background:#F4F4F1 url(''' + img("lagos_aerial", 1000) + ''') center/cover;place-items:end center"><span class="ty-round absolute right-4 top-4 !bg-ink !text-white"><i class="fa-solid fa-mobile-screen"></i></span>
        <div class="ty-phone"><div class="ty-phone-in"><div style="font-size:9px;letter-spacing:.2em;opacity:.5">YOUR WORKSPACE</div><div style="font:500 20px/1.05 Inter Tight;letter-spacing:-.04em;margin-top:8px">Good morning,<br><span style="opacity:.45">Victor.</span></div>
          <div style="margin-top:14px;background:#3D2EFF;border-radius:14px;padding:10px"><div style="font-size:9px;opacity:.7">Profit</div><div style="font:500 22px Inter Tight;letter-spacing:-.05em">₦872k</div></div>
          <div style="margin-top:8px;display:grid;grid-template-columns:1fr 1fr;gap:6px"><div style="background:#DDFF4A;color:#0E0E10;border-radius:12px;padding:8px;font-size:9px">Owed<br><b style="font-size:13px">₦95k</b></div><div style="background:#2B2B33;border-radius:12px;padding:8px;font-size:9px">Tasks<br><b style="font-size:13px">3 due</b></div></div></div></div></div>
      <div class="ty-card-body"><h3>Personal workspace, on any phone</h3><p>Runs in the browser on Android, iPhone or laptop. Nothing to install, nothing to set up.</p><a href="signup.html" class="ty-btn ty-btn-line ty-btn-sm">Open on your phone</a></div>
    </article>
  </div>
</section>

<!-- TRY IT -->
<section class="ty-sec ty-wrap" id="try">
  <div class="flex flex-wrap items-end justify-between gap-6"><div data-reveal="up"><div class="ty-eyebrow">Try it <em>right here</em></div><h2 class="ty-h2 mt-4">Add a sale.<br><span class="ty-fade">Watch it add up.</span></h2></div><p class="ty-p max-w-[34ch]" data-reveal="up">No account needed. This little ledger works just like the real one, minus the saving.</p></div>
  <div class="ty-try">
    <div class="ty-panel p-5 md:p-6" data-reveal="up">
      <div class="ty-try-k"><div><small>Money in</small><b id="tIn">₦0</b></div><div><small>Money out</small><b id="tOut">₦0</b></div><div><small>Profit</small><b id="tP">₦0</b></div></div>
      <div class="ty-qk" id="tQuick">''' + "".join(f'<button class="{c}" data-q="{t}" data-a="{a}" data-n="{n}"><i class="fa-solid {"fa-plus" if t == "sale" else "fa-minus"}"></i> {n} {"+" if t == "sale" else "−"}₦{a // 1000}k</button>' for c, t, a, n in [("s", "sale", 45000, "Agbada"), ("s", "sale", 12000, "Cake"), ("s", "sale", 150000, "Website"), ("e", "expense", 18500, "Fuel"), ("e", "expense", 30000, "Fabric")]) + '''</div>
      <form class="ty-form" id="tryF"><select id="tryT" aria-label="Type"><option value="sale">Sale</option><option value="expense">Expense</option></select><input id="tryN" placeholder="What for?" aria-label="What for"><input id="tryA" type="number" min="1" placeholder="₦ Amount" aria-label="Amount" class="!max-w-[110px]"><button aria-label="Add"><i class="fa-solid fa-arrow-up"></i></button></form>
      <div class="ty-ai"><span class="tl-tally tl-tally-xs tl-still shrink-0" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></span><span id="tAiT">Add a sale and Tally AI will tell you how you're doing.</span></div>
    </div>
    <div class="ty-panel p-5 md:p-6" data-reveal="up" data-delay="100">
      <div class="flex justify-between items-center"><b class="ty-h3 !text-[1.2rem]">Your ledger</b><span class="ty-chip"><i class="fa-solid fa-circle text-[#14B8A0]"></i>Live</span></div>
      <div class="ty-chart" id="tChart"></div>
      <div class="ty-list" id="tList"></div>
    </div>
  </div>
</section>

<!-- GAMES -->
<section class="ty-sec ty-wrap" id="games">
  <div class="ty-games">
    <div data-reveal="up"><div class="ty-eyebrow">Take a <em>break</em></div><h2 class="ty-h2 mt-4" style="font-size:clamp(2.2rem,4.4vw,3.6rem)">Games for<br>the break.</h2>
      <p class="ty-p mt-5">40 games built in: chess with four levels, Tag, Ayo, Sudoku, Solitaire and more. They work even on a weak connection.</p>
      <div class="flex items-center gap-2 mt-8"><button class="ty-round line" id="tyGPrev" aria-label="Previous games"><i class="fa-solid fa-chevron-left"></i></button><button class="ty-round line" id="tyGNext" aria-label="More games"><i class="fa-solid fa-chevron-right"></i></button><a href="signup.html" class="ty-btn ty-btn-violet ty-btn-sm ml-auto">View all</a></div></div>
    <div class="min-w-0"><div class="ty-gtrack" id="tyGTrack">''' + "".join(f'<a href="app/game.html?g={k}#{k}" class="ty-g"><div class="ty-g-art" style="background:{bg}"><i class="fa-solid {i}"></i></div><b>{t}</b><small>{d}</small></a>' for k, t, d, i, bg in GAMES) + '''</div>
      <div class="ty-prog"><i id="tyGProg"></i></div></div>
  </div>
  <div class="ty-dockwrap" data-reveal="up"><div class="ty-dock" id="tyDock">''' + "".join(f'<span class="ty-dk {"main" if l == "Tallyo" else ""}" style="background:{bg}">{LOGO_SVG.format(s=30) if l == "Tallyo" else f"<i class=\"fa-solid {i}\"></i>"}<span>{l}</span></span>' for i, l, bg in [("fa-book", "Ledger", "#0E0E10"), ("fa-list-check", "Tasks", "#3D2EFF"), ("fa-file-invoice", "Invoices", "#FF6B2C"), ("fa-receipt", "Receipts", "#14B8A0"), ("fa-file-lines", "Docs", "#8A2BFF"), ("", "Tallyo", ""), ("fa-table-cells", "Sheets", "#1F9D55"), ("fa-folder-open", "Files", "#F2B300"), ("fa-wand-magic-sparkles", "Tally AI", "#E0177A"), ("fa-gamepad", "Games", "#2B2B33"), ("fa-users", "Clients", "#00A3FF")]) + '''</div></div>
  <p class="text-center ty-small">Everything you need, in one dock.</p>
</section>

<!-- COMMUNITY -->
<section class="ty-comm" style="margin-top:60px">
  <div class="ty-tiles top">''' + tiles(0, 12, "top") + '''</div>
  <div class="ty-wrap relative" data-reveal="up"><div class="flex justify-center">''' + logo(18, word=False) + '''</div><h2 class="ty-h2 mt-5">You will find yourself<br>among us.</h2><p class="ty-small mt-4">Dive into a community where 32 kinds of work run on one app.</p></div>
  <div class="ty-tiles bot">''' + tiles(12, 24, "bot") + '''</div>
</section>

<!-- STORIES -->
<section class="ty-wrap" style="padding-top:40px">
  <div class="ty-gal" id="tyGal">''' + "".join(f'<i class="ph" style="background-image:url({av(k, 300)})"></i>' for k in ["red_wall", "barber2", "farmer_rice", "colorful_bench", "photog3", "chef_w1", "guitar", "woman_blue", "mech_moto", "teacher", "yellow_wall", "bike_fix", "gym_kettle", "colorful_dress", "tailor_table", "sax", "farmer_plant", "phone_macbook", "bread", "lagos_aerial", "smiling_woman"]) + '''
    <div class="ty-feature" id="tyFeat">''' + "".join(f'<div class="ph {"on" if n == 0 else ""}" style="background-image:url({img(p, 700)})"></div>' for n, (p, *_) in enumerate(STORY)) + '''
      <span class="ty-at" id="tyFAt" style="--rot:-8deg">''' + STORY[0][1] + '''</span>
      <button class="like" id="tyLike"><i class="fa-solid fa-heart"></i><span>Like</span></button>
      <div class="who"><q id="tyFQ">''' + STORY[0][2] + '''</q><div><span class="av" id="tyFAv">''' + STORY[0][5] + '''</span><span><b id="tyFN">''' + STORY[0][3] + '''</b><span id="tyFR">''' + STORY[0][4] + '''</span></span></div></div>
    </div>
  </div>
  <p class="ty-small text-center mt-6">Example stories showing how people use Tallyo.</p>
</section>

<!-- MEMBERSHIP -->
<section class="ty-sec ty-wrap" id="pricing">
  <div class="ty-mem">
    <div data-reveal="up"><span class="ty-round line" aria-hidden="true"><i class="fa-solid fa-crown"></i></span><h2 class="ty-h2 mt-6" style="font-size:clamp(2.2rem,4vw,3.4rem)">Membership</h2>
      <p class="ty-p mt-4 max-w-[38ch]">Start free with every section for your job. Go Pro for your full history, more storage, AI credits and no ads.</p><a href="pricing.html" class="ty-link mt-6">Compare plans <i class="fa-solid fa-arrow-right text-[11px]"></i></a></div>
    <div class="ty-prices" data-reveal="up">
      <a href="signup.html" class="ty-price"><span class="n">Free</span><div class="v"><sup>₦</sup>0</div><ul><li>Every section for your job</li><li>Unlimited ledger entries</li><li>250 MB of files</li></ul><span class="foot">Free forever</span></a>
      <a href="signup.html?plan=pro" class="ty-price"><span class="pop">Popular</span><span class="n">Monthly</span><div class="v"><sup>₦</sup><span id="p-month">3,500</span></div><ul><li>Full history & reports</li><li>10 GB files, no ads</li><li>300 AI credits a month</li></ul><span class="foot">Billed every month</span></a>
      <a href="signup.html?plan=pro" class="ty-price"><span class="n">Yearly</span><div class="v"><sup>₦</sup><span id="p-year">35,000</span></div><ul><li>Everything in Pro</li><li>Two months free</li><li>Priority help</li></ul><span class="foot">Billed once a year</span></a>
    </div>
  </div>
</section>

<!-- LIME BAND -->
<section class="ty-wrap" style="padding-top:60px">
  <div class="ty-band" id="tyBand">
    <div class="ty-band-track">''' + ("".join(f'<span>{t}</span><i class="ph" style="background-image:url({av(a, 140)})"></i><i class="ph" style="background-image:url({av(b, 140)})"></i>' for t, a, b in [("Tailors can track", "tailor", "fabric_paint"), ("Inspired by people", "red_wall", "colorful_dress"), ("Traders get paid", "market_sun", "phone_floral"), ("A new way to work", "laptop_w2", "drummer")])) * 2 + '''</div>
    <div class="ty-band-sm">Since 2025 · Lagos</div>
    <div class="ty-drops" aria-hidden="true">''' + "".join(f'<span class="ty-drop" style="left:{l}%;--d:{d}s;--y:{y}px;--r:{r}deg"><i class="fa-solid {i}"></i></span>' for l, d, y, r, i in [(3, 0, 0, -10, "fa-dharmachakra"), (10, .1, -50, 12, "fa-cube"), (13, .25, 0, -20, "fa-paper-plane"), (19, .15, -40, 8, "fa-gem"), (24, .35, 0, 25, "fa-feather-pointed"), (30, .05, -60, -15, "fa-pen-nib"), (45, .3, 0, 0, "fa-flask"), (53, .2, 0, -12, "fa-location-arrow"), (60, .4, 0, 10, "fa-circle-nodes"), (72, .12, -30, -8, "fa-star"), (80, .28, 0, 14, "fa-lemon"), (88, .18, -20, -18, "fa-shapes")]) + '''</div>
  </div>
  <div class="ty-duo mt-4">
    <a href="signup.html" class="m" data-reveal="up"><div class="ph" style="background-image:url(''' + img("smiling_woman", 1200) + ''')"></div><div class="in"><span class="ty-round !bg-transparent !shadow-none border border-white/60 !text-white"><i class="fa-solid fa-compass"></i></span><h3>Meet<br>new clients</h3><p>Share a price list or booking link and let new customers find you, then follow up from one inbox.</p><span class="ty-btn ty-btn-white ty-btn-sm mt-5">Let's meet</span></div></a>
    <div class="w" data-reveal="up" data-delay="100"><div class="ty-blob" aria-hidden="true">''' + "".join(f'<i style="background:linear-gradient(180deg,{a},{b});transform:rotate({r}deg)"></i>' for a, b, r in [("#FF6B2C", "#E0177A", -70), ("#8A2BFF", "#FF6B2C", -35), ("#E0177A", "#FFB21E", 0), ("#FF6B2C", "#8A2BFF", 35), ("#FFB21E", "#E0177A", 70)]) + '''</div><div class="in"><span class="ty-round line"><i class="fa-solid fa-box-archive"></i></span><h3>Archive of<br>every receipt</h3><p>Every receipt, invoice and file, kept with the job it belongs to and found in a second.</p><a href="signup.html" class="ty-btn ty-btn-ink ty-btn-sm mt-5">Archives</a></div></div>
  </div>
</section>

<!-- FAQ -->
<section class="ty-sec ty-wrap">
  <div class="ty-faq">
    <div data-reveal="up"><div class="ty-eyebrow">Questions</div><h2 class="ty-h2 mt-4" style="font-size:clamp(2rem,4vw,3.2rem)">Questions,<br><span class="ty-fade">answered.</span></h2><a href="contact.html" class="ty-btn ty-btn-line mt-7">Ask us anything</a></div>
    <div>''' + "".join(f'<details class="ty-q"><summary>{q}<i class="fa-solid fa-plus"></i></summary><p>{a}</p></details>' for q, a in [
    ("Is Tallyo really free?", "Yes. The Free plan has every section for your job, with no time limit. Pro adds your full history, more storage, AI credits and removes ads."),
    ("Does it work on my phone?", "Yes. Tallyo runs in any browser on Android, iPhone, tablet or computer. Nothing to install."),
    ("I do more than one kind of work. Can I add both?", "Yes. Pick your main job and up to four side jobs, or add any section from “All sections”."),
    ("Is my data private?", "Your records belong to you and only you can see them. You can download your ledger as a spreadsheet any time."),
    ("Can I bring my Excel sheets?", "Yes. Drop an Excel or CSV file in and Tallyo shows your totals, best sellers and trends, then lets you import the rows.")]) + '''</div>
  </div>
</section>

<!-- CTA -->
<section class="ty-wrap" style="padding-top:100px">
  <div class="ty-cta" data-reveal="zoom"><span class="ty-at lime" style="left:8%;top:30px;--rot:-6deg">@you</span>
    <h2 class="ty-h2">Your work deserves<br><span class="ty-fade">better than a notebook.</span></h2>
    <div class="ty-avs">''' + "".join(f'<img src="{av(k, 96)}" alt="" loading="lazy">' for k in ["hair_done", "tailor_m1", "market_orange", "barber1", "doc_w", "laptop_bench", "chef_w2"]) + '''<span>+32 kinds of work</span></div>
    <p class="text-white/60 mt-5">Set up Tallyo for your job in under a minute.</p>
    <div class="flex flex-wrap justify-center gap-3 mt-8"><a href="signup.html" class="ty-btn ty-btn-white">Start free</a><a href="pricing.html" class="ty-btn !text-white border border-white/25 hover:border-white">See pricing</a></div></div>
</section>
</main>
''' + pub_footer(0) + '''
<script>
(() => {
  const $ = (id) => document.getElementById(id), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seen = (el, fn, th = .25) => { if (!el) return; if (!("IntersectionObserver" in window)) return fn(); const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { fn(); io.disconnect(); } }), { threshold: th }); io.observe(el); };
  // hero: fan out the cards and ink the grey words
  setTimeout(() => { $("tyFan").classList.add("open"); $("tyHero").classList.add("lit"); }, 350);
  document.querySelectorAll(".ty-state-fan").forEach((f) => seen(f, () => f.classList.add("open")));
  seen($("tyCascade"), () => $("tyCascade").classList.add("in"));
  seen($("tyBand"), () => $("tyBand").classList.add("in"), .4);

  // media slider
  const sl = [...document.querySelectorAll("#tyMedia .sl")], md = [...document.querySelectorAll("#tyMDots i")]; let mi = 0, mt;
  const mgo = (i) => { mi = (i + sl.length) % sl.length; sl.forEach((s, n) => s.classList.toggle("on", n === mi)); md.forEach((d, n) => d.classList.toggle("on", n === mi)); $("tyMCap").textContent = sl[mi].dataset.cap; clearInterval(mt); mt = setInterval(() => !document.hidden && mgo(mi + 1), 5000); };
  $("tyMPrev").onclick = () => mgo(mi - 1); $("tyMNext").onclick = () => mgo(mi + 1); mgo(0);
  // watch: plays media/home-demo.mp4 if it exists, otherwise goes to the try-it ledger
  $("tyWatch").onclick = async () => {
    let ok = false; try { ok = (await fetch("media/home-demo.mp4", { method: "HEAD" })).ok; } catch {}
    if (!ok) { document.getElementById("try").scrollIntoView({ behavior: "smooth" }); return; }
    const w = document.createElement("div"); w.style.cssText = "position:fixed;inset:0;z-index:99;background:rgba(14,14,16,.82);display:grid;place-items:center;padding:20px";
    w.innerHTML = '<video src="media/home-demo.mp4" controls autoplay playsinline style="width:min(1000px,100%);border-radius:22px;background:#000"></video>';
    w.onclick = (e) => { if (e.target === w) w.remove(); }; document.body.appendChild(w); };

  // statement: words light up as you scroll
  const sp = $("tyStateP");
  sp.innerHTML = sp.innerHTML.split(/(<span class="ty-ichip[^"]*"[\\s\\S]*?<\\/span>|\\s+)/).map((t) => !t ? "" : /^\\s+$/.test(t) ? t : t.startsWith("<span") ? t : `<span class="w">${t}</span>`).join("");
  const words = [...sp.querySelectorAll(".w")];
  const lightUp = () => { const r = sp.getBoundingClientRect(), vh = innerHeight; const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35))); const n = Math.round(p * words.length); words.forEach((w, i) => w.classList.toggle("on", i < n)); };
  if (reduce) words.forEach((w) => w.classList.add("on")); else { addEventListener("scroll", () => requestAnimationFrame(lightUp), { passive: true }); lightUp(); }

  // folder: job tabs
  const J = ''' + json.dumps(JOBS_JS) + ''';
  const tile = (i, [ic, l, s, ph]) => `<div class="ty-ftile ph" style="--i:${i};background-image:url(${ph})"><i class="ic fa-solid ${ic}"></i><div><b>${l}</b><small>${s}</small></div></div>`;
  let jk = "trader", jt;
  const job = (k, user) => { jk = k; document.querySelectorAll("#tyTabs [data-j]").forEach((b) => { b.classList.toggle("on", b.dataset.j === k); b.setAttribute("aria-selected", b.dataset.j === k); });
    $("tyFTitle").textContent = J[k].t; $("tyFGrid").innerHTML = J[k].tiles.map((t, i) => tile(i, t)).join(""); if (user) clearInterval(jt); };
  $("tyTabs").onclick = (e) => { const b = e.target.closest("[data-j]"); if (b) job(b.dataset.j, true); };
  job("trader"); const jks = Object.keys(J); jt = setInterval(() => !document.hidden && job(jks[(jks.indexOf(jk) + 1) % jks.length]), 4200);

  // eye follows the pointer
  const iris = $("tyIris"), eb = $("tyEyeBox");
  addEventListener("pointermove", (e) => { const r = eb.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const cx = r.left + r.width / 2, cy = r.top + r.height / 2, a = Math.atan2(e.clientY - cy, e.clientX - cx), d = Math.min(26, Math.hypot(e.clientX - cx, e.clientY - cy) / 14); iris.style.transform = `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d * .55}px)`; }, { passive: true });

  // games carousel
  const gt = $("tyGTrack"), gp = $("tyGProg");
  const gprog = () => { const max = gt.scrollWidth - gt.clientWidth, w = gt.clientWidth / gt.scrollWidth; gp.style.width = (w * 100) + "%"; gp.style.left = (max > 0 ? (gt.scrollLeft / max) * (1 - w) * 100 : 0) + "%"; };
  gt.addEventListener("scroll", () => requestAnimationFrame(gprog), { passive: true }); addEventListener("resize", gprog); gprog();
  $("tyGNext").onclick = () => gt.scrollBy({ left: gt.clientWidth * .8, behavior: "smooth" }); $("tyGPrev").onclick = () => gt.scrollBy({ left: -gt.clientWidth * .8, behavior: "smooth" });

  // dock magnification
  const dock = $("tyDock"), dks = [...dock.children];
  if (matchMedia("(hover: hover)").matches) {
    dock.addEventListener("pointermove", (e) => dks.forEach((d) => { const r = d.getBoundingClientRect(), dist = Math.abs(e.clientX - (r.left + r.width / 2)), s = Math.max(52, 84 - dist * .32); d.style.width = d.style.height = s + "px"; }));
    dock.addEventListener("pointerleave", () => dks.forEach((d) => (d.style.width = d.style.height = "")));
  }

  // story feature card
  const ST = ''' + json.dumps([{"at": s[1], "q": s[2], "n": s[3], "r": s[4], "a": s[5]} for s in STORY]) + ''';
  const phs = [...document.querySelectorAll("#tyFeat .ph")]; let si = 0;
  const story = (i) => { si = i % ST.length; phs.forEach((p, n) => p.classList.toggle("on", n === si)); const s = ST[si]; $("tyFAt").textContent = s.at; $("tyFQ").textContent = s.q; $("tyFN").textContent = s.n; $("tyFR").textContent = " · " + s.r; $("tyFAv").textContent = s.a; $("tyLike").classList.remove("on"); };
  story(0); setInterval(() => !document.hidden && story(si + 1), 5200);
  $("tyLike").onclick = () => $("tyLike").classList.toggle("on");

  // try-it mini ledger
  const T = [], fmt = (n) => "₦" + Math.round(n).toLocaleString("en-NG");
  const bump = (el, v) => { el.textContent = v; el.classList.add("bump"); setTimeout(() => el.classList.remove("bump"), 180); };
  function tDraw() {
    const inn = T.filter((x) => x.t === "sale").reduce((a, x) => a + x.a, 0), out = T.filter((x) => x.t === "expense").reduce((a, x) => a + x.a, 0), p = inn - out;
    bump($("tIn"), fmt(inn)); bump($("tOut"), fmt(out)); bump($("tP"), (p < 0 ? "−" : "") + fmt(Math.abs(p)));
    const last = T.slice(-14), mx = Math.max(1, ...last.map((x) => x.a));
    $("tChart").innerHTML = last.length ? last.map((x) => `<i style="height:${Math.max(6, (x.a / mx) * 100)}%;background:${x.t === "sale" ? "#3D2EFF" : "#FF6B2C"}"></i>`).join("") : Array.from({ length: 14 }, (_, i) => `<i style="height:${10 + ((i * 37) % 50)}%;background:#EFEFEC"></i>`).join("");
    $("tList").innerHTML = T.length ? T.slice().reverse().map((x) => `<div><span class="ic" style="background:${x.t === "sale" ? "#EEECFF;color:#3D2EFF" : "#FFEDE3;color:#FF6B2C"}"><i class="fa-solid ${x.t === "sale" ? "fa-plus" : "fa-minus"}"></i></span><span class="flex-1 min-w-0"><b class="font-semibold">${BZ.esc(x.n)}</b><span class="block text-[11.5px] text-muted">Just now · ${x.t === "sale" ? "Sale" : "Expense"}</span></span><b class="font-semibold">${x.t === "sale" ? "+" : "−"}${fmt(x.a)}</b></div>`).join("") : '<p class="ty-small pt-3">Your entries show up here. Tap a quick button to start.</p>';
    const keep = inn ? Math.round((p / inn) * 100) : 0;
    $("tAiT").innerHTML = !T.length ? "Add a sale and Tally AI will tell you how you're doing." : !inn ? "You've only spent so far. Record a sale to see your profit." : p < 0 ? `You're <b>${fmt(-p)}</b> down. Your costs are higher than your sales.` : `You keep <b>₦${keep}</b> of every ₦100 you sell. ${keep > 60 ? "Nice margin!" : "Watch those costs."}`;
  }
  const tAdd = (t, a, n) => { if (!(a > 0)) return; T.push({ t, a, n: n || (t === "sale" ? "Sale" : "Expense") }); if (T.length > 40) T.shift(); tDraw(); };
  $("tQuick").onclick = (e) => { const b = e.target.closest("[data-q]"); if (b) tAdd(b.dataset.q, +b.dataset.a, b.dataset.n); };
  $("tryF").onsubmit = (e) => { e.preventDefault(); tAdd($("tryT").value, +$("tryA").value, $("tryN").value.trim()); $("tryA").value = ""; $("tryN").value = ""; };
  tDraw();
})();
BZ.api.q("billing:prices", {}, { auth: false }).then((p) => {
  const n = (v) => Math.round(v / 100).toLocaleString("en-NG");
  document.getElementById("p-month").textContent = n(p.pro_monthly.amount); document.getElementById("p-year").textContent = n(p.pro_yearly.amount);
}).catch(() => {});
document.querySelectorAll("[data-year]").forEach((e) => (e.textContent = new Date().getFullYear()));
</script></body></html>'''
write("index.html", home)
print("ok")
