from base import *

def auth_shell(title, inner, script, photo="", quote=""):
    alt = ("Don't have an account?", "signup.html", "Sign up") if title != "Create account" else ("Already on Tallyo?", "login.html", "Log in")
    q = quote.split(". ", 1)
    qh = f'{q[0]}.<br><span style="color:rgba(255,255,255,.55)">{q[1]}</span>' if len(q) > 1 else quote
    cards = "".join(f'<div style="position:absolute;left:50%;top:50%;width:190px;height:240px;margin:-120px 0 0 -95px;border-radius:20px;overflow:hidden;background:#2B2B33 url({img(ph, 500)}) center/cover;transform:translate({x}px,{y}px) rotate({r}deg);box-shadow:0 30px 50px -24px rgba(0,0,0,.55)"><div style="position:absolute;left:8px;right:8px;bottom:8px;display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:13px;background:{bg};color:{fg};font-size:11px"><span>{k}</span><b style="font:600 15px Inter Tight;letter-spacing:-.03em;color:{vc}">{v}</b></div></div>'
        for x, y, r, ph, k, v, bg, fg, vc in [(-130, 24, -12, "tailor_m1", "Orders due", "6", "rgba(255,255,255,.95)", "#0E0E10", "#0E0E10"),
                                              (130, 24, 12, "braids", "Owed to you", "₦95k", "rgba(255,255,255,.95)", "#0E0E10", "#0E0E10"),
                                              (0, 0, 0, photo or "market_orange", "Profit · October", "₦872k", "#0E0E10", "rgba(255,255,255,.7)", "#DDFF4A")])
    return head(title, 0) + f'''<body class="ty">
<div class="ty-auth">
  <div class="ty-auth-l">
    <header class="flex items-center justify-between gap-3"><a href="index.html" aria-label="Tallyo home">{logo(20)}</a>
      <div class="flex items-center gap-3 text-sm"><span class="hidden sm:inline text-muted">{alt[0]}</span><a href="{alt[1]}" class="ty-btn ty-btn-line ty-btn-sm">{alt[2]}</a></div></header>
    <main class="ty-auth-form bz-load">{inner}</main>
    <div class="flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-muted"><span><i class="fa-solid fa-lock mr-1.5"></i>Your data stays private</span><span><i class="fa-solid fa-mobile-screen mr-1.5"></i>Works on any phone</span><span><i class="fa-solid fa-gift mr-1.5"></i>Free plan forever</span></div>
  </div>
  <aside class="ty-auth-r" aria-hidden="true">
    <div class="absolute inset-0" style="background:radial-gradient(60% 50% at 80% 10%,rgba(255,255,255,.18),transparent 60%)"></div>
    <div class="relative h-full flex flex-col p-12">
      <div class="ty-eyebrow !text-white/70">Tallyo</div>
      <h2 class="ty-h2 !text-white mt-5 max-w-[14ch]" style="font-size:clamp(2.4rem,3.6vw,3.6rem)">{qh}</h2>
      <div class="relative flex-1 min-h-[300px]"><span class="ty-at lime" style="left:14%;top:12%;--rot:-6deg">@you</span><span class="ty-at orange r slow" style="right:12%;top:20%;--rot:6deg">@tally ai</span>{cards}</div>
    </div>
  </aside>
</div>
<script>
document.querySelectorAll('input[type=password]').forEach((i) => {{ const w = document.createElement('div'); w.className = 'relative'; i.parentNode.insertBefore(w, i); w.appendChild(i); i.classList.add('!pr-11');
  const b = document.createElement('button'); b.type = 'button'; b.className = 'absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full text-muted hover:text-ink hover:bg-paper grid place-items-center'; b.setAttribute('aria-label', 'Show password'); b.innerHTML = '<i class="fa-regular fa-eye"></i>';
  b.onclick = () => {{ const show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.innerHTML = `<i class="fa-regular fa-eye${{show ? '-slash' : ''}}"></i>`; }}; w.appendChild(b); }});
{script}</script></body></html>'''

login = auth_shell("Log in", '''
  <div><h1 class="ty-h2" style="font-size:clamp(2.2rem,4vw,2.9rem)">Welcome back</h1>
  <p class="text-muted mt-3">Log in to your Tallyo workspace.</p></div>
  <form id="f" class="mt-7 space-y-4">
    <div><label class="bz-label" for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" class="bz-input !py-3" required></div>
    <div><div class="flex justify-between"><label class="bz-label" for="pw">Password</label><a href="forgot.html" class="text-sm text-blue font-semibold hover:underline">Forgot?</a></div>
    <input id="pw" name="password" type="password" autocomplete="current-password" class="bz-input !py-3" required></div>
    <button class="bz-btn bz-btn-primary w-full !py-3.5 !text-base" data-busy="Logging in…">Log in</button>
  </form>''', '''
if (BZ.Token.get()) location.href = "app/dashboard.html";
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const f = e.target;
  BZ.busy(f.querySelector("button"), async () => {
    const r = await BZ.api.a("auth:login", BZ.formData(f), { auth: false });
    BZ.Token.set(r.token);
    const next = BZ.param("next");
    location.href = next && /^(app|admin)\\//.test(next) ? next : "app/dashboard.html";
  });
};''', "market_phone", "Good to see you. Your numbers are waiting.")
write("login.html", login)

signup = auth_shell("Create account", '''
  <div><h1 class="ty-h2" style="font-size:clamp(2.2rem,4vw,2.9rem)">Create your workspace</h1>
  <p class="text-muted mt-3">Free forever. Set up for your job in a minute.</p></div>
  <form id="f" class="mt-7 space-y-4">
    <div><label class="bz-label" for="name">Your name</label><input id="name" name="name" autocomplete="name" class="bz-input !py-3" required></div>
    <div><label class="bz-label" for="biz">Business name</label><input id="biz" name="businessName" autocomplete="organization" class="bz-input !py-3" placeholder="e.g. Adaeze Fabrics"></div>
    <div><label class="bz-label" for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" class="bz-input !py-3" required></div>
    <div><label class="bz-label" for="pw">Password</label><input id="pw" name="password" type="password" autocomplete="new-password" minlength="8" class="bz-input !py-3" required><p class="bz-help">At least 8 characters.</p></div>
    <button class="bz-btn bz-btn-primary w-full !py-3.5 !text-base" data-busy="Creating account…">Create workspace <i class="fa-solid fa-arrow-right"></i></button>
    <div class="flex items-center gap-2 justify-center text-xs text-muted font-semibold"><span class="w-5 h-5 rounded-full bg-ink text-lime grid place-items-center text-[10px]">1</span>Account<i class="fa-solid fa-chevron-right text-[8px]"></i><span class="w-5 h-5 rounded-full bg-paper grid place-items-center text-[10px]">2</span>Pick what you do<i class="fa-solid fa-chevron-right text-[8px]"></i><span class="w-5 h-5 rounded-full bg-paper grid place-items-center text-[10px]">3</span>Done</div>
    <p class="text-xs text-muted">By continuing you agree to the <a href="legal.html" class="underline">terms and privacy policy</a>.</p>
  </form>''', '''
if (BZ.Token.get()) location.href = "app/dashboard.html";
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const f = e.target;
  BZ.busy(f.querySelector("button"), async () => {
    const r = await BZ.api.a("auth:signup", BZ.formData(f), { auth: false });
    BZ.Token.set(r.token); location.href = "app/dashboard.html?welcome=1";
  });
};''', "tailor", "Two minutes to set up. Ten seconds per entry.")
write("signup.html", signup)

forgot = auth_shell("Reset password", '''
  <h1 class="ty-h2" style="font-size:clamp(2.2rem,4vw,2.9rem)">Reset password</h1>
  <p class="text-muted mt-2">Enter your email and we'll send a reset link.</p>
  <form id="f" class="mt-7 space-y-4">
    <div><label class="bz-label" for="email">Email</label><input id="email" name="email" type="email" class="bz-input !py-3" required></div>
    <button class="bz-btn bz-btn-primary w-full !py-3.5" data-busy="Sending…">Send reset link</button>
  </form>
  <p id="done" hidden class="mt-6 p-4 rounded-2xl bg-blue-soft text-blue-deep font-semibold">If that email has an account, a reset link is on its way. Check spam too.</p>
  <a href="login.html" class="inline-block mt-6 text-blue font-bold">Back to log in</a>''', '''
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const f = e.target;
  BZ.busy(f.querySelector("button"), async () => { await BZ.api.a("auth:requestReset", BZ.formData(f), { auth: false }); f.hidden = true; document.getElementById("done").hidden = false; });
};''', "laptop_woman", "Locked out? You'll be back in a minute.")
write("forgot.html", forgot)

reset = auth_shell("New password", '''
  <h1 class="ty-h2" style="font-size:clamp(2.2rem,4vw,2.9rem)">Set a new password</h1>
  <form id="f" class="mt-7 space-y-4">
    <div><label class="bz-label" for="pw">New password</label><input id="pw" name="password" type="password" minlength="8" autocomplete="new-password" class="bz-input !py-3" required></div>
    <button class="bz-btn bz-btn-primary w-full !py-3.5" data-busy="Saving…">Save password</button>
  </form>''', '''
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const f = e.target;
  BZ.busy(f.querySelector("button"), async () => {
    await BZ.api.a("auth:resetPassword", { token: BZ.param("t") || "", password: f.password.value }, { auth: false });
    BZ.toast("Password saved. Log in with your new password."); setTimeout(() => location.href = "login.html", 1200);
  });
};''', "laptop_woman", "Pick something strong. Your records are behind it.")
write("reset.html", reset)

pricing = head("Pricing", 0) + '<body class="ty">' + pub_header() + f'''
<main>
  <section class="ty-wrap pr-hero">
    <div class="pr-hero-l bz-load"><div class="ty-eyebrow">Pricing</div><h1 class="ty-h1 mt-4">Simple,<br><span class="ty-fade">in Naira.</span></h1>
      <p class="ty-p mt-5">Start free, with no card. Upgrade when Tallyo starts paying for itself.</p>
      <div class="flex flex-wrap gap-2 mt-7"><a href="signup.html" class="ty-btn ty-btn-ink">Start free <i class="fa-solid fa-arrow-right"></i></a><a href="#compare" class="ty-btn ty-btn-line">Compare plans</a></div></div>
    <div class="pr-collage" aria-hidden="true">
      <figure class="pr-ph a" style="background-image:url({img("market_phone", 700)})"></figure>
      <figure class="pr-ph b" style="background-image:url({img("tailor_station", 600)})"></figure>
      <figure class="pr-ph c" style="background-image:url({img("smiling_woman", 600)})"></figure>
      <span class="pr-float f1"><b>₦0</b>to start</span>
      <span class="pr-float f2"><i class="fa-solid fa-bolt"></i>Pro from <b class="bz-num" data-pm>₦3,500</b>/month</span>
    </div>
  </section>

  <section class="ty-wrap pr-plans">
    <article class="pr-card" data-reveal="up">
      <div class="pr-img" style="background-image:url({img("trader_thumbs", 900)})"><span>For getting started</span></div>
      <div class="pr-body"><div class="pr-name">Free</div><div class="pr-price">₦0</div><div class="pr-per">forever</div>
        <ul class="pr-list">''' + "".join(f'<li><i class="fa-solid fa-check"></i>{x}</li>' for x in ['Every section for your job', 'Tasks, notes &amp; docs, goals and expense reports', 'Unlimited ledger entries, orders and clients', 'Dashboard and AI see your last 30 days', '250 MB of files &amp; folders', '3 spreadsheets, 200 rows each', '20 receipt photos a month', '3 AI questions and 2 AI receipt reads a day', 'Calculators, QR codes, PDF tools, quick links', 'Occasional ads']) + f'''</ul>
        <a href="signup.html" class="ty-btn ty-btn-ink w-full mt-8">Create free account</a></div>
    </article>
    <article class="pr-card pro" data-reveal="up" data-delay="120">
      <div class="pr-img" style="background-image:url({img("orange_blazer", 900)})"><span>For growing businesses</span><em>Best value yearly</em></div>
      <div class="pr-body"><div class="pr-name">Pro</div><div class="pr-price bz-num" id="p-month">₦3,500</div><div class="pr-per">per month, or <b id="p-year" class="bz-num">₦35,000</b> a year</div>
        <ul class="pr-list">''' + "".join(f'<li><i class="fa-solid fa-check"></i>{x}</li>' for x in ['Everything in Free', 'Your full history on the dashboard and in the AI', '10 GB of files, uploads up to 200 MB', 'Unlimited spreadsheets, 2,000 rows each', 'Unlimited receipt photos', '300 AI credits every month', 'No ads']) + f'''</ul>
        <a href="app/billing.html?buy=pro_monthly" class="ty-btn pr-gopro w-full mt-8">Go Pro <i class="fa-solid fa-arrow-right"></i></a></div>
    </article>
  </section>

  <section class="ty-wrap pr-sec" data-reveal="up">
    <div class="ty-eyebrow">Built for your work</div><h2 class="ty-h2 mt-3">One price.<span class="ty-fade"> Every kind of work.</span></h2>
    <div class="pr-jobs">''' + "".join(f'<figure class="pr-job"><div style="background-image:url({img(k, 600)})"></div><figcaption><b>{t}</b><small>{d}</small></figcaption></figure>' for k, t, d in [('market_phone', 'Traders', 'Sales, stock and who owes you'), ('tailor', 'Tailors', 'Orders, measurements and deposits'), ('chef_w1', 'Food vendors', 'Daily sales and what to restock'), ('barber2', 'Barbers &amp; salons', 'Bookings, clients and takings'), ('laptop_bench', 'Freelancers', 'Invoices, quotes and payments'), ('teacher', 'Tutors', 'Students, lessons and fees')]) + f'''</div>
  </section>

  <section class="ty-wrap pr-sec" id="compare" data-reveal="up">
    <div class="ty-eyebrow">Compare</div><h2 class="ty-h2 mt-3">Free or Pro<span class="ty-fade">, side by side.</span></h2>
    <div class="pr-cmp"><div class="pr-row pr-head"><span></span><b>Free</b><b class="pro">Pro</b></div>''' + "".join(f'<div class="pr-row"><span>{a}</span><b>{f}</b><b class="pro">{p}</b></div>' for a, f, p in [('Ledger, orders and clients', 'Unlimited', 'Unlimited'), ('History on dashboard and AI', 'Last 30 days', 'Everything'), ('Files &amp; folders', '250 MB', '10 GB'), ('Spreadsheets', '3 × 200 rows', 'Unlimited × 2,000 rows'), ('Receipt photos', '20 a month', 'Unlimited'), ('Tally AI', '3 questions a day', '300 credits a month'), ('AI receipt reading', '2 a day', 'Included in credits'), ('Teams', '1 team, 5 people', '10 teams, 50 people each'), ('Ads', 'Occasional', 'None')]) + f'''</div>
  </section>

  <section class="ty-wrap pr-sec" data-reveal="up">
    <div class="ty-eyebrow">Credit top-ups</div><h2 class="ty-h2 mt-3">Need more AI?<span class="ty-fade"> Top up.</span></h2>
    <p class="ty-p mt-4">For extra AI questions and receipt reading, on Free or Pro. Credits never expire.</p>
    <div class="pr-credits">
      <div class="pr-cr"><i class="fa-solid fa-wand-magic-sparkles"></i><b>1 credit</b><span>One question to Tally AI</span></div>
      <div class="pr-cr"><i class="fa-solid fa-receipt"></i><b>2 credits</b><span>One receipt read by AI</span></div>
      <div class="pr-cr buy"><small>100 credits</small><b class="bz-num" id="c1">…</b><a href="app/billing.html?buy=credits_100">Buy</a></div>
      <div class="pr-cr buy"><small>500 credits</small><b class="bz-num" id="c5">…</b><a href="app/billing.html?buy=credits_500">Buy</a></div>
    </div>
  </section>

  <section class="ty-wrap pr-sec" data-reveal="up">
    <div class="pr-cta" style="background-image:linear-gradient(90deg, rgba(14,14,16,.9) 0%, rgba(14,14,16,.6) 55%, rgba(14,14,16,.15) 100%), url({img("team_laptop", 1600)})">
      <div><h2 class="ty-h2 !text-white">Your records,<br><span style="color:#DDFF4A">sorted today.</span></h2><p>Create a free account in a minute. No card needed.</p>
        <a href="signup.html" class="ty-btn ty-btn-white mt-6">Start free <i class="fa-solid fa-arrow-right"></i></a></div>
    </div>
  </section>
</main>''' + pub_footer() + '''
<script>
BZ.api.q("billing:prices", {}, { auth: false }).then((p) => { const n = (k) => BZ.money(p[k].amount / 100);
  document.getElementById("p-month").textContent = n("pro_monthly"); document.getElementById("p-year").textContent = n("pro_yearly");
  document.querySelectorAll("[data-pm]").forEach((e) => (e.textContent = n("pro_monthly")));
  document.getElementById("c1").textContent = n("credits_100"); document.getElementById("c5").textContent = n("credits_500"); }).catch(() => {});
</script></body></html>'''
write("pricing.html", pricing)

contact = head("Contact", 0) + '<body class="ty">' + pub_header() + f'''
<main class="ty-wrap pt-12 md:pt-20 grid lg:grid-cols-2 gap-12 items-start">
  <div class="bz-load relative"><div class="ty-eyebrow">Contact</div><h1 class="ty-h1 mt-4">Talk<br><span class="ty-fade">to us.</span></h1><span class="ty-at" style="left:52%;top:70px;--rot:6deg">@support</span>
    <p class="ty-p mt-6 max-w-[42ch]">Questions about your account, payments or a feature? We reply by email, usually within a day.</p>
    <p class="mt-6 font-bold"><i class="fa-regular fa-envelope mr-2 text-blue"></i><a id="sup-mail" class="hover:underline"></a></p>
    <div class="hidden lg:flex items-center gap-4 mt-12">{''.join(f'<img src="{img(k,300,300)}" alt="" class="{c} rounded-[22px] object-cover ring-4 ring-white shadow-xl bg-[#3D2EFF]">' for k,c in [('apron_phone','w-36 h-36'),('smiling_woman','w-24 h-24 -ml-8 mt-16'),('trader_thumbs','w-28 h-28 -ml-6')])}</div></div>
  <form id="f" class="ty-panel p-7 md:p-9 space-y-4" data-reveal="up">
    <div><label class="bz-label" for="n">Your name</label><input id="n" name="name" class="bz-input !py-3" required></div>
    <div><label class="bz-label" for="e">Email</label><input id="e" name="email" type="email" class="bz-input !py-3" required></div>
    <div><label class="bz-label" for="m">Message</label><textarea id="m" name="message" class="bz-input" rows="6" required></textarea></div>
    <button class="bz-btn bz-btn-primary w-full !py-3.5" data-busy="Sending…">Send message</button>
  </form>
</main>''' + pub_footer() + '''
<script>
const mail = BZ.CFG.SUPPORT_EMAIL; const a = document.getElementById("sup-mail"); a.textContent = mail; a.href = "mailto:" + mail;
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const f = e.target;
  BZ.busy(f.querySelector("button"), async () => { await BZ.api.m("support:submit", BZ.formData(f), { silent: true }); f.reset(); BZ.toast("Message sent. We'll reply by email."); }); };
</script></body></html>'''
write("contact.html", contact)

legal = head("Terms & privacy", 0) + '<body class="ty">' + pub_header() + '''
<main class="max-w-3xl mx-auto px-5 pt-12 md:pt-20 leading-relaxed text-[15px] text-[#2A2A30]">
  <div class="ty-eyebrow">Legal</div><h1 class="ty-h1 mt-4" style="font-size:clamp(2.6rem,6vw,4.4rem)">Terms<br><span class="ty-fade">&amp; privacy.</span></h1>
  <p class="text-muted mt-2">⚠️ Template text. Have a lawyer review before launch.</p>
  <h2 class="ty-h3 mt-12">Terms of service</h2>
  <p class="mt-3">By creating an account you agree to use Tallyo lawfully and to keep your login private. You are responsible for the accuracy of the records you enter. We may suspend accounts used for fraud or abuse.</p>
  <p class="mt-3">Paid plans run for the period purchased and do not renew automatically. Credits are added immediately after payment and do not expire.</p>
  <h2 class="ty-h3 mt-12">Privacy</h2>
  <p class="mt-3">We store what you enter (ledger entries, orders, customers, receipts, spreadsheets, links) to provide the service. Only you can see your records. Card details are handled by Paystack and never touch our servers.</p>
  <p class="mt-3">When you use the AI assistant or AI receipt reading, the relevant records or photo are sent to our AI provider only to produce your answer. Free accounts may see up to two promotional pop-ups per campaign. We don't sell your data, and you can ask us to delete your account at any time.</p>
  <p class="mt-3">To keep Tallyo running well, we record which pages are opened and the kind of action taken (for example “Recorded a sale” or “Played Chess”), along with the device type and an anonymous browser ID. We never record what you type into your records, docs or AI questions. This activity is kept for up to 60 days and is only visible to the Tallyo team.</p>
  <h2 class="ty-h3 mt-12">Refunds</h2>
  <p class="mt-3">If a payment goes through but your plan or credits don't appear, contact us with your payment reference and we'll fix it or refund you. Unused Pro time can be refunded within 7 days of purchase.</p>
</main>''' + pub_footer() + '</body></html>'
write("legal.html", legal)

links = head("Links", 0) + '''<body class="min-h-screen">
<main id="page" class="max-w-md mx-auto px-5 py-14"><div class="bz-skel h-24 w-24 rounded-3xl mx-auto"></div></main>
<script>
(async () => {
  const slug = BZ.param("u") || "";
  const p = await BZ.api.q("links:publicGet", { slug }, { auth: false }).catch(() => null);
  const main = document.getElementById("page");
  if (!p) { main.innerHTML = `<h1 class="text-2xl font-extrabold text-center">Page not found</h1><p class="text-center mt-3"><a href="index.html" class="text-blue font-bold">Go to tallyo</a></p>`; return; }
  document.title = p.name;
  const groups = {}; p.links.forEach((l) => (groups[l.category || ""] ??= []).push(l));
  main.innerHTML = `<div class="rounded-[28px] p-7 text-center text-white" style="background:${BZ.esc(p.bannerColor)}">
      ${p.logoUrl ? `<img src="${BZ.esc(p.logoUrl)}" alt="" class="w-24 h-24 mx-auto rounded-full object-cover bg-white ring-4 ring-white/30 shadow-xl">` : `<div class="w-24 h-24 mx-auto rounded-full bg-white/20 ring-4 ring-white/25 grid place-items-center text-3xl font-extrabold">${BZ.esc(p.name[0] || "?")}</div>`}
      <h1 class="text-2xl font-extrabold mt-4">${BZ.esc(p.name)}</h1>${p.phone ? `<a href="https://wa.me/${p.phone.replace(/[^\\d]/g, "").replace(/^0/, "234")}" class="inline-flex items-center gap-2 mt-4 bz-btn !bg-white !text-ink"><i class="fa-brands fa-whatsapp"></i>Chat on WhatsApp</a>` : ""}</div>
    ${Object.entries(groups).map(([g, ls]) => `${g ? `<div class="bz-kicker mt-8 mb-2 px-1">${BZ.esc(g)}</div>` : '<div class="mt-6"></div>'}<div class="space-y-2.5">${ls.map((l) => `<a href="${BZ.esc(l.url)}" data-id="${l.id}" target="_blank" rel="noopener" class="flex items-center gap-3 bz-panel !rounded-2xl px-4 py-3.5 bz-hover"><img src="https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(l.url)}" alt="" class="w-6 h-6 rounded"><span class="font-bold flex-1">${BZ.esc(l.title)}</span><i class="fa-solid fa-arrow-up-right-from-square text-muted text-sm"></i></a>`).join("")}</div>`).join("")}
    <p class="text-center text-xs text-muted mt-12">Made with <a href="index.html" class="font-bold text-ink">tallyo</a></p>`;
  main.querySelectorAll("[data-id]").forEach((a) => a.addEventListener("click", () => BZ.api.m("links:click", { id: a.dataset.id }, { auth: false }).catch(() => {})));
})();
</script></body></html>'''
write("p.html", links)
print("ok")
