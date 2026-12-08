from base import *

CHIPS = [("fa-file-invoice","Invoices","#2D5BFF"),("fa-receipt","Receipts","#1F44D6"),("fa-table-cells","Spreadsheets","#2D5BFF"),("fa-chart-line","Analytics","#4C74FF"),("fa-pen-nib","AI writer","#4C74FF"),("fa-wand-magic-sparkles","Photo studio","#C77A12"),("fa-file-signature","Contracts","#1F44D6"),("fa-wallet","Expenses","#2D5BFF"),("fa-qrcode","QR codes","#1F44D6"),("fa-link","Link page","#2D5BFF"),("fa-file-pdf","PDF tools","#4C74FF"),("fa-file-lines","Quotations","#4C74FF")]
chip = lambda i,t,c: f'<span class="inline-flex items-center gap-2.5 mx-2 px-5 py-3 rounded-full bg-white border border-line shadow-sm font-semibold whitespace-nowrap"><span class="w-8 h-8 rounded-full grid place-items-center text-white text-sm" style="background:{c}"><i class="fa-solid {i}"></i></span>{t}</span>'
row1 = ''.join(chip(*x) for x in CHIPS)
row2 = ''.join(chip(*x) for x in CHIPS[::-1])

TOOLS = [
 ("pay","fa-file-invoice","Invoices","Track paid, part-paid and overdue. Share as PDF on WhatsApp.","#2D5BFF","#E7EDFF"),
 ("pay","fa-receipt","Receipts","Numbered receipts with your logo in a few taps.","#1F44D6","#E7EDFF"),
 ("pay","fa-file-lines","Quotations","Send prices first. Convert to an invoice in one tap.","#4C74FF","#E7EDFF"),
 ("pay","fa-file-signature","Contracts","AI drafts it. Your client signs on their phone.","#1F44D6","#E7EDFF"),
 ("num","fa-chart-line","Business analytics","Sales, profit, top products and who owes you.","#4C74FF","#FFF3D1"),
 ("num","fa-table-cells","Spreadsheets","Formulas, templates, Excel import and export.","#2D5BFF","#E7EDFF"),
 ("num","fa-wallet","Expenses","Log spending by category or import from Excel.","#C77A12","#FFF3D1"),
 ("num","fa-bullseye","Goals","Set a monthly target and watch it fill up.","#2D5BFF","#E7EDFF"),
 ("sell","fa-pen-nib","AI writer","Captions, adverts and WhatsApp broadcasts, even in Pidgin.","#4C74FF","#E7EDFF"),
 ("sell","fa-wand-magic-sparkles","Photo studio","Enhance, remove backgrounds, resize for Instagram.","#1F44D6","#E7EDFF"),
 ("sell","fa-link","Link page","One link for your WhatsApp, socials and products.","#2D5BFF","#E7EDFF"),
 ("util","fa-qrcode","QR codes","For payments, menus, Wi-Fi and WhatsApp chats.","#1F44D6","#E7EDFF"),
 ("util","fa-file-pdf","PDF tools","Merge, split, compress, photos to PDF.","#4C74FF","#FFF3D1"),
]
tool_html = ''.join(f'''<a href="signup.html" data-cat="{cat}" class="bz-tool group bz-panel !rounded-[22px] p-5 relative overflow-hidden" data-tilt="6">
  <span class="absolute -right-8 -top-8 w-24 h-24 rounded-full opacity-60 group-hover:scale-150 transition-transform duration-700" style="background:{bg}"></span>
  <span class="relative w-12 h-12 rounded-2xl grid place-items-center text-white text-lg group-hover:rotate-[-8deg] group-hover:scale-110 transition" style="background:{c}"><i class="fa-solid {i}"></i></span>
  <h3 class="relative font-display font-bold text-xl mt-4">{t}</h3><p class="relative text-muted text-[15px] mt-1">{d}</p>
  <span class="relative inline-flex items-center gap-1.5 text-sm font-semibold mt-4" style="color:{c}">Try it free <i class="fa-solid fa-arrow-right text-xs group-hover:translate-x-1 transition"></i></span></a>''' for cat,i,t,d,c,bg in TOOLS)

PHOTOSTRIP = [("tailor","Tailors","#1F44D6"),("market_phone","Traders","#4C74FF"),("apron_phone","Caterers","#2D5BFF"),("laptop_woman","Freelancers","#2D5BFF"),("trader_thumbs","Shop owners","#4C74FF"),("team_laptop","Small teams","#C77A12"),("smiling_woman","Salons","#1F44D6"),("kitchen_phone","Food vendors","#1F44D6")]
strip = ''.join(f'<figure class="relative mx-2.5 w-56 md:w-64 shrink-0 rounded-[26px] overflow-hidden aspect-[3/4] bz-zoom"><img src="{img(k,520,700)}" alt="" loading="lazy" class="absolute inset-0 w-full h-full object-cover"><div class="absolute inset-0 bg-gradient-to-t from-navy/70 to-transparent"></div><figcaption class="absolute left-4 bottom-4 px-3 py-1.5 rounded-full text-white font-bold text-sm" style="background:{c}">{t}</figcaption></figure>' for k,t,c in PHOTOSTRIP)

mock_kpis = ''.join(f'<div class="rounded-xl p-3 text-white" style="background:{c}"><div class="text-[10px] opacity-80">{l}</div><div class="font-display font-bold text-[15px] bz-num">{v}</div></div>' for l,v,c in [("Sales","₦1.28M","#2D5BFF"),("Expenses","₦412k","#4C74FF"),("Profit","₦872k","#2D5BFF"),("Owed","₦96k","#C77A12")])
mock_bars = ''.join(f'<i style="height:{h}%;background:{c}"></i>' for h,c in [(38,"#B9C7FF"),(55,"#B9C7FF"),(46,"#B9C7FF"),(70,"#2D5BFF"),(62,"#B9C7FF"),(88,"#2D5BFF"),(74,"#1F44D6")])

home = head("BizSuite: invoices, spreadsheets and business analytics", 0, '''<style>
.bz-rot-colors > span { padding: 0 .35em; border-radius: .25em; color: #101633; }
.bz-rot-colors > span:nth-child(odd) { background: #FFC23D; color: #101633; }
.bz-rot-colors > span:nth-child(even) { background: #2D5BFF; color: #fff; }
.bz-dots { background-image: radial-gradient(rgba(255,255,255,.12) 1px, transparent 1px); background-size: 22px 22px; }
.bz-tool { transition: opacity .35s, transform .45s cubic-bezier(.16,1,.3,1), box-shadow .3s; }
.bz-tool.is-hidden { opacity: 0; transform: scale(.85); pointer-events: none; position: absolute; visibility: hidden; }
.bz-demo td { border: 1px solid #E1E4EE; padding: 6px 10px; height: 34px; }
.bz-demo td.typing::after { content: "|"; animation: bzBlink .8s steps(1) infinite; color: #2D5BFF; margin-left: 1px; }
@keyframes bzBlink { 50% { opacity: 0; } }
.bz-ring { transform: rotate(-90deg); transform-origin: center; }
.bz-ring circle.prog { stroke-dasharray: 302; stroke-dashoffset: 302; transition: stroke-dashoffset 1.8s cubic-bezier(.16,1,.3,1); }
.is-in .bz-ring circle.prog { stroke-dashoffset: var(--to); }
</style>''') + '<body class="overflow-x-hidden">' + f'''
<div class="bg-navy text-white relative overflow-hidden rounded-b-[44px]">
  <div class="absolute inset-0 bz-dots" aria-hidden="true"></div>
  <div class="absolute -top-32 -left-24 w-[460px] h-[460px] bg-violet/50 bz-blob blur-3xl" aria-hidden="true"></div>
  <div class="absolute top-40 -right-32 w-[520px] h-[520px] bg-cobalt/50 bz-blob blur-3xl" style="animation-delay:-5s" aria-hidden="true"></div>
  <div class="absolute -bottom-40 left-1/3 w-[420px] h-[420px] bg-pink/35 bz-blob blur-3xl" style="animation-delay:-9s" aria-hidden="true"></div>
  <div class="relative [&_.bz-pubhead.is-scrolled]:!bg-navy/90 [&_nav]:!bg-white/10 [&_nav]:!border-white/15 [&_nav_a:hover]:!bg-white/15 [&_.bz-btn-ghost]:!bg-white/10 [&_.bz-btn-ghost]:!text-white [&_.bz-btn-ghost]:!border-white/20 [&_#bz-pub-burger]:!bg-white/10 [&_#bz-pub-burger]:!border-white/20 [&_#bz-pub-menu]:!bg-navy [&_#bz-pub-menu]:!border-white/10">{pub_header()}</div>

  <section class="relative max-w-6xl mx-auto px-5 pt-10 md:pt-14 pb-24 grid lg:grid-cols-[1fr_1.05fr] gap-14 items-center">
    <div class="bz-load">
      <a href="#sheets" class="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full pl-1.5 pr-4 py-1.5 text-sm font-medium hover:bg-white/15"><span class="bg-green text-white rounded-full px-2.5 py-0.5 text-xs font-bold">NEW</span>Spreadsheets with formulas</a>
      <h1 class="font-display font-extrabold text-[2.9rem] leading-[1.02] md:text-[4.6rem] md:leading-[.98] mt-7">Your whole business.<br><span class="bz-rot-colors inline-block my-2" data-rotate='["Invoices.","Spreadsheets.","Receipts.","Profit.","Customers."]'>Invoices.</span><br>One app.</h1>
      <p class="mt-6 text-lg text-white/75 max-w-[48ch] leading-relaxed">Send invoices, keep your records in spreadsheets, write adverts with AI and see your real profit. Made for Nigerian businesses, priced in Naira.</p>
      <div class="flex flex-wrap gap-3 mt-8">
        <a href="signup.html" class="bz-btn !bg-sun !text-navy !rounded-full !px-6 !py-3.5 !text-base hover:!bg-white">Start free <i class="fa-solid fa-arrow-right text-sm"></i></a>
        <a href="#tools" class="bz-btn !bg-white/10 !text-white !border-white/20 !rounded-full !px-6 !py-3.5 !text-base">See all tools</a>
      </div>
      <div class="flex items-center gap-3 mt-8 text-sm text-white/70">
        <div class="flex -space-x-3">{''.join(f'<img src="{img(k,96,96)}" alt="" class="w-10 h-10 rounded-full border-2 border-navy object-cover">' for k in ["smiling_woman","trader_thumbs","tailor","laptop_woman"])}</div>
        <span>Free plan. No card needed.</span></div>
    </div>

    <!-- Product mockup -->
    <div class="relative" style="perspective:1400px">
      <div class="bz-load"><div class="bg-white text-ink rounded-[22px] shadow-[0_40px_80px_-30px_rgba(0,0,0,.6)] overflow-hidden" style="transform:rotateY(-10deg) rotateX(6deg)" data-tilt="5">
        <div class="flex items-center gap-1.5 px-4 py-3 border-b border-line bg-paper"><i class="w-3 h-3 rounded-full bg-coral"></i><i class="w-3 h-3 rounded-full bg-sun"></i><i class="w-3 h-3 rounded-full bg-green"></i><span class="ml-3 text-xs text-muted bg-white border border-line rounded-full px-3 py-0.5">bizsuite.ng/dashboard</span></div>
        <div class="grid grid-cols-[48px_1fr]">
          <div class="bg-paper border-r border-line py-3 flex flex-col items-center gap-2.5">{''.join(f'<span class="w-7 h-7 rounded-lg grid place-items-center text-[11px]" style="background:{bg};color:{c}"><i class="fa-solid {i}"></i></span>' for i,c,bg in [("fa-house","#fff","#2D5BFF"),("fa-file-invoice","#1F44D6","#E7EDFF"),("fa-table-cells","#2D5BFF","#E7EDFF"),("fa-chart-line","#4C74FF","#FFF3D1"),("fa-pen-nib","#4C74FF","#E7EDFF")])}</div>
          <div class="p-4">
            <div class="flex justify-between items-center"><div><div class="text-[11px] text-muted">Good morning, Adaeze</div><div class="font-display font-bold">October so far</div></div><span class="text-[10px] font-bold text-white px-2 py-1 rounded-full" style="background:linear-gradient(90deg,#1F44D6,#4C74FF)">PRO</span></div>
            <div class="grid grid-cols-4 gap-2 mt-3">{mock_kpis}</div>
            <div class="grid grid-cols-[1.4fr_1fr] gap-3 mt-3">
              <div class="rounded-xl border border-line p-3"><div class="text-[10px] text-muted">Money in, last 7 days</div><div class="bz-bars flex items-end gap-1.5 h-20 mt-2">{mock_bars}</div></div>
              <div class="rounded-xl border border-line p-3 flex flex-col items-center justify-center" data-reveal="zoom">
                <svg viewBox="0 0 110 110" class="w-[72px] h-[72px]"><g class="bz-ring"><circle cx="55" cy="55" r="48" fill="none" stroke="#EEF0F6" stroke-width="12"/><circle class="prog" cx="55" cy="55" r="48" fill="none" stroke="#2D5BFF" stroke-width="12" stroke-linecap="round" style="--to:76"/></g></svg>
                <div class="text-[10px] text-muted mt-1">75% of goal</div></div>
            </div>
            <div class="mt-3 rounded-xl border border-line divide-y divide-line text-[11px]">{''.join(f'<div class="flex items-center gap-2 px-3 py-2"><span class="w-5 h-5 rounded-md grid place-items-center text-white text-[9px]" style="background:{c}"><i class="fa-solid {i}"></i></span><b>{n}</b><span class="text-muted">{who}</span><span class="ml-auto bz-num">{amt}</span><span class="px-1.5 rounded-full text-[9px] font-bold" style="background:{sbg};color:{sc}">{st}</span></div>' for i,c,n,who,amt,st,sbg,sc in [("fa-file-invoice","#2D5BFF","INV-0042","Chuks O.","₦171,500","paid","#E7EDFF","#1F44D6"),("fa-receipt","#1F44D6","RCT-0118","Amaka Stores","₦62,000","paid","#E7EDFF","#1F44D6"),("fa-file-invoice","#2D5BFF","INV-0043","Tunde & Sons","₦96,000","unpaid","#FFF3D1","#8a5a10")])}</div>
          </div>
        </div>
      </div></div>
      <!-- stickers -->
      <div class="absolute -left-4 md:-left-12 -top-6 bz-float" style="--r:-6deg"><div class="flex items-center gap-2.5 bg-white text-ink rounded-full pl-1.5 pr-4 py-1.5 shadow-xl"><img src="{img('market_phone',96,96)}" alt="" class="w-9 h-9 rounded-full object-cover"><span class="font-bold text-green bz-num">+₦45,000</span></div></div>
      <div class="absolute -right-3 md:-right-8 top-1/3 bz-float-2" style="--r:6deg"><div class="bg-violet text-white rounded-2xl px-4 py-2.5 shadow-xl font-semibold text-sm"><i class="fa-solid fa-table-cells mr-1.5"></i>Sheet saved</div></div>
      <div class="absolute left-6 -bottom-8 bz-float-3" style="--r:-3deg"><div class="bg-coral text-white rounded-2xl px-4 py-3 shadow-xl"><div class="text-xs text-white/80">Invoice paid</div><div class="font-display font-bold bz-num">₦171,500 <i class="fa-solid fa-circle-check ml-1"></i></div></div></div>
      <div class="absolute right-10 -bottom-10 w-16 h-16 text-sun bz-spin-slow" aria-hidden="true"><svg viewBox="0 0 100 100" fill="currentColor"><path d="M50 0l9 33 33-9-24 24 24 24-33-9-9 33-9-33-33 9 24-24L8 24l33 9z"/></svg></div>
    </div>
  </section>
</div>

<!-- Double marquee -->
<section class="py-10 space-y-4" aria-label="Tools included">
  <div class="bz-marquee"><div class="bz-marquee-track">{row1}</div></div>
  <div class="bz-marquee bz-marquee-rev"><div class="bz-marquee-track">{row2}</div></div>
</section>

<!-- Tools with filter -->
<section id="tools" class="max-w-6xl mx-auto px-5 py-16">
  <div class="text-center max-w-2xl mx-auto" data-reveal="up"><h2 class="font-display font-extrabold text-4xl md:text-6xl leading-[1.02]">13 tools. <span class="text-cobalt">One</span> <span class="text-pink">login.</span></h2>
    <p class="text-lg text-muted mt-4">Your customers, products and business details are shared across every tool, so you only type them once.</p></div>
  <div class="flex flex-wrap justify-center gap-2 mt-10" id="cats" data-reveal="up">
    {''.join(f'<button data-f="{k}" class="px-4 py-2 rounded-full font-semibold text-sm border transition {"bg-navy text-white border-navy" if k=="all" else "bg-white border-line hover:border-navy"}">{l}</button>' for k,l in [("all","All tools"),("pay","Get paid"),("num","Know your numbers"),("sell","Sell more"),("util","Handy extras")])}
  </div>
  <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10 relative" id="toolgrid" data-stagger="60">{tool_html.replace('class="bz-tool','data-reveal="up" class="bz-tool')}</div>
</section>

<!-- Spreadsheet spotlight -->
<section id="sheets" class="max-w-6xl mx-auto px-5 py-10">
  <div class="rounded-[36px] p-6 md:p-12 grid lg:grid-cols-2 gap-10 items-center text-white relative overflow-hidden" style="background:linear-gradient(125deg,#1F44D6,#2D5BFF 40%,#1F44D6)" data-reveal="blur">
    <div class="absolute -right-20 -top-20 w-72 h-72 bg-white/15 bz-blob" aria-hidden="true"></div>
    <div class="relative">
      <span class="inline-block bg-white/20 rounded-full px-3 py-1 text-sm font-bold">Spreadsheets</span>
      <h2 class="font-display font-extrabold text-4xl md:text-5xl leading-[1.04] mt-4">Excel power, without the Excel headache.</h2>
      <ul class="mt-6 space-y-3 text-white/90">{''.join(f'<li class="flex gap-3"><i class="fa-solid fa-circle-check text-sun mt-1"></i>{x}</li>' for x in ["SUM, AVERAGE, IF, SUMIF and more, typed like Excel","Ready templates: sales log, stock, budget, salaries, debtors","Open your old Excel files, download as .xlsx anytime","Saves automatically while you type"])}</ul>
      <a href="signup.html" class="bz-btn !bg-white !text-green-deep !rounded-full !px-6 !py-3.5 mt-8">Make your first sheet</a>
    </div>
    <div class="relative bg-white text-ink rounded-2xl shadow-2xl overflow-hidden rotate-1" id="demo">
      <div class="flex items-center gap-2 px-3 py-2 border-b border-line text-xs"><span class="font-semibold bg-paper rounded px-2 py-1" id="demo-ref">E2</span><span class="text-green font-bold italic">fx</span><span class="text-muted font-mono" id="demo-fx">=C2*D2</span></div>
      <table class="bz-demo w-full text-sm bz-num"><thead><tr class="bg-cobalt-soft font-semibold"><td>Item</td><td>Qty</td><td>Price</td><td>Total</td></tr></thead><tbody id="demo-body"></tbody>
      <tfoot><tr class="bg-sun-soft font-bold"><td>Total</td><td id="dq"></td><td></td><td id="dt" class="text-green-deep"></td></tr></tfoot></table>
    </div>
  </div>
</section>

<!-- Analytics spotlight -->
<section class="max-w-6xl mx-auto px-5 py-20 grid lg:grid-cols-2 gap-14 items-center">
  <div class="relative" data-reveal="left">
    <div class="absolute -inset-3 rounded-[40px] -rotate-3" style="background:linear-gradient(135deg,#4C74FF,#4C74FF)" aria-hidden="true"></div>
    <img src="{img('trader_thumbs',900,900)}" alt="Trader giving a thumbs up at his stall" loading="lazy" class="relative rounded-[32px] w-full aspect-square object-cover">
    <div class="absolute -right-4 top-10 bg-white rounded-2xl shadow-xl p-4 w-52 bz-float" style="--r:4deg">
      <div class="text-xs text-muted">Where the money goes</div>
      <div class="flex items-center gap-3 mt-2"><div class="w-16 h-16 rounded-full" style="background:conic-gradient(#2D5BFF 0 38%,#4C74FF 0 62%,#2D5BFF 0 80%,#FFC23D 0 92%,#1F44D6 0)"><div class="w-8 h-8 bg-white rounded-full m-4"></div></div>
      <div class="text-[11px] space-y-0.5"><div><i class="inline-block w-2 h-2 rounded-full bg-cobalt mr-1"></i>Stock</div><div><i class="inline-block w-2 h-2 rounded-full bg-coral mr-1"></i>Rent</div><div><i class="inline-block w-2 h-2 rounded-full bg-green mr-1"></i>Salaries</div></div></div></div>
    <div class="absolute -left-4 bottom-8 bg-navy text-white rounded-2xl shadow-xl px-4 py-3 bz-float-2" style="--r:-4deg"><div class="text-xs text-white/70">Profit this month</div><div class="font-display font-extrabold text-2xl text-sun"><span data-count="872400" data-prefix="₦">₦0</span></div></div>
  </div>
  <div>
    <span class="inline-block bg-coral-soft text-coral rounded-full px-3 py-1 text-sm font-bold" data-reveal="up">Business analytics</span>
    <h2 class="font-display font-extrabold text-4xl md:text-5xl leading-[1.04] mt-4" data-reveal="up">Finally know if you're making money.</h2>
    <p class="text-lg text-muted mt-4" data-reveal="up">Every invoice, receipt and expense flows into one picture of your business, explained in plain words.</p>
    <div class="grid grid-cols-2 gap-3 mt-8" data-stagger="90">{''.join(f'<div data-reveal="zoom" class="rounded-2xl p-4" style="background:{bg}"><i class="fa-solid {i}" style="color:{c}"></i><div class="font-semibold mt-2">{t}</div><div class="text-sm text-muted">{d}</div></div>' for i,t,d,c,bg in [("fa-sack-dollar","Profit & loss","Updated as you sell","#2D5BFF","#E7EDFF"),("fa-crown","Best sellers","Products that earn most","#C77A12","#FFF3D1"),("fa-user-clock","Who owes you","With one-tap reminders","#4C74FF","#FFF3D1"),("fa-wand-magic-sparkles","AI insights","Ask questions in plain English","#1F44D6","#E7EDFF")])}</div>
  </div>
</section>

<!-- Photo strip -->
<section class="py-10" aria-label="Who uses it">
  <h2 class="font-display font-extrabold text-4xl md:text-5xl text-center px-5" data-reveal="up">Made for people who keep Nigeria trading</h2>
  <div class="bz-marquee mt-10"><div class="bz-marquee-track" style="animation-duration:55s">{strip}</div></div>
</section>

<!-- Steps -->
<section class="max-w-6xl mx-auto px-5 py-20">
  <h2 class="font-display font-extrabold text-4xl md:text-5xl text-center" data-reveal="up">Up and running in 3 minutes</h2>
  <div class="relative mt-14">
    <div class="hidden md:block absolute top-8 left-[16%] right-[16%] h-1 rounded-full bg-line" aria-hidden="true"><div class="bz-draw h-full rounded-full" style="background:linear-gradient(90deg,#2D5BFF,#4C74FF,#2D5BFF)"></div></div>
    <ol class="grid md:grid-cols-3 gap-10 relative" data-stagger="200">
      {''.join(f'<li data-reveal="up" class="text-center"><span class="w-16 h-16 mx-auto rounded-2xl grid place-items-center text-white font-display font-extrabold text-2xl shadow-lg rotate-[-6deg]" style="background:{c}">{n}</span><h3 class="font-display font-bold text-xl mt-5">{t}</h3><p class="text-muted mt-1 max-w-[30ch] mx-auto">{d}</p></li>' for n,t,d,c in [(1,"Create your free account","Add your business name, logo and bank details once.","#2D5BFF"),(2,"Send your first invoice","Pick a customer and products. Share on WhatsApp.","#4C74FF"),(3,"Watch the numbers grow","Sales, profit and who owes you update by themselves.","#2D5BFF")])}
    </ol>
  </div>
</section>

<!-- Stats -->
<section class="max-w-6xl mx-auto px-5">
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4" data-stagger="110">
    {''.join(f'<div data-reveal="flip" class="rounded-[26px] p-6 text-white" style="background:{c}"><div class="font-display font-extrabold text-4xl md:text-5xl bz-num"><span data-count="{n}" data-prefix="{pre}" data-suffix="{suf}">0</span></div><div class="mt-2 text-white/85">{l}</div></div>' for n,pre,suf,l,c in [(13,"","","tools in one account","#2D5BFF"),(0,"₦","","to get started","#101633"),(60,"","s","to send an invoice","#1F44D6"),(24,"","/7","on any phone browser","#2D5BFF")])}
  </div>
</section>

<!-- FAQ -->
<section class="max-w-3xl mx-auto px-5 py-24">
  <h2 class="font-display font-extrabold text-4xl text-center" data-reveal="up">Questions</h2>
  <div class="mt-10 space-y-3" data-stagger="70">
    {''.join(f'<details data-reveal="up" class="group bg-white border border-line rounded-2xl px-5 py-4 open:shadow-lg transition-shadow"><summary class="font-semibold cursor-pointer list-none flex justify-between gap-4 items-center">{q}<span class="w-8 h-8 shrink-0 rounded-full grid place-items-center group-open:rotate-45 transition-all text-white" style="background:{c}"><i class="fa-solid fa-plus text-sm"></i></span></summary><p class="text-muted mt-3 leading-relaxed">{a}</p></details>' for (q,a),c in zip([
      ("Do I need an accountant to use this?","No. You record sales and expenses as they happen and the reports are built for you in plain language."),
      ("Can I open my old Excel files?","Yes. Import .xlsx, .xls or .csv into Spreadsheets, keep working, and download as Excel anytime."),
      ("Can I use it on my phone?","Yes. Every tool works in your phone's browser, and pages are kept light for slow networks."),
      ("How do I pay for Pro?","With card, bank transfer or USSD through Paystack, in Naira."),
      ("Is my business data private?","Yes. Only you can see your records. We never sell your data.")],["#2D5BFF","#2D5BFF","#4C74FF","#1F44D6","#4C74FF"]))}
  </div>
</section>

<!-- CTA -->
<section class="max-w-6xl mx-auto px-5">
  <div class="relative rounded-[40px] overflow-hidden min-h-[440px] flex items-center" data-reveal="zoom">
    <img src="{img('yellow_door',1600,900)}" alt="" loading="lazy" class="absolute inset-0 w-full h-[130%] -top-[15%] object-cover" data-parallax="0.1">
    <div class="absolute inset-0" style="background:linear-gradient(100deg,rgba(16,22,51,.95) 30%,rgba(139,92,246,.55) 75%,rgba(255,79,163,.3))"></div>
    <div class="relative p-8 md:p-16 max-w-2xl text-white">
      <h2 class="font-display font-extrabold text-4xl md:text-6xl leading-[1.02]">Stop guessing. Start knowing.</h2>
      <p class="mt-5 text-white/80 text-lg">Free plan includes 20 documents a month, 3 spreadsheets and 30 days of analytics.</p>
      <div class="flex flex-wrap gap-3 mt-8"><a href="signup.html" class="bz-btn !bg-sun !text-navy !rounded-full !px-7 !py-4 !text-base">Create free account</a><a href="pricing.html" class="bz-btn !bg-white/10 !text-white !border-white/30 !rounded-full !px-7 !py-4 !text-base">See pricing</a></div>
    </div>
  </div>
</section>
''' + pub_footer() + r'''
<script>
// Tool filter
const cats = document.getElementById("cats"), grid = document.getElementById("toolgrid");
cats.onclick = (e) => { const b = e.target.closest("[data-f]"); if (!b) return;
  cats.querySelectorAll("button").forEach((x) => x.className = "px-4 py-2 rounded-full font-semibold text-sm border transition " + (x === b ? "bg-navy text-white border-navy" : "bg-white border-line hover:border-navy"));
  grid.querySelectorAll(".bz-tool").forEach((t, i) => { const show = b.dataset.f === "all" || t.dataset.cat === b.dataset.f;
    t.classList.toggle("is-hidden", !show); if (show) { t.style.transitionDelay = (i % 6) * 40 + "ms"; t.classList.add("is-in"); } }); };

// Spreadsheet demo: types itself in when it scrolls into view
(function () {
  const rows = [["Ankara wax", 4, 18000], ["Lace (George)", 2, 48000], ["Aso-oke", 3, 25000], ["Delivery", 1, 3500]];
  const body = document.getElementById("demo-body"), fmt = (n) => "₦" + n.toLocaleString("en-NG");
  body.innerHTML = rows.map((_, i) => `<tr><td></td><td></td><td></td><td class="text-green-deep font-semibold"></td></tr>`).join("");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  async function type(td, text) { td.classList.add("typing"); for (let i = 1; i <= text.length; i++) { td.textContent = text.slice(0, i); await sleep(45); } td.classList.remove("typing"); }
  let ran = false;
  async function run() {
    if (ran) return; ran = true;
    let q = 0, t = 0;
    for (let i = 0; i < rows.length; i++) {
      const tds = body.children[i].children, [name, qty, price] = rows[i];
      await type(tds[0], name); await type(tds[1], String(qty)); await type(tds[2], fmt(price));
      document.getElementById("demo-ref").textContent = "D" + (i + 2); document.getElementById("demo-fx").textContent = `=B${i + 2}*C${i + 2}`;
      tds[3].textContent = fmt(qty * price); tds[3].classList.add("bz-pop"); q += qty; t += qty * price;
      document.getElementById("dq").textContent = q; document.getElementById("dt").textContent = fmt(t);
      await sleep(250);
    }
    document.getElementById("demo-ref").textContent = "D6"; document.getElementById("demo-fx").textContent = "=SUM(D2:D5)";
    document.getElementById("dt").classList.add("bz-pop");
  }
  const demo = document.getElementById("demo");
  if ("IntersectionObserver" in window) new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { o.disconnect(); run(); } }, { threshold: .4 }).observe(demo); else run();
})();
</script></body></html>'''
write("index.html", home)
print("home ok")
