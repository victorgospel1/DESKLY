from base import *

# ================= HOME =================
TOOLS_MARQUEE = [("fa-file-invoice","Invoices"),("fa-receipt","Receipts"),("fa-file-lines","Quotations"),("fa-chart-line","Business analytics"),("fa-wallet","Expenses"),("fa-pen-nib","AI writer"),("fa-wand-magic-sparkles","Photo enhancer"),("fa-scissors","Background remover"),("fa-file-signature","Contracts"),("fa-qrcode","QR codes"),("fa-link","Link page"),("fa-file-pdf","PDF tools")]
marq = ''.join(f'<span class="flex items-center gap-3 px-7 text-lg md:text-xl font-display font-bold whitespace-nowrap"><i class="fa-solid {i} text-sun"></i>{t}<span class="text-sun/60 ml-7">✦</span></span>' for i,t in TOOLS_MARQUEE)

home = head("BizSuite: invoices, receipts and business analytics", 0) + '<body class="overflow-x-hidden">' + pub_header() + f'''
<main>
<!-- HERO -->
<section class="relative">
  <div class="absolute -top-40 -left-40 w-[520px] h-[520px] bg-sun/30 bz-blob blur-2xl" aria-hidden="true"></div>
  <div class="max-w-6xl mx-auto px-5 pt-10 md:pt-16 pb-20 grid lg:grid-cols-[1.05fr_.95fr] gap-14 items-center relative">
    <div class="bz-load">
      <a href="pricing.html" class="inline-flex items-center gap-2 bg-white border border-line rounded-full pl-1.5 pr-4 py-1.5 text-sm font-medium hover:border-ledger">
        <span class="bg-ledger text-white rounded-full px-2.5 py-0.5 text-xs font-bold">NEW</span>AI photo enhancer for product pictures</a>
      <h1 class="font-display font-extrabold text-[2.7rem] leading-[1.02] md:text-[4.2rem] md:leading-[1] mt-6">Run your business <span class="block text-ledger" data-rotate='["from your phone.","without paperwork.","and see your profit.","and get paid faster."]'>from your phone.</span></h1>
      <p class="mt-6 text-lg text-ink/75 max-w-[50ch] leading-relaxed">Send invoices and receipts in a minute, track every naira in and out, and let the numbers tell you what's working.</p>
      <div class="flex flex-wrap gap-3 mt-8">
        <a href="signup.html" class="bz-btn bz-btn-primary !rounded-full !px-6 !py-3.5 !text-base">Create free account <i class="fa-solid fa-arrow-right text-sm"></i></a>
        <a href="#tools" class="bz-btn bz-btn-ghost !rounded-full !px-6 !py-3.5 !text-base"><i class="fa-solid fa-circle-play text-ledger"></i>See what's inside</a>
      </div>
      <div class="flex items-center gap-3 mt-8 text-sm text-muted">
        <div class="flex -space-x-3">{''.join(f'<img src="{img(k,96,96)}" alt="" class="w-10 h-10 rounded-full border-2 border-paper object-cover" loading="lazy">' for k in ["smiling_woman","trader_thumbs","tailor","laptop_woman"])}</div>
        <span>Free to start. Pay in Naira when you grow.</span>
      </div>
    </div>

    <div class="relative h-[500px] md:h-[580px]">
      <div class="absolute inset-x-6 top-4 bottom-10 bg-ledger rounded-[40px] rotate-3" aria-hidden="true"></div>
      <img src="{img('market_phone',900,1100)}" alt="Market trader checking her phone at her fruit stand" class="bz-clip-in absolute inset-x-6 top-4 bottom-10 w-[calc(100%-3rem)] h-[calc(100%-3.5rem)] object-cover rounded-[32px] -rotate-2 shadow-2xl">
      <!-- floating cards -->
      <div class="absolute -left-2 md:-left-10 top-16 bz-float" style="--r:-4deg"><div class="bg-white rounded-2xl shadow-xl px-4 py-3 flex items-center gap-3 bz-load"><div>
        <span class="w-10 h-10 rounded-full bg-ledger-mint text-ledger grid place-items-center bz-pulse-dot"><i class="fa-solid fa-naira-sign"></i></span></div>
        <div><div class="text-xs text-muted">Payment received</div><div class="font-bold bz-num">₦45,000 <span class="text-ledger text-xs">· Transfer</span></div></div></div></div>
      <div class="absolute -right-2 md:-right-8 top-[42%] bz-float-2" style="--r:5deg"><div class="bg-white rounded-2xl shadow-xl p-4 w-48">
        <div class="flex justify-between text-xs text-muted"><span>Sales this week</span><span class="text-ledger font-bold">+18%</span></div>
        <div class="bz-bars flex items-end gap-1.5 h-16 mt-3">{''.join(f'<i style="height:{h}%;{"background:var(--bz-ledger)" if n==5 else "background:#A9D8C2"}"></i>' for n,h in enumerate([40,62,48,75,58,92,70]))}</div></div></div>
      <div class="absolute left-4 md:left-0 bottom-0 bz-float-3" style="--r:-3deg"><div class="bg-forest text-white rounded-2xl shadow-xl px-4 py-3 relative overflow-hidden">
        <div class="text-xs text-white/70">INV-0042 · Chuks Okafor</div><div class="font-display font-bold text-xl bz-num">₦171,500</div>
        <span class="absolute right-2 top-2 border-2 border-sun text-sun font-display font-extrabold text-xs px-1.5 rounded -rotate-12">PAID</span></div></div>
    </div>
  </div>
</section>

<!-- MARQUEE -->
<section class="bg-forest text-white py-5 -rotate-1 scale-[1.02] shadow-xl" aria-label="Tools included">
  <div class="bz-marquee"><div class="bz-marquee-track">{marq}</div></div>
</section>

<!-- WHO IT'S FOR -->
<section class="max-w-6xl mx-auto px-5 pt-24 pb-10">
  <div class="max-w-2xl" data-reveal="up"><h2 class="font-display font-extrabold text-4xl md:text-5xl leading-[1.05]">Built for the people who keep Nigeria trading.</h2>
  <p class="text-lg text-muted mt-4">Shop owners, tailors, caterers, traders, salons, freelancers. If you sell something, it's for you.</p></div>
  <div class="grid md:grid-cols-3 gap-5 mt-12" data-stagger="140">
    {''.join(f"""<figure data-reveal="{rv}" class="group"><div data-tilt="7" class="relative rounded-[28px] overflow-hidden bz-zoom aspect-[4/5] shadow-lg">
      <img src="{img(k,700,880)}" alt="{alt}" loading="lazy" class="absolute inset-0 w-full h-full object-cover">
      <div class="absolute inset-0 bg-gradient-to-t from-forest/85 via-forest/10 to-transparent"></div>
      <figcaption class="absolute left-5 right-5 bottom-5 text-white bz-tilt-pop"><span class="inline-block bg-sun text-forest text-xs font-bold rounded-full px-2.5 py-1">{tag}</span>
      <div class="font-display font-bold text-2xl mt-2">{title}</div><p class="text-white/80 text-sm mt-1">{sub}</p></figcaption></div></figure>""" for k,alt,tag,title,sub,rv in [
      ("tailor","Tailor smiling at his sewing machine","Fashion","Tailors & designers","Quote the job, take a deposit, send the balance invoice.","up"),
      ("trader_thumbs","Trader at his fruit stand giving a thumbs up","Retail","Market traders","Know your best-selling items and who still owes you.","zoom"),
      ("apron_phone","Food vendor in an apron checking his phone","Food","Food & catering","Receipts on WhatsApp, expenses tracked, profit clear.","up")])}
  </div>
</section>

<!-- BENTO TOOLS -->
<section id="tools" class="max-w-6xl mx-auto px-5 py-20">
  <div class="flex flex-wrap items-end justify-between gap-6" data-reveal="up">
    <h2 class="font-display font-extrabold text-4xl md:text-5xl leading-[1.05] max-w-[18ch]">One account. Every tool your business needs.</h2>
    <p class="text-muted max-w-sm">Your customers, products and business details are shared across every tool, so you only type them once.</p>
  </div>
  <div class="grid md:grid-cols-6 gap-4 mt-12">
    <div data-reveal="left" class="md:col-span-4 rounded-[28px] bg-forest text-white p-7 md:p-9 relative overflow-hidden min-h-[320px]">
      <div class="absolute -right-16 -bottom-16 w-72 h-72 bg-ledger bz-blob opacity-70" aria-hidden="true"></div>
      <div class="relative max-w-sm"><span class="w-12 h-12 rounded-2xl bg-sun text-forest grid place-items-center text-lg"><i class="fa-solid fa-chart-line"></i></span>
        <h3 class="font-display font-bold text-3xl mt-5">Business analytics</h3><p class="text-white/75 mt-2">Sales, expenses, profit, best products, best customers and who owes you. Updated every time you send an invoice.</p></div>
      <div class="absolute right-7 bottom-7 w-60 bg-white text-ink rounded-2xl p-4 shadow-2xl hidden sm:block bz-float-2" style="--r:3deg">
        <div class="text-xs text-muted">Profit, last 7 months</div><div class="font-display font-bold text-2xl bz-num"><span data-count="1284000" data-prefix="₦">₦0</span></div>
        <div class="bz-bars flex items-end gap-1.5 h-20 mt-3">{''.join(f'<i style="height:{h}%"></i>' for h in [35,48,42,60,55,78,95])}</div></div>
    </div>
    <div data-reveal="right" class="md:col-span-2 rounded-[28px] bg-sun p-7 relative overflow-hidden">
      <span class="w-12 h-12 rounded-2xl bg-forest text-sun grid place-items-center text-lg bz-spin-slow"><i class="fa-solid fa-file-invoice"></i></span>
      <h3 class="font-display font-bold text-2xl mt-5">Invoices & receipts</h3><p class="text-forest/80 mt-2">Your logo, your bank details, numbered automatically. Share as PDF on WhatsApp.</p>
      <div class="mt-5 bg-white rounded-xl p-3 text-sm shadow-lg rotate-2"><div class="flex justify-between"><b>RCT-0118</b><span class="bz-chip bz-chip-paid">paid</span></div><div class="flex justify-between text-muted mt-1"><span>Amaka Stores</span><span class="bz-num">₦62,000</span></div></div>
    </div>
    <div data-reveal="up" class="md:col-span-2 rounded-[28px] overflow-hidden relative min-h-[300px] bz-zoom">
      <img src="{img('laptop_woman',700,700)}" alt="Woman writing on a laptop" loading="lazy" class="absolute inset-0 w-full h-full object-cover">
      <div class="absolute inset-0 bg-gradient-to-t from-forest/90 to-transparent"></div>
      <div class="absolute bottom-6 left-6 right-6 text-white"><h3 class="font-display font-bold text-2xl">AI writer</h3><p class="text-white/80 text-sm mt-1">Captions, adverts, product descriptions and WhatsApp broadcasts. Even in Pidgin.</p></div>
    </div>
    <div data-reveal="up" data-delay="120" class="md:col-span-2 rounded-[28px] bg-white border border-line p-7">
      <span class="w-12 h-12 rounded-2xl bg-coral/15 text-coral grid place-items-center text-lg"><i class="fa-solid fa-wand-magic-sparkles"></i></span>
      <h3 class="font-display font-bold text-2xl mt-5">Photo studio</h3><p class="text-muted mt-2">Fix blurry phone photos, remove backgrounds, resize for Instagram and Jiji.</p>
      <div class="flex gap-2 mt-5"><span class="bz-chip">Enhance</span><span class="bz-chip">Remove background</span><span class="bz-chip">Resize</span></div>
    </div>
    <div data-reveal="up" data-delay="240" class="md:col-span-2 rounded-[28px] bg-ledger-mint p-7">
      <span class="w-12 h-12 rounded-2xl bg-ledger text-white grid place-items-center text-lg"><i class="fa-solid fa-file-signature"></i></span>
      <h3 class="font-display font-bold text-2xl mt-5">Contracts that get signed</h3><p class="text-ink/70 mt-2">AI drafts the proposal or agreement. Your client signs on their phone.</p>
    </div>
    <div data-reveal="flip" class="md:col-span-6 rounded-[28px] border border-line bg-white p-6 md:p-7 grid sm:grid-cols-2 lg:grid-cols-4 gap-6" data-stagger="80">
      {''.join(f'<div data-reveal="up" class="flex gap-3"><span class="w-10 h-10 shrink-0 rounded-xl bg-paper text-ledger grid place-items-center bz-wiggle"><i class="fa-solid {i}"></i></span><div><div class="font-semibold">{t}</div><div class="text-sm text-muted">{d}</div></div></div>' for i,t,d in [("fa-file-lines","Quotations","Turn into an invoice in one tap"),("fa-wallet","Expenses","Log spending or import Excel"),("fa-link","Link page","WhatsApp, socials and links"),("fa-qrcode","QR codes & PDF tools","Payments, menus, merge, compress")])}
    </div>
  </div>
</section>

<!-- STEPS -->
<section class="bg-white border-y border-line">
  <div class="max-w-6xl mx-auto px-5 py-20 grid lg:grid-cols-2 gap-14 items-center">
    <div class="relative order-2 lg:order-1" data-reveal="zoom">
      <div class="absolute -inset-4 bg-sun rounded-[40px] -rotate-3" aria-hidden="true"></div>
      <img src="{img('kitchen_phone',900,900)}" alt="Business owner sending an invoice from his phone" loading="lazy" class="relative rounded-[32px] w-full aspect-square object-cover" data-parallax="0.06">
      <div class="absolute -bottom-5 -right-3 bg-white rounded-2xl shadow-xl px-4 py-3 bz-float" style="--r:4deg"><div class="text-xs text-muted">Invoice sent in</div><div class="font-display font-extrabold text-2xl text-ledger"><span data-count="47">0</span> seconds</div></div>
    </div>
    <div class="order-1 lg:order-2">
      <h2 class="font-display font-extrabold text-4xl md:text-5xl leading-[1.05]" data-reveal="up">How the numbers fill themselves in</h2>
      <ol class="mt-10 relative">
        <span class="absolute left-[19px] top-3 bottom-3 w-0.5 bg-line" aria-hidden="true"><span class="bz-draw-y block w-full h-full bg-ledger"></span></span>
        {''.join(f'<li class="relative pl-14 pb-9 last:pb-0" data-reveal="left" data-delay="{i*180}"><span class="absolute left-0 top-0 w-10 h-10 rounded-full bg-ledger text-white font-display font-bold grid place-items-center ring-8 ring-white">{i+1}</span><h3 class="font-display font-bold text-xl">{t}</h3><p class="text-muted mt-1">{d}</p></li>' for i,(t,d) in enumerate([("Send an invoice or receipt","Pick the customer and products you saved once. Totals calculate for you."),("Mark it paid","Record full or part payments by cash, transfer or POS."),("Watch your analytics update","Sales, profit, top products and who owes you, with no spreadsheet.")]))}
      </ol>
    </div>
  </div>
</section>

<!-- STATS -->
<section class="max-w-6xl mx-auto px-5 py-20">
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4" data-stagger="110">
    {''.join(f'<div data-reveal="zoom" class="rounded-[24px] {bg} p-6"><div class="font-display font-extrabold text-4xl md:text-5xl bz-num"><span data-count="{n}" data-prefix="{pre}" data-suffix="{suf}">0</span></div><div class="mt-2 {tc}">{l}</div></div>' for n,pre,suf,l,bg,tc in [
      (10,"","+","tools in one account","bg-ledger text-white","text-white/80"),(0,"₦","","to get started","bg-sun text-forest","text-forest/75"),(60,"","s","to send an invoice","bg-white border border-line","text-muted"),(24,"","/7","on any phone browser","bg-forest text-white","text-white/75")])}
  </div>
</section>

<!-- CTA -->
<section class="max-w-6xl mx-auto px-5">
  <div class="relative rounded-[36px] overflow-hidden min-h-[420px] flex items-end" data-reveal="blur">
    <img src="{img('yellow_door',1600,900)}" alt="" loading="lazy" class="absolute inset-0 w-full h-[130%] object-cover -top-[15%]" data-parallax="0.12">
    <div class="absolute inset-0 bg-gradient-to-r from-forest via-forest/80 to-forest/10"></div>
    <div class="relative p-8 md:p-14 max-w-xl text-white">
      <h2 class="font-display font-extrabold text-4xl md:text-5xl leading-[1.05]">Start free. Upgrade when it pays for itself.</h2>
      <p class="mt-4 text-white/80 text-lg">20 documents a month and 30 days of analytics on the free plan. Pro removes the limits.</p>
      <div class="flex flex-wrap gap-3 mt-8"><a href="signup.html" class="bz-btn !bg-sun !text-forest !rounded-full !px-6 !py-3.5 !text-base">Create free account</a><a href="pricing.html" class="bz-btn !bg-white/10 !text-white !border-white/30 !rounded-full !px-6 !py-3.5 !text-base">See pricing</a></div>
    </div>
  </div>
</section>

<!-- FAQ -->
<section class="max-w-3xl mx-auto px-5 py-24">
  <h2 class="font-display font-extrabold text-4xl text-center" data-reveal="up">Questions</h2>
  <div class="mt-10 space-y-3" data-stagger="70">
    {''.join(f'<details data-reveal="up" class="group bg-white border border-line rounded-2xl px-5 py-4 open:shadow-lg transition-shadow"><summary class="font-semibold cursor-pointer list-none flex justify-between gap-4 items-center">{q}<span class="w-8 h-8 shrink-0 rounded-full bg-ledger-mint text-ledger grid place-items-center group-open:rotate-45 group-open:bg-ledger group-open:text-white transition-all"><i class="fa-solid fa-plus text-sm"></i></span></summary><p class="text-muted mt-3 leading-relaxed">{a}</p></details>' for q,a in [
      ("Do I need an accountant to use this?","No. You record sales and expenses as they happen and the reports are built for you in plain language."),
      ("Can I use it on my phone?","Yes. Every tool works in your phone's browser, and pages are kept light for slow networks."),
      ("How do I pay for Pro?","With card, bank transfer or USSD through Paystack, in Naira."),
      ("What are credits?","AI writing and AI photo editing use credits after your free daily uses. Pro includes credits every month, and you can top up anytime."),
      ("Is my business data private?","Yes. Only you can see your records. We never sell your data.")])}
  </div>
</section>
</main>''' + pub_footer() + '</body></html>'
write("index.html", home)

# ================= AUTH SHELL =================
def auth_shell(title, inner, script, photo="smiling_woman", quote="Every invoice you send becomes a line in your sales report."):
    return head(title, 0) + f'''<body class="min-h-screen grid lg:grid-cols-2 overflow-x-hidden">
<div class="flex flex-col px-5 py-8 md:px-12">
  <a href="index.html" class="flex items-center gap-2.5 bz-wiggle w-fit"><span class="w-9 h-9 rounded-xl text-white grid place-items-center" style="background:#2D5BFF"><i class="fa-solid fa-bolt text-sun"></i></span><span class="font-display font-extrabold text-xl" data-app-name></span></a>
  <div class="flex-1 flex items-center"><div class="w-full max-w-sm mx-auto py-10 bz-load">{inner}</div></div>
</div>
<div class="hidden lg:block relative p-4">
  <div class="relative h-full rounded-[32px] overflow-hidden">
    <img src="{img(photo,1000,1300)}" alt="" class="bz-clip-in absolute inset-0 w-full h-full object-cover">
    <div class="absolute inset-0 bg-gradient-to-t from-forest/90 via-forest/20 to-transparent"></div>
    <div class="absolute top-10 right-10 bz-float" style="--r:4deg"><div class="bg-white rounded-2xl shadow-xl px-4 py-3 flex items-center gap-3"><span class="w-10 h-10 rounded-full bg-ledger-mint text-ledger grid place-items-center"><i class="fa-solid fa-check"></i></span><div><div class="text-xs text-muted">Invoice paid</div><div class="font-bold">₦85,000</div></div></div></div>
    <div class="absolute left-10 right-10 bottom-10 text-white bz-load"><p class="font-display font-bold text-3xl leading-snug max-w-[22ch]">{quote}</p>
      <p class="mt-3 text-white/75">Invoices, receipts, expenses and analytics in one place, priced in Naira.</p></div>
  </div>
</div>
<script>{script}</script></body></html>'''

login = auth_shell("Log in", '''
  <h1 class="font-display font-extrabold text-4xl">Welcome back</h1>
  <p class="text-muted mt-2">New here? <a href="signup.html" class="text-ledger font-semibold hover:underline">Create a free account</a></p>
  <form id="f" class="mt-8 space-y-4">
    <div><label class="bz-label" for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" class="bz-input !py-3" required></div>
    <div><div class="flex justify-between"><label class="bz-label" for="pw">Password</label><a href="forgot.html" class="text-sm text-ledger hover:underline">Forgot password?</a></div>
    <input id="pw" name="password" type="password" autocomplete="current-password" class="bz-input !py-3" required></div>
    <button class="bz-btn bz-btn-primary w-full !py-3.5 !rounded-full !text-base" data-busy="Logging in…">Log in</button>
  </form>''', '''
if (BZ.Token.get()) location.href = "app/dashboard.html";
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const f = e.target;
  BZ.busy(f.querySelector("button"), async () => {
    const r = await BZ.api.a("auth:login", BZ.formData(f), { auth: false });
    BZ.Token.set(r.token);
    const next = BZ.param("next");
    location.href = next && /^(app|admin)\\//.test(next) ? next : "app/dashboard.html";
  });
};''', photo="market_phone", quote="Good to see you again. Your numbers are waiting.")
write("login.html", login)

signup = auth_shell("Create account", '''
  <h1 class="font-display font-extrabold text-4xl">Start free today</h1>
  <p class="text-muted mt-2">Already have an account? <a href="login.html" class="text-ledger font-semibold hover:underline">Log in</a></p>
  <form id="f" class="mt-8 space-y-4">
    <div class="grid grid-cols-2 gap-3"><div><label class="bz-label" for="name">Your name</label><input id="name" name="name" autocomplete="name" class="bz-input !py-3" required></div>
    <div><label class="bz-label" for="biz">Business name</label><input id="biz" name="businessName" autocomplete="organization" class="bz-input !py-3" placeholder="Adaeze Fabrics"></div></div>
    <div><label class="bz-label" for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" class="bz-input !py-3" required></div>
    <div><label class="bz-label" for="pw">Password</label><input id="pw" name="password" type="password" autocomplete="new-password" minlength="8" class="bz-input !py-3" required><p class="bz-help">At least 8 characters.</p></div>
    <button class="bz-btn bz-btn-primary w-full !py-3.5 !rounded-full !text-base" data-busy="Creating account…">Create account</button>
    <p class="text-xs text-muted">By creating an account you agree to the <a href="legal.html" class="underline">terms and privacy policy</a>.</p>
  </form>''', '''
if (BZ.Token.get()) location.href = "app/dashboard.html";
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const f = e.target;
  BZ.busy(f.querySelector("button"), async () => {
    const r = await BZ.api.a("auth:signup", BZ.formData(f), { auth: false });
    BZ.Token.set(r.token); location.href = "app/dashboard.html?welcome=1";
  });
};''', photo="tailor", quote="Join the business owners who know exactly where their money goes.")
write("signup.html", signup)

forgot = auth_shell("Reset password", '''
  <h1 class="font-display font-extrabold text-4xl">Reset your password</h1>
  <p class="text-muted mt-2">Enter your account email and we'll send you a reset link.</p>
  <form id="f" class="mt-8 space-y-4">
    <div><label class="bz-label" for="email">Email</label><input id="email" name="email" type="email" class="bz-input !py-3" required></div>
    <button class="bz-btn bz-btn-primary w-full !py-3.5 !rounded-full" data-busy="Sending…">Send reset link</button>
  </form>
  <p id="done" hidden class="mt-6 p-4 rounded-2xl bg-ledger-mint text-ledger-deep bz-pop">If that email has an account, a reset link is on its way. Check your inbox and spam folder.</p>
  <a href="login.html" class="inline-block mt-6 text-ledger font-semibold">Back to log in</a>''', '''
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const f = e.target;
  BZ.busy(f.querySelector("button"), async () => { await BZ.api.a("auth:requestReset", BZ.formData(f), { auth: false }); f.hidden = true; document.getElementById("done").hidden = false; });
};''', photo="laptop_woman", quote="Locked out? It happens. You'll be back in a minute.")
write("forgot.html", forgot)

reset = auth_shell("Set new password", '''
  <h1 class="font-display font-extrabold text-4xl">Set a new password</h1>
  <form id="f" class="mt-8 space-y-4">
    <div><label class="bz-label" for="pw">New password</label><input id="pw" name="password" type="password" minlength="8" autocomplete="new-password" class="bz-input !py-3" required></div>
    <button class="bz-btn bz-btn-primary w-full !py-3.5 !rounded-full" data-busy="Saving…">Save password</button>
  </form>''', '''
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const f = e.target;
  BZ.busy(f.querySelector("button"), async () => {
    await BZ.api.a("auth:resetPassword", { token: BZ.param("t") || "", password: f.password.value }, { auth: false });
    BZ.toast("Password saved. Log in with your new password."); setTimeout(() => location.href = "login.html", 1200);
  });
};''', photo="laptop_woman", quote="Pick something strong. Your business records are behind it.")
write("reset.html", reset)

# ================= ABOUT =================
about = head("About", 0) + '<body class="overflow-x-hidden">' + pub_header() + f'''
<main>
  <section class="max-w-6xl mx-auto px-5 pt-14 grid lg:grid-cols-2 gap-12 items-center">
    <div class="bz-load"><span class="inline-block bg-sun text-forest text-sm font-bold rounded-full px-3 py-1">About us</span>
      <h1 class="font-display font-extrabold text-5xl md:text-6xl leading-[1.02] mt-5">Built for the way Nigerian businesses actually work.</h1>
      <p class="text-lg text-ink/75 mt-6 max-w-[50ch] leading-relaxed">Most small businesses run on WhatsApp chats, paper receipts and memory. That works until you need to know who still owes you, which product actually makes money, or whether this month beat the last.</p></div>
    <div class="grid grid-cols-2 gap-4">
      <img src="{img('trader_thumbs',600,800)}" alt="Trader giving a thumbs up" class="rounded-[28px] aspect-[3/4] object-cover mt-10" data-reveal="up" data-parallax="0.05">
      <img src="{img('team_laptop',600,800)}" alt="Team looking at a laptop together" class="rounded-[28px] aspect-[3/4] object-cover" data-reveal="up" data-delay="150" data-parallax="-0.05">
    </div>
  </section>
  <section class="max-w-6xl mx-auto px-5 py-24 grid md:grid-cols-3 gap-5" data-stagger="130">
    {''.join(f'<div data-reveal="flip" class="rounded-[28px] {bg} p-8"><span class="w-12 h-12 rounded-2xl {ib} grid place-items-center text-lg"><i class="fa-solid {i}"></i></span><h2 class="font-display font-bold text-2xl mt-5">{t}</h2><p class="mt-2 {tc}">{d}</p></div>' for i,t,d,bg,ib,tc in [
      ("fa-mobile-screen","Made for phones","Every tool works in a phone browser and stays light for slow networks.","bg-white border border-line","bg-ledger-mint text-ledger","text-muted"),
      ("fa-naira-sign","Priced in Naira","Start free. Pay with card, transfer or USSD when you're ready.","bg-sun","bg-forest text-sun","text-forest/80"),
      ("fa-link","Everything connected","Send an invoice and your sales report updates on its own.","bg-forest text-white","bg-sun text-forest","text-white/75")])}
  </section>
  <section class="max-w-3xl mx-auto px-5 text-center" data-reveal="zoom"><h2 class="font-display font-extrabold text-4xl">Ready to see your numbers?</h2><a href="signup.html" class="bz-btn bz-btn-primary !rounded-full !px-6 !py-3.5 mt-8">Create free account</a></section>
</main>''' + pub_footer() + '</body></html>'
write("about.html", about)

# ================= PRICING =================
pricing = head("Pricing", 0) + '<body class="overflow-x-hidden">' + pub_header() + '''
<main class="max-w-6xl mx-auto px-5 pt-14 pb-10 relative">
  <div class="absolute right-0 top-10 w-72 h-72 bg-sun/40 bz-blob blur-2xl -z-10" aria-hidden="true"></div>
  <div class="text-center bz-load"><h1 class="font-display font-extrabold text-5xl md:text-6xl">Simple pricing, in Naira</h1>
  <p class="text-muted text-lg mt-4 max-w-[56ch] mx-auto">Start on the free plan. Pay with card, transfer or USSD when you need more.</p></div>
  <div class="grid md:grid-cols-2 gap-6 mt-14 max-w-4xl mx-auto">
    <div class="bz-panel !rounded-[28px] p-8" data-reveal="left">
      <h2 class="font-display font-bold text-2xl">Free</h2><div class="font-display font-extrabold text-5xl mt-3 bz-num">₦0</div><div class="text-muted">forever</div>
      <ul class="mt-7 space-y-3 text-[15px]">''' + ''.join(f'<li class="flex gap-3"><i class="fa-solid fa-circle-check text-ledger mt-1"></i>{x}</li>' for x in ["20 invoices, receipts or quotations a month","Analytics for the last 30 days","3 AI writer uses a day","2 free AI photo edits a day","3 spreadsheets, 200 rows each","Link page with 5 links","PDF tools, QR codes, resize and compress: unlimited"]) + '''</ul>
      <a href="signup.html" class="bz-btn bz-btn-ghost w-full mt-8 !rounded-full !py-3">Create free account</a>
    </div>
    <div class="rounded-[28px] p-8 bg-forest text-white relative overflow-hidden" data-reveal="right">
      <div class="absolute -right-20 -top-20 w-64 h-64 bg-ledger bz-blob" aria-hidden="true"></div>
      <span class="absolute top-6 right-6 bg-sun text-forest text-xs font-bold rounded-full px-3 py-1 bz-float">Most popular</span>
      <div class="relative"><h2 class="font-display font-bold text-2xl">Pro</h2>
      <div class="font-display font-extrabold text-5xl mt-3 bz-num" id="p-month">…</div><div class="text-white/70">per month, or <span id="p-year" class="bz-num">…</span> a year</div>
      <ul class="mt-7 space-y-3 text-[15px]">''' + ''.join(f'<li class="flex gap-3"><i class="fa-solid fa-circle-check text-sun mt-1"></i>{x}</li>' for x in ["Unlimited invoices, receipts and quotations","Full analytics history, reports and exports","AI business insights","300 credits every month for AI and photo tools","Unlimited spreadsheets, 2,000 rows each","Batch photo editing","Link page with up to 30 links"]) + '''</ul>
      <a href="app/billing.html" class="bz-btn w-full mt-8 !bg-sun !text-forest !rounded-full !py-3">Upgrade to Pro</a></div>
    </div>
  </div>
  <div class="mt-20 max-w-4xl mx-auto" data-reveal="up">
    <h2 class="font-display font-bold text-3xl">Credit top-ups</h2>
    <p class="text-muted mt-2">For extra AI writing and photo editing. Credits never expire.</p>
    <div class="bz-panel mt-5 bz-scroll-x !rounded-[20px]"><table class="bz-table"><thead><tr><th>Use</th><th>Cost</th></tr></thead><tbody>
      <tr><td>AI writer, AI insights, contract drafting</td><td>1 credit</td></tr>
      <tr><td>Enhance, upscale or remove background</td><td>2 credits per image</td></tr>
      <tr><td>100 credits</td><td class="bz-num" id="c-100p">…</td></tr>
      <tr><td>500 credits</td><td class="bz-num" id="c-500p">…</td></tr>
    </tbody></table></div>
  </div>
</main>''' + pub_footer() + '''
<script>
BZ.api.q("billing:prices", {}, { auth: false }).then((p) => {
  const n = (k) => BZ.money(p[k].amount / 100);
  document.getElementById("p-month").textContent = n("pro_monthly");
  document.getElementById("p-year").textContent = n("pro_yearly");
  document.getElementById("c-100p").textContent = n("credits_100");
  document.getElementById("c-500p").textContent = n("credits_500");
}).catch(() => {});
</script></body></html>'''
write("pricing.html", pricing)

# ================= CONTACT =================
contact = head("Contact", 0) + '<body class="overflow-x-hidden">' + pub_header() + f'''
<main class="max-w-6xl mx-auto px-5 pt-14 grid lg:grid-cols-2 gap-12 items-start">
  <div class="bz-load"><h1 class="font-display font-extrabold text-5xl md:text-6xl">Let's talk</h1>
    <p class="text-muted text-lg mt-4 max-w-[44ch]">Questions about your account, payments or a tool? Send a message and we'll reply by email, usually within a day.</p>
    <p class="mt-6 font-semibold"><i class="fa-regular fa-envelope mr-2 text-ledger"></i><a id="sup-mail" class="hover:underline"></a></p>
    <div class="relative mt-10 hidden lg:block"><div class="absolute -inset-3 bg-sun rounded-[36px] rotate-2"></div><img src="{img('apron_phone',800,600)}" alt="" class="relative rounded-[30px] aspect-[4/3] object-cover w-full"></div>
  </div>
  <form id="f" class="bz-panel !rounded-[28px] p-7 md:p-9 space-y-4 shadow-xl" data-reveal="right">
    <div><label class="bz-label" for="n">Your name</label><input id="n" name="name" class="bz-input !py-3" required></div>
    <div><label class="bz-label" for="e">Email</label><input id="e" name="email" type="email" class="bz-input !py-3" required></div>
    <div><label class="bz-label" for="m">Message</label><textarea id="m" name="message" class="bz-input" rows="6" required></textarea></div>
    <button class="bz-btn bz-btn-primary w-full !rounded-full !py-3.5" data-busy="Sending…">Send message</button>
  </form>
</main>''' + pub_footer() + '''
<script>
const mail = BZ.CFG.SUPPORT_EMAIL; const a = document.getElementById("sup-mail"); a.textContent = mail; a.href = "mailto:" + mail;
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const f = e.target;
  BZ.busy(f.querySelector("button"), async () => { await BZ.api.m("support:submit", BZ.formData(f), { silent: true }); f.reset(); BZ.toast("Message sent. We'll reply by email."); }); };
</script></body></html>'''
write("contact.html", contact)
print("v2 ok")
