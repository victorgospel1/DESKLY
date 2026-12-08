from base import *

PILLS = [("fa-book","Ledger"),("fa-bag-shopping","Orders"),("fa-calendar-check","Appointments"),("fa-file-invoice","Invoices"),("fa-ruler","Measurements"),("fa-diagram-project","Projects & time"),("fa-boxes-stacked","Inventory"),("fa-bowl-food","Menu link"),("fa-user-graduate","Students & fees"),("fa-route","Trips"),("fa-receipt","Receipt scanner"),("fa-table-cells","Spreadsheets"),("fa-magnifying-glass-chart","Excel analysis"),("fa-comment-dots","AI assistant"),("fa-calculator","Profit calculator"),("fa-percent","VAT calculator"),("fa-link","Quick links"),("fa-qrcode","QR codes"),("fa-file-pdf","PDF tools"),("fa-users","Customer list")]
def pill(i, t, n):
    y = n % 3 == 2
    return f'<span class="inline-flex items-center gap-2.5 mx-1.5 pl-2 pr-5 py-2 rounded-full bg-white border border-line font-bold text-[15px] whitespace-nowrap shadow-[0_1px_2px_rgba(21,23,31,.06)]"><span class="w-8 h-8 rounded-full grid place-items-center text-sm {"bg-yellow text-ink" if y else "bg-blue-soft text-blue"}"><i class="fa-solid {i}"></i></span>{t}</span>'
row1 = ''.join(pill(i,t,n) for n,(i,t) in enumerate(PILLS))
row2 = ''.join(pill(i,t,n+1) for n,(i,t) in enumerate(PILLS[::-1]))

def entry(sign, item, meta, amt, chip=""):
    c = "text-blue" if sign == "+" else "text-ink"
    ic = "bg-blue-soft text-blue fa-plus" if sign == "+" else "bg-yellow-soft text-yellow-deep fa-minus"
    bg, tc, icon = ic.split(" ")[0], ic.split(" ")[1], ic.split(" ")[2]
    return f'<div class="flex items-center gap-3 py-2.5"><span class="w-8 h-8 rounded-lg grid place-items-center text-xs {bg} {tc}"><i class="fa-solid {icon}"></i></span><div class="flex-1 min-w-0"><div class="font-bold text-[13px] truncate">{item}</div><div class="text-[11px] text-muted">{meta}</div></div>{chip}<div class="font-extrabold text-[13px] bz-num {c}">{sign}{amt}</div></div>'

def feature(kicker, title, body, points, visual, flip=False, rid=""):
    pts = ''.join(f'<li class="flex gap-3"><span class="mt-1.5 w-4 h-4 shrink-0 grid place-items-center"><i class="block w-1.5 h-3.5 bg-blue rounded-sm" style="transform:skewX(-24deg)"></i></span><span>{p}</span></li>' for p in points)
    text = f'<div data-reveal="up"><div class="bz-kicker">{kicker}</div><h3 class="text-3xl md:text-[2.6rem] font-extrabold leading-[1.08] mt-3 max-w-[18ch]">{title}</h3><p class="text-lg text-muted mt-4 max-w-[46ch] leading-relaxed">{body}</p><ul class="mt-6 space-y-3 text-[15px] font-medium">{pts}</ul></div>'
    vis = f'<div data-reveal="{"left" if flip else "right"}">{visual}</div>'
    return f'<div id="{rid}" class="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center py-16 md:py-20 border-t border-line first:border-0">{vis + text if flip else text + vis}</div>'

V_LEDGER = '''<div class="relative"><div class="relative bz-panel !rounded-[18px] p-5 shadow-[0_24px_50px_-30px_rgba(21,23,31,.35)]">
  <div class="flex items-center justify-between"><div><div class="text-xs text-muted font-semibold">Saturday</div><div class="font-extrabold text-lg">4 October</div></div>
  <div class="bz-seg"><button class="on">Day</button><button>Week</button><button>Month</button></div></div>
  <div class="grid grid-cols-3 gap-2 mt-4 text-center">
    <div class="rounded-xl bg-blue text-white py-3"><div class="text-[11px] opacity-80">Sales</div><div class="font-extrabold bz-num">₦168,000</div></div>
    <div class="rounded-xl bg-yellow py-3"><div class="text-[11px] opacity-70">Spent</div><div class="font-extrabold bz-num">₦12,700</div></div>
    <div class="rounded-xl bg-ink text-white py-3"><div class="text-[11px] opacity-70">Profit</div><div class="font-extrabold bz-num">₦155,300</div></div></div>
  <div class="divide-y divide-line mt-3">''' + entry("+","Ankara wax × 4","Transfer · 9:14am","₦72,000") + entry("+","Lace, George × 2","Chuks Okafor · 11:02am","₦96,000",'<span class="bz-chip bz-chip-credit mr-2">credit</span>') + entry("−","Transport to Onitsha","Cash · Transport","₦3,500") + entry("−","Generator fuel","Cash · Fuel","₦9,200") + '''</div>
</div></div>'''

V_ORDERS = f'''<div class="relative grid grid-cols-[1fr_1.1fr] gap-4 items-end">
  <img src="{img('tailor',520,700)}" alt="Tailor at his sewing machine" loading="lazy" class="bz-slant-soft w-full aspect-[3/4] object-cover rounded-[18px]">
  <div class="space-y-3 -ml-14 relative">''' + ''.join(f'''<div class="bz-panel !rounded-2xl p-4 shadow-[0_20px_40px_-24px_rgba(21,23,31,.4)]" data-reveal="up" data-delay="{d}">
    <div class="flex justify-between items-center"><b class="text-sm">{n}</b><span class="bz-chip bz-chip-{st}">{st}</span></div>
    <div class="text-xs text-muted mt-1">{it}</div><div class="flex justify-between items-end mt-3"><span class="text-xs text-muted">Due {due}</span><span class="font-extrabold bz-num text-sm">{amt}</span></div></div>''' for n,st,it,due,amt,d in [("Funke A.","pending","2 Agbada, 1 cap","Fri","₦85,000",0),("Musa B.","ready","Senator wear","Today","₦42,000",120),("Grace O.","delivered","Aso-ebi × 6","Done","₦210,000",240)]) + '''</div>
</div>'''

V_ORDERS2 = ''.join(f'''<div class="bz-panel !rounded-2xl p-4 shadow-[0_14px_30px_-22px_rgba(21,23,31,.45)] {'-rotate-1' if n==1 else ''}" data-reveal="up" data-delay="{n*110}">
    <div class="flex justify-between items-center"><b class="text-sm">{c}</b><span class="bz-chip bz-chip-{st}">{st}</span></div>
    <div class="text-xs text-muted mt-1">{it}</div><div class="flex justify-between items-end mt-3"><span class="text-xs text-muted">Due {due}</span><span class="font-extrabold bz-num text-sm">{amt}</span></div></div>''' for n,(c,st,it,due,amt) in enumerate([("Funke A.","pending","2 Agbada, 1 cap","Fri","₦85,000"),("Musa B.","ready","Senator wear","Today","₦42,000"),("Grace O.","delivered","Aso-ebi × 6","Done","₦210,000")]))
V_AI2 = f'''<div class="grid sm:grid-cols-[auto_1fr] gap-5 items-center">
  <div class="relative mx-auto w-40 h-40"><span class="absolute -inset-3 rounded-full border-2 border-dashed border-blue/25 bz-spin-slow"></span><img src="{img('laptop_woman',400,400)}" alt="" loading="lazy" class="relative w-40 h-40 rounded-full object-cover ring-4 ring-white shadow-xl"><span class="absolute bottom-1 right-1 w-10 h-10 rounded-full bg-ink text-yellow grid place-items-center ring-4 ring-white"><i class="fa-solid fa-comment-dots"></i></span></div>
  <div class="space-y-2"><div class="bz-msg me text-[13px]" data-reveal="up">Where is my money going this month?</div><div class="bz-msg ai text-[13px]" data-reveal="up" data-delay="300">You've spent ₦212,400. Stock is 61% of it; fuel is ₦38,600, up 24% on last month.</div></div>
</div>'''

V_RECEIPT = '''<div class="relative grid grid-cols-[.9fr_1fr] gap-5 items-center">
  <div class="relative bg-white rounded-[6px] p-5 font-mono text-[11px] leading-relaxed shadow-[0_30px_50px_-25px_rgba(21,23,31,.45)] -rotate-3" style="background-image:radial-gradient(circle at 6px -2px,#F5F5F3 5px,transparent 6px);background-size:12px 12px;background-repeat:repeat-x;background-position:bottom">
    <div class="text-center font-bold text-xs">ADEX WHOLESALE</div><div class="text-center text-muted">Ogbe Market, Onitsha</div>
    <div class="border-t border-dashed border-line my-2"></div>
    <div class="flex justify-between"><span>RICE 50KG ×2</span><span>96,000</span></div><div class="flex justify-between"><span>VEG OIL 25L</span><span>41,500</span></div><div class="flex justify-between"><span>SUGAR ×5</span><span>9,000</span></div>
    <div class="border-t border-dashed border-line my-2"></div><div class="flex justify-between font-bold"><span>TOTAL</span><span>146,500</span></div><div class="text-muted mt-1">02/10/2026 10:41</div>
    <span class="absolute -top-3 -right-3 w-10 h-10 rounded-xl bg-ink text-yellow grid place-items-center shadow-lg"><i class="fa-solid fa-camera"></i></span>
  </div>
  <div class="bz-panel !rounded-[20px] p-5 shadow-[0_30px_60px_-30px_rgba(21,23,31,.35)]">
    <div class="flex items-center gap-2 text-sm font-bold"><i class="fa-solid fa-wand-magic-sparkles text-blue"></i>Read with AI</div>
    <div class="space-y-2.5 mt-4 text-sm">''' + ''.join(f'<div data-reveal="right" data-delay="{d}" class="flex justify-between items-center rounded-xl bg-paper px-3 py-2"><span class="text-muted text-xs font-semibold">{k}</span><b>{v}</b></div>' for k,v,d in [("Vendor","Adex Wholesale",0),("Total","₦146,500",120),("Date","2 Oct 2026",240),("Category","Stock / inventory",360)]) + '''</div>
    <button class="bz-btn bz-btn-primary w-full mt-4 bz-btn-sm">Save as expense</button>
  </div>
</div>'''

V_SHEET = '''<div class="relative"><div class="relative grid gap-3">
  <div class="bz-panel !rounded-[18px] overflow-hidden shadow-[0_24px_50px_-30px_rgba(21,23,31,.4)]">
    <div class="flex items-center gap-2 px-3 py-2 border-b border-line text-xs"><i class="fa-solid fa-file-excel text-blue"></i><b>september_sales.xlsx</b><span class="ml-auto text-muted">1,284 rows</span></div>
    <table class="w-full text-[12px] bz-num"><thead><tr class="bg-paper text-muted"><td class="px-3 py-1.5 font-bold">Date</td><td class="font-bold">Item</td><td class="font-bold">Qty</td><td class="text-right pr-3 font-bold">Amount</td></tr></thead><tbody>''' + ''.join(f'<tr class="border-t border-line"><td class="px-3 py-1.5">{d}</td><td>{i}</td><td>{q}</td><td class="text-right pr-3">{a}</td></tr>' for d,i,q,a in [("01/09","Rice 50kg","3","₦144,000"),("01/09","Beans 25kg","2","₦58,000"),("02/09","Veg oil 25L","4","₦166,000"),("02/09","Rice 50kg","5","₦240,000")]) + '''</tbody></table></div>
  <div class="grid grid-cols-2 gap-3">
    <div class="rounded-[18px] bg-blue text-white p-4"><div class="text-xs opacity-80">Total sales found</div><div class="text-2xl font-extrabold bz-num mt-1"><span data-count="4820500" data-prefix="₦">₦0</span></div></div>
    <div class="rounded-[18px] bg-ink text-white p-4"><div class="text-xs opacity-70">Best seller</div><div class="text-lg font-extrabold mt-1">Rice 50kg</div><div class="text-xs text-yellow font-bold">38% of sales</div></div>
  </div>
</div></div>'''

V_AI = f'''<div class="relative">
  <img src="{img('laptop_woman',900,700)}" alt="Business owner working on her laptop" loading="lazy" class="bz-slant-soft w-full aspect-[4/3] object-cover rounded-[22px]">
  <div class="absolute -bottom-8 left-4 right-4 md:left-auto md:-right-6 md:w-[340px] bz-panel !rounded-[22px] p-4 shadow-[0_30px_60px_-25px_rgba(21,23,31,.5)] space-y-2.5">
    <div class="flex items-center gap-2 pb-2 border-b border-line"><span class="w-7 h-7 rounded-lg bg-ink text-yellow grid place-items-center text-xs"><i class="fa-solid fa-comment-dots"></i></span><b class="text-sm">Tallyo assistant</b></div>
    <div class="bz-msg me text-[13px]" data-reveal="up">Where is my money going this month?</div>
    <div class="bz-msg ai text-[13px]" data-reveal="up" data-delay="300">You've spent ₦212,400 so far. Stock is 61% of it, then fuel at ₦38,600, up 24% on last month. Diesel price is worth watching.</div>
  </div>
</div>'''

V_TOOLS = '''<div class="grid grid-cols-2 gap-3">
  <div class="bz-panel !rounded-[20px] p-5 col-span-2 sm:col-span-1"><div class="flex items-center gap-2 font-bold text-sm"><i class="fa-solid fa-calculator text-blue"></i>Profit calculator</div>
    <div class="mt-4 space-y-2 text-sm"><div class="flex justify-between"><span class="text-muted">Cost price</span><b class="bz-num">₦18,000</b></div><div class="flex justify-between"><span class="text-muted">Selling price</span><b class="bz-num">₦24,500</b></div>
    <div class="flex justify-between pt-2 border-t border-line"><span class="font-bold">Profit</span><b class="text-blue bz-num">₦6,500 · 26.5%</b></div></div></div>
  <div class="rounded-[20px] bg-yellow p-5 col-span-2 sm:col-span-1"><div class="flex items-center gap-2 font-bold text-sm"><i class="fa-solid fa-percent"></i>VAT 7.5%</div><div class="text-3xl font-extrabold bz-num mt-4">₦1,837.50</div><div class="text-sm opacity-70">on ₦24,500</div></div>
  <div class="bz-panel !rounded-[20px] p-5 col-span-2"><div class="flex items-center gap-2 font-bold text-sm"><i class="fa-solid fa-link text-blue"></i>Quick links</div>
    <div class="grid sm:grid-cols-3 gap-2 mt-3 text-sm">''' + ''.join(f'<div class="flex items-center gap-2 rounded-xl bg-paper px-3 py-2"><span class="w-6 h-6 rounded-md bg-white grid place-items-center text-[11px]"><i class="{ic}"></i></span><span class="font-semibold truncate">{t}</span></div>' for ic,t in [("fa-solid fa-building-columns text-blue","Bank app"),("fa-brands fa-whatsapp text-blue","Supplier group"),("fa-brands fa-instagram text-blue","Our Instagram")]) + '''</div></div>
</div>'''

def T(span, kicker, title, body, vis):
    return f'<article data-reveal="up" class="md:col-span-{span} bz-panel !rounded-[26px] p-6 md:p-6 flex flex-col gap-5 overflow-hidden"><div><div class="bz-kicker">{kicker}</div><h3 class="text-xl font-extrabold leading-tight mt-2">{title}</h3><p class="text-muted mt-2 max-w-[44ch]">{body}</p></div><div class="mt-auto">{vis}</div></article>'

home = head("tallyo · The market ledger for Nigerian businesses", 0) + '<body class="overflow-x-hidden">' + pub_header() + f'''
<main>
<section class="max-w-6xl mx-auto px-5 pt-8 md:pt-14 pb-20 grid lg:grid-cols-[1fr_1fr] gap-12 lg:gap-8 items-center">
  <div class="bz-load relative z-10">
    <span class="inline-flex items-center gap-2 rounded-full bg-white border border-line pl-1.5 pr-3.5 py-1.5 text-sm font-semibold"><span class="rounded-full bg-yellow px-2 py-0.5 text-xs font-extrabold">NEW</span>Now for 16 kinds of work</span>
    <h1 class="text-[2.4rem] leading-[1.05] md:text-[3.5rem] md:leading-[1.02] font-extrabold tracking-tightest mt-6">Every sale.<br>Every expense.<br><span class="relative inline-block">Sorted.<svg class="absolute -bottom-2 left-0 w-full" height="12" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path d="M2 9 C 50 2, 120 2, 198 7" stroke="#DDFF4A" stroke-width="6" fill="none" stroke-linecap="round"/></svg></span></h1>
    <p class="text-[17px] text-muted mt-6 max-w-[46ch] leading-relaxed">Tallyo sets itself up around what you do. Traders, tailors, developers, tutors, drivers, salons, farmers: track your money, your clients and your work in one app.</p>
    <div class="flex flex-wrap gap-3 mt-8"><a href="signup.html" class="bz-btn bz-btn-primary !px-6 !py-3.5 !text-base">Start free</a><a href="#how" class="bz-btn bz-btn-ghost !px-6 !py-3.5 !text-base">See how it works</a></div>
    <div class="flex items-center gap-3 mt-8 text-sm text-muted font-medium"><div class="flex -space-x-2.5">{''.join(f'<img src="{img(k,96,96)}" alt="" class="w-9 h-9 rounded-full border-2 border-paper object-cover">' for k in ["smiling_woman","trader_thumbs","tailor","apron_phone"])}</div>Free plan. Works on any phone.</div>
  </div>

  <div class="relative h-[440px] md:h-[500px]">
    <div class="absolute inset-0 grid place-items-center" aria-hidden="true">
      <div class="flex gap-4 md:gap-5 h-[86%]"><i class="bz-bar-in block w-14 md:w-16 rounded-full bg-blue" style="animation-delay:.05s"></i><i class="bz-bar-in block w-14 md:w-16 rounded-full bg-blue/25" style="animation-delay:.15s"></i><i class="bz-bar-in block w-14 md:w-16 rounded-full bg-yellow" style="animation-delay:.25s"></i></div>
    </div>
    <div class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] md:w-[360px] md:h-[360px]">
      <span class="absolute -inset-4 rounded-full border-2 border-dashed border-blue/25 bz-spin-slow" aria-hidden="true"></span>
      <img src="{img('market_phone',800,800)}" alt="Market trader checking Tallyo on her phone" class="relative w-full h-full rounded-full object-cover ring-8 ring-paper shadow-[0_40px_80px_-30px_rgba(21,23,31,.55)] bz-clip-circle">
    </div>
    <img src="{img('tailor',240,240)}" alt="" class="absolute right-2 md:right-4 top-[14%] w-20 h-20 md:w-24 md:h-24 rounded-full object-cover ring-4 ring-paper shadow-xl bz-float" style="--r:0deg">
    <img src="{img('apron_phone',240,240)}" alt="" class="absolute left-4 md:left-8 top-[6%] w-16 h-16 md:w-20 md:h-20 rounded-full object-cover ring-4 ring-paper shadow-xl bz-float-2" style="--r:0deg">
    <div class="absolute left-0 bottom-2 w-[250px] md:w-[270px] bz-panel !rounded-[20px] p-4 shadow-[0_30px_60px_-25px_rgba(21,23,31,.55)] bz-float-3" style="--r:-2deg">
      <div class="flex justify-between items-center"><b class="text-sm">Today</b><span class="text-xs text-muted">4 Oct</span></div>
      <div class="divide-y divide-line">{entry("+","Ankara wax × 4","Transfer","₦72,000")}{entry("−","Transport","Cash","₦3,500")}</div>
      <div class="flex justify-between text-sm pt-2 border-t border-line"><span class="text-muted font-semibold">Profit today</span><b class="bz-num text-blue">₦68,500</b></div>
    </div>
    <div class="absolute right-0 bottom-[22%] w-[220px] bz-panel !rounded-[18px] p-3 shadow-[0_24px_50px_-25px_rgba(21,23,31,.5)] space-y-2 bz-float" style="--r:2deg">
      <div class="bz-msg me !text-[12px] !py-2">Who owes me the most?</div>
      <div class="bz-msg ai !text-[12px] !py-2">Chuks Okafor: ₦45,000 from 2 credit sales.</div>
    </div>
  </div>
</section>

<section class="py-6 space-y-3 border-y border-line bg-white" aria-label="What's inside">
  <div class="bz-marquee"><div class="bz-marquee-track">{row1}</div></div>
  <div class="bz-marquee bz-marquee-rev"><div class="bz-marquee-track">{row2}</div></div>
</section>

<section class="max-w-6xl mx-auto px-5 pt-24">
  <div class="text-center" data-reveal="up"><div class="bz-kicker">Made for your work</div><h2 class="text-3xl md:text-[2.5rem] font-extrabold leading-[1.05] mt-3">Tell Tallyo what you do. It builds your app.</h2>
    <p class="text-lg text-muted mt-4 max-w-[54ch] mx-auto">Pick your job when you sign up and you get the sections, words and dashboard that fit. Add side jobs any time.</p></div>
  <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-12" data-stagger="40"><div data-reveal="up" class="bz-panel !rounded-[20px] p-4 flex items-center gap-3 bz-hover"><span class="w-11 h-11 shrink-0 rounded-full bg-blue text-white grid place-items-center"><i class="fa-solid fa-store"></i></span><div class="min-w-0"><div class="font-extrabold text-[15px] truncate">Traders</div><div class="text-xs text-muted truncate">Orders, stock, invoices</div></div></div><div data-reveal="up" class="bz-panel !rounded-[20px] p-4 flex items-center gap-3 bz-hover"><span class="w-11 h-11 shrink-0 rounded-full bg-ink text-yellow grid place-items-center"><i class="fa-solid fa-shirt"></i></span><div class="min-w-0"><div class="font-extrabold text-[15px] truncate">Tailors</div><div class="text-xs text-muted truncate">Measurements, orders, fittings</div></div></div><div data-reveal="up" class="bz-panel !rounded-[20px] p-4 flex items-center gap-3 bz-hover"><span class="w-11 h-11 shrink-0 rounded-full bg-ink text-yellow grid place-items-center"><i class="fa-solid fa-utensils"></i></span><div class="min-w-0"><div class="font-extrabold text-[15px] truncate">Food vendors</div><div class="text-xs text-muted truncate">Menu link, orders, stock</div></div></div><div data-reveal="up" class="bz-panel !rounded-[20px] p-4 flex items-center gap-3 bz-hover"><span class="w-11 h-11 shrink-0 rounded-full bg-yellow text-ink grid place-items-center"><i class="fa-solid fa-screwdriver-wrench"></i></span><div class="min-w-0"><div class="font-extrabold text-[15px] truncate">Artisans</div><div class="text-xs text-muted truncate">Job cards, quotes, invoices</div></div></div><div data-reveal="up" class="bz-panel !rounded-[20px] p-4 flex items-center gap-3 bz-hover"><span class="w-11 h-11 shrink-0 rounded-full bg-ink text-yellow grid place-items-center"><i class="fa-solid fa-scissors"></i></span><div class="min-w-0"><div class="font-extrabold text-[15px] truncate">Salons & barbers</div><div class="text-xs text-muted truncate">Bookings, products</div></div></div><div data-reveal="up" class="bz-panel !rounded-[20px] p-4 flex items-center gap-3 bz-hover"><span class="w-11 h-11 shrink-0 rounded-full bg-blue text-white grid place-items-center"><i class="fa-solid fa-camera"></i></span><div class="min-w-0"><div class="font-extrabold text-[15px] truncate">Photographers</div><div class="text-xs text-muted truncate">Shoots, portfolio, invoices</div></div></div><div data-reveal="up" class="bz-panel !rounded-[20px] p-4 flex items-center gap-3 bz-hover"><span class="w-11 h-11 shrink-0 rounded-full bg-ink text-yellow grid place-items-center"><i class="fa-solid fa-truck"></i></span><div class="min-w-0"><div class="font-extrabold text-[15px] truncate">Drivers & logistics</div><div class="text-xs text-muted truncate">Trips, fuel, earnings</div></div></div><div data-reveal="up" class="bz-panel !rounded-[20px] p-4 flex items-center gap-3 bz-hover"><span class="w-11 h-11 shrink-0 rounded-full bg-ink text-yellow grid place-items-center"><i class="fa-solid fa-kit-medical"></i></span><div class="min-w-0"><div class="font-extrabold text-[15px] truncate">Pharmacies & clinics</div><div class="text-xs text-muted truncate">Stock, appointments</div></div></div><div data-reveal="up" class="bz-panel !rounded-[20px] p-4 flex items-center gap-3 bz-hover"><span class="w-11 h-11 shrink-0 rounded-full bg-yellow text-ink grid place-items-center"><i class="fa-solid fa-house-chimney"></i></span><div class="min-w-0"><div class="font-extrabold text-[15px] truncate">Estate agents</div><div class="text-xs text-muted truncate">Listings, commissions</div></div></div><div data-reveal="up" class="bz-panel !rounded-[20px] p-4 flex items-center gap-3 bz-hover"><span class="w-11 h-11 shrink-0 rounded-full bg-ink text-yellow grid place-items-center"><i class="fa-solid fa-champagne-glasses"></i></span><div class="min-w-0"><div class="font-extrabold text-[15px] truncate">Event planners</div><div class="text-xs text-muted truncate">Budgets, vendors</div></div></div><div data-reveal="up" class="bz-panel !rounded-[20px] p-4 flex items-center gap-3 bz-hover"><span class="w-11 h-11 shrink-0 rounded-full bg-blue text-white grid place-items-center"><i class="fa-solid fa-code"></i></span><div class="min-w-0"><div class="font-extrabold text-[15px] truncate">Developers</div><div class="text-xs text-muted truncate">Projects, time, invoices</div></div></div><div data-reveal="up" class="bz-panel !rounded-[20px] p-4 flex items-center gap-3 bz-hover"><span class="w-11 h-11 shrink-0 rounded-full bg-ink text-yellow grid place-items-center"><i class="fa-solid fa-pen-ruler"></i></span><div class="min-w-0"><div class="font-extrabold text-[15px] truncate">Freelancers</div><div class="text-xs text-muted truncate">Projects, quotes, portfolio</div></div></div><div data-reveal="up" class="bz-panel !rounded-[20px] p-4 flex items-center gap-3 bz-hover"><span class="w-11 h-11 shrink-0 rounded-full bg-ink text-yellow grid place-items-center"><i class="fa-solid fa-chalkboard-user"></i></span><div class="min-w-0"><div class="font-extrabold text-[15px] truncate">Tutors</div><div class="text-xs text-muted truncate">Students, attendance, fees</div></div></div><div data-reveal="up" class="bz-panel !rounded-[20px] p-4 flex items-center gap-3 bz-hover"><span class="w-11 h-11 shrink-0 rounded-full bg-yellow text-ink grid place-items-center"><i class="fa-solid fa-video"></i></span><div class="min-w-0"><div class="font-extrabold text-[15px] truncate">Creators</div><div class="text-xs text-muted truncate">Content plan, brand deals</div></div></div><div data-reveal="up" class="bz-panel !rounded-[20px] p-4 flex items-center gap-3 bz-hover"><span class="w-11 h-11 shrink-0 rounded-full bg-ink text-yellow grid place-items-center"><i class="fa-solid fa-seedling"></i></span><div class="min-w-0"><div class="font-extrabold text-[15px] truncate">Farmers</div><div class="text-xs text-muted truncate">Crops, inputs, harvests</div></div></div><div data-reveal="up" class="bz-panel !rounded-[20px] p-4 flex items-center gap-3 bz-hover"><span class="w-11 h-11 shrink-0 rounded-full bg-blue text-white grid place-items-center"><i class="fa-solid fa-briefcase"></i></span><div class="min-w-0"><div class="font-extrabold text-[15px] truncate">Everyone else</div><div class="text-xs text-muted truncate">Ledger, orders, invoices</div></div></div></div>
  <div class="text-center mt-8"><a href="signup.html" class="bz-btn bz-btn-primary !px-6 !py-3">Find your setup</a></div>
</section>

<section class="max-w-6xl mx-auto px-5 pt-24" id="jobs">
  <div class="text-center" data-reveal="up"><div class="bz-kicker">See it for your job</div><h2 class="text-3xl md:text-[2.5rem] font-extrabold leading-[1.05] mt-3">One app. A different Tallyo for every job.</h2>
    <p class="text-lg text-muted mt-4 max-w-[52ch] mx-auto">Tap a job to see the sidebar and dashboard it gets.</p></div>
  <div class="flex flex-wrap justify-center gap-2 mt-8" id="jt" data-reveal="up"></div>
  <div class="mt-8 rounded-[26px] border border-line bg-white p-2 md:p-3 shadow-[0_40px_90px_-40px_rgba(21,23,31,.45)]" data-reveal="zoom">
    <div class="rounded-[20px] overflow-hidden grid grid-cols-[64px_1fr] md:grid-cols-[210px_1fr] bg-paper min-h-[420px]">
      <aside class="bg-[#0E1117] p-2 md:p-4" id="js"></aside>
      <div class="p-4 md:p-6" id="jd"></div>
    </div>
  </div>
</section>

<section id="how" class="max-w-6xl mx-auto px-5 pt-24 pb-6">
  <div class="text-center" data-reveal="up"><div class="bz-kicker">How it works</div><h2 class="text-3xl md:text-[2.5rem] font-extrabold leading-[1.05] mt-3">Record it. See it. Ask about it.</h2></div>
  <div class="grid md:grid-cols-3 gap-4 mt-14" data-stagger="120">
    {''.join(f'<div data-reveal="up" class="bz-panel !rounded-[24px] p-7 bz-hover"><div class="flex items-center justify-between"><span class="text-[2.4rem] font-extrabold leading-none tracking-tightest {c}">0{n}</span><span class="w-12 h-12 rounded-full grid place-items-center text-lg {ib}"><i class="fa-solid {i}"></i></span></div><h3 class="text-xl font-extrabold mt-6">{t}</h3><p class="text-muted mt-2 leading-relaxed">{d}</p></div>' for n,t,d,i,c,ib in [
      (1,"Record as you go","Add a sale or expense in seconds, snap a receipt, or log an order when a customer calls.","fa-pen","text-blue","bg-blue-soft text-blue"),
      (2,"See where you stand","Your dashboard adds it up: today, this week, this month, and who still owes you.","fa-chart-simple","text-ink","bg-paper text-ink"),
      (3,"Ask Tallyo","Tap the chat bubble and ask anything. Answers come from your own records.","fa-comment-dots","text-yellow-deep","bg-yellow-soft text-yellow-deep")])}
  </div>
</section>

<section id="features" class="max-w-6xl mx-auto px-5 pt-24">
  <div class="flex flex-wrap items-end justify-between gap-6" data-reveal="up"><div><div class="bz-kicker">Features</div><h2 class="text-3xl md:text-[2.5rem] font-extrabold leading-[1.04] mt-3 max-w-[16ch]">Everything a trader needs. Nothing extra.</h2></div>
    <p class="text-lg text-muted max-w-[38ch]">Six tools that share one ledger, so every entry makes the whole app smarter.</p></div>
  <div class="grid md:grid-cols-12 gap-4 mt-12">
{T(7,'Ledger','Your market notebook, adding up by itself.','Sales, expenses and credit in one daily book.',V_LEDGER)}
{T(5,'Orders','Never lose track of an order.','Deposits, due dates, and a sale in your ledger when you deliver.','<div class="space-y-2.5">'+V_ORDERS2+'</div>')}
{T(5,'Receipts','Snap it. Tallyo reads it.','Vendor, total and date filled in from a photo.',V_RECEIPT)}
{T(7,'Spreadsheets','Drop in Excel. Get answers out.','Totals, best sellers and trends from any sales sheet, plus your own sheets with formulas.',V_SHEET)}
{T(7,'AI assistant','Ask your business a question.','The chat bubble on every page answers from your own records.',V_AI2)}
{T(5,'Tools, files & dev kit','Everything else you reach for.','Business calculators and price lists, files and folders for every project, 13 developer tools, QR codes and PDF tools.',V_TOOLS)}
  </div>
</section>

<section class="max-w-6xl mx-auto px-5 py-20">
  <div class="rounded-[32px] bg-white border border-line p-8 md:p-12 grid lg:grid-cols-[1fr_1.2fr] gap-10 items-center" data-reveal="up">
    <div><div class="bz-kicker">Make it yours</div><h2 class="text-3xl md:text-4xl font-extrabold leading-[1.08] mt-3">Your name, your logo, your colour.</h2><p class="text-muted text-lg mt-4 max-w-[42ch]">Upload your logo to replace your business name across Tallyo, and pick the colour that feels like you.</p></div>
    <div class="grid sm:grid-cols-3 gap-3" data-stagger="120">{''.join(f'<div data-reveal="up" class="rounded-[20px] p-4 text-white" style="background:{bg};color:{fg}"><span class="w-11 h-11 rounded-xl grid place-items-center font-extrabold text-lg" style="background:rgba(255,255,255,.2)">{l}</span><div class="font-extrabold mt-8">{n}</div><div class="text-xs opacity-75">{t}</div></div>' for bg,fg,l,n,t in [("#3D2EFF","#fff","A","Adaeze Fabrics","Onitsha"),("#0E0E10","#fff","M","Mama Put Kitchen","Port Harcourt"),("#DDFF4A","#0E0E10","T","Tunde Phones","Ikeja")])}</div>
  </div>
</section>

<section class="max-w-6xl mx-auto px-5" id="pricing">
  <div class="text-center" data-reveal="up"><div class="bz-kicker">Pricing</div><h2 class="text-3xl md:text-[2.5rem] font-extrabold leading-[1.05] mt-3">Start free. Pay in Naira.</h2></div>
  <div class="grid md:grid-cols-2 gap-5 mt-12 max-w-4xl mx-auto">
    <div class="bz-panel !rounded-[26px] p-8" data-reveal="up"><div class="font-extrabold text-xl">Free</div><div class="text-4xl font-extrabold tracking-tightest mt-3">₦0</div><div class="text-muted">forever</div>
      <ul class="mt-7 space-y-3 text-[15px] font-medium">{''.join(f'<li class="flex gap-3"><i class="fa-solid fa-check text-blue mt-1"></i>{x}</li>' for x in ["Every section for your job","Unlimited ledger entries and records","Last 30 days on your dashboard","250 MB of files, 3 spreadsheets","Unlimited answers from your records"])}</ul>
      <a href="signup.html" class="bz-btn bz-btn-ghost w-full mt-8 !py-3">Create free account</a></div>
    <div class="rounded-[26px] p-8 bg-ink text-white relative overflow-hidden" data-reveal="up" data-delay="120">
      <div class="absolute right-6 top-6 flex gap-1.5" aria-hidden="true"><i class="block w-2.5 h-7 bg-blue rounded-sm" style="transform:skewX(-24deg)"></i><i class="block w-2.5 h-7 bg-blue/50 rounded-sm" style="transform:skewX(-24deg)"></i><i class="block w-2.5 h-7 bg-yellow rounded-sm" style="transform:skewX(-24deg)"></i></div>
      <div class="font-extrabold text-xl">Pro</div><div class="text-4xl font-extrabold tracking-tightest mt-3 bz-num" id="p-month">…</div><div class="text-white/60">per month, or <span id="p-year" class="bz-num">…</span> a year</div>
      <ul class="mt-7 space-y-3 text-[15px] font-medium">{''.join(f'<li class="flex gap-3"><i class="fa-solid fa-check text-yellow mt-1"></i>{x}</li>' for x in ["Your full history, every report","10 GB of files, unlimited spreadsheets","Unlimited receipt photos","300 AI credits every month","No ads"])}</ul>
      <a href="app/billing.html" class="bz-btn bz-btn-yellow w-full mt-8 !py-3">Go Pro</a></div>
  </div>
</section>

<section class="max-w-3xl mx-auto px-5 py-24">
  <h2 class="text-4xl font-extrabold text-center" data-reveal="up">Questions</h2>
  <div class="mt-10 divide-y divide-line border-y border-line" data-stagger="60">
    {''.join(f'<details data-reveal="up" class="group py-5"><summary class="font-bold text-[17px] cursor-pointer list-none flex justify-between gap-4 items-center">{q}<i class="fa-solid fa-plus text-blue group-open:rotate-45 transition-transform"></i></summary><p class="text-muted mt-3 leading-relaxed">{a}</p></details>' for q,a in [
      ("Do I need to know accounting?","No. If you can write in a notebook, you can use Slat. Add what you sold and what you spent; Tallyo does the adding up."),
      ("Can I bring in my old Excel records?","Yes. Upload .xlsx, .xls or .csv files. Tallyo finds the dates, items and amounts, shows you the totals, and can add the rows to your ledger."),
      ("How does the AI know about my business?","It only reads what you've recorded in Tallyo: your ledger, orders, receipts and the spreadsheet you're analysing. Nobody else can see your data."),
      ("Does it work on my phone?","Yes. Tallyo runs in any phone browser and the pages are kept light for slow networks."),
      ("How do I pay for Pro?","With card, bank transfer or USSD through Paystack, in Naira.")])}
  </div>
</section>

<section class="max-w-6xl mx-auto px-5">
  <div class="relative rounded-[36px] bg-blue text-white overflow-hidden grid lg:grid-cols-[1.2fr_1fr] items-center" data-reveal="zoom">
    <div class="p-9 md:p-14 relative z-10"><h2 class="text-3xl md:text-[2.6rem] font-extrabold leading-[1.05] tracking-tightest">Stop guessing.<br>Start counting.</h2>
      <p class="text-white/80 text-lg mt-5 max-w-[40ch]">Set up in two minutes. Your first entry takes ten seconds.</p>
      <div class="flex flex-wrap gap-3 mt-8"><a href="signup.html" class="bz-btn bz-btn-yellow !px-7 !py-3.5 !text-base">Create free account</a><a href="pricing.html" class="bz-btn !bg-white/10 !text-white !border-white/25 !px-7 !py-3.5 !text-base">See pricing</a></div></div>
    <div class="relative h-72 lg:h-full min-h-[320px]" aria-hidden="true">
      <img src="{img('trader_thumbs',500,500)}" alt="" loading="lazy" class="absolute right-[34%] top-[16%] w-44 h-44 md:w-52 md:h-52 rounded-full object-cover ring-8 ring-white/15 shadow-2xl bz-float" style="--r:0deg">
      <img src="{img('apron_phone',400,400)}" alt="" loading="lazy" class="absolute right-[8%] top-[8%] w-28 h-28 rounded-full object-cover ring-[6px] ring-white/15 shadow-2xl bz-float-2" style="--r:0deg">
      <img src="{img('smiling_woman',400,400)}" alt="" loading="lazy" class="absolute right-[14%] bottom-[12%] w-32 h-32 rounded-full object-cover ring-[6px] ring-yellow shadow-2xl bz-float-3" style="--r:0deg">
    </div>
  </div>
</section>
</main>''' + pub_footer() + '''
<script>
(() => {
  const J = {
    trader: { l: "Trader", i: "fa-store", side: [["fa-bag-shopping","Orders"],["fa-boxes-stacked","Inventory"],["fa-file-invoice","Invoices"]], stats: [["Sales this month","₦1.28M"],["Low stock","4 items"],["Owed to you","₦96k"]], list: ["Rice 50kg · 3 left · reorder", "Order for Funke · due Fri", "INV-0042 · Chuks · ₦171,500"] },
    tailor: { l: "Tailor", i: "fa-shirt", side: [["fa-bag-shopping","Orders"],["fa-ruler","Measurements"],["fa-calendar-check","Appointments"],["fa-images","Portfolio"]], stats: [["Orders due this week","6"],["Fittings today","2"],["Clients measured","48"]], list: ["Fitting · Amaka · 2:00pm", "Agbada × 2 · Musa · due Sat", "Aso-ebi × 6 · Grace · ready"] },
    programmer: { l: "Developer", i: "fa-code", side: [["fa-diagram-project","Projects"],["fa-code","Snippets"],["fa-file-invoice","Invoices"],["fa-terminal","Developer tools"],["fa-folder-open","Files"]], stats: [["Hours this week","31.5h"],["Unpaid invoices","₦850k"],["Active projects","3"]], list: ["⏱ Shop API · 1h 20m running", "Deadline · School portal · Mon", "INV-0019 · Nexbyte client · ₦450,000"] },
    salon: { l: "Salon", i: "fa-scissors", side: [["fa-calendar-check","Appointments"],["fa-boxes-stacked","Inventory"],["fa-images","Portfolio"]], stats: [["Bookings today","9"],["Money in today","₦86k"],["Low on","Relaxer"]], list: ["10:00 · Knotless braids · Tolu", "12:30 · Barbing · Emeka", "3:00 · Wig install · Sade"] },
    tutor: { l: "Tutor", i: "fa-chalkboard-user", side: [["fa-user-graduate","Students"],["fa-calendar-check","Appointments"]], stats: [["Present today","14/16"],["Fees owing","₦120k"],["Lessons this week","11"]], list: ["Chidi · JSS2 Maths · owes ₦20k", "Lesson · SS3 Physics · 4pm", "Ada · WAEC prep · fees paid"] },
    transport: { l: "Driver", i: "fa-truck", side: [["fa-route","Trips"]], stats: [["Kept this week","₦142k"],["Trips","23"],["Fuel","₦58k"]], list: ["Onitsha → Awka · ₦12,000", "Delivery · Ikeja · ₦6,500", "Airport run · ₦18,000"] },
  };
  const jt = document.getElementById("jt"), js = document.getElementById("js"), jd = document.getElementById("jd");
  jt.innerHTML = Object.entries(J).map(([k, j], i) => `<button data-j="${k}" class="inline-flex items-center gap-2 rounded-full pl-1.5 pr-4 py-1.5 font-bold text-sm border transition ${i ? "bg-white border-line hover:border-ink" : "bg-ink text-white border-ink"}"><span class="w-8 h-8 rounded-full grid place-items-center ${i ? "bg-paper" : "bg-yellow text-ink"}"><i class="fa-solid ${j.i}"></i></span>${j.l}</button>`).join("");
  function show(k) { const j = J[k];
    jt.querySelectorAll("[data-j]").forEach((b) => { const on = b.dataset.j === k; b.className = `inline-flex items-center gap-2 rounded-full pl-1.5 pr-4 py-1.5 font-bold text-sm border transition ${on ? "bg-ink text-white border-ink" : "bg-white border-line hover:border-ink"}`; b.firstElementChild.className = `w-8 h-8 rounded-full grid place-items-center ${on ? "bg-yellow text-ink" : "bg-paper"}`; });
    const row = (i, t, on) => `<div class="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12px] font-semibold ${on ? "bg-white/10 text-white" : "text-white/60"}"><i class="fa-solid ${i} w-4 text-center ${on ? "text-yellow" : "text-white/35"}"></i><span class="hidden md:inline truncate">${t}</span></div>`;
    js.innerHTML = `<div class="hidden md:block px-2.5 pb-3 text-white font-extrabold">tallyo</div>` + row("fa-house", "Dashboard", 1) + row("fa-book", "Ledger") + `<div class="hidden md:block text-[10px] font-bold uppercase tracking-widest text-white/35 px-2.5 pt-3 pb-1">Your work</div>` + j.side.map(([i, t]) => `<div class="bz-pop">${row(i, t)}</div>`).join("");
    jd.innerHTML = `<div class="bz-pop"><div class="flex items-center gap-3"><span class="w-11 h-11 rounded-full bg-blue text-white grid place-items-center"><i class="fa-solid ${j.i}"></i></span><div><div class="text-xs text-muted font-semibold">Good morning</div><div class="font-extrabold">${j.l} dashboard</div></div></div>
      <div class="grid grid-cols-3 gap-2 md:gap-3 mt-5">${j.stats.map(([l, v], n) => `<div class="rounded-2xl ${n === 0 ? "bg-blue text-white" : "bg-white border border-line"} p-3 md:p-4"><div class="text-[10px] md:text-[11px] font-bold uppercase tracking-wider ${n === 0 ? "text-white/70" : "text-muted"}">${l}</div><div class="text-lg md:text-2xl font-extrabold tracking-tight mt-1">${v}</div></div>`).join("")}</div>
      <div class="rounded-2xl bg-white border border-line mt-3 divide-y divide-line">${j.list.map((t, n) => `<div class="flex items-center gap-3 px-4 py-3 text-sm"><span class="w-8 h-8 rounded-full grid place-items-center text-xs ${n === 0 ? "bg-yellow text-ink" : "bg-paper"}"><i class="fa-solid ${j.side[Math.min(n, j.side.length - 1)][0]}"></i></span><span class="font-semibold truncate">${t}</span></div>`).join("")}</div></div>`; }
  jt.onclick = (e) => { const b = e.target.closest("[data-j]"); if (b) show(b.dataset.j); };
  show("trader");
})();
BZ.api.q("billing:prices", {}, { auth: false }).then((p) => {
  document.getElementById("p-month").textContent = BZ.money(p.pro_monthly.amount / 100);
  document.getElementById("p-year").textContent = BZ.money(p.pro_yearly.amount / 100);
}).catch(() => { document.getElementById("p-month").textContent = "₦3,500"; document.getElementById("p-year").textContent = "₦35,000"; });
</script></body></html>'''
write("_old_index.html", home)
print("ok")
